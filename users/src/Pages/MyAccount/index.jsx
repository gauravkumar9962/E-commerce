import Button from "@mui/material/Button";
import React, { useContext, useEffect, useState } from "react";
import TextField from '@mui/material/TextField';
import AccountSidebar from "../../component/AccountSidebar";
import { MyContext } from "../../App";
import { useNavigate } from "react-router-dom";
import { editData, postData } from "../../utils/api";
import CircularProgress from "@mui/material/CircularProgress";
import { IoMdEye, IoMdEyeOff } from "react-icons/io";
import { PhoneInput } from 'react-international-phone';
import 'react-international-phone/style.css';

const getBrowserCountry = () => {
    const locale = navigator.language || 'en-IN'; // e.g., "ja-JP" or "en-US"
    const parts = locale.split('-');
    return parts.length > 1 ? parts[1].toLowerCase() : 'us';
};

const MyAccount = () => {

    const context = useContext(MyContext);
    const history = useNavigate();
    const [isPasswordShow, setIsPasswordShow] = useState(false)
    const [isPasswordShow2, setIsPasswordShow2] = useState(false)
    const [isPasswordShow3, setIsPasswordShow3] = useState(false)
    const [phone, setPhone] = useState('');
    const token = localStorage.getItem("accessToken");
    const [userId, setUserId] = useState("");
    const [isLoading, setIsLoading] = useState(false);
    const [isLoading2, setIsLoading2] = useState(false);
    const [formFields, setFormFields] = useState({
        name: '',
        email: '',
        mobile: '',
    });
    const [formFields2, setFormFields2] = useState({
        email: '',
        oldPassword: '',
        newPassword: '',
        confirmPassword: '',
    });

    useEffect(() => {
        if (!token || token === null || token === undefined) {

            context.openAlertBox("error", "You haven't login")
            history("/login");
        }
    }, [token])

    useEffect(() => {
        if (context?.userData?._id !== "" && context?.userData?._id !== undefined) {
            setUserId(context?.userData?._id);
            setFormFields({
                name: context?.userData?.name || '',
                email: context?.userData?.email || '',
                mobile: context?.userData?.mobile || ''
            });
            setFormFields2((prev) => ({
                ...prev,
                email: context?.userData?.email || '',
            }));
            const Ph = `${context?.userData?.mobile}`;
            setPhone(Ph);
        }
    }, [context?.userData])

    const onChangeInput = (e) => {
        const { name, value } = e.target;
        setFormFields(() => {
            return {
                ...formFields,
                [name]: value
            }
        })
        setFormFields2(() => {
            return {
                ...formFields2,
                [name]: value
            }
        })
    }

    const handleSubmit = (e) => {
        e.preventDefault();

        // Validate name first
        if (formFields.name.trim() === "") {
            context.openAlertBox("error", "Please enter your full name");
            return;
        }

        const existingMobile = String(context?.userData?.mobile || "").trim();
        const currentMobile = String(formFields.mobile || "").trim();

        // Case 1: User ALREADY had a phone number saved, and cleared the box
        // Keep their existing number so it isn't wiped from the database
        const isEmptyPhone = currentMobile === "" || currentMobile === "+";

        if (existingMobile !== "" && isEmptyPhone) {
            context.openAlertBox("error", "Phone number cannot be empty. Keeping your saved number.");
            setPhone(existingMobile);
            setFormFields((prev) => ({ ...prev, mobile: existingMobile }));
            return;
        }
        // Build payload: omit 'mobile' if user never had one and left it empty
        const payload = {
            name: formFields.name.trim(),
            email: formFields.email,
        };

        if (!isEmptyPhone) {
            payload.mobile = currentMobile;
        }

        setIsLoading(true);

        editData(`/api/user/${userId}`, payload, { withCredentials: true }).then((res) => {
            setIsLoading(false);

            if (res?.error !== true) {
                context.openAlertBox("success", res?.data?.message || "Profile updated successfully");
            } else {
                context.openAlertBox("error", res?.data?.message || "Something went wrong");
            }
        });
    };


    const handleSubmitChangePassword = (e) => {
        e.preventDefault();

        // 1. Validate FIRST before starting CircularProgress
        if (formFields2.oldPassword.trim() === "") {
            context.openAlertBox("error", "Please enter oldPassword");
            return;
        }
        if (formFields2.newPassword.trim() === "") {
            context.openAlertBox("error", "Please enter newPassword");
            return;
        }
        if (formFields2.confirmPassword.trim() === "") {
            context.openAlertBox("error", "Please enter confirmPassword");
            return;
        }
        if (formFields2.confirmPassword.trim() !== formFields2.newPassword) {
            context.openAlertBox("error", "NewPassword and ConfirmPassword must be same");
            return;
        }

        // 2. Start loading spinner ONLY after validation passes
        setIsLoading2(true);

        postData(`/api/user/user-reset-password`, formFields2, { withCredentials: true }).then((res) => {
            setIsLoading2(false);

            if (res?.error !== true) {
                context.openAlertBox("success", res?.message);

            } else {
                context.openAlertBox("error", res?.message);
            }
        });
    };

    return (
        <section className="py-10! w-full">
            <div className="container flex gap-5">
                <div className="col1 w-[20%]">
                    <AccountSidebar />
                </div>
                <div className="col2 w-[50%]">
                    <div className="card bg-white !p-5 shadow-md rounded-md mb-10!">
                        <h2 className="pb-3!">My Profile</h2>
                        <hr />

                        <form className="!mt-5" onSubmit={handleSubmit}>
                            <div className="flex items-center gap-5">
                                <div className="w-[50%]">
                                    <TextField
                                        type="name"
                                        id="name"
                                        label="Full Name"
                                        variant="outlined"
                                        size="small"
                                        className="w-full"
                                        name="name"
                                        value={formFields.name}
                                        disabled={isLoading === true ? true : false}
                                        onChange={onChangeInput} />
                                </div>

                                <div className="w-[50%]">
                                    <TextField
                                        type="email"
                                        id="email"
                                        label="Email"
                                        variant="outlined"
                                        size="small"
                                        className="w-full"
                                        name="email"
                                        value={formFields.email}
                                        disabled={true}
                                        onChange={onChangeInput} />
                                </div>
                            </div>

                            <div className="flex items-center gap-5 !mt-5">
                                <div className="w-[100%]">
                                    <PhoneInput
                                        defaultCountry={getBrowserCountry()}
                                        value={phone}
                                        disabled={isLoading === true ? true : false}
                                        onChange={(phone) => {
                                            setFormFields((prev) => ({
                                                ...prev,
                                                mobile: phone,
                                            }));
                                        }}
                                    />
                                </div>
                            </div>

                            <br />

                            <div className="flex items-center w-full !mt-5 !mb-3">
                                <Button
                                    type="submit"
                                    disabled={isLoading}
                                    className="btn-org btn-lg w-full flex gap-3"
                                >
                                    {isLoading === true ? (
                                        <CircularProgress className="!text-white" size={24} />
                                    ) : (
                                        'Update Profile'
                                    )}
                                </Button>
                            </div>
                        </form>
                    </div>


                    <div className="card bg-white !p-5 shadow-md rounded-md">
                        <h2 className="pb-3!">Change Password</h2>
                        <hr />

                        <form className="w-full mt-5!" onSubmit={handleSubmitChangePassword}>
                            <div className="form-group w-full mb-5! relative">
                                <TextField
                                    type={isPasswordShow === false ? 'password' : 'text'}
                                    id="oldPassword"
                                    label="old Password"
                                    variant="outlined"
                                    size="small"
                                    className="w-full"
                                    name="oldPassword"
                                    value={formFields2.oldPassword}
                                    disabled={isLoading2 === true ? true : false}
                                    onChange={onChangeInput} />

                                <Button type="button" className="!absolute !top-[3px] right-[10px] z-50 !w-[35px] h-[35px] !min-w-[35px] !rounded-full !text-black" onClick={() => { setIsPasswordShow(!isPasswordShow) }}>
                                    {
                                        isPasswordShow === false ? <IoMdEye className="text-[20px]" /> : <IoMdEyeOff className="text-[20px]" />
                                    }
                                </Button>
                            </div>

                            <div className="form-group w-full relative mb-5!">
                                <TextField
                                    type={isPasswordShow2 === false ? 'password' : 'text'}
                                    id="newPassword"
                                    label="New Password"
                                    variant="outlined"
                                    className="w-full"
                                    size="small"
                                    name="newPassword"
                                    value={formFields2.newPassword}
                                    disabled={isLoading2 === true ? true : false}
                                    onChange={onChangeInput} />

                                <Button type="button" className="!absolute !top-[3px] right-[10px] z-50 !w-[35px] h-[35px] !min-w-[35px] !rounded-full !text-black" onClick={() => { setIsPasswordShow2(!isPasswordShow2) }}>
                                    {
                                        isPasswordShow2 === false ? <IoMdEye className="text-[20px]" /> : <IoMdEyeOff className="text-[20px]" />
                                    }
                                </Button>
                            </div>

                            <div className="form-group w-full relative">
                                <TextField
                                    type={isPasswordShow3 === false ? 'password' : 'text'}
                                    id="confirmPassword"
                                    label="Confirm Password"
                                    variant="outlined"
                                    size="small"
                                    className="w-full"
                                    name="confirmPassword"
                                    value={formFields2.confirmPassword}
                                    disabled={isLoading2 === true ? true : false}
                                    onChange={onChangeInput} />

                                <Button type="button" className="!absolute !top-[3px] right-[10px] z-50 !w-[35px] h-[35px] !min-w-[35px] !rounded-full !text-black" onClick={() => { setIsPasswordShow3(!isPasswordShow3) }}>
                                    {
                                        isPasswordShow3 === false ? <IoMdEye className="text-[20px]" /> : <IoMdEyeOff className="text-[20px]" />
                                    }
                                </Button>
                            </div>

                            <div className="flex items-center w-full !mt-5 !mb-3">
                                <Button
                                    type="submit"
                                    disabled={isLoading2}
                                    className="btn-org btn-lg w-full flex gap-3"
                                >
                                    {isLoading2 === true ? (
                                        <CircularProgress className="!text-white" size={24} />
                                    ) : (
                                        'Change Password'
                                    )}
                                </Button>
                            </div>
                        </form>
                    </div>


                </div>
            </div>
        </section>
    )
}
export default MyAccount;