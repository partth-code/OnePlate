import React, { useContext, useState } from "react";
import "./LoginPopup.css"
import { assets } from "../../assets/assets";
import { StoreContext } from "../../context/StoreContext";
import axios from "axios";

type LoginPopupProps = {
    setShowLogin: React.Dispatch<React.SetStateAction<boolean>>
}
const LoginPopup = ({setShowLogin}:LoginPopupProps) =>{
    const context = useContext(StoreContext);

    if(!context){
        throw new Error("Store Context should be used within store context proider");
    }

    const {url,setToken} = context;
    
    const [currState,setCurrState] = useState("Login")
    const [data,setData] = useState({
        name:"",
        email:"",
        password:""
    })

    const onChangeHandler = (event: React.ChangeEvent<HTMLInputElement>) =>{
        const name =  event.target.name;
        const value  = event.target.value;
        setData(data=>({...data,[name]:value}))
    }

    const onLogin = async  (event:React.SubmitEvent<HTMLFormElement>)=>{
        event?.preventDefault()
        let newUrl = url;
        if(currState==="Login"){
            newUrl += "/api/user/login"
        }
        else{
            newUrl += "/api/user/register"
        }

        try {
            const response  = await axios.post(newUrl,data);

            if(response.data.success){
                setToken(response.data.token);
                localStorage.setItem("token",response.data.token);
                setShowLogin(false)
            }
            else{
                alert(response.data.message)
            }
        } catch (error) {
            console.error("Unable to submit login request", error);
            alert("Unable to connect to the server. Please try again.");
        }


    }



    return(
        <div className="login-popup">
                <form onSubmit={onLogin} action="" className="login-popup-container">
                    <div className="login-popup-title">
                        <h2>{currState}</h2>
                        <img onClick={()=>setShowLogin(false)} src={assets.cross_icon}  alt="" />
                    </div>
                    <div className="login-popup-inputs">
                        {
                            currState==="Login"?<></>:<input name="name" type="text" onChange={onChangeHandler} value={data.name} placeholder="Your Name" required />

                        }
                        <input name="email" type="email" onChange={onChangeHandler} value={data.email} placeholder="Your Email" required />
                        <input name="password" type="password" onChange={onChangeHandler} value={data.password} placeholder="Password" required />
                    </div>
                    <button type="submit">{currState==="Sign Up"?"Create Account":"Login"}</button>
                    <div className="login-popup-condition">
                        <input type="checkbox" required/>
                        <p>By continuing.I agree to the terms of use & privacy policy.</p>
                    </div>
                    {currState==='Login'?<p >Create a new account? <span onClick={()=>setCurrState("Sign Up")}>Ckick Here</span></p>
                                        :<p >Alredy have an account? <span onClick={()=>setCurrState("Login")}>Login Here</span></p>
                    }
                    
                </form>
        </div>
    )
}

export default LoginPopup;