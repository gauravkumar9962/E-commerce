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
    const [isLoading, setIsLoading] = useState(false);
    const [isPasswordShow, setIsPasswordShow] = useState(false)
    const [formFields, setFormFields] = useState({
        email: '',
        password: ''
    });

    const context = useContext(MyContext);
    const history = useNavigate();

    const forgetPassword = () => {

        if (formFields.email === "") {
            context.openAlertBox("error", "Please enter email id");
            return false;
        } else {

            localStorage.setItem("userEmail", formFields.email);

            localStorage.setItem("actionTypeF", 'forget-password');

            const forgetPasswordPromise = postData("/api/user/forget-password", {
                email: formFields.email,
            }).then((res) => {
                if (res?.error === false) {
                    history("/verify");

                } else {
                    context.openAlertBox("error", res?.message);
                }
            });
            context.openAlertBox("promise", "Sending OTP...", {
                promise: forgetPasswordPromise,
                success: `OTP sent to ${formFields.email}`,
                duration: 2000,
            });
        }

    }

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

            if (res?.error !== true) {
                context.openAlertBox("success", res?.message);
                setFormFields({
                    email: "",
                    password: ""
                });

                localStorage.setItem("accessToken", res?.data?.accessToken);
                localStorage.setItem("refreshToken", res?.data?.refreshToken);

                context.setIsLogin(true);
                history("/");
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