import Button from "@mui/material/Button";
import React, { useContext, useEffect, useState } from "react";
import TextField from '@mui/material/TextField';
import AccountSidebar from "../../component/AccountSidebar";
import { MyContext } from "../../App";
import { useNavigate } from "react-router-dom";
import { editData } from "../../utils/api";
import CircularProgress from "@mui/material/CircularProgress";

const MyAccount = () => {

    const context = useContext(MyContext);
    const history = useNavigate();
    const token = localStorage.getItem("accessToken");
    const [userId, setUserId] = useState("");
    const [isLoading, setIsLoading] = useState(false);
    const [formFields, setFormFields] = useState({
        name: '',
        email: '',
        mobile: '',
    });

    useEffect(() => {
        if (token === null && token === "undefined") {
            context.openAlertBox("error", "You haven't login")
            history("/login");
        }
    }, [context?.isLogin])

    useEffect(() => {
        if (context?.userData?._id !== "" && context?.userData?._id !== undefined) {
            setUserId(context?.userData?._id);
            setFormFields({
                name: context?.userData?.name,
                email: context?.userData?.email,
                mobile: context?.userData?.mobile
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
    }

    const handleSubmit = (e) => {
        e.preventDefault();

        // 1. Validate FIRST before starting CircularProgress

        // 2. Start loading spinner ONLY after validation passes
        setIsLoading(true);

        editData(`/api/user/${userId}`, formFields, { withCredentials: true }).then((res) => {
            setIsLoading(false);

            if (res?.error !== true) {
                context.openAlertBox("success", res?.data?.message);

            } else {
                context.openAlertBox("error", res?.data?.message);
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
                    <div className="card bg-white !p-5 shadow-md rounded-md">
                        <h2 className="!pb-3">My Profile</h2>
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
                                    <TextField
                                        type="mobile"
                                        id="mobile"
                                        label="Phone No.."
                                        variant="outlined"
                                        size="small"
                                        className="w-full"
                                        name="mobile"
                                        value={formFields.mobile}
                                        disabled={isLoading === true ? true : false}
                                        onChange={onChangeInput} />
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
                </div>
            </div>
        </section>
    )
}
export default MyAccount;