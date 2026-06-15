import { useConversationStore } from "../../stores/conversationStore";
import { useMessages } from "../../hooks/useMessages";
import MessageItem from "./MessageItem";
import { useEffect, useRef } from "react";
import { useAuthStore } from "../../stores/authStore";
import { useSocketCOntext } from "../../contexts/socketContext";
import { useMessageListen } from "../../hooks/useMessagesListen";
import { useTypingListen } from "../../hooks/useTypingListen";
import TypingIndicator from "./TypingIndicator";

const MessageList: React.FC = () =>
{
    const { selectedConversation } = useConversationStore();
    const { user } = useAuthStore();
    const containerRef = useRef<HTMLDivElement | null>(null);
    const {
        data, 
        isLoading, 
        handleLoadMore, 
        isFetchingNextPage, 
        hasNextPage
        } = useMessages(selectedConversation?.conversationId, containerRef);
    const { socket } = useSocketCOntext();
    const previousConversationIDRef = useRef<string | null>(null)

    

    const allMessages = data?.pages.slice().reverse().flatMap((page) =>page.messages) ?? [];
    useEffect(() => {
        if(!selectedConversation?.conversationId) return;

        if(data?.pages.length && previousConversationIDRef.current != selectedConversation.conversationId)
        {
            setTimeout(() => {
                if(containerRef.current)
                {
                    containerRef.current.scrollTop = containerRef.current.scrollHeight;
                }
            }, 0)
            previousConversationIDRef.current = selectedConversation.conversationId;
        }
        socket?.emit("conversation:mark-as-read",
        {
            conversationId: selectedConversation?.conversationId,
            userId: user?.id,
            friendId: selectedConversation?.friend.id,

        })
    }, [data, selectedConversation, socket, user])

    useMessageListen(selectedConversation?.conversationId, selectedConversation?.friend.id, containerRef)

    const {isTyping} = useTypingListen(
        selectedConversation?.friend.id, 
        containerRef
    )

    if(isLoading)
    {
        return <div className = "relative flex-1 h-full flex items-center justify-center">
            <div className = "size-10 bg-sky-100 rounded-full animate-pulse"></div>
        </div>
    }

//this si the actual chat on ui i'm pretty sure and whenever we have a selected conversation i wanna be able
//to have the scrollbar all the way athte botom 
    return <div ref = {containerRef} className = "flex-1 bg-gray-50 overflow-y-auto p-4 pb-10">
       { hasNextPage && <div className="flex justify-center mb-4"> 
        <button 
            type = "button"
            className = "px-2 py-1 text-xs bg-gray-300 text-white rounded-lg hover:bg-gray-400 transition-colors cursor-pointer"
            onClick={handleLoadMore}>
                {isFetchingNextPage ? 'Loading...' : 'Load More'}
            </button>
            </div>

       }
       
        {allMessages.map((message) =>
        (
            <div key = {message._id}>
                <MessageItem {...message}/>
                </div>
        ))}
        {isTyping && <TypingIndicator/>}
    </div>
}

export default MessageList;