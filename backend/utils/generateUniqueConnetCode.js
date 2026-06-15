import { customAlphabet } from "nanoid";
import User from "../models/user.js";

const generateCode = customAlphabet('0123456789', 6);
const generateUniqueConnectCode = async () => {
    let code;
    let exists;
    //do while cuz we need to generate a code at least once before we check if it exists
    do{
        code = generateCode();
        exists = await User.exists({connectCode: code});
    } while(exists);
    return code;
}
export default generateUniqueConnectCode;