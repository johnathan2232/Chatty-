import { useQuery } from "@tanstack/react-query";
import { authServices } from "../services/authServices";

export function useAuth() {
    // this is where we will put all of our authentication logic, 
    // such as checking if the token is valid, refreshing the token, etc.
    return useQuery({
        queryKey: ["auth"],
        queryFn: authServices.me,
        retry: false, // we don't want to retry if the token is invalid or expired, we just want to return an error


    })
}