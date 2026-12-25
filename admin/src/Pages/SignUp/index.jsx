import Button from "@mui/material/Button";
import React from "react";
import { Link, NavLink } from "react-router-dom";
import { CgLogIn } from "react-icons/cg";
import { FaRegUser } from "react-icons/fa6"
import { FcGoogle } from "react-icons/fc";
import { BsFacebook } from "react-icons/bs";
import TextField from '@mui/material/TextField';
import { IoMdEye } from "react-icons/io";
import { IoMdEyeOff } from "react-icons/io";
import { useState } from "react";
import { useContext } from "react";
import { MyContext } from "../../App";
import { useNavigate } from "react-router-dom";
import { postData } from "../../utils/api";
import CircularProgress from "@mui/material/CircularProgress";

const SignUp = () => {

    const [loadingGoogle, setLoadingGoogle] = React.useState(false);
    const [loadingFacebook, setLoadingFacebook] = React.useState(false);
    const [isPasswordShow, setIsPasswordShow] = useState(false)
    const [isLoading, setIsLoading] = useState(false);
    const [formFields, setFormFields] = useState({
        name: "",
        email: "",
        password: ""
    })

    const context = useContext(MyContext)
    const history = useNavigate();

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

        // 1. Validate FIRST (isLoading is still false, so CircularProgress won't run)
        if (formFields.name.trim() === "") {
            context.openAlertBox("error", "Please enter full name");
            return;
        }

        if (formFields.email.trim() === "") {
            context.openAlertBox("error", "Please enter email id");
            return;
        }

        if (formFields.password.trim() === "") {
            context.openAlertBox("error", "Please enter password");
            return;
        }

        // 2. Start CircularProgress ONLY after validation succeeds
        setIsLoading(true);

        postData("/api/user/register", formFields).then((res) => {
            setIsLoading(false);

            if (res?.error !== true) {
                context.openAlertBox("success", res?.message);
                localStorage.setItem("userEmail", formFields.email);
                localStorage.setItem("actionTypeR", 'register');
                setFormFields({
                    name: "",
                    email: "",
                    password: ""
                });
                history("/verify-account");
                localStorage.removeItem("actionTypeF");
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

            <div className="loginBox card w-[35%] mx-auto mt-20 relative z-10">
                <div className="text-center">
                    <img src="/login.png" className="w-[130px] m-auto" />
                </div>
                <h1 className="text-center text-[35px] font-[800] mt-4">Join Us Today! Get Special<br />benefit and stay up-to-date</h1>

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
                        sign in with google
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
                        sign in with facebook
                    </Button>
                </div>

                <br />

                <div className="w-full flex items-center justify-center gap-3">
                    <span className="flex items-center w-[100px] h-[1px] bg-[rgba(0,0,0,0.4)]"></span>
                    <span className="text-[15px] font-[500]">Or Sign in With Your Email</span>
                    <span className="flex items-center w-[100px] h-[1px] bg-[rgba(0,0,0,0.4)]"></span>
                </div>

                <br />

                {/* <div className="w-full px-8" onSubmit={handleSubmit}>
                    <TextField
                        type="name"
                        id="name"
                        name="name"
                        label="Enter Name"
                        value={formFields.name}
                        variant="outlined"
                        className="w-full"
                        disabled={isLoading === true ? true : false}
                        onChange={onChangeInput} />

                    <TextField
                        type="email"
                        id="email"
                        name="email"
                        label="Enter Email"
                        value={formFields.email}
                        variant="outlined"
                        className="w-full"
                        disabled={isLoading === true ? true : false}
                        onChange={onChangeInput} />

                    <FormControl sx={{ mt: 2, width: '100%' }} variant="outlined">
                        <InputLabel htmlFor={`${emailPasswordId}-input`}>Password</InputLabel>
                        <OutlinedInput
                            id={`${emailPasswordId}-input`}
                            type={showPassword ? 'text' : 'password'}
                            endAdornment={
                                <InputAdornment position="end">
                                    <IconButton
                                        aria-label={
                                            showPassword ? 'hide the password' : 'display the password'
                                        }
                                        onClick={handleClickShowPassword}
                                        onMouseDown={handleMouseDownPassword}
                                        onMouseUp={handleMouseUpPassword}
                                        edge="end"
                                    >
                                        {showPassword ? <IoMdEyeOff /> : <IoMdEye />}
                                    </IconButton>
                                </InputAdornment>
                            }
                            label="Password"
                        />
                    </FormControl>
                </div> */}

                <form className="w-full !mt-5" onSubmit={handleSubmit}>
                    <div className="form-group w-full !mb-5">
                        <TextField
                            type="name"
                            id="name"
                            name="name"
                            label="Enter Name"
                            value={formFields.name}
                            variant="outlined"
                            className="w-full"
                            disabled={isLoading === true ? true : false}
                            onChange={onChangeInput}
                        />
                    </div>

                    <div className="form-group w-full !mb-5">
                        <TextField
                            type="email"
                            id="email"
                            name="email"
                            label="Enter Email"
                            value={formFields.email}
                            variant="outlined"
                            className="w-full"
                            disabled={isLoading === true ? true : false}
                            onChange={onChangeInput}
                        />
                    </div>

                    <div className="form-group w-full relative">
                        <TextField
                            type={isPasswordShow === false ? 'password' : 'text'}
                            id="password"
                            name="password"
                            label="Enter Password"
                            value={formFields.password}
                            variant="outlined"
                            className="w-full"
                            disabled={isLoading === true ? true : false}
                            onChange={onChangeInput}
                        />

                        <Button
                            type="button"
                            className="!absolute !top-[10px] right-[10px] z-50 !w-[35px] h-[35px] !min-w-[35px] !rounded-full !text-black"
                            onClick={() => setIsPasswordShow(!isPasswordShow)}
                        >
                            {isPasswordShow === false ? <IoMdEye className="text-[20px]" /> : <IoMdEyeOff className="text-[20px]" />}
                        </Button>

                    </div>


                    <p className="text-center">Already have an Account? <Link className="link text-[14px] text-[#ff5252] font-[600]" to='/login'>Login</Link></p>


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
                </form>
            </div>
        </section>
    )
}
export default SignUp;