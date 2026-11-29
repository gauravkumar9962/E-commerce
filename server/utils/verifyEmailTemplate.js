const VerificationEmail = (username, otp, appName = "Ecommerce") => {
    return `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Verify Your Email</title>
</head>
<body style="margin: 0; padding: 0; background-color: #f4f6f8; font-family: Arial, Helvetica, sans-serif; color: #333333;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color: #f4f6f8; padding: 40px 20px;">
    <tr>
      <td align="center">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width: 520px; background-color: #ffffff; border-radius: 8px; overflow: hidden; box-shadow: 0 2px 8px rgba(0,0,0,0.06);">
          
          <!-- Header -->
          <tr>
            <td style="background-color: #ff5252; padding: 24px; text-align: center;">
              <h1 style="margin: 0; color: #ffffff; font-size: 22px; font-weight: 700;">
                ${appName}
              </h1>
            </td>
          </tr>

          <!-- Body -->
            <tr>
            <td style="padding: 32px 28px;">
              <h2 style="margin: 0 0 12px; font-size: 20px; color: #111827;">
                Hi ${username || "there"},
              </h2>
              <p style="margin: 0 0 20px; font-size: 15px; line-height: 1.6; color: #4b5563;">
                Thank you for registering with <strong>${appName}</strong>. Please verify your email address to activate your account.
              </p>

              ${otp
            ? `
              <!-- OTP Block -->
              <div style="margin: 24px 0; padding: 18px; background-color: #f9fafb; border: 1px dashed #d1d5db; border-radius: 6px; text-align: center;">
                <p style="margin: 0 0 8px; font-size: 13px; text-transform: uppercase; letter-spacing: 1px; color: #6b7280;">
                  Your Verification Code
                </p>
                <span style="font-size: 32px; font-weight: 700; letter-spacing: 6px; color: #111827;">
                  ${otp}
                </span>
              </div>
              `
            : ""
        }

             

              <p style="margin: 20px 0 0; font-size: 14px; line-height: 1.5; color: #6b7280;">
                 If you did not create an account, you can safely ignore this email.
              </p>
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td style="background-color: #f9fafb; padding: 18px 28px; text-align: center; border-top: 1px solid #e5e7eb;">
              <p style="margin: 0; font-size: 12px; color: #9ca3af;">
                &copy; ${new Date().getFullYear()} ${appName}. All rights reserved.
              </p>
            </td>
          </tr>

        </table>
      </td>
    </tr>
  </table>
</body>
</html>
  `;
};

export default VerificationEmail;