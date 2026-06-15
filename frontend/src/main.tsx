import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import { BrowserRouter } from 'react-router'
import {QueryClient, QueryClientProvider} from '@tanstack/react-query'
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
    }, 
  }, 
})
/*
refetchOnWindowFocus specifically triggers when you switch browser tabs and come back — not on every update. 
By default React Query would re-run all your queries every time you tab back into the app.
The reason you turn it off in Chatty is because you're using Socket.IO for real-time updates. If someone sends 
you a message while you're in another tab, the socket event updates your state directly. You don't need React Query 
to also fire off an HTTP refetch when you tab back in — that would be redundant, and in a chat app it could cause flickering 
or race conditions between the socket update and the HTTP response.
So the tradeoff is: you're trusting your socket layer to keep state current, and turning off the fallback HTTP polling that React Query provides by default. That's the right call here, but it means if your socket layer has bugs, you won't have React Query as a safety net.
*/
//User fills out form → Zod validates it on the frontend
//If valid, you send an HTTP request to the backend
//Backend processes it, hits MongoDB, sends back a response
//That response data gets stored in queryClient under whatever key you gave it
//Queryclient is essentailly just a giant hashmap for the data we get from the hashmap 
//and we can access it by using the useQuery hook and giving it the same key we used to store it in the first place, 

createRoot(document.getElementById('root')!).render //document.getElementbyId('root) goes into index.html and finds the
//element with id = root. THe ! is just a way to assure typescript
//that something is there with that ID
//createRoot just takes that element (the element where id = root) and turns it into a react root, which is where our entire app will live
//render just puts the app in there. 
(
  <StrictMode> {/* Just protection. Runs things twice to check for bugs */}
    <QueryClientProvider client={queryClient}>
       <BrowserRouter> {/*This si what allows us to use the useNavigate hook we will use in other files*/}
         <App /> {/* This is how our app has access to the queryClient cuz of the QCP wrapper above */}
      </BrowserRouter>
    </QueryClientProvider>
  
  </StrictMode>,
)
