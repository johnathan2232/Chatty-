import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export type User = 
{
    id: string, 
    fullName: string,
    userName: string,
    email: string,
    connectCode: string,
}

//Interface is like a blueprint for an object, it defines the shape of the object and the types of its properties.
interface AuthState
{
    user: User | null,
    isAuthenticated: boolean,
    setUser: (user: User) => void,
    logout: () => void,
}

export const useAuthStore = create<AuthState>() (
    persist( //saves to localstorage so if we refresh it doesn't
        //get wiped out
        (set) => ({
            user: null,
            isAuthenticated: false,
            setUser: (user) => set({ user, isAuthenticated: true }),
            logout: () => set({ user: null, isAuthenticated: false }),
        }),
        {
            name: 'auth-storage',
        }
    )
    /*
        persist is just a wrapper. 
        it makes it so whatever is in it doesn't get wiped
        in this case it's set
        create authstate() is it's own function 
        so the 2nd set of paranthesis is where the parameters live
        we're passing in set so that we can use it in the function
    */
)