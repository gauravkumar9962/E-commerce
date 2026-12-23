import { Router } from 'express';
import { forgotPasswordController, loginUserController, logoutController, refreshToken, registerUserController, removeImageFromCloudinary, resetPassword, updateUserDetails, userAvaterController, userDetails, userResetPassword, verifyEmailController, verifyForgotPasswordOtp } from '../controllers/user.controller.js';
import auth from '../middlewares/auth.js';
import upload from '../middlewares/multer.js';

const userRouter = Router()

userRouter.post('/register', registerUserController)
userRouter.post('/verifyEmail', verifyEmailController)
userRouter.post('/login', loginUserController)
userRouter.get('/logout',auth, logoutController);
userRouter.put('/user-avatar', auth, upload.array('avatar'), userAvaterController);
userRouter.delete('/deleteImage', auth, removeImageFromCloudinary);
userRouter.put('/:id', auth, updateUserDetails);
userRouter.post('/forget-password', forgotPasswordController);
userRouter.post('/verify-forget-password-otp', verifyForgotPasswordOtp);
userRouter.post('/reset-password', resetPassword);
userRouter.post('/user-reset-password', userResetPassword);
userRouter.post('/refresh-token', refreshToken);
userRouter.get('/user-details',auth, userDetails);

export default userRouter;