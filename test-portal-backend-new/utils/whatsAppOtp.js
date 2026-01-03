const axios = require("axios");
const https = require("https");

const sendWhatsAppOtp = async (mobileNumber, otp) => {
//   

  const axiosConfig = {
    url: "https://api.gupshup.io/sm/api/v1/app/opt/in/PinnacleCivilServices",
    method: "POST",
    data: mobileNumber,
    headers: {
      apikey: process.env.GUPSHUP_API_KEY, // Replace with your actual API key
      "Content-Type": "application/x-www-form-urlencoded",
    },
    httpsAgent: new https.Agent({ rejectUnauthorized: false }),
  };

  //   

  const source = "917217743806";
  const destination = `91${mobileNumber}`;
  const templateJson = {
    id: "22d80f86-945e-4762-9d57-b94758196e9b",
    params: [otp],
  };

  const data = `template=${JSON.stringify(
    templateJson
  )}&source=${source}&destination=${destination}`;

  const axiosConfig1 = {
    url: "http://api.gupshup.io/sm/api/v1/template/msg",
    method: "POST",
    data: data,
    headers: {
      apikey: process.env.GUPSHUP_API_KEY, // Replace with your actual API key
      "Content-Type": "application/x-www-form-urlencoded",
      Accept: "application/json",
    },
    httpsAgent: new https.Agent({ rejectUnauthorized: false }),
  };

  try {
    const response = await axios(axiosConfig);
    // 
    

    const response1 = await axios(axiosConfig1);
    // 
    

    if (
      (response.status >= 400 && response.status <= 500) ||
      (response1.status >= 400 && response1.status <= 500)
    ) {
      return {
        status: "Fail",
        message: "Something went wrong in sending an otp",
      };
    }

    return {
      status: "success",
      message: "OTP sent successfully to your WhatsApp Number",
    };
  } catch (error) {
    throw new Error(
      "An error occurred while sending WhatsApp OTP: " + error.message
    );
  }
};

module.exports = sendWhatsAppOtp;
