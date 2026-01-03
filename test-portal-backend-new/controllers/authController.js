const jwt = require("jsonwebtoken");
const crypto = require("crypto");
const { promisify } = require("util");

// const User = require("./../models/student-register");
const { StudentRegister: User } = require("./../models/student-register");

const TempUser = require("../models/tempUserModel");
const VerifyToken = require("../models/tokenModel");
const VerifyOtp = require("../models/otpModel");
const RevokedToken = require("../models/revokedTokenModel"); // Adjust the path as needed

const sendEmail = require("../utils/email");
const sendOtp = require("../utils/sendOtp");
const sendWhatsAppOtp = require("../utils/whatsAppOtp");

const { OAuth2Client } = require("google-auth-library");

const signToken = (id, role, clientIp, userAgent) => {
    // // Create token with IP and User-Agent information
    // const token = jwt.sign({
    //   id: user._id,
    //   ip: req.clientIp,
    //   device: req.userAgent
    // }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN });

    return jwt.sign(
        {
            id,
            role,
            ip: clientIp,
            device: userAgent,
        },
        process.env.JWT_SECRET,
        {
            expiresIn: process.env.JWT_EXPIRES_IN,
        }
    );
};

const createSendToken = (user, statusCode, res, message, clientIp, userAgent) => {
    const token = signToken(user._id, user.role, clientIp, userAgent);
    // 

    const cookieOptions = {
        expires: new Date(Date.now() + process.env.JWT_COOKIE_EXPIRES_IN * 24 * 60 * 60 * 1000),
        // secure: true,
        httpOnly: true,
        // sameSite: 'Lax' // or 'Strict'
    };

    // 

    if (process.env.NODE_ENV === "production") cookieOptions.secure = true;

    res.cookie("jwt", token, cookieOptions);

    user.password = undefined;

    // 

    res.status(statusCode).json({
        status: "success",
        message,
        token,
        data: user,
    });
};

exports.emailVerification = async (req, res, next) => {
    const { email_id } = req.body;
    // 

    // Extract the client's IP address
    const clientIp = req.headers["x-forwarded-for"] || req.connection.remoteAddress || req.ip;
    // 
    // 
    // 

    const registeredUser = await User.findOne({ email_id });
    

    if (registeredUser) {
        // 
        return res.status(200).json({
            status: "Info",
            message: "Email already registered. Please go to login.",
        });
    }
    // 

    const existingUser = await TempUser.findOne({ email_id });
    // 
    let newUser;

    if (existingUser) {
        
        newUser = existingUser;
    } else {
        
        newUser = await TempUser.create({ email_id });
    }

    // 

    //   //   
    //   const newUser = await TempUser.create({ email_id });
    //   //   

    const newEmailVerificationToken = await VerifyToken.create({
        userId: newUser._id,
        token: crypto.randomBytes(32).toString("hex"),
    });

    // 

    //   

    const EmailVerificationURL = ` ${process.env.PINNACLE_APP_BASE_URL}/email-verification/${newUser._id}/${newEmailVerificationToken.token}`;

    // let tokenMessage = `New to PINNACLE?\n Click the url to verify your Email id : ${EmailVerificationURL}.
    //         \nIf you didn't creating your account, please ignore this email!`;

    let tokenMessage = `Click to verify your Email id : ${EmailVerificationURL}.`;

    try {
        
        sendEmail({
            email: newUser.email_id,
            subject: "Verify your Email (valid for 10 min)",
            message: tokenMessage,
        });

        // 
        return res.status(200).json({
            status: "Success",
            message: "✔ An email has been sent to your account. Please verify.",
        });
    } catch (error) {
        // 
        if (newEmailVerificationToken) {
            await newEmailVerificationToken.deleteOne();
        }
        next(error); // Passes errors to the error handling middleware
    }
};

