import Button from "@mui/material/Button";
import React, { useContext, useEffect, useState } from "react";
import TextField from '@mui/material/TextField';
import { MyContext } from "../../App";
import { uploadImage } from "../../utils/api.js";
import { editData, postData, fetchDataFromApi } from "../../utils/api";
import CircularProgress from "@mui/material/CircularProgress";
import { IoMdEye, IoMdEyeOff } from "react-icons/io";
import { useNavigate } from "react-router-dom";
import { FaCloudUploadAlt } from "react-icons/fa";
import { PhoneInput } from 'react-international-phone';
import 'react-international-phone/style.css';
import { VscAddSmall } from "react-icons/vsc";
import Radio from "@mui/material/Radio";

const getBrowserCountry = () => {
    const locale = navigator.language || 'en-IN'; // e.g., "ja-JP" or "en-US"
    const parts = locale.split('-');
    return parts.length > 1 ? parts[1].toLowerCase() : 'us';
};

const label = { slotProps: { input: { 'aria-label': 'Checkbox demo' } } };

const Profile = () => {

    const [previews, setPreviews] = useState([]);
    const [uploading, setUploading] = useState(false);
    const context = useContext(MyContext);
    const history = useNavigate();
    const [isPasswordShow, setIsPasswordShow] = useState(false)
    const [address, setAddress] = useState([]);
    const [isPasswordShow2, setIsPasswordShow2] = useState(false)
    const [isPasswordShow3, setIsPasswordShow3] = useState(false)
    const token = localStorage.getItem("accessToken");
    const [userId, setUserId] = useState("");
    const [isLoading, setIsLoading] = useState(false);
    const [isLoading2, setIsLoading2] = useState(false);
    const [phone, setPhone] = useState('');
    const [selectedValue, setSelectedValue] = useState('');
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

    const handleChange = (event) => {
        setSelectedValue(event.target.value);
    }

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
            fetchDataFromApi(`/api/address/get?userId=${context?.userData?._id}`).then((res) => {
                setAddress(res?.address || []);
                if (res?.address?.length > 0) {
                    setSelectedValue(res.address[0]._id); // selects the first address by default
                }
            })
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

    useEffect(() => {
        const userAvatar = [];
        if (context?.userData?.avatar !== "" && context?.userData?.avatar !== undefined) {
            userAvatar.push(context?.userData?.avatar);
            setPreviews(userAvatar);
        }
    }, [context?.userData])

    let selectedImages = [];

    const formdata = new FormData();

    const onChangeFile = async (e, apiEndPoint) => {
        try {
            setPreviews([]);
            const files = e.target.files;
            setUploading(true);

            for (var i = 0; i < files.length; i++) {
                if (files[i] && (
                    files[i].type === "image/jpeg" ||
                    files[i].type === "image/jpg" ||
                    files[i].type === "image/png" ||
                    files[i].type === "image/webp"
                )) {

                    const file = files[i];
                    selectedImages.push(file);
                    formdata.append(`avatar`, file);

                    uploadImage("/api/user/user-avatar", formdata).then((res) => {
                        setUploading(false);
                        context.openAlertBox("success", "Profile Image Uploaded");
                        let avatar = [];
                        avatar.push(res?.data?.avatar);
                        setPreviews(avatar);
                    })

                }
                else {
                    context.openAlertBox("error", "Only JPEG, JPG, PNG and WEBP images allowed");
                    setUploading(false);
                    return false;
                }
            }
        } catch (error) {
            console.log(error);
        }
    }

    return (
        <>
            <div className="card bg-white w-[70%] shadow-md rounded-md px-5! pb-5!">
                <h2 className="text-[18px] font-[600] pt-5!">User Profile</h2>

                <br />

                <div className="flex items-center justify-center">
                    <div className="w-[110px] h-[110px] rounded-full overflow-hidden !mb-4 relative group flex items-center justify-center bg-gray-200 border border-black">

                        {
                            uploading === true ? <CircularProgress color="inherit" /> :

                                <>
                                    {
                                        previews?.length !== 0 ? previews?.map((img, index) => {
                                            return (
                                                <img src={img}
                                                    key={index}
                                                    className="w-full h-full object-cover" />
                                            )
                                        }) :
                                            <img src={"/user.png"}
                                                className="w-full h-full object-cover"
                                            />
                                    }
                                </>
                        }


                        <div className="overlay w-[100%] h-[100%] absolute top-0 left-0 z-50 bg-[rgba(0,0,0,0.7)] flex items-center justify-center opacity-0 transition-all group-hover:opacity-100"><FaCloudUploadAlt className="text-white text-[32px]" />
                            <input
                                type="file"
                                className="absolute top-0 left-0 w-full h-full opacity-0 cursor-pointer"
                                accept="image/*"
                                onChange={(e) =>
                                    onChangeFile(e, "/api/user/user-avatar")
                                }
                                name="avatar"
                            />
                        </div>
                    </div>
                    <div className="flex flex-col items-center justify-center ml-20!">
                        <span className="font-[600]">
                            {context?.userData?.name}
                        </span>
                        <span className="text-[15px]">
                            {context?.userData?.email}
                        </span>
                    </div>
                </div>
                <div className="flex items-center justify-center mr-75! mt-0! font-[600]">
                    Profile Photo
                </div>

                <br />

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

                    <div className="flex items-center rounded-full justify-center p-5! border border-dashed border-[rgba(0,0,0,0.2)]  bg-[#f1faff] hover:bg-[#e7f3f9] cursor-pointer" onClick={() => context.setIsOpenFullScreenPanel({
                        open: true,
                        model: 'Add New Address'
                    })}>
                        <span className="text-[14px] font-[500] flex items-center gap-3">
                            <VscAddSmall />Add Address
                        </span>
                    </div>

                    <div className="flex gap-2  flex-col mt-4">
                        {
                            address?.length > 0 && address?.map((item, index) => {
                                const isSelected = selectedValue === item?._id;
                                return (
                                    <>
                                        <label className="addressBox w-full flex items-center p-3! rounded-md cursor-pointer border border-dashed border-[rgba(0,0,0,0.2)]  bg-[#f1faff] gap-5">
                                            <div className="flex items-center justify-start">
                                                <Radio {...label}
                                                    name="address"
                                                    checked={isSelected}
                                                    value={item?._id}
                                                    onChange={handleChange} />
                                            </div>
                                            <div className="flex gap-10 flex items-center justify-center">
                                                <span className="mr-6!"><p className="font-[500]">Address:</p><p className="text-[15px]">{item?.address_line1}</p></span>
                                                <span className="mr-6!"><p className="font-[500]">City:</p><p className="text-[15px]">{item?.city}</p></span>
                                                <span className="mr-6!"><p className="font-[500]">State:</p><p className="text-[15px]">{item?.state}</p></span>
                                                <span className="mr-6!"><p className="font-[500]">Pin Code:</p><p className="text-[15px]">{item?.pincode}</p></span>
                                                <span className="mr-6!"><p className="font-[500]">Country:</p><p className="text-[15px]">{item?.country}</p></span>
                                            </div>
                                        </label>
                                    </>
                                )
                            })
                        }
                    </div>

                    <br />

                    <div className="flex items-center w-full !mt-5 !mb-3">
                        <Button
                            type="submit"
                            disabled={isLoading}
                            className="btn-blue btn-lg w-full! flex gap-3"
                        >
                            {isLoading === true ? (
                                <CircularProgress className="text-white!" size={24} />
                            ) : (
                                'Update Profile'
                            )}
                        </Button>
                    </div>
                </form>
            </div>

            <br />

            <div className="card bg-white !p-5 w-[70%] shadow-md rounded-md">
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
                            className="btn-blue btn-lg w-full flex gap-3"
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
        </>


    )
}

export default Profile;