import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import User from "../models/user.js";
import generateUniqueConnectCode from "../utils/generateUniqueConnetCode.js";


class AuthController
{
    static async register(req, res)
    {
        try
        {   
            //we get these values from authservices.ts
            //in the frontend, we will have a form where the user can enter their full name, username, email, and password. 
            // When they submit the form, we will send a POST 
            // request to /api/auth/register with these values in the request body. Then we can access them here in the 
            // controller using req.body.
            const {fullName, userName, email, password} = req.body;
            if((!fullName) || (!userName) || (!email) || (!password))
            {
                return res.status(400).json({message: "All fields are required"});
            }
            if(password.length < 6)
            {
                return res.status(400).json({message: "Password must be at least 6 characters"});
            }
            const existingUser = await User.findOne({$or: [{email}, {userName}]});
            if(existingUser)
            {
                return res.status(400).json({message: "Email or username already in use"});
            }

            //hash password
            const salt = await bcrypt.genSalt(10);
            //hash is from bcrypt, it takes the password and salt and returns a hashed password
            //salt is a random string that is added to the password before hashing to make it more secure
            const hashedPassword = await bcrypt.hash(password, salt);

            //create user
            const user = new User({
                fullName,
                userName,
                email,
                password: hashedPassword,
                connectCode: await generateUniqueConnectCode(),
            });
            await user.save();
            //.save is from mongoose, it saves the user to the database
            res.status(201).json({message: "User created successfully"});

        } catch(error)
        {
            console.error("Registration error", error);
            res.status(500).json({messgae: "Internal sever error"});
        }
    }


    static async login(req, res)
    {
        try {
            const {email, password} = req.body;
            if((!email) || (!password))
            {
                return res.status(400).json({message: "Invalid credentials"});
            }
            const user = await User.findOne({email});
            if(!user)            
            {
                return res.status(400).json({message: "Invalid credentials"});
            }
            const isValidPassword = await bcrypt.compare(password, user.password);
            //pasword that we got from req.body and user.password when we did user = 
            if(!isValidPassword)
            {
                return res.status(400).json({message: "Invalid credentials"});
            }
            const token = jwt.sign({userId: user._id}, process.env.JWT_SECRET, {expiresIn: "7d"});
            //wanna save token in cookie and send cookie to client
            res.cookie("jwt", token, {
                httpOnly: true, //js cant read the cookied
                //XSS (Cross Site scripting): attacker injects malicious JavaScript into your page, usually through user-generated content. If your cookie wasn't httpOnly,
                //that script could do document.cookie and steal the JWT token, then use it to impersonate the user from anywhere.
                secure: process.env.NODE_ENV !== "development",
                sameSite: "strict", //cookies only sent on requests from the same site, prevents CSRF attacks
                //CSRF (Cross Site Request Forgery): an attacker tricks your browser into making a request to your backend 
                //from a different website. For example, you're logged into Chatty, then you visit a malicious site that silently 
                //sends a POST request to localhost:4000/api/something. Your browser would automatically attach the Chatty cookie to that request. 
                //sameSite: "strict" blocks this because the cookie only gets sent when the request originates from your own domain, not from a 
                //third party site.
                sameSite: process.env.NODE_ENV === "development" ? "strict" : "none",

                maxAge: 7 * 24 * 60 * 60 * 1000, //7 days
            })
            res.status(200).json({
                user: 
                {
                    id: user.id,
                    fullName: user.fullName,
                    userName: user.userName,
                    email: user.email,
                    connectCode: user.connectCode,
                }
        });

        } catch(error)
        {
            console.error("Registration error", error);
            res.status(500).json({messgae: "Internal sever error"});
        }
    }
    //gets current authenticated user, we will use this in the frontend to get the user data and display it in the UI

    //Login and register don't need to know who you are beforehand — anyone can hit those endpoints.
    //me is different because it's supposed to return the currently logged in user's data. So 
    // the question is — how does the server know which user is making the request?
    //That's what the middleware handles. It reads the JWT from the cookie, verifies it, finds
    //the user in the database, and attaches them to req.user. Then when me runs, it can just do req.user and the user is already there.

    static async me(req, res)
    {
        try {
            const user = await User.findById(req.user.id).select("-password");
            //FindbyID requeries incase a field was changed between the middleware and this controller

            if(!user)
            {
                return res.status(404).json({message: "User not found"});
            }
            res.status(200).json({
                user: 
                {
                    id: user.id,
                    fullName: user.fullName,
                    userName: user.userName,
                    email: user.email,
                    connectCode: user.connectCode,
                }
            });
        } catch (error)
        {
                console.error("Me error", error);   
                res.status(500).json({message: "Internal server error"});
        }
    }
    static async logout(req, res)
{
    try {
        res.clearCookie("jwt", {
        httpOnly: true,
        secure: process.env.NODE_ENV !== "development",
        sameSite: process.env.NODE_ENV === "development" ? "strict" : "none",
});
        res.status(200).json({message: "Logged out successfully"});
    } catch(error) {
        console.error("Logout error", error);
        res.status(500).json({message: "Internal server error"});
    }
}
}
export default AuthController;