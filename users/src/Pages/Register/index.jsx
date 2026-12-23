import React, { useContext, useState } from "react";
import TextField from '@mui/material/TextField';
import Button from "@mui/material/Button";
import { IoMdEye } from "react-icons/io";
import { IoMdEyeOff } from "react-icons/io";
import { Link } from "react-router-dom";
import { FcGoogle } from "react-icons/fc";
import { postData } from "../../utils/api";
import { MyContext } from "../../App";
import CircularProgress from "@mui/material/CircularProgress";
import { useNavigate } from "react-router-dom";

const Register = () => {

    const [isLoading, setIsLoading] = useState(false);
    const [isPasswordShow, setIsPasswordShow] = useState(false)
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
                localStorage.removeItem("actionTypeF");
                localStorage.setItem("actionTypeR", 'register');
                setFormFields({
                    name: "",
                    email: "",
                    password: ""
                });
                history("/verify");
            } else {
                context.openAlertBox("error", res?.message);
            }
        });
    };


    return (
        <section className="section !py-10">
            <div className="container">
                <div className="card shadow-md w-[500px] !m-auto rounded-md bg-white !p-5 !px-10">
                    <h3 className="text-center text-[20px]">Sign Up</h3>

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


                        <p className="text-center">Already have an Account? <Link className="link text-[14px] text-[#ff5252] font-[600]" to='/login'>Login</Link></p>

                        <p className="text-center font-[400]">Or continue with social account</p>

                        <Button className="flex gap-3 w-full !bg-[#f1f1f1] !text-black btn-lg"><FcGoogle className="text-[20px]" />Login with Google</Button>
                    </form>
                </div>
            </div>
        </section>
    )
}

export default Register;