exports.emailVerificationReport = async (req, res, next) => {
    try {
        const { user_id, verification_token } = req.body;
        // 

        // Check if the token exists
        const hasToken = await VerifyToken.findOne({ token: verification_token });
        // 
        if (!hasToken) {
            return res.status(400).json({
                status: "Fail",
                message: "Invalid or expired verification token.",
            });
        }

        // Check if the user exists
        const existingUser = await TempUser.findByIdAndUpdate(hasToken.userId, {
            verified_email: true,
        });

        if (!existingUser) {
            return res.status(404).json({
                status: "Fail",
                message: "No user found for this verification token.",
            });
        }
        // 

        // const existingUser = await User.findOne({email_id: mainUser.email_id});

        // 
        // if(existingUser){
        //   await mainUser.deleteOne();
        // }

        // Update user verification status
        // const mobileVerifiedUser = await TempUser.findOneAndUpdate(
        //   { mobile_number: mobileNumber },
        //   { mobile_number: mobileNumber, verified_mobile_number: true },
        //   {new: true }
        // );

        if (hasToken) {
            await hasToken.deleteOne();
        }

        // Handle successful verification
        return res.status(200).json({
            status: "Success",
            message: "Email Verified Successfully.",
            data: existingUser,
        });
    } catch (error) {
        console.error("Error during email verification:", error);
        return res.status(500).json({
            status: "Error",
            message: "An error occurred during email verification. Please try again later.",
        });
    }
};

exports.mobileVerification = async (req, res, next) => {
    const { mobileNumber, whatsApp } = req.body;
    
    // 

    if (!mobileNumber) {
        
        return res.status(400).json({
            status: "Fail",
            message: "MOBILE_NUMBER field must not be empty",
        });
    }

    const registeredUser = await User.findOne({ mobile_number: mobileNumber });
    if (registeredUser) {
        
        return res.status(400).json({
            status: "Fail",
            message: "Mobile number is already registered. Please go to login.",
        });
    }

    let newMobileVerificationOtp;
    let newUser;

    try {
        const existingUser = await TempUser.findOne({
            mobile_number: mobileNumber,
        });

        // 

        if (existingUser) {
            newUser = existingUser;
        } else {
            newUser = await TempUser.create({ mobile_number: mobileNumber });
        }

        const otp = Math.floor(100000 + Math.random() * 900000);

        // // CREATE A DOCUMENT IN VERIFYOTP
        // newMobileVerificationOtp = await VerifyOtp.create({
        //   userId: newUser._id,
        //   mobileOtp: otp,
        //   mobileNumber,
        // });

        // INSTEAD OF CREATING NEW ONE ALWAYS, IT CHECK IS IT AVAILABLE
        // UPSERT => UPDATE / INSERT
        const newMobileVerificationOtp = await VerifyOtp.findOneAndUpdate(
            {
                userId: newUser._id,
                mobileNumber,
            },
            { userId: newUser._id, mobileNumber, mobileOtp: otp },
            { upsert: true, new: true }
        );

        // 

        if (whatsApp) {
            try {
                const whatsappResponse = await sendWhatsAppOtp(mobileNumber, otp);
                // 
                return res.status(200).json({
                    status: "Success",
                    message: "✔ An OTP has been sent to your WhatsApp number. Please verify.",
                    verification_id: whatsappResponse.message,
                    data: existingUser,
                });
            } catch (error) {
                await newMobileVerificationOtp.deleteOne();
                return res.status(500).json({ error: error.message });
            }
        } else {
            const response = await sendOtp(mobileNumber, "student", otp);
            return res.status(200).json({
                status: "Success",
                message: "✔ An OTP has been sent to your mobile number. Please verify.",
                verification_id: response,
                data: existingUser,
            });
        }
        // const response = await sendOtp(mobileNumber, "student", otp);

        // res.status(200).json({
        //   status: "success",
        //   message: "✔ An OTP has been sent to your mobile number. Please verify.",
        //   verification_id: response,
        // });
    } catch (e) {
        if (newMobileVerificationOtp) {
            await newMobileVerificationOtp.deleteOne();
        }

        return next(new Error("There was an error sending the OTP. Try again later", e));
    }

    // res.status(200).json({
    //     status: 'Success',
    //     message: "✔ An OTP has been sent to your mobile number. Please verify.",
    // });
};

