import React, { useContext, useEffect, useState } from "react";
import { FaCloudUploadAlt } from "react-icons/fa";
import { FaRegUser } from "react-icons/fa";
import { IoBagCheckOutline } from "react-icons/io5";
import { IoMdHeartEmpty } from "react-icons/io";
import { IoIosLogOut } from "react-icons/io";
import { NavLink } from "react-router";
import Button from "@mui/material/Button";
import { MyContext } from "../../App";
import CircularProgress from "@mui/material/CircularProgress";
import { uploadImage } from "../../utils/api";

const AccountSidebar = () => {

    const [previews, setPreviews] = useState([]);
    const [uploading, setUploading] = useState(false);
    const context = useContext(MyContext);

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
        <div className="card bg-white shadow-md rounded-md sticky top-[20px]">
            <div className="w-full !p-5 flex items-center justify-center flex-col">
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
                <h3>{context?.userData?.name}</h3>
                <h6 className="text-[13px] font-[500]">{context?.userData?.email}</h6>
            </div>

            <ul className="list-none !pb-5 bg-[#f1f1f1] myAccountTabs">
                <li className="w-full">
                    <NavLink to={"/my-account"} exact={true} activeClassName="isActive">
                        <Button className=" w-full !py-3 !text-left !px-5 !justify-start  !capitalize !text-[rgba(0,0,0,0.8)] flex !rounded-none items-center gap-2"><FaRegUser className="text-[16px]" />My Profile</Button>
                    </NavLink>
                </li>


                <li className="w-full">
                    <NavLink to={"/my-list"} exact={true} activeClassName="isActive">
                        <Button className=" w-full !py-3 !text-left !px-5 !justify-start  !capitalize !text-[rgba(0,0,0,0.8)] flex !rounded-none items-center gap-2"><IoMdHeartEmpty className="text-[19px]" />My List</Button>
                    </NavLink>
                </li>

                <li className="w-full">
                    <NavLink to={"/my-orders"} exact={true} activeClassName="isActive">
                        <Button className=" w-full !py-3 !text-left !px-5 !justify-start  !capitalize !text-[rgba(0,0,0,0.8)] flex !rounded-none items-center gap-2"><IoBagCheckOutline className="text-[19px]" />My Orders</Button>
                    </NavLink>
                </li>

                <li className="w-full">
                    <Button className=" w-full !py-3 !text-left !px-5 !justify-start  !capitalize !text-[rgba(0,0,0,0.8)] flex !rounded-none items-center gap-2"><IoIosLogOut className="text-[19px]" />Logout</Button>
                </li>
            </ul>
        </div>
    )
}

export default AccountSidebar;