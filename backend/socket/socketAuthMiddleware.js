import jwt from "jsonwebtoken"
import cookie from "cookie"
import User from "../models/user.js"

export const socketAuthMiddleware = async(socket, next) =>
{ //socket is the incoming socket connection and
    //next is what you call to either allow the connection through
    //or reject with an error. 
    try{
        const cookies = socket.handshake.headers.cookie; // can have multiple coookies 
        /*
what is an http handshake?
When a WebSocket connection is established, it actually starts as a regular HTTP request. 
The browser sends an HTTP request to the server with a special header saying "I want to upgrade this connection to a WebSocket." 
The server responds saying "ok, upgraded." That back-and-forth is the handshake.
After the handshake completes, the connection switches from HTTP to the WebSocket protocol which is persistent and bidirectional — 
meaning both sides can send messages at any time without the request/response cycle of regular HTTP.
The reason it matters here is that because it starts as HTTP, it has regular HTTP headers — including cookies. 
That's how socket.handshake.headers.cookie is able to grab the JWT cookie that was set during login.
*/
        if(!cookies) return next (new Error("No cookies found"));

        const parsed = cookie.parse(cookies);
        //how you get an indivdual cookie is by parsing the cookie header string into an object where each key is a cookie name 
        // and the value is the cookie value.

        const token = parsed.jwt;//how you get the jwt 
        if(!token) return next(new Error("No token provided"));

        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        /*
Think of it like a stamp. Every document is different but they all get stamped with the same stamp. 
When you verify, you're not checking if the token matches some stored value — you're checking if the signature was made with your secret key. 
If someone tampers with the token or creates a fake one without knowing your secret, the signature won't verify and jwt.verify throws.

        */
        const user = await User.findById(decoded.userId);
        if(!user) return next(new Error ("No user found"));

        socket.userId = user._id.toString();
        socket.user = user;
        
        next();
    } catch(error)
    {
        console.error("Socket auth error", error);
        next(new Error("Authentication failed"));
    }
}