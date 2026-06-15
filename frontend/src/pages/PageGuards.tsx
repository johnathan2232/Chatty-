import { Route, User } from "lucide-react";
import { Navigate, Outlet, Routes } from "react-router";
//import { useAuthStore } from "../stores/authStore";
import { useAuth } from "../hooks/useAuth";


//Before we made this if we deleted teh cookies and data from local storage we could still
//access the main page of hte chat app which is not a good hting so we need protection
//it also won't let you go back into the auth page if you are already logged in
//but still even with this we can edit the cookies and local storage to get in so we 
// will need to add some backend protection as well which is why I created hooks. 
//This dealt with the nonexistence of the user in the local storage 
// but we also need to deal with the case where the user is there 
// but the token is expired or invalid so we will need to add some backend protection as well which is why I created hooks.

export function PrivateRoute(){
    //const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
    //^ what we had before hooks
    const { data: user, isLoading, isError } = useAuth();
    if(isLoading) 
        {
            return <div className ="min-h-screen flex w0-full items-center justify-center">
                <div className = "size-10 bg-sky-200 rounded-full animate-bounce"></div>
            </div>
        }
    if(isError || !user) return <Navigate to = "/auth" />
    return <Outlet />
    //outlet is where the child routes from app.tsx 
    //is actually rendered. So 
    //like whatever is inside the private route
    //actually goes through here. 
    //thing
    /*User hits a URL — browser
    <Routes> looks at the URL — App.tsx
    If URL is /:
    Renders <PrivateRoute> — App.tsx
    PrivateRoute calls useAuth() and waits — PageGuards.tsx
    Shows loading bounce — PageGuards.tsx
    If no user → renders <Navigate to="/auth"/>, redirects to /auth — PageGuards.tsx
    If user exists → renders <Outlet/> which renders <Chat/> — PageGuards.tsx + App.tsx
    If URL is /auth:

    Renders <GuestRoute> — App.tsx
    GuestRoute calls useAuth() and waits — PageGuards.tsx
    Shows loading bounce — PageGuards.tsx
    If user exists → renders <Navigate to="/"/>, redirects to / — PageGuards.tsx
    If no user → renders <Outlet/> which renders <Auth/> — PageGuards.tsx + App.tsx
    */    
}
export function GuestRoute(){
    //const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
    //^what we had before hooks
    const { data: user, isLoading} = useAuth();
    if(isLoading)
    {
          return <div className ="min-h-screen flex w0-full items-center justify-center">
                <div className = "size-10 bg-sky-200 rounded-full animate-bounce"></div>
            </div>
    }
    return !user ? <Outlet /> : <Navigate to = "/" />
}