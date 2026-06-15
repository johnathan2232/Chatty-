import apiClient from '../utils/apiClients';

export const authServices = {
    login: async (data: { email: string, password: string }) => {
        const response = await apiClient.post('/auth/login', data);
        //this gets hte entire respones from the backend and other stuf flike headrs 
        return response.data; //whatever hte backend explicitly back
    }, 
    register: async(data: { fullName: string, email: string, password: string }) => {
        const response = await apiClient.post('/auth/register', data);
        return response.data;
        //response.data will contain the user object that we created in the backend, which includes the user's id, 
        // full name, username, email, and createdAt timestamp. We can use this data to update our frontend state 
        // and show the user that they have successfully registered. this is only for login, register
        //just shows sucess or failure messges. 
    },

    me: async() => {
        const response = await apiClient.get('/auth/me');
        return response.data;
    },

    logout: async() => {
         const response = await apiClient.post('/auth/logout');
         return response.data;
    }
}