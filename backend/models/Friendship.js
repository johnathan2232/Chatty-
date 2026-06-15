import mongoose from "mongoose"

const friendshipSchema = new mongoose.Schema ({
    requester: {
        type: mongoose.Schema.Types.ObjectId, 
        ref: "User", //tells mongooose to look in the user collection 
        required: true, //requester is required and in recipepitn that i srequired too 
        index: true
    },
    recipient: {
        type: mongoose.Schema.Types.ObjectId, 
        ref: "User", 
        required: true,
        index: true,
    }
}, {timestamps:true}); //gives createdAt and updatedAt

friendshipSchema.index({requester: 1, recipient: 1}, { unique: true});
/*
This creates one index across both fields together, and unique: true means the combination of 
requester + recipient must be unique. So you can't have two friendship documents where both the requester 
AND recipient are the same pair. It prevents duplicate friendships from being created in the database.

Index — think of it like the index at the back of a textbook. Without it, MongoDB has to scan every single document 
in the collection to find what you're looking for. With an index, MongoDB builds a separate lookup structure so it can jump 
straight to the right documents. The more documents you have, the more important indexes become for performance.
The 1 — just means sort the index in ascending order. -1 would be descending. For most cases it doesn't matter much 
which one you pick, it just tells MongoDB how to organize the index internally.

They are organized by ._id (we get it from the type)

*/
export default mongoose.model("Friendship", friendshipSchema)