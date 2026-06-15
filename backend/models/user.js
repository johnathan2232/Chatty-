import mongoose from "mongoose"
const userSchema = new mongoose.Schema({
    connectCode: {
        type: String,
        required: true,
        unique: true,    
        index: true,
    },
    fullName: {
        type: String,
        required: true,
        trim: true,
        minLength: 3, 
        maxLength: 100
    },
    userName: {
        type: String,
        required: true,
        minLength: 3,
        maxLength: 100,
        unique: true,
    },
    email: {
        type: String,
        required: true,
        unique: true,
        trim: true,
        lowercase: true,
        //match: [/^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/, "Please enter a valid email"]
    },
    password: {
        type: String,
        required: true,
        minLength: 6,
    }

})
export default mongoose.model("User", userSchema)