

export const getChatRoom = (userId1, userId2) =>
{
    const sortedIds = [userId1.toString(), userId2.toString()].sort();
    return `chat_${sortedIds[0]}_${sortedIds[1]}`;
    //puts both Id's in an array and sorts them
    //returns a string in the format chat_userId1_userId2, 
    // ensuring consistent room naming regardless of the order of user IDs
}

export const leaveAllRooms = (socket) => 
{ //removes socket from all chat rooms
    const rooms = Array.from(socket?.rooms ?? []);

    rooms.forEach((room) => {
        if(room.startsWith('chat_'))
        {
            socket.leave(room);
        }
        /*
        Loops through all rooms and leaves only the ones that start with chat_. This is intentional — 
        every socket is also automatically in a room named after its own socket ID, and you don't want to leave that one. 
        Only leaving chat_ rooms keeps the socket's own room intact.
        */
    })
}