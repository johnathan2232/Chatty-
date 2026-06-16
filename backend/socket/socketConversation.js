import Friendship from "../models/Friendship.js"
import Conversation from "../models/Conversation.js"
import User from "../models/user.js"
import { getChatRoom } from "./helpers.js"
import RedisService from "../Services/RedisService.js"
import Message from "../models/Message.js"
import user from "../models/user.js"

export const notifyConversationOnlineStatus = async (io, socket, online) =>
{
    try{
        const userId = socket.userId;
        const user = socket.user;

        const friendships = await Friendship.find({
            $or: [
                {requester: userId},
                {recipient: userId}
            ], //shows where this user is either sender or recipeient
        })
        friendships.forEach((friendship) => 
        {
            const isRequester = friendship.requester._id.toString() === userId.toString();
            const friendId = isRequester ? friendship.recipient._id : friendship.requester._id;
            //figures out if the person is the recipient or rrequester 
            //we are finding this person's friends here
            //and hten for each of those friends we say
            //our current user is online 
            const room = getChatRoom(userId.toString(), friendId.toString());
            socket.join(room);

            //have no gone over these 2 lines and that last function at the bottom  added these 2 lines after 
            //making that conversationRequest function

            console.log("emit:conversation:online-status");
            io.to(friendId.toString()).emit('conversation:online-status',
                {
                    friendId: userId, 
                    userName: user.userName,
                    online,
                })
        })
    } catch(error)
    {
        console.error("notifyConversationOnlineStatus", error);
    }
}

export const conversationRequest = async (io, socket, data) =>
{
    try{
        const userId = socket.userId;
        const user = socket.user;
        const { connectCode } = data;

        const friend = await User.findOne({ connectCode });
        if(!friend)
        {
            socket.emit("conversation:request:error", {error: "Unable to find conversation"})
            return;
        }
        if (friend._id.toString() === userId.toString())
        {
            socket.emit("conversation:request:error", {error: "You cannot start a conversation with yourself"})
            return;
        }

        const existingFriendship = await Friendship.findOne({
            $or: [
                {requester: userId, recipient: friend._id},
                {requester: friend._id, recipient: userId}
            ]
        });
        if(existingFriendship)
        {
            socket.emit("conversation:request:error", {error: "Conversation already exists"})
            return;
        }

        const friendship = await Friendship.create({
            requester: userId, 
            recipient: friend._id,
        })
        const conversation = await Conversation.create({
            participants: [userId, friend._id.toString()]
        });

        socket.join(getChatRoom(userId, friend._id.toString()));
        
        const conversationData = {
            conversationId: conversation._id.toString(),
            lastMessage: null,
            unreadCounts: {
                [userId.toString()]: 0,
                [friend._id.toString()]: 0,
             },
        }; 
        io.to(userId.toString()).emit("conversation:accept", {
            ...conversationData,
            friend: {
                id: friend._id.toString(),
                userName: friend.userName,
                fullName: friend.fullName,
                connectCode: friend.connectCode,
                online: await RedisService.isUserOnline(friend._id.toString()),
            }
        })
            io.to(friend._id.toString()).emit("conversation:accept", {
                ...conversationData,
                friend: {
                    id: user._id.toString(),
                    userName: user.userName,
                    fullName: user.fullName,
                    connectCode: user.connectCode,
                    online: await RedisService.isUserOnline(user._id.toString()),
                }
            });
    } catch(error)
    {
        console.error("Error conversation: request", error);
        socket.emit("conversation:request:error", {error: "Error conversation:request"})
    }
}


export const conversationMarkAsRead = async (io, socket, data) =>
{
    try{
        const {conversationId, friendId} = data;
        const userId = socket.userId;

        const friendship = await Friendship.findOne({
            $or: [
                {requester: userId, recipient: friendId}, 
                {requester: friendId, recipient: userId}
            ],
        })
        if(!friendship)
        {
            socket.emit("conversation:mark-as-read:error", {error: "No friendship found"})
            return;
        }
        const conversation = await Conversation.findById(conversationId);
        if(!conversation)
        {
            socket.emit("conversation:mark-as-read:error", {error: "No conversation found"})
            return;
        }
        conversation.unreadCounts.set(userId.toString(), 0);
        await conversation.save();
        const room = getChatRoom(userId.toString(), friendId);
        io.to(room).emit('conversation:update-unread-counts', 
            {
                conversationId: conversation._id.toString(), 
                unreadCounts: {
                    [userId.toString()]: 0, 
                    [friendId]: conversation.unreadCounts.get(friendId) || 0,
                }
            })
    } catch(error)
    {
        console.error("Error marking conversation as read", error);
        socket.emit("conversation:mark-as-read:error", {error: "Error: conversation:mark-as-read:error"})
    }
}

export const conversationSendMesage = async (io, socket, data) => {
    try{
        const { conversationId, friendId, content, clientMessageId } = data;
        const userId = socket.userId;
        const user = socket.user;
        const friendship = await Friendship.findOne({
            $or: [
                {requester: userId, recipient: friendId}, 
                {requester: friendId, recipient: userId}
            ],
        })
        if(!friendship)
        {
            socket.emit("conversation:send-message:error", {error: "No friendship found"})
            return;
        }
        const conversation = await Conversation.findById(conversationId);
        if(!conversation){
            socket.emit("conversation:send-message:error", {error: "No conversation found"})
            return;
        }

        if(clientMessageId){
            const key = `idempotency:${userId}:${clientMessageId}`;
            const exists = await RedisService.client.get(key);
            if(exists){
                socket.emit("conversation:new-message", JSON.parse(exists));
                return;
    }
    await RedisService.client.set(key, JSON.stringify({ duplicate: true }), { EX: 60 });
}
        console.log("conversation._id:", conversation._id, "conversation.id:", conversation.id);
        const message = new Message({
            conversation: conversation.id, 
            sender: userId, 
            content, 
        })
        await message.save();
        const currentUnreadCount = conversation.unreadCounts.get(friendId) || 0;
        conversation.unreadCounts.set(friendId, currentUnreadCount + 1);
        await conversation.save();

        const messageData = {
            _id: message.id,
            sender: {
                _id: userId.toString(),
                userName: user.userName,
            },
            content, 
            createdAt: message.createdAt, 
            read: message.read,
        }
        if(clientMessageId) {
            const key = `idempotency:${userId}:${clientMessageId}`;
            await RedisService.client.set(key, JSON.stringify({ conversationId: conversation.id, message: messageData }), { EX: 60 });
        }

        const updatedConversation = await Conversation.findById(conversationId);

        const room = getChatRoom(userId, friendId);

        io.to(room).emit("conversation:new-message", {
            conversationId: conversation.id,
            message: messageData,
        })

        io.to(room).emit("conversation:update-conversation", {
            conversationId: conversation.id, 
            lastMessage: updatedConversation.lastMessagePreview, 
            unreadCounts: {
                [userId.toString()]: updatedConversation.unreadCounts.get(userId.toString()), 
                [friendId] : updatedConversation.unreadCounts.get(friendId)
            }
        })

    }catch(error)
    {
        console.error("Error sending message", error);
        socket.emit("conversation:send-message:error", {error: "Error: conversation:send-message:error"})
    }
}

export const conversationTyping = async(io, socket, data) => 
{
    try{
        const {friendId, isTyping} = data;
        const userId = socket.userId; 

        if(userId.toString() === friendId) return;

        socket.to(friendId).emit("conversation:update-typing", 
            {
                userId: userId.toString(), 
                isTyping, 
            }
        )

    } catch(error)
    {
        console.error("Error sending conversation typing state", error)
    }
}