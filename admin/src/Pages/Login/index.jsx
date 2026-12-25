import Button from "@mui/material/Button";
import React from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { CgLogIn } from "react-icons/cg";
import { FaRegUser } from "react-icons/fa6"
import { FcGoogle } from "react-icons/fc";
import { BsFacebook } from "react-icons/bs";
import TextField from '@mui/material/TextField';
import { IoMdEye } from "react-icons/io";
import { IoMdEyeOff } from "react-icons/io";
import { useContext, useState } from "react";
import { MyContext } from "../../App";
import CircularProgress from "@mui/material/CircularProgress";
import { postData } from "../../utils/api";

const Login = () => {

    const [loadingGoogle, setLoadingGoogle] = React.useState(false);
    const [loadingFacebook, setLoadingFacebook] = React.useState(false);
    const [isPasswordShow, setIsPasswordShow] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [formFields, setFormFields] = useState({
        email: '',
        password: ''
    });

    const context = useContext(MyContext);
    const history = useNavigate();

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
                history("/verify-account");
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

            if (res?.isUnverified === true && res?.error !== true) {
                localStorage.setItem("userEmail", formFields.email);
                context.openAlertBox("success", res?.message, { duration: 5000 });
                setFormFields({
                    email: "",
                    password: ""
                });
                context.setIsLogin(true);
                history("/verify-account");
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

    function handleClickGoogle() {
        setLoadingGoogle(true);
    }

    function handleClickFacebook() {
        setLoadingFacebook(true);
    }

    const emailPasswordId = React.useId();
    const [showPassword, setShowPassword] = React.useState(false);

    const handleClickShowPassword = () => setShowPassword((show) => !show);

    const handleMouseDownPassword = (event) => {
        event.preventDefault();
    };

    const handleMouseUpPassword = (event) => {
        event.preventDefault();
    };

    return (
        <section className="w-full h-full fixed bg-white">
            <header className="w-full fixed top-0 left-0 px-4 py-3 flex items-center justify-between z-50">
                <Link to={"/"}>
                    <div className="container h-[70px]">
                        <img src="/header.png" className="w-[100px]" />
                    </div>
                </Link>

                <div className="flex items-center gap-2">
                    <NavLink to={"/login"} exact={true} activeClassName={"isActive"}>
                        <Button className="rounded-full! text-[13px]! px-3! bg-[#dcdcdc]! flex gap-2">
                            <CgLogIn className="text-[15px]" />Login
                        </Button>
                    </NavLink>
                    <NavLink to={"/sign-up"} exact={true} activeClassName={"isActive"}>
                        <Button className="rounded-full! text-[13px]! px-3! bg-[#fff]! flex gap-2">
                            <FaRegUser className="text-[12px]" />Sign In
                        </Button>
                    </NavLink>
                </div>
            </header>
            <img src="/login.jpg" className="w-full fixed bottom-0 left-0 opacity-10 pointer-events-none" />

            <div className="loginBox card w-[35%] h-[300px] mx-auto mt-20 z-10">
                <div className="text-center">
                    <img src="/login.png" className="w-[130px] m-auto" />
                </div>
                <h1 className="text-center text-[35px] font-[800] mt-4">Welcome Back!<br />Login in with your credential</h1>

                <div className="flex items-center justify-center w-full mt-5 gap-3">
                    <Button
                        size="small"
                        onClick={handleClickGoogle}
                        loading={loadingGoogle}
                        startIcon={<FcGoogle />}
                        loadingPosition="start"
                        variant="outlined"
                        className="text-[15px]! py-2! capitalize! px-5! text-[rgba(0,0,0,0.8)]!"
                    >
                        Login in with google
                    </Button>

                    <Button
                        size="small"
                        onClick={handleClickFacebook}
                        loading={loadingFacebook}
                        startIcon={<BsFacebook />}
                        loadingPosition="start"
                        variant="outlined"
                        className="text-[15px]! py-2! capitalize! px-5! text-[rgba(0,0,0,0.8)]!"
                    >
                        Login in with facebook
                    </Button>
                </div>

                <br />

                <div className="w-full flex items-center justify-center gap-3">
                    <span className="flex items-center w-[100px] h-[1px] bg-[rgba(0,0,0,0.4)]"></span>
                    <span className="text-[15px] font-[500]">Or Login in With Your Email</span>
                    <span className="flex items-center w-[100px] h-[1px] bg-[rgba(0,0,0,0.4)]"></span>
                </div>

                <br />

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
                    <a className="link cursor-pointer text-[14px] font-[600] hover:text-red-400" onClick={forgetPassword}>Forget Password</a>

                    {/* Disable only while isLoading is true */}
                    <div className="flex items-center w-full !mt-5 !mb-3">
                        <Button
                            type="submit"
                            disabled={isLoading}
                            className="btn-blue btn-lg w-full flex gap-3"
                        >
                            {isLoading === true ? (
                                <CircularProgress className="!text-white" size={24} />
                            ) : (
                                'Continue'
                            )}
                        </Button>
                    </div>


                    <p className="text-center">Not Registered? <Link className="link text-[14px] text-[#ff5252] font-[600]" to='/sign-up'>Sign Up</Link></p>

                </form>
            </div>
        </section>
    )
}
export default Login;