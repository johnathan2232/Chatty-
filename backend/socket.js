import { conversationMarkAsRead, conversationSendMesage, conversationTyping, notifyConversationOnlineStatus } from "./socket/socketConversation.js";
import { leaveAllRooms } from "./socket/helpers.js"
import RedisService from "./Services/RedisService.js";
import {conversationRequest} from "./socket/socketConversation.js"

export const initializeSocket = async(io) =>
{
    io.on("connection", async(socket) => 
    {
        try{
            const user = socket.user; //how are we able to use socket.user? i know it is made in the middleware but how can we jsut say socket.user?
            console.log("User connected", user.id); 
            socket.join(user._id.toString());
            //User.id is just the string version of user._id. Both mean the same thing 

            await RedisService.addUserSession(user._id, socket.id);
            await notifyConversationOnlineStatus(io, socket, true);

            socket.on("conversation:request", (data) => conversationRequest(io, socket, data))
            /*
            Listen for an event named "conversation:request" on this socket. When that event arrives, run the callback with the data that came with it.
            Frontend request has to match this perfectly 
            */
            socket.on("conversation:mark-as-read", (data) => 
                {
                    console.log("conversation:mark-as-read data:", data);

                    conversationMarkAsRead(io, socket, data);
                });

            socket.on("conversation:send-message", (data => conversationSendMesage(io, socket, data)))

            socket.on("conversation:typing", (data) => conversationTyping(io, socket, data));
            socket.on('disconnect', async() => 
            {   //unlike conversation:request htis one is built inand fires when connection drops
                await RedisService.removeUserSessions(user._id, socket.id);
                
                const isOnline = await RedisService.isUserOnline(user.id);

                if(!isOnline)
                {
                    await notifyConversationOnlineStatus(io, socket, false);
                    leaveAllRooms(socket);
                }

            })

        } catch(error)
        {
            console.error("Socket connection error", error)
            socket.emit("internal_error", {error: "Internal server error"});
        }
    })
}