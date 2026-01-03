const axios = require("axios");

const sendOtp = async (mobile_number, full_name, otp) => {
  //   const dltid = "1307164724922866629";
  const dltid = "1307173510991464814";
  const authkey = "335005AJQpl1sUiBM5f5770e8P1";

  //   let otpMessage = `Pinnacle coaching: Dear ${full_name}, This ${otp} for Pinnacle OTP verification.`;
  let otpMessage = `Hello ${full_name}, your OTP for verification is ${otp}. Please do not share this OTP with anyone. Regards, Team Pinnacle Civil Services.`;

  var otpUrl = `https://control.msg91.com/api/sendotp.php?authkey=${authkey}&mobile=${mobile_number}&message=${otpMessage}&sender=pinncs&otp=${otp}&DLT_TE_ID=${dltid}`;
  // https://control.msg91.com/api/sendotp.php?authkey=335005AJQpl1sUiBM5f5770e8P1&mobile=7980161323&message=Pinnacle coaching: Dear Anish , This 712233 for Pinnacle OTP verification.&sender=pinncs&otp=712233&DLT_TE_ID=1307164724922866629

  console.log("otpUrl", otpUrl);
  console.log("otpMessage", otpMessage);
  const response = await axios.post(otpUrl);
  //

  return response.data;
};

module.exports = sendOtp;

// https://control.msg91.com/api/sendotp.php?authkey=335005AJQpl1sUiBM5f5770e8P1&mobile=7980161323&message=Pinnacle coaching: Dear Student, This 112233 for Pinnacle OTP verification.&sender=pinncs&otp=112233&DLT_TE_ID=1307164724922866629
