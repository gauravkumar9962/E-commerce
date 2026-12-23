import React, { useContext, useState } from "react";
import TextField from '@mui/material/TextField';
import Button from "@mui/material/Button";
import { IoMdEye } from "react-icons/io";
import { IoMdEyeOff } from "react-icons/io";
import { Link, useNavigate } from "react-router-dom";
import { FcGoogle } from "react-icons/fc";
import { MyContext } from "../../App";
import CircularProgress from "@mui/material/CircularProgress";
import { postData } from "../../utils/api";

const Login = () => {
    const [isPasswordShow, setIsPasswordShow] = useState(false)
    const [isLoading, setIsLoading] = useState(false);
    const [formFields, setFormFields] = useState({
        email: '',
        password: ''
    });

    const history = useNavigate();
    const context = useContext(MyContext);

    const forgetPassword = () => {
        if (formFields.email.trim() === "") {
            context.openAlertBox("error", "Please enter email id");
            return;
        }

        localStorage.setItem("userEmail", formFields.email);
        localStorage.setItem("actionTypeF", "forget-password");

        const forgetPasswordPromise = postData("/api/user/forget-password", {
            email: formFields.email,
        }).then((res) => {
            if (res?.error === false) {
                history("/verify");
                return res; // Resolves the promise -> triggers ONLY the success toast
            } else {
                // Rejects the promise -> triggers ONLY the error toast
                throw new Error(res?.message || "User not found");
            }
        });

        context.openAlertBox("promise", "Sending OTP...", {
            promise: forgetPasswordPromise,
            success: `OTP sent to ${formFields.email}`,
            error: ("user not found"), // Displays the exact backend error message
            duration: 2000,
        });
    };

    const onChangeInput = (e) => {
        const { name, value } = e.target;
        setFormFields(() => {
            return {
                ...formFields,
                [name]: value
            }
        })
    }

    const valideValue = Object.values(formFields).every(el => el);

    const handleSubmit = (e) => {
        e.preventDefault();

        // 1. Validate FIRST before starting CircularProgress
        if (formFields.email.trim() === "") {
            context.openAlertBox("error", "Please enter email id");
            return;
        }

        if (formFields.password.trim() === "") {
            context.openAlertBox("error", "Please enter password");
            return;
        }

        // 2. Start loading spinner ONLY after validation passes
        setIsLoading(true);

        postData("/api/user/login", formFields, { withCredentials: true }).then((res) => {
            setIsLoading(false);

            if (res?.isUnverified === true && res?.error !== true){
                localStorage.setItem("userEmail", formFields.email);
                context.openAlertBox("success", res?.message, {duration: 5000});
                setFormFields({
                    email: "",
                    password: ""
                });
                context.setIsLogin(true);
                history("/verify");
            }

            else if (res?.error !== true && res?.data?.accessToken && res?.isUnverified === false) {
                context.openAlertBox("success", res?.message);
                setFormFields({
                    email: "",
                    password: ""
                });

                localStorage.setItem("accessToken", res?.data?.accessToken);
                localStorage.setItem("refreshToken", res?.data?.refreshToken);

                context.setIsLogin(true);
                history("/");
                localStorage.removeItem("actionTypeF");
                localStorage.removeItem("userEmail");
            } else {
                context.openAlertBox("error", res?.message);
            }
        });
    };


    return (
        <section className="section !py-10">
            <div className="container">
                <div className="card shadow-md w-[500px] !m-auto rounded-md bg-white !p-5 !px-10">
                    <h3 className="text-center text-[20px]">Login</h3>

                    <form className="w-full !mt-5" onSubmit={handleSubmit}>
                        <div className="form-group w-full !mb-5">
                            <TextField
                                type="email"
                                id="email"
                                label="Enter Email"
                                variant="outlined"
                                className="w-full"
                                name="email"
                                value={formFields.email}
                                disabled={isLoading === true ? true : false}
                                onChange={onChangeInput} />
                        </div>

                        <div className="form-group w-full relative">
                            <TextField
                                type={isPasswordShow === false ? 'password' : 'text'}
                                id="password"
                                label="Enter Password"
                                variant="outlined"
                                className="w-full"
                                name="password"
                                value={formFields.password}
                                disabled={isLoading === true ? true : false}
                                onChange={onChangeInput} />

                            {/* Add type="button" so clicking the eye icon doesn't submit the form */}
                            <Button
                                type="button"
                                className="!absolute !top-[10px] right-[10px] z-50 !w-[35px] h-[35px] !min-w-[35px] !rounded-full !text-black"
                                onClick={() => setIsPasswordShow(!isPasswordShow)}
                            >
                                {isPasswordShow === false ? <IoMdEye className="text-[20px]" /> : <IoMdEyeOff className="text-[20px]" />}
                            </Button>

                        </div>
                        <a className="link cursor-pointer text-[14px] font-[600]" onClick={forgetPassword}>Forget Password</a>

                        {/* Disable only while isLoading is true */}
                        <div className="flex items-center w-full !mt-5 !mb-3">
                            <Button
                                type="submit"
                                disabled={isLoading}
                                className="btn-org btn-lg w-full flex gap-3"
                            >
                                {isLoading === true ? (
                                    <CircularProgress className="!text-white" size={24} />
                                ) : (
                                    'Continue'
                                )}
                            </Button>
                        </div>


                        <p className="text-center">Not Registered? <Link className="link text-[14px] text-[#ff5252] font-[600]" to='/register'>Sign Up</Link></p>

                        <p className="text-center font-[400]">Or continue with social account</p>

                        <Button className="flex gap-3 w-full !bg-[#f1f1f1] !text-black btn-lg"><FcGoogle className="text-[20px]" />Login with Google</Button>
                    </form>
                </div>
            </div>
        </section>
    )
}

export default Login;