import { useInfiniteQuery } from "@tanstack/react-query";
import { messageService } from "../services/messageService";
import  {useCallback, type RefObject } from "react";

export function useMessages(
    conversationId: string | undefined, 
    containterRef: RefObject<HTMLDivElement | null>)
{
    const query = useInfiniteQuery({
        queryKey: ["messages", conversationId], 
        queryFn: async ({ pageParam }: {pageParam? : string}) =>
        {
            if(!conversationId) throw new Error("No convesation selected");
            return messageService.fetchMessages(conversationId, pageParam);
        },
        initialPageParam: undefined,
        getNextPageParam: (lastPage) => 
        {
            return lastPage.hasNext ? lastPage.nextCursor : undefined;
        },
        enabled: !!conversationId, 
        staleTime: Infinity, 
        refetchOnMount: true
    })
    const handleLoadMore = useCallback(async () => 
    {
        if(!query.hasNextPage || query.isFetchingNextPage) return;
        const container = containterRef.current;
        if(!container) return;

        const scrollHeighBefore = container.scrollHeight;
        const scrollTopBefore = container.scrollTop;

        try{
            await query.fetchNextPage();

            setTimeout(() =>
            {
                if(container)
                {
                    const scrollHeightAfter = container.scrollHeight;
                    container.scrollTop = scrollTopBefore + (scrollHeightAfter - scrollHeighBefore);
                }
            }, 0)

        } catch(error)
        {
            console.error("Error loading more messages: ", error);
        }
    }, [containterRef, query])
    return {
        ...query,
        handleLoadMore
    }
}