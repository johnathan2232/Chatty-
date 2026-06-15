import { z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { authServices } from "../../../services/authServices";
import { toast } from "sonner";
import { Loader2, Mail, User} from "lucide-react"
import { Lock } from "lucide-react";

interface RegisterFormProps{
    onSwitch: () => void
}
//custom type that defines the props that the register form expects. In this case, it expects a function called onSwitch 
// that takes no arguments and returns nothing (void). This is used to switch between the login and register forms.
//Interface makes it the custom type. 
//catches the bad inputs before sending it to the 
//backend. 
//Mongoose schema validates the data before saving it to teh databse
const registerSchema = z.object({
    fullName: z.string().min(2, {message: "Full name is too short"}),
    userName: z.string().regex(/^[a-z0-9_]+$/, {message: "Username can only contain letters, numbers and underscores"})
        .min(3, {message: "Username is too short"})
        .max(12, {message: "Username is too long"}).transform(val => val.toLocaleLowerCase()),
    email: z.email({message: "Invalid email address"}),
    password: z.string().min(6, {message: "Password must be atleast 6 characters long"}),
    confirmedPassword: z.string(),
}).refine((data) => data.password === data.confirmedPassword, {
    message: "Passwords do not match",
    path: ["confirmedPassword"],
}) //data is everything htat is in z.object it is the whole object
//refine here is just to make sure that the password and confirmed password match. 
// It takes a function that returns true if the data is valid and false if it is not. 
// If it returns false, it will show the error message "Passwords do not match" and 
// it will be associated with the confirmedPassword field.

type RegisterFormData = z.infer<typeof registerSchema>
//z.infer takes the Zod schema and generates a ts type form it
//ts just looks at registerSchema and figure out hte shape itself
//so registerFormData is now a type that has fullName, userName, email,
//password, and confirmedPassword all with the correct types and validations based on the registerSchema

const RegisterForm: React.FC<RegisterFormProps> = ({ onSwitch }) => {
    //onswitch is the paramter of this function. 
    //we says <RegisterFormPropss> because we are saying 
    //the inpouts of this functions has to mach the shape of RegisterFormProps 
    // which is just a function called onSwitch that takes no arguments and returns nothing.
    const{
        register, handleSubmit, formState: { errors }
    } = useForm({
        resolver: zodResolver(registerSchema),
    })
    const mutation = useMutation({
        mutationFn: authServices.register,
        onSuccess: () => {
            onSwitch();
            toast.success("Account created! You can now sign in!");
        }, 
    /*onSwitch in the context of RegisterForm was passed as 
    onSwitch={() => setIsLogin(true)} from auth.tsx. 
    So calling onSwitch() runs that specific function which sets it to true.
*/
        onError: (error: any) => {
            const msg = error.response?.data?.message || "Registration Failed"
            toast.error(msg);
        },
    })
    const onSubmit = (data: RegisterFormData) => mutation.mutate(data);
    //(data:RegisterFormData) is just saying that 
    //we need to match that shape 
    //mutation.mutate triggers mutationFn and then onSucess or onError
    //runs after that 
    return <>
    <h2 className = "text-2xl font-bold text-dark mb-2">Create an Account</h2>
    <p className = "text-gray-500 text-sm mb-8">Join our community!</p>
    <form onSubmit={handleSubmit(onSubmit)}>   
         {/* this is what calls onSubmit*/}
        <div>
            <label htmlFor = "fullName" className = "block text-gray-700 mb-2 text-sm">Full Name</label>
            <div className = "relative mb-2">
            <User className = "absolute insset-y-0 left-3 size-5 text-gray-400 top-1/2 -translate-y-1/2"/>
                            {/* react hook form tracks the input value
                    this is why got the register value out of useForm
                    as the user types react hook is watching that field and storing
                    what's in it so it can pass it to onSubmit as data.fullName */}
            <input 
                {...register('fullName')}

                className = "text-sm w-full pl-19 pr-3 py-3 border border-gray-300 rounded-lg focus:outline-none foxus ring-2 focus:ring-primary"
                placeholder = "John Doe"/>
            </div>
            {errors.fullName && <p className = "text-red-500 text-sm">{errors.fullName.message}</p>}
        </div>
        <div>
        <label htmlFor = "username" className = "block text-gray-700 mb-2 text-sm">Username</label>
            <div className = "relative mb-2">
            <User className = "absolute insset-y-0 left-3 size-5 text-gray-400 top-1/2 -translate-y-1/2"/>
            <input 
                {...register('userName')}
                className = "text-sm w-full pl-19 pr-3 py-3 border border-gray-300 rounded-lg focus:outline-none foxus ring-2 focus:ring-primary"
                placeholder = "johndoe"/>
            </div>
            {errors.userName && <p className = "text-red-500 text-sm">{errors.userName.message}</p>}
        </div>
        <div>
        <label htmlFor = "email" className = "block text-gray-700 mb-2 text-sm">Email</label>
            <div className = "relative mb-2">
            <Mail className = "absolute insset-y-0 left-3 size-5 text-gray-400 top-1/2 -translate-y-1/2"/>
            <input 
                {...register('email')}
                type = "email"
                className = "text-sm w-full pl-19 pr-3 py-3 border border-gray-300 rounded-lg focus:outline-none foxus ring-2 focus:ring-primary"
                placeholder = "you@example.com"/>
            </div>
            {errors.email && <p className = "text-red-500 text-sm">{errors.email.message}</p>}
        </div>
        <div>
        <label htmlFor = "password" className = "block text-gray-700 mb-2 text-sm">Password</label>
            <div className = "relative mb-2">
            <Lock className = "absolute insset-y-0 left-3 size-5 text-gray-400 top-1/2 -translate-y-1/2"/>
            <input 
                {...register('password')}
                type = "password"
                className = "text-sm w-full pl-19 pr-3 py-3 border border-gray-300 rounded-lg focus:outline-none foxus ring-2 focus:ring-primary"
                placeholder = "******"
                />
            </div>
            {errors.password && <p className = "text-red-500 text-sm">{errors.password.message}</p>}
        </div>
        <div>
        <label htmlFor = "confirmedPassword" className = "block text-gray-700 mb-2 text-sm">Confirm Password</label>
            <div className = "relative mb-2">
            <Lock className = "absolute insset-y-0 left-3 size-5 text-gray-400 top-1/2 -translate-y-1/2"/>
            <input 
                {...register('confirmedPassword')}
                type = "password"
                className = "text-sm w-full pl-19 pr-3 py-3 border border-gray-300 rounded-lg focus:outline-none foxus ring-2 focus:ring-primary"
                placeholder = "******"
                />
            </div>
            {errors.confirmedPassword && <p className = "text-red-500 text-sm">{errors.confirmedPassword.message}</p>}
        </div>
        <button type = "submit"
        /*
        so whenever we have an onsubmit we need a button type 
        submit? Yes. Without type="submit" the button is 
        just a regular button and won't trigger the form's onSubmit.
        */
        disabled = {mutation.isPending}
        //the button is disabled while mutation is pending
        //prevents multiple submissions
        className = "mt-4 w-full bg-sky-500 hover:bg-sky-600 disabled: opacity-70 disables:cursor-not-allowed text-white font-medium py-3 px-4 rounded-lg transition duration-300 flex justify-center">
            {mutation.isPending ? <Loader2 className = "animate-spin size-5"/> : "Create Account"}
        </button>
        
    </form>
    <div className = "text-center text-sm mt-4">
        <span className = "text-gray-600"> Already have an account? </span>
        <span onClick = {onSwitch} className = "text-primary font medium cursor-pointer hover: underline"> Sign In</span>
        {/*this is what another way cause onSwithc to become true 
        and show the login form instead of the register form.
        react is not sequential it is event driven so when we 
        click on the sign in span it will call the onSwitch function 
        which will update the state of isLogin to false and then react will 
        re-render the component and show the login form instead of the register form.*/}    
    </div>
    </>
}
export default RegisterForm