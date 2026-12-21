import React, { useContext, useState } from "react";
import TextField from '@mui/material/TextField';
import Button from "@mui/material/Button";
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
            if(res?.error===false){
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
        <section className="section !py-10">
            <div className="container">
                <div className="card shadow-md w-[500px] !m-auto rounded-md bg-white !p-5 !px-10">
                    <h3 className="text-center text-[20px]">Forget Password</h3>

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
                                className="btn-org btn-lg w-full flex gap-3"
                            >
                                {isLoading === true ? (
                                    <CircularProgress className="!text-white" size={24} />
                                ) : (
                                    'Change Password'
                                )}
                            </Button>
                        </div>
                    </form>
                </div>
            </div>
        </section>
    )
}

export default ForgetPassword;