exports.mobileOtpVerificationReport = async (req, res, next) => {
    try {
        const { otp, mobileNumber, full_name } = req.body;

        // Validate request body
        if (!otp || !mobileNumber) {
            return res.status(400).json({
                status: "fail",
                message: "Mobile number and OTP are required.",
            });
        }

        // Find OTP record
        const mobileOtpVerify = await VerifyOtp.findOne({
            mobileOtp: otp,
            mobileNumber: mobileNumber,
        });

        if (!mobileOtpVerify) {
            return res.status(400).json({
                status: "fail",
                message: "Invalid mobile number or OTP verification code.",
            });
        }

        // Update user verification status
        const mobileVerifiedUser = await TempUser.findOneAndUpdate({ mobile_number: mobileNumber }, { mobile_number: mobileNumber, verified_mobile_number: true }, { upsert: true, new: true });

        // Log the verified user
        // 

        if (mobileOtpVerify) {
            await mobileOtpVerify.deleteOne();
        }

        // Send success response
        res.status(200).json({
            status: "success",
            message: "Your mobile number is successfully verified",
            data: mobileVerifiedUser,
        });
    } catch (error) {
        console.error("Error verifying mobile number:", error);
        next(error); // Pass error to the error handling middleware
    }
};

exports.emailVerificationAfterMobile = async (req, res, next) => {
    const { email_id, _id, fullName } = req.body;
    

    if (!email_id)
        return res.status(400).json({
            status: "Fail",
            message: "Email must not be empty",
        });
    if (!fullName)
        return res.status(400).json({
            status: "Fail",
            message: "Name must not be empty",
        });

    const existingEmail = await User.findOne({ email_id });

    if (existingEmail) {
        return res.status(400).json({
            status: "Fail",
            message: "Email address already registered",
        });
    }

    const existingUser = await TempUser.findOneAndUpdate({ _id }, { email_id, full_name: fullName }, { new: true });

    

    if (!existingUser)
        return res.status(400).json({
            status: "Fail",
            message: " ❌ Verification failed, You need to verify your mobile device first",
        });

    const newEmailVerificationToken = await VerifyToken.create({
        userId: existingUser._id,
        token: crypto.randomBytes(32).toString("hex"),
    });

    // 

    const EmailVerificationURL = ` ${process.env.PINNACLE_APP_BASE_URL}/email-verification/${existingUser._id}/${newEmailVerificationToken.token}`;

    // 

    // let tokenMessage = `New to PINNACLE?\n Click the url to verify your Email id : ${EmailVerificationURL}.
    //         \nIf you didn't creating your account, please ignore this email!`;

    let tokenMessage = `Click to verify your Email id : ${EmailVerificationURL}.`;

    // 
    try {
        sendEmail({
            email: existingUser.email_id,
            subject: "Verify your Email (valid for 10 min)",
            message: tokenMessage,
        });

        // 
        return res.status(200).json({
            status: "Success",
            message: "✔ An email has been sent to your account. Please verify.",
            data: existingUser,
        });
    } catch (error) {
        // 
        // if (newEmailVerificationToken) {
        //   await newEmailVerificationToken.deleteOne();
        // }
        next(error); // Passes errors to the error handling middleware
    }
};

exports.setPassword = async (req, res, next) => {
    const { password, passwordConfirm, _id } = req.body;

    // Extract the client's IP address
    req.clientIp = req.headers["x-forwarded-for"] || req.connection.remoteAddress || req.ip;
    req.userAgent = req.headers["user-agent"];

    if (!passwordConfirm || !password) return next(new Error(" ❌ Password & Password Confirm must not be empty and same"));

    let existingUser;

    try {
        existingUser = await TempUser.findById({ _id });

        if (!existingUser || !existingUser.verified_mobile_number || !existingUser.verified_email) {
            return next(new Error(" ❌ Please verify your email address and mobile number."));
        }

        const lastUser = await User.findOne().sort({ id: -1 });
        // const lastUserId = lastUser.id;
        const lastUserId = lastUser ? lastUser.id : 0; // If no user exists, start with 0
        const newUserId = Number(lastUserId) + 1;

        const newUser = await User.create({
            id: newUserId,
            full_name: existingUser.full_name,
            email_id: existingUser.email_id,
            mobile_number: existingUser.mobile_number,
            password: password,
            passwordConfirm: passwordConfirm,
            photo: existingUser.photo,
            active: true,
        });

        // 
        // 

        if (existingUser) {
            await existingUser.deleteOne();
        }

        const message = "New User created successfully";

        createSendToken(newUser, 200, res, message, req.clientIp, req.userAgent);

        // const otp = Math.floor(100000 + Math.random() * 900000);

        // // CREATE A DOCUMENT IN VERIFYOTP
        // newMobileVerificationOtp = await VerifyOtp.create({
        //   userId: existingUser._id,
        //   mobileOtp: otp,
        //   mobileNumber,
        // });

        // const response = await sendOtp(mobileNumber, "student", otp);

        // return res.status(200).json({
        //   status: "Success",
        //   message: "OTP sent successfully to your mobile Number",
        //   verification_id: response,
        //   data: existingUser,
        // });
    } catch (error) {
        if (existingUser) {
            await existingUser.deleteOne();
        }

        return next(new Error("There was an error sending the OTP. Try again later", error));
    }
};

