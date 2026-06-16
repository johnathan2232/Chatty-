import dotenv from "dotenv"
dotenv.config();

import express from "express";
import rateLimit from "express-rate-limit";
import cors from "cors";
import cookieParser from "cookie-parser";
import http from "http";
import { connectDB} from "./utils/db.js";
import authRoutes from "./routes/authRoutes.js";
import conversationRoutes from "./routes/conversationRoutes.js";
import messageRoutes from "./routes/messageRoutes.js"

import { Server } from "socket.io"
import { initializeSocket } from "./socket.js";
import { socketAuthMiddleware } from "./socket/socketAuthMiddleware.js";

import RedisService from "./Services/RedisService.js";

//Barebones of expres application:
const app = express();
const httpServer = http.createServer(app);
//use is from express, basically says run this function on every request
//says run cors on every request
//running cors basically says, hey browser, its ok to allow this frontend to access the backend, 
// even if they are on different origins.

app.use(cors(
    {
        origin: process.env.CLIENT_ORIGIN, 
        credentials: true,
    }
))
//crost origin resource sharing, how we protect the backend from 
//unwanted access. only fronted get access to backend, not other websites.

const limiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 100, // max 100 requests per IP per 15 minutes
    message: { message: "Too many requests, please try again later" }
});

app.use("/api", limiter);

app.use(cookieParser()); //so backend uses cookies

app.use(express.json()); //so backend can understand json in the body of requests

//routes
app.get('/health', (req, res) => res.status(200).json({ status: 'ok' }));
app.use("/api/auth", authRoutes);
app.use("/api/conversations", conversationRoutes)
app.use("/api/conversations", messageRoutes);

const io = new Server(httpServer, {
    cors: {
        origin: process.env.CLIENT_ORIGIN,
        credentials: true, 
        methods: ["GET", "POST"]
    }, 
    pingInterval: 25000,
    pingTimeout: 60000
})
io.use(socketAuthMiddleware)

await initializeSocket(io);

await RedisService.initialize();


//creating the server:
//in a try catch the catch will automatically take the eror
//from the try. So if .listen throws an error catch runs
try{
    //basically wait to connect to DB
    await connectDB();
    
    const PORT = process.env.PORT || 4000;
    //.listen is from http, it starts the server and listens on the specified port
    httpServer.listen(PORT, () => {
        console.log(`Server is running on port ${PORT}`);
    });
} catch(error)
{
    console.error("The server failed to start: ", error);
    process.exit(1)
}