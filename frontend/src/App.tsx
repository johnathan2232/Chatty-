import { Route, Routes } from 'react-router'
import Chat from './pages/chat/chat'
import Auth from './pages/auth/auth'
import {Toaster} from  "sonner"
import { GuestRoute, PrivateRoute } from './pages/PageGuards'
const App: React.FC = () => { 
  return (
    <>
    
    <Routes>
      {/* routes looks at the current URL and
      every time it changes Routes looks at all the given 
      route inside it (private or guest) and chooses whch to render */}
    <Route element = {<PrivateRoute/>}>
      <Route path="/" element={<Chat />} />
    </Route>
    {/*private route decides whether to let you in or not or to kick you to auth
    It's like a bouncer at the club. If they let you in we render the chat page 
    Private route is specifcally for people that are logged in 
    If not logged in you will be kicked 
    if you are not logged in and try to access the chat page 
    it will kick you to the auth page*/}
    <Route element = {<GuestRoute/>}>
    {/* Guest Route is specifically for people that are not logged in, 
    if you are logged in and try to access the auth page it will kick 
    you to the chat page, 
     */}
      <Route path="/auth" element={<Auth />} />
    </Route>
    </Routes>
    <Toaster richColors position= "top-right"/>
    </>
  )
}

export default App
