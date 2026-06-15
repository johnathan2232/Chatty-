import Header from "./Header";
import SearchBar from "./SearchBar";
import Conversation from "./Conversation";
import UserProfile from "./UserProfile";
import { ConversationProvider } from "../../contexts/conversationsContext";

const Sidebar:React.FC = () => {
    return <div className = "min-h-screen bg-white border-r border-gray-200 flex flex-col justify-between">
        <Header />
        <ConversationProvider>
        <SearchBar />
        <Conversation />
        </ConversationProvider>
        <UserProfile />
    </div>
}
export default Sidebar;