exports.mobileVerificationAfterEmail = async (req, res, next) => {
    const { mobileNumber, _id, fullName, whatsApp } = req.body;
    

    if (!mobileNumber) return next(new Error("Mobile number must not be empty"));
    if (!fullName) return next(new Error("Name field must not be empty"));

    const existingMobile = await User.findOne({ mobile_number: mobileNumber });
    

    // if (existingMobile) {
    //   return res.status(400).json({
    //     status: "Fail",
    //     message: "Mobile number already registered",
    //   });
    // }
    if (existingMobile) {
        return res.status(400).json({
            status: "Fail",
            message: "Mobile number already registered",
        });
    }

    let newMobileVerificationOtp;

    try {
        const existingUser = await TempUser.findOneAndUpdate({ _id }, { mobile_number: mobileNumber, full_name: fullName }, { new: true });

        

        if (!existingUser) {
            return next(new Error("❌ Verification failed, You need to verify your Email Address first"));
        }

        const otp = Math.floor(100000 + Math.random() * 900000);

        // 

        newMobileVerificationOtp = await VerifyOtp.create({
            userId: existingUser._id,
            mobileOtp: otp,
            mobileNumber,
        });

        

        if (whatsApp) {
            try {
                const whatsappResponse = await sendWhatsAppOtp(mobileNumber, otp);
                
                return res.status(200).json({
                    status: "Success",
                    message: whatsappResponse.message,
                    data: existingUser,
                });
            } catch (error) {
                await newMobileVerificationOtp.deleteOne();
                return res.status(500).json({ error: error.message });
            }
        } else {
            const response = await sendOtp(mobileNumber, "student", otp);
            return res.status(200).json({
                status: "Success",
                message: "OTP sent successfully to your mobile Number",
                verification_id: response,
                data: existingUser,
            });
        }
    } catch (error) {
        
        await newMobileVerificationOtp.deleteOne();
        return next(new Error("There was an error sending the OTP. Try again later", error));
    }
};

