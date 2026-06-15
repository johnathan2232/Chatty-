import {useState} from 'react';
import { Mail } from 'lucide-react';
import LoginForm from './partials/LoginForm';
import RegisterForm from './partials/RegisterForm';

const Auth: React.FC = () => {
    const [isLogin, setIsLogin] = useState(true)
    // one variable to read the value, one function to update it. And whatever you pass into useState() 
    // is just the initial value.
    return <>
    <div className = "min-h-screen w-full bg-white flex flex-col md:flex-row">
        <div className = "w-full md:w-6/12 bg-sky-500 p-8 text-white flex flex-col justify-center">
            <div className = "text-center mb-8">   
                <div className = "flex justify-center mb-6">
                    <div className = "bg-white/20 p-4 rounded-full">
                        <Mail className = "size-10"/> {/* this is the mail icon */}
                    </div>
                </div>
                <h1 className = "text-3xl font-bold mb-2">Welcome to Chatty</h1>
                <p>Connect with Friends and family anytime and anywhere</p>
            </div>
            <div className = "mt-10, text-center">
                <p className = "text-sm opacity-80"> Join Thousands of Users Today</p>
            </div>
            {/* this is the left side of the page, it has a background color and some text and an icon */}
        </div>
        <div className = "w-full md:w-6/12 p-8 justify-center items-center">
            {isLogin?
            (
                <div className = "w-full md:w-[400px]">
                    <LoginForm onSwitch = {() => setIsLogin(false)}/>    
                </div>
            ) : (
                <div className = "w-full md:w-[400px]">
                    <RegisterForm onSwitch = {() => setIsLogin(true)}/>    
                </div>
            )}
        </div>
    </div>
    </>
  //isLogin starts as true — auth.tsx
    /*LoginForm renders with onSwitch prop passed to it — auth.tsx
    User clicks the switch button inside the form — LoginForm.tsx
    That button calls onSwitch() — LoginForm.tsx
    onSwitch runs setIsLogin(false) — auth.tsx
    isLogin is now false, React re-renders — auth.tsx
    RegisterForm renders with onSwitch passed to it — auth.tsx
    User clicks switch button inside register form — RegisterForm.tsx
    That button calls onSwitch() — RegisterForm.tsx
    onSwitch runs setIsLogin(true) — auth.tsx
    Back to LoginForm — auth.tsx  */
}
export default Auth