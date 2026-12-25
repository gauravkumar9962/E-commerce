import React from "react";
import Button from "@mui/material/Button";
import { PhoneInput } from 'react-international-phone';
import 'react-international-phone/style.css';
import { useState } from "react";
import Select from '@mui/material/Select';
import MenuItem from '@mui/material/MenuItem';
import { postData } from "../../utils/api";
import { useContext } from "react";
import { MyContext } from "../../App";

const getBrowserCountry = () => {
    const locale = navigator.language || 'en-IN'; // e.g., "ja-JP" or "en-US"
    const parts = locale.split('-');
    return parts.length > 1 ? parts[1].toLowerCase() : 'us';
};

const AddAddress = () => {

    const [isLoading, setIsLoading] = useState(false);
    const [phone, setPhone] = useState('');
    const context = useContext(MyContext);
    const noLabelId = React.useId();
    const [status, setStatus] = React.useState('');
    const [formFields, setFormFields] = useState({
        address_line1: '',
        city: '',
        state: '',
        pincode: '',
        country: '',
        mobile: '',
        status: '',
        selected: false,
    });
    console.log(formFields.selected)

    const handleChangeStatus = (event) => {
        setStatus(event.target.value);
        setFormFields((prevState) => (
            {
                ...prevState,
                status: event.target.value
            }
        ))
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

    const handleSubmit = (e) => {
        e.preventDefault();

        // Validate name first
        if (!formFields?.address_line1?.trim()) {
            context.openAlertBox("error", "Please enter your Address Line 1");
            return;
        }
        if (!formFields?.city?.trim()) {
            context.openAlertBox("error", "Please enter your City");
            return;
        }
        if (!formFields?.state?.trim()) {
            context.openAlertBox("error", "Please enter your State");
            return;
        }
        if (!formFields?.pincode?.trim()) {
            context.openAlertBox("error", "Please enter your Pin Code");
            return;
        }
        if (!formFields?.country?.trim()) {
            context.openAlertBox("error", "Please enter your Country");
            return;
        }

        const existingMobile = String(context?.userData?.mobile || "");
        const currentMobile = String(formFields.mobile || "");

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
            address_line1: formFields.address_line1,
            city: formFields.city,
            state: formFields.state,
            pincode: formFields.pincode,
            country: formFields.country,
            status: formFields.status,
            selected: formFields.selected, 
        };

        if (!isEmptyPhone) {
            payload.mobile = currentMobile;
        }

        setIsLoading(true);

        postData(`/api/address/add`, payload, { withCredentials: true }).then((res) => {
            setIsLoading(false);

            if (res?.error !== true) {
                context.openAlertBox("success", "Address Added");
                context.setIsOpenFullScreenPanel({ open: false });
            } else {
                context.openAlertBox("error", res?.message);
            }
        });
    };

    return (
        <>
            <section className="p-5 bg-gray-50">
                <form className="form py-3 p-8" onSubmit={handleSubmit}>
                    <div className="scroll max-h-[77vh] pr-5 pt-4">
                        <div className="grid grid-cols-2 mb-10 gap-4">
                            <div className="col w-full">
                                <h3 className="text-[14px] font-[500] mb-1 text-black">Address Line 1</h3>
                                <input
                                    type="text"
                                    className="bg-white w-full h-[40px] border border-[rgba(0,0,0,0.2)] p-5 focus:outline-none focus:border-[rgba(0,0,0,0.5)] text-sm rounded-sm"
                                    name="address_line1"
                                    onChange={onChangeInput}
                                    value={formFields.address_line1} />
                            </div>

                            <div className="col w-full">
                                <h3 className="text-[14px] font-[500] mb-1 text-black">City</h3>
                                <input type="text" className="bg-white w-full h-[40px] border border-[rgba(0,0,0,0.2)] p-5 focus:outline-none focus:border-[rgba(0,0,0,0.5)] text-sm rounded-sm" name="city" onChange={onChangeInput} value={formFields.city} />
                            </div>
                        </div>

                        <div className="grid grid-cols-3 mb-10 gap-4">
                            <div className="col w-full">
                                <h3 className="text-[14px] font-[500] mb-1 text-black">State</h3>
                                <input type="text" className="bg-white w-full h-[40px] border border-[rgba(0,0,0,0.2)] p-5 focus:outline-none focus:border-[rgba(0,0,0,0.5)] text-sm rounded-sm" name="state" onChange={onChangeInput} value={formFields.state} />
                            </div>

                            <div className="col w-full">
                                <h3 className="text-[14px] font-[500] mb-1 text-black">Pin Code</h3>
                                <input type="text" className="bg-white w-full h-[40px] border border-[rgba(0,0,0,0.2)] p-5 focus:outline-none focus:border-[rgba(0,0,0,0.5)] text-sm rounded-sm" name="pincode" onChange={onChangeInput} value={formFields.pincode} />
                            </div>

                            <div className="col w-full">
                                <h3 className="text-[14px] font-[500] mb-1 text-black">Country</h3>
                                <input type="text" className="bg-white w-full h-[40px] border border-[rgba(0,0,0,0.2)] p-5 focus:outline-none focus:border-[rgba(0,0,0,0.5)] text-sm rounded-sm" name="country" onChange={onChangeInput} value={formFields.country} />
                            </div>
                        </div>

                        <div className="grid grid-cols-3 mb-10 gap-4">
                            <div className="col w-full">
                                <h3 className="text-[14px] font-[500] mb-1 text-black">Mobile No.</h3>
                                <PhoneInput
                                    defaultCountry={getBrowserCountry()}
                                    value={phone}
                                    disabled={isLoading === true ? true : false}
                                    onChange={(phone) => {
                                        setPhone(phone); {
                                            setFormFields((prevState) => ({
                                                ...prevState,
                                                mobile: phone
                                            }))
                                        }
                                    }}
                                />
                            </div>

                            <div className="col w-full">
                                <h3 className="text-[14px] font-[500] mb-1 text-black">Status</h3>
                                <Select
                                    aria-describedby={`${noLabelId}-helper-text`}
                                    value={status}
                                    onChange={handleChangeStatus}
                                    displayEmpty
                                    inputProps={{ 'aria-label': 'Age' }}
                                    size="small"
                                    className="w-full"
                                >
                                    <MenuItem value="">
                                        <em>None</em>
                                    </MenuItem>
                                    <MenuItem value={true}>True</MenuItem>
                                    <MenuItem value={false}>False</MenuItem>
                                </Select>
                            </div>
                        </div>
                    </div>

                    <div>
                        <br />

                        <br />

                        <Button type="submit" className="btn-blue btn-lg w-full flex gap-2">
                            Upload & Continue
                        </Button>
                    </div>
                </form>
            </section>
        </>
    )
}
export default AddAddress;