exports.login = async (req, res, next) => {
    const { password } = req.body;
    // 

    // Extract the client's IP address
    req.clientIp = req.headers["x-forwarded-for"] || req.connection.remoteAddress || req.ip;
    req.userAgent = req.headers["user-agent"];

    let input;
    let user;
    let isEmail = false;

    if (req.body.email && req.body.password) {
        input = req.body.email;
        isEmail = true;

        // 1) Check if email and password exist // Check the email and password fields are not empty.
        // if (!input || !password) {
        //   return res.status(200).json({
        //     status: "fail",
        //     message: "Please provide the email and password",
        //   });
        // }

        // 2) Check if user exists and password is correct
        user = await User.findOne({ email_id: input }).select("+password");
        if (!user) {
            return res.status(400).json({
                status: "fail",
                message: "This email address does not exist in our data base",
            });
        }
    } else if (req.body.mobileNumber && req.body.password) {
        input = req.body.mobileNumber;
        isEmail = false;

        // 1) Check if mobile number and password exist // Check the mobile number and password fields are not empty.
        // if (!input || !password) {
        //   return res.status(200).json({
        //     status: "fail",
        //     message: "Please provide the mobile number and password",
        //   });
        // }
        // 2) Check if user exists and password is correct
        user = await User.findOne({ mobile_number: input }).select("+password");
        if (!user) {
            return res.status(400).json({
                status: "info",
                message: "This mobile number does not exist in our data base",
            });
        }
    } else
        return res.status(404).json({
            status: "fail",
            message: " ❌ Please provide a valid Email / Mobile number and password",
        });

    // if (!user || !(await user.correctPassword(password, user.password))) {
    //   return res.status(400).json({
    //     status: "fail",
    //     message: `❌ Incorrect ${
    //       isEmail ? "Email" : "Mobile number"
    //     } or Password`,
    //   });
    // }

    if (!(await user.correctPassword(password, user.password))) {
        return res.status(400).json({
            status: "info",
            message: "Incorrect password.Please try again",
        });
    }

    // Check email is verified or not
    // 
    // if (!user.verifiedEmail) {
    //   let token = await VerifyToken.findOne({ userId: user._id });

    //   if (!token) {
    //     token = await new VerifyToken({
    //       userId: user._id,
    //       token: crypto.randomBytes(32).toString("hex"),
    //     }).save();
    //   }

    //   const EmailVerificationURL = ` ${process.env.PINNACLE_APP_BASE_URL}/users/account-activation/${user._id}/${token.token}`;

    //   let tokenMessage = `New to INSTITUTEHUB? Click the url to verify your Email id : ${EmailVerificationURL}.
    //   \nIf you didn't creating your account, please ignore this email!`;

    //   await sendEmail({
    //     email: user.email,
    //     subject: " Verify Your Email (valid for 10 min) ",
    //     message: tokenMessage,
    //   });

    //   return res
    //     .status(400)
    //     .send({ message: "An Email sent to your account please verify" });
    // }

    // if everything is ok , send Token to the client
    const message = "Logged in successfully";

    createSendToken(user, 200, res, message, req.clientIp, req.userAgent);
    // const token = jwt.sign({ id: user.id }, process.env.JWT_SECRET, {
    //   expiresIn: process.env.JWT_EXPIRES_IN,
    // });

    // res.status(200).json({
    //   status: "success",
    //   token
    // });
};

exports.PasswordResetSendOtp = async (req, res) => {
    try {
        const inputData = req.body.mobileNumber ? req.body.mobileNumber : req.body.email_id;
        // 

        let user;
        let isEmail = false;

        if (req.body.mobileNumber) {
            user = await User.findOne({ mobile_number: inputData }).select({
                full_name: 1,
                email_id: 1,
                // mobileNumber: 1,
                mobile_number: 1,
            });
            // 
        } else if (req.body.email_id) {
            user = await User.findOne({ email_id: inputData }).select({
                full_name: 1,
                email_id: 1,
                // mobileNumber: 1,
                mobile_number: 1,
            });
            // 
            isEmail = true;
        } else {
            return res.status(400).json({
                status: "Fail",
                message: "Please enter a valid email address or mobile number.",
            });
        }

        if (!user) {
            return res.status(400).json({
                status: "Fail",
                message: "User not found. Please register yourself first!",
            });
        }

        const resetToken = user.createPasswordResetToken();
        await user.save({ validateBeforeSave: false });

        if (isEmail) {
            // Send the OTP to the user via email
            let tokenMessage = `${user.full_name},\n Your OTP for resetting the password is: ${resetToken}.\nPlease use this OTP to reset your password. The OTP is valid for 10 minutes.`;

            sendEmail({
                email: user.email_id,
                subject: "Password Reset OTP (valid for 10 min)",
                message: tokenMessage,
            });
        } else {
            const response = await sendOtp(req.body.mobileNumber, user.full_name, resetToken);
        }

        res.status(200).json({
            status: "Success",
            message: `✔ An OTP has been sent to your verified ${isEmail ? "Email address" : "mobile number"} . Please verify.`,
            data: user,
        });
    } catch (error) {
        console.error("Error during password reset: ", error);
        res.status(500).json({
            status: "Error",
            message: "An error occurred. Please try again later.",
        });
    }
};

