const express = require('express');
// const userController = require('./../controllers/userController')
const authController = require('./../controllers/authController')
const router = express.Router();

// SIGN UP 

router.post('/emailVerification', authController.emailVerification);
router.post('/email-verification-report', authController.emailVerificationReport);
router.post('/mobileVerificationAfterEmail', authController.mobileVerificationAfterEmail);

router.post('/mobileVerification', authController.mobileVerification);
router.post('/mobileOtpVerificationReport', authController.mobileOtpVerificationReport);
router.post('/emailVerificationAfterMobile', authController.emailVerificationAfterMobile);

router.post('/set-password', authController.setPassword);

// LOGIN PROCESS :-
router.post("/login", authController.login);

router.post("/PasswordResetSendOtp", authController.PasswordResetSendOtp);
router.post("/PasswordResetVerifyOtp", authController.PasswordResetVerifyOtp);
router.post("/PasswordReset", authController.PasswordReset);

router.post("/google-login", authController.googleLogin);
router.post('/verify-token', authController.verifyToken);

router.post('/logout', authController.logout);

// // FOR THE FUTURE UPDATE TO INCREASE THE AUTHRIZATION AND AUTHENTICATION OF USER
// router.patch(
//     "/updateMyPassword",
//     authController.protect,
//     authController.updatePassword
//   );
  
  
//   router.patch("/updateMe", authController.protect, userController.updateMe);
//   router.delete("/deleteMe", authController.protect, userController.deleteMe);
  
//   router
//     .route("/")
//     .get(authController.protect, userController.getAllUsers)
//     .post(userController.createUser);
  
// // HERE RESTRICT_TO MIDDLEWARE WILL USED MANY PLACE TO STRICT AUTHORIZATION
//   router
//     .route("/:id")
//     .get(userController.getUser)
//     .patch(
//       authController.protect,
//       userController.updateUser
//       )
//     .delete(
//       authController.protect,
//       // authController.restrictTo("admin", "institute-admin"),
//       userController.deleteUser
//     );

module.exports = router;
