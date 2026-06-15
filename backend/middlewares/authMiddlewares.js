import jwt from 'jsonwebtoken';
import User from '../models/user.js';
//middle ware is the layer to whcih the request goes before reaching the controoler
//allows us to tamper with reqeust and response
const authMiddleware = async (req, res, next) => {
    try{
        const token = req.cookies.jwt;
        if(!token)
        {
            return res.status(401).json({message: "Unauthorized"});
        }
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        const user = await User.findById(decoded.userId).select("-password");
        if (!user) 
        {
            return res.status(401).json({ message: "Unauthorized" });
        }
        req.user = user;
        next();

    } catch(error)
    {
        console.error(error);
        res.status(401).json({message: "Unauthorized"});
    }
    

}

export default authMiddleware;