exports.PasswordResetVerifyOtp = async (req, res) => {
    const passwordResetOtp = String(req.body.passwordResetOtp);

    if (!passwordResetOtp) {
        return res.status(401).json({
            status: "Fail",
            message: "Otp must not be empty",
        });
    }

    let userExist;

    if (req.body.email_id) {
        userExist = await User.findOne({ email_id: req.body.email_id });
    } else if (req.body.mobileNumber) {
        userExist = await User.findOne({ mobile_number: req.body.mobileNumber });
    } else {
        return res.status(404).json({
            status: "Fail",
            message: "Something went wrong. Please try again",
        });
    }
    // 

    if (!userExist) {
        return res.status(404).json({
            status: "Fail",
            message: "User does not exist. Please register",
        });
    }

    // 1) Get user based on the token
    const hashedToken = crypto.createHash("sha256").update(passwordResetOtp).digest("hex");

    
    
    
    
    
    
    

    // const user = await User.findOne({
    //   passwordResetToken: hashedToken,
    //   passwordResetExpires: { $gt: Date.now() },
    // });

    // if(!userExist.passwordResetToken === hashedToken || !userExist.passwordResetExpires > Date.now()){
    if (userExist.passwordResetToken !== hashedToken || userExist.passwordResetExpires <= Date.now()) {
        
        return res.status(400).json({
            status: "Fail",
            message: "Wrong OTP or expired. Please try again after some time.",
        });
    }

    // 

    // 2) if token has not expired, and there is user, set the new password
    // if (!user) {
    //   return res.status(400).json({
    //     status: "Fail",
    //     message: "Token is invalid or has expired",
    //   });
    // }

    // user.passwordResetToken = undefined;
    // user.passwordResetExpires = undefined;
    // await user.save();

    res.status(200).json({
        status: "Success",
        message: "Otp verified successfully",
    });
};

exports.PasswordReset = async (req, res) => {
    const passwordResetOtp = String(req.body.passwordResetOtp);

    if (!passwordResetOtp) {
        // 
        return res.status(401).json({
            status: "Fail",
            message: "Otp must not be empty",
        });
    }

    let userExist;

    if (req.body.email_id) {
        userExist = await User.findOne({ email_id: req.body.email_id });
    } else if (req.body.mobileNumber) {
        userExist = await User.findOne({ mobile_number: req.body.mobileNumber });
    } else {
        
        return res.status(404).json({
            status: "Fail",
            message: "Something went wrong. Please try again",
        });
    }
    if (!userExist) {
        
        return res.status(404).json({
            status: "Fail",
            message: "User does not exist. Please register",
        });
    }

    // 1) Get user based on the token
    const hashedToken = crypto.createHash("sha256").update(passwordResetOtp).digest("hex");

    // 

    // const user = await User.findOne({
    //   passwordResetToken: hashedToken,
    //   passwordResetExpires: { $gt: Date.now() },
    // });

    // 

    // // 2) if token has not expired, and there is user, set the new password
    // if (!user) {
    //   return res.status(400).json({
    //     status: "Fail",
    //     message: "Token is invalid or has expired",
    //   });
    // }

    
    
    

    // if(!userExist.passwordResetToken === hashedToken || !userExist.passwordResetExpires > Date.now()){
    if (userExist.passwordResetToken !== hashedToken || userExist.passwordResetExpires <= Date.now()) {
        
        return res.status(400).json({
            status: "Fail",
            message: "Wrong OTP or expired. Please try again after some time.",
        });
    }

    userExist.password = req.body.password;
    userExist.passwordConfirm = req.body.passwordConfirm;
    userExist.passwordResetToken = undefined;
    userExist.passwordResetExpires = undefined;
    await userExist.save();

    res.status(200).json({
        status: "Success",
        message: "Password changed successfully",
    });
};

// GOOGLE LOGIN
const client = new OAuth2Client(process.env.NEW_GOOGLE_OAUTH_CLIENT_ID);

exports.googleLogin = async (req, res) => {
    // Extract the client's IP address
    req.clientIp = req.headers["x-forwarded-for"] || req.connection.remoteAddress || req.ip;
    req.userAgent = req.headers["user-agent"];

    try {
        // 
        const { idToken } = req.body;
        // 

        const response = await client.verifyIdToken({
            idToken,
            audience: process.env.NEW_GOOGLE_OAUTH_CLIENT_ID,
        });

        const { email_verified, name, email, picture } = response.payload;
        // 

        if (!email_verified) {
            return res.status(400).json({
                message: "Google login failed. Try again",
            });
        }

        let existingUser = await User.findOne({ email_id: email });
        const message = "Logged in Successfully";

        if (existingUser) {
            // User exists, create and send token
            createSendToken(existingUser, 200, res, message, req.clientIp, req.userAgent);
        } else {
            const user = await TempUser.findOneAndUpdate(
                {
                    email_id: email,
                },
                {
                    email_id: email,
                    verified_email: true,
                    full_name: name,
                    photo: picture,
                },
                { upsert: true, new: true }
            );

            // 

            // // User does not exist, create new user
            // const password = email + process.env.NEW_GOOGLE_OAUTH_USER_TEMP_PASSWORD;
            // const passwordConfirm = email + process.env.NEW_GOOGLE_OAUTH_USER_TEMP_PASSWORD;

            // user = await User.create({
            //   name,
            //   email,
            //   password,
            //   passwordConfirm,
            //   verifiedEmail: true,
            // });

            // createSendToken(user, 201, res, "User created and logged in!");

            // Handle successful verification
            return res.status(200).json({
                status: "Success",
                message: "Email Verified Successfully.",
                data: user,
            });
        }
    } catch (error) {
        console.error("Error during Google login:", error);
        res.status(500).json({
            message: "Internal Server Error. Please try again later.",
        });
    }
};

// TOKEN VERIFICATION
exports.verifyToken = async (req, res, next) => {
    const token = req.body.token;
    // 

    // Extract the client's IP address
    req.clientIp = req.headers["x-forwarded-for"] || req.connection.remoteAddress || req.ip;
    req.userAgent = req.headers["user-agent"];

    // 
    // 

    if (!token) {
        // 
        return res.status(400).json({ message: "Token is required" });
    }

    try {
        // 1) IS TOKEN IS REVOKED OR STILL LOGGED IN
        const isTokenRevoked = await RevokedToken.findOne({ token });

        // 

        if (isTokenRevoked) {
            return res.status(401).json({
                status: "Fail",
                message: "You are logged out. Please login again",
            });
        }

        // 2) Check token belongs to user (TOKEN VERIFICATION)
        const decoded = await promisify(jwt.verify)(token, process.env.JWT_SECRET);

        // 

        // 3) Check if user still exists // what if user is deleted in mean time but token is still exist
        const currentUser = await User.findById(decoded.id).select("+active");

        if (!currentUser) {
            return res.status(404).json({
                status: "Fail",
                message: "You are not logged in, Please login to get access",
            });
        }
        // 

        // 4)  Check token not expired
        const expiresAt = decoded.exp * 1000;
        const now = Date.now();
        if (expiresAt < now) {
            
            return res.status(403).json({
                status: "Fail",
                message: "Invalid token or expired. Please login again.",
            });
        }

        // 
        // 

        //5) Check if user changed password after the token was issued // Consider someone stolen ur jwt in order to protect of this you changed your password, so all the token created before the password changed is no longer valid
        if (currentUser.changedPasswordAfter(decoded.iat)) {
            

            return res.status(403).json({
                status: "Fail",
                message: "User recently changed password! Please Login again.",
            });
        }

        // 
        // 
        // 
        // 

        // 6) Check if the token's IP and device match the current request
        if (decoded.ip !== req.clientIp || decoded.device !== req.userAgent) {
            
            return res.status(401).json({
                status: "Fail",
                message: "Token used from an unknown IP or device",
            });
        }

        // 7) Additional checks (e.g., user status, token revocation)
        if (!currentUser.active) {
            
            return res.status(401).json({ status: "Fail", message: "User is inactive or banned" });
        }

        // 5) Grant access to protected route
        req.user = currentUser;
        // next();

        // 

        res.status(200).json({ status: "success", valid: true, message: "Valid Token" });
    } catch (error) {
        res.status(401).json({ status: "Fail", message: "Invalid or expired token" });
    }
};

// MIDDLEWARE := Authenticate the user
exports.protect = async (req, res, next) => {
    // const token = req.body.token;
    // Extract the client's IP address
    req.clientIp = req.headers["x-forwarded-for"] || req.connection.remoteAddress || req.ip;
    req.userAgent = req.headers["user-agent"];

    // 
    // 

    // 1) Getting token and check if it's there
    let token;
    if (req.headers.authorization && req.headers.authorization.startsWith("Bearer")) {
        token = req.headers.authorization.split(" ")[1];
    } else if (req.cookies.token) {
        token = req.cookies.token;
    }

    // 

    if (!token) {
        
        return res.status(400).json({ message: "Token is required" });
    }

    try {
        // 1) IS TOKEN IS REVOKED OR STILL LOGGED IN
        const isTokenRevoked = await RevokedToken.findOne({ token });

        // 

        if (isTokenRevoked) {
            return res.status(401).json({
                status: "Fail",
                message: "You are logged out. Please login again",
            });
        }

        // 2) Check token belongs to user (TOKEN VERIFICATION)
        const decoded = await promisify(jwt.verify)(token, process.env.JWT_SECRET);

        

        // 3) Check if user still exists // what if user is deleted in mean time but token is still exist
        const currentUser = await User.findById(decoded.id).select("+active");

        if (!currentUser) {
            return res.status(404).json({
                status: "Fail",
                message: "You are not logged in, Please login to get access",
            });
        }
        // 

        // 4)  Check token not expired
        const expiresAt = decoded.exp * 1000;
        const now = Date.now();
        if (expiresAt < now) {
            
            return res.status(403).json({
                status: "Fail",
                message: "Invalid token or expired. Please login again.",
            });
        }

        
        

        //5) Check if user changed password after the token was issued // Consider someone stolen ur jwt in order to protect of this you changed your password, so all the token created before the password changed is no longer valid
        if (currentUser.changedPasswordAfter(decoded.iat)) {
            

            return res.status(403).json({
                status: "Fail",
                message: "User recently changed password! Please Login again.",
            });
        }

        // 
        // 
        // 
        // 

        // 6) Check if the token's IP and device match the current request
        if (decoded.ip !== req.clientIp || decoded.device !== req.userAgent) {
            
            return res.status(401).json({
                status: "Fail",
                message: "Token used from an unknown IP or device",
            });
        }

        // 7) Additional checks (e.g., user status, token revocation)
        if (!currentUser.active) {
            
            return res.status(401).json({ status: "Fail", message: "User is inactive or banned" });
        }

        // 5) Grant access to protected route
        req.user = currentUser;
        next();

        // 

        // res.status(200).json({ status: 'success', valid: true,  message: "Logged in Successfully" });
    } catch (error) {
        res.status(401).json({ status: "Fail", message: "Invalid or expired token", error });
    }
};

// MIDDELWARE := check user is admin , student or manager to authorize the specific access
exports.restrictTo = (...roles) => {
    return (req, res, next) => {
        // ['student', 'institute-teacher', 'institute-admin', 'admin']
        if (!roles.includes(req.user.role)) {
            // return next(
            //   new AppError("You do not have permission to perform this action", 403)
            // );
            return res.status(403).json({
                status: "Fail",
                message: "You do not have permission to perform this action",
            });
        }
        next();
    };
};

//WE MAINLY CREATE REVOKETOKEN WHEN WE LOGOUT BEFORE THE EXPIRY DATA OF THE TOKEN
exports.revokeToken = async (req, res) => {
    const { token } = req.body;
    try {
        const decoded = jwt.decode(token);
        const expiresAt = new Date(decoded.exp * 1000); // Convert exp to milliseconds

        await RevokedToken.create({ token, expiresAt });

        res.status(200).json({ message: "Token revoked successfully" });
    } catch (error) {
        res.status(500).json({ message: "Failed to revoke token", error });
    }
};

exports.logout = async (req, res) => {
    // 1) Getting token and check if it's there
    let token;
    if (req.headers.authorization && req.headers.authorization.startsWith("Bearer")) {
        token = req.headers.authorization.split(" ")[1];
    }

    // 
    // 

    try {
        const decoded = jwt.decode(token);
        const expiresAt = new Date(decoded.exp * 1000); // Convert exp to milliseconds

        await RevokedToken.create({ token, expiresAt });

        res.status(200).json({ message: "Logout Successfully" });
    } catch (error) {
        res.status(500).json({ message: "Failed to Logout", error });
    }
};
