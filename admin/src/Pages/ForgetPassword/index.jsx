import Button from "@mui/material/Button";
import { Link, NavLink } from "react-router-dom";
import { CgLogIn } from "react-icons/cg";
import { FaRegUser } from "react-icons/fa6"
import React, { useContext, useState } from "react";
import TextField from '@mui/material/TextField';
import { IoMdEye } from "react-icons/io";
import { IoMdEyeOff } from "react-icons/io";
import { MyContext } from "../../App";
import { useNavigate } from "react-router-dom";
import CircularProgress from "@mui/material/CircularProgress";
import { postData } from "../../utils/api";
const ForgetPassword = () => {

    const [isPasswordShow, setIsPasswordShow] = useState(false)
    const [isPasswordShow2, setIsPasswordShow2] = useState(false)
    const [isLoading, setIsLoading] = useState(false);
    const [formFields, setFormFields] = useState({
        email: localStorage.getItem("userEmail"),
        newPassword: '',
        confirmPassword: ''
    });

    const context = useContext(MyContext);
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

        // 1. Validate FIRST before starting CircularProgresspassword
        if (formFields.newPassword.trim() === "") {
            context.openAlertBox("error", "Please enter newPassword");
            return;
        }

        if (formFields.confirmPassword.trim() === "") {
            context.openAlertBox("error", "Please enter confirmPassword");
            return;
        }

        if (formFields.confirmPassword.trim() !== formFields.newPassword) {
            context.openAlertBox("error", "NewPassword and ConfirmPassword must be same");
            return;
        }

        // 2. Start loading spinner ONLY after validation passes
        setIsLoading(true);

        postData("/api/user/reset-password", formFields).then((res) => {
            if (res?.error === false) {
                localStorage.removeItem("userEmail")
                context.openAlertBox("success", res?.message);
                history("/login");
            }
            else {
                context.openAlertBox("error", res?.message);
            }
        }
        );

        setIsLoading(false);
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
                <h1 className="text-center text-[35px] font-[800] mt-4">Having Trouble To Sing In ?<br />Reset Your Password</h1>


                <form className="w-full !mt-5" onSubmit={handleSubmit}>
                    <div className="form-group w-full !mb-5 relative">
                        <TextField
                            type={isPasswordShow === false ? 'password' : 'text'}
                            id="confirm_password"
                            label="New Password"
                            variant="outlined"
                            className="w-full"
                            name="newPassword"
                            value={formFields.newPassword}
                            disabled={isLoading === true ? true : false}
                            onChange={onChangeInput} />

                        <Button className="!absolute !top-[10px] right-[10px] z-50 !w-[35px] h-[35px] !min-w-[35px] !rounded-full !text-black" onClick={() => { setIsPasswordShow(!isPasswordShow) }}>
                            {
                                isPasswordShow === false ? <IoMdEye className="text-[20px]" /> : <IoMdEyeOff className="text-[20px]" />
                            }
                        </Button>
                    </div>

                    <div className="form-group w-full relative">
                        <TextField
                            type={isPasswordShow2 === false ? 'password' : 'text'}
                            id="confirm_password"
                            label="Confirm Password"
                            variant="outlined"
                            className="w-full"
                            name="confirmPassword"
                            value={formFields.confirmPassword}
                            disabled={isLoading === true ? true : false}
                            onChange={onChangeInput} />

                        <Button className="!absolute !top-[10px] right-[10px] z-50 !w-[35px] h-[35px] !min-w-[35px] !rounded-full !text-black" onClick={() => { setIsPasswordShow2(!isPasswordShow2) }}>
                            {
                                isPasswordShow2 === false ? <IoMdEye className="text-[20px]" /> : <IoMdEyeOff className="text-[20px]" />
                            }
                        </Button>
                    </div>

                    <div className="flex items-center w-full !mt-5 !mb-3">
                        <Button
                            type="submit"
                            disabled={isLoading}
                            className="btn-blue btn-lg w-full flex gap-3"
                        >
                            {isLoading === true ? (
                                <CircularProgress className="!text-white" size={24} />
                            ) : (
                                'Change Password'
                            )}
                        </Button>
                    </div>
                </form>

                <br />
                <div className="flex items-center justify-center gap-3">
                    <span>Don't want to reset ?</span>
                    <Link to={"forget-password"} className="text-[15px] font-[700] text-blue-500 hover:underline hover:text-gray-500">Sign In</Link>
                </div>
            </div>
        </section>
    )
}
export default ForgetPassword;