import React, { useContext, useEffect } from "react";
import OTPBox from "../../component/OTPBox";
import { postData } from "../../utils/api";
import { useNavigate } from "react-router-dom";
import { MyContext } from "../../App";
const Verify = () => {

    const userEmail = localStorage.getItem("userEmail");

    const history = useNavigate();
    const context = useContext(MyContext)

    const verifyOTP = (otp) => {
        // e.preventDefault();

        const actionTypeF = localStorage.getItem("actionTypeF");
        const actionTypeR = localStorage.getItem("actionTypeR");

        if (actionTypeR === "register") {
            postData("/api/user/verifyEmail", {
                email: userEmail,
                otp: otp
            }).then((res) => {
                if (res?.error === false) {
                    context.openAlertBox("success", res?.message);
                    history("/login")
                } else {
                    context.openAlertBox("error", res?.message)
                }
                if (res?.error === false) {
                    localStorage.removeItem("userEmail");
                    localStorage.removeItem("actionTypeR");
                }
            })

        }

        else if (actionTypeF === "forget-password") {
            postData("/api/user/verify-forget-password-otp", {
                email: userEmail,
                otp: otp
            }).then((res) => {
                if (res?.error === false) {
                    context.openAlertBox("success", res?.message);
                    history("/forget-password")
                } else {
                    context.openAlertBox("error", res?.message)
                }
                if (res?.error === false) {
                    localStorage.removeItem("actionTypeF");
                }
            })

        }
    }

    return (

        <section className="section !py-10">
            <div className="container">
                <div className="card shadow-md w-[500px] !m-auto rounded-md bg-white !p-5 !px-10">
                    <div className="text-center flex items-center justify-center">
                        <img src="/verify.png" width={"80"} />
                    </div>
                    <h3 className="text-center text-[20px] text-black !mt-4 !mb-1">Verify OTP</h3>

                    <p className="text-center !mt-0 !mb-4">OTP send to <span className="text-[#ff5252] font-bold">{userEmail}</span></p>

                    <OTPBox onVerify={verifyOTP} />
                </div>
            </div>
        </section>
    )
}
export default Verify;