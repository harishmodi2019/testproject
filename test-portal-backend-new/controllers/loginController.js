const { StudentRegister } = require("../models/student-register");

const { Footer } = require("../models/footer");
const nodemailer = require("nodemailer");
const crypto = require("crypto"); // Node.js built-in module for generating random tokens
const { sentOtp } = require("../common/sent-otp");
const axios = require("axios");
const https = require("https"); // Import the https module
const sdk = require("api");

exports.termsConditions = async (req, res) => {
  try {
    const result = await Footer.find({});
    res.json(result);
  } catch (e) {
    
    res.json({ status: "failed", message: "error " });
  }
};

exports.loginEmailPass = async (req, res) => {
  try {
    const userId = req.body.userid;
    const pass = req.body.pass;
    let resultSR;
    if (userId.includes("@")) {
      resultSR = await StudentRegister.find({ email_id: userId });
      if (resultSR.length > 0) {
        let details = resultSR[0];
        if (details.password !== undefined && details.password !== "") {
          if (details.password == pass) {
            res.json({ status: "success", details: resultSR });
          } else {
            res.json({ status: "failed", message: "Incorrect password" });
          }
        } else {
          res.json({ status: "failed", message: "Password not found" });
        }
      } else {
        res.json({ status: "failed", message: "No user id found" });
      }
    } else {
      resultSR = await StudentRegister.find({ mobile_number: userId });
      if (resultSR.length > 0) {
        let details = resultSR[0];
        if (details.password !== undefined && details.password !== "") {
          if (details.password == pass) {
            res.json({ status: "success", details: resultSR });
          } else {
            res.json({ status: "failed", message: "Incorrect password" });
          }
        } else {
          res.json({ status: "failed", message: "Password not found" });
        }
      } else {
        res.json({ status: "failed", message: "No user id found" });
      }
    }
  } catch (e) {
    
    res.json({
      status: "failed",
      message: "error login with userid & password",
    });
  }
};

exports.loginWithEmail = async (req, res) => {
  const email_id = req.body.email_id;
  
  try {
    const resultSR = await StudentRegister.find({ email_id: email_id });
    res.json(resultSR);
  } catch (e) {
    
    res.json({ status: "failed", message: "error login with email" });
  }
};

exports.setPassword = async (req, res) => {
  const email_id = req.body.email_id;
  const pass = req.body.pass;
  
  
  var result = "";
  try {
    await StudentRegister.updateOne(
      { email_id: email_id },
      {
        password: pass,
      }
    );
    
    const resultSR2 = await StudentRegister.find({ email_id: email_id });
    res.json(resultSR2);
  } catch (e) {
    result = { status: "failed", message: "error updating password" };
    res.json(result);
  }
};

exports.tokenDetails = async (req, res) => {
  const token = req.body.token;
  
  try {
    const result = await StudentRegister.find({ token: token });
    if (result.length > 0) {
      await StudentRegister.updateOne(
        { token: token },
        {
          token_status: "1",
        }
      );
      
      const result2 = await StudentRegister.find({ token: token });
      res.json(result2);
    } else {
      res.json(result);
    }
  } catch (e) {
    
    res.json({ status: "failed" });
  }
};

exports.updateGoal = async (req, res) => {
  const email_id = req.body.email_id;
  const goal = req.body.goal;
  
  
  try {
    await StudentRegister.updateOne(
      { email_id: email_id },
      {
        goal: goal,
      }
    );
    
    const resultSR2 = await StudentRegister.find({ email_id: email_id });
    res.json(resultSR2);
  } catch (e) {
    let result = { status: "failed", message: "error updating goal" };
    res.json(result);
  }
};

exports.updateGoalMobile = async (req, res) => {
  const mobile_number = req.body.mobile_number;
  const goal = req.body.goal;
  
  
  try {
    await StudentRegister.updateOne(
      { mobile_number: mobile_number },
      {
        goal: goal,
      }
    );
    
    const resultSR2 = await StudentRegister.find({
      mobile_number: mobile_number,
    });
    res.json(resultSR2);
  } catch (e) {
    let result = { status: "failed", message: "error updating goal" };
    res.json(result);
  }
};

exports.updateMobileOtp = async (req, res) => {
  const mobile_number = req.body.mobile_number;
  const otp = req.body.otp;
  
  
  try {
    const resultSR = await StudentRegister.find({
      mobile_number: mobile_number,
    });
    if (resultSR.length > 0) {
      await StudentRegister.updateOne(
        { mobile_number: mobile_number },
        {
          otp: otp,
        }
      );
      const resultSR2 = await StudentRegister.find({
        mobile_number: mobile_number,
      });
      res.json(resultSR2);
    } else {
      const student = new StudentRegister({
        mobile_number: mobile_number,
        otp: otp,
      });
      await student.save();
      const resultSR3 = await StudentRegister.find({
        mobile_number: mobile_number,
      });
      res.json(resultSR3);
    }
  } catch (e) {
    let result = { status: "failed", message: "error updating mobile otp" };
    res.json(result);
    
  }
};

exports.updateMobileOtpEmail = async (req, res) => {
  const mobile_number = req.body.mobile_number;
  const email_id = req.body.email_id;
  const otp = req.body.otp;
  
  
  
  try {
    await StudentRegister.updateOne(
      { email_id: email_id },
      {
        otp: otp,
        mobile_number: mobile_number,
      }
    );
    const resultSR2 = await StudentRegister.find({
      mobile_number: mobile_number,
    });
    res.json(resultSR2);
  } catch (e) {
    let result = { status: "failed", message: "error updating mobile otp" };
    res.json(result);
    
  }
};

// Configure Nodemailer
const transporter = nodemailer.createTransport({
  host: "smtp.mandrillapp.com", // Replace with your email service provider
  port: 587,
  secure: false, // For TLS support
  auth: {
    user: "Pinnacle Publications",
    pass: "R8VxYyRDlPSYZhkRGr1f4A",
  },
});

const updateTokenToServer = async (token, email) => {
  try {
    const resultSR = await StudentRegister.find({ email_id: email });
    if (resultSR.length > 0) {
      //update token and token status
      await StudentRegister.updateOne(
        { email_id: email },
        {
          token: token,
          token_status: "0",
        }
      );
      
    } else {
      //insert to student register
      const student = new StudentRegister({
        email_id: email,
        token: token,
        token_status: "0",
      });
      await student.save();
      
    }
  } catch (e) {
    
  }
};

exports.sentEmail = async (req, res) => {
  const email_id = req.body.email_id;
  
  var result = "";
  const verificationToken = crypto.randomBytes(20).toString("hex"); // Generate a random token
  //send token to server with 0 status and emailid
  updateTokenToServer(verificationToken, email_id);
  const verificationLink = ` ${process.env.PINNACLE_APP_BASE_URL}/verify-email/${verificationToken}`;
  const mailOptions = {
    from: "support@ssccglpinnacle.com",
    to: email_id,
    subject: "Registration Email",
    text: `Click the following link to verify your email: ${verificationLink}`,
  };

  // Send the email
  transporter.sendMail(mailOptions, (error, info) => {
    if (error) {
      
      result = { status: "failed", message: error };
    } else {
      
      result = { status: "success", message: info.response };
    }
    res.json(result);
  });
};

const updateTokenToServerWithMobileFullName = async (
  token,
  email,
  mobile,
  full_name
) => {
  try {
    const resultSR = await StudentRegister.find({ mobile_number: mobile });
    if (resultSR.length > 0) {
      
      //update student register
      await StudentRegister.updateOne(
        { mobile_number: mobile },
        {
          token: token,
          token_status: "0",
          full_name: full_name,
          email_id: email,
        }
      );
      
    } else {
      
    }
  } catch (e) {
    
  }
};

exports.emailVerificationMobileFullName = async (req, res) => {
  const mobile_number = req.body.mobile_number;
  const email_id = req.body.email_id;
  const full_name = req.body.full_name;
  
  
  var result = "";
  const verificationToken = crypto.randomBytes(20).toString("hex"); // Generate a random token
  //send token to server with 0 status and emailid
  updateTokenToServerWithMobileFullName(
    verificationToken,
    email_id,
    mobile_number,
    full_name
  );
  const verificationLink = ` ${process.env.PINNACLE_APP_BASE_URL}/verify-email/${verificationToken}`;
  const mailOptions = {
    from: "support@ssccglpinnacle.com",
    to: email_id,
    subject: "Registration Email",
    text: `Click the following link to verify your email: ${verificationLink}`,
  };

  // Send the email
  transporter.sendMail(mailOptions, (error, info) => {
    if (error) {
      console.error(error);
      result = { status: "failed", message: error };
      //res.status(500).send('Error sending email');
    } else {
      
      result = { status: "success", message: info.response };
      //res.send('Email sent successfully');
    }
    res.json(result);
  });
};

exports.mobileVerificationEmailFullName = async (req, res) => {
  const mobile_number = req.body.mobile_number;
  const email_id = req.body.email_id;
  const full_name = req.body.full_name;
  
  
  
  try {
    var otp = Math.floor(1000 + Math.random() * 9000);
    sentOtp(mobile_number, "Student", otp);
    var result = { status: "success", otp: otp };
    await StudentRegister.updateOne(
      { email_id: email_id },
      {
        full_name: full_name,
      }
    );
    //const resultSR2 = await StudentRegister.find({mobile_number: mobile_number});
    res.json(result);
  } catch (e) {
    res.json({ status: "failed", message: "failed to update name" });
  }
};

const optInNumber = async (mobile) => {
  const axiosConfig = {
    url: "https://api.gupshup.io/sm/api/v1/app/opt/in/PinnacleCivilServices",
    method: "POST",
    data: mobile,
    headers: {
      apikey: "dax9pdciu3eh90621lhn1ylbgd8dmjix", // Replace with your actual API key
      "Content-Type": "application/x-www-form-urlencoded",
    },
    // Disabling SSL verification (not recommended for production)
    httpsAgent: new https.Agent({ rejectUnauthorized: false }),
  };
  try {
    const response = await axios(axiosConfig);
    
    
    //res.status(response.status).json(response.data);
  } catch (error) {
    
    
    //res.status(error.response?.status || 500).json({ error: 'An error occurred' });
  }
};

exports.payment = async (req, res) => {
  try {
    
    const options = {
      method: "POST",
      url: "https://sandbox.cashfree.com/pg/orders",
      headers: {
        accept: "application/json",
        "x-api-version": "2022-09-01",
        "content-type": "application/json",
        "x-client-id": "525548c5802522ef616779d7e45525",
        "x-client-secret": "3bed5dce0a3876c177ff5b1120dbff0a5f535b9a",
      },
      data: {
        customer_details: {
          customer_id: "111",
          customer_email: "mdahsan@ssccglpinnacle.com",
          customer_phone: "9971066162",
          customer_name: "haridatt bhatt",
        },
        //order_id: '123123',
        order_amount: 1,
        order_currency: "INR",
        order_meta: {
          return_url: `${process.env.PINNACLE_APP_BASE_URL}/testseriessingle/1`,
        },
      },
    };

    const response = await axios.request(options);
    
    
    res.json({
      status: "success",
      message: response.data.payment_session_id,
      order_id: response.data.order_id,
    });

    //   axios
    //     .request(options)
    //     .then(function (response) {
    //       
    //       
    //       res.json({'status': 'success', 'message': response.data.payment_session_id})
    //     })
    //     .catch(function (error) {
    //       console.error(error);
    //       res.json({'status': 'failed', 'message': error})
    //     });
  } catch (error) {
    console.error("Error creating order:", error.message);
    res.json({ status: "failed", message: error.message });
  }
};

const sendTemplate = async (data) => {
  const axiosConfig = {
    url: "http://api.gupshup.io/sm/api/v1/template/msg",
    method: "POST",
    data: data,
    headers: {
      apikey: "dax9pdciu3eh90621lhn1ylbgd8dmjix", // Replace with your actual API key
      "Content-Type": "application/x-www-form-urlencoded",
      Accept: "application/json",
    },
    // Disabling SSL verification (not recommended for production)
    httpsAgent: new https.Agent({ rejectUnauthorized: false }),
  };
  try {
    const response = await axios(axiosConfig);
    
    
    //res.status(response.status).json(response.data);
  } catch (error) {
    
    
    //res.status(error.response?.status || 500).json({ error: 'An error occurred' });
  }
};

exports.whatsAppOtp = async (req, res) => {
  const mobile_number = req.body.mobile_number;
  
  let mobile = "user=91" + mobile_number;
  
  optInNumber(mobile);
  var otp = Math.floor(1000 + Math.random() * 9000);
  otp = otp + "";
  
  let source = "917217743806";
  let destination = "91" + mobile_number;
  var templateJson = {
    id: "22d80f86-945e-4762-9d57-b94758196e9b",
    params: [otp],
  };
  
  var data =
    "template=" +
    JSON.stringify(templateJson) +
    "&source=" +
    source +
    "&destination=" +
    destination;
  
  sendTemplate(data);
  res.json({ otp: otp });
};

exports.loginGmail = async (req, res) => {
  try {
    const email_id = req.body.email;
    const full_name = req.body.name;
    
    
    const resultSR = await StudentRegister.find({ email_id: email_id });
    if (resultSR.length > 0) {
      //update token and token status
      await StudentRegister.updateOne(
        { email_id: email_id },
        {
          updated_ts: Date.now(),
          full_name: full_name,
        }
      );
      
      res.json({ status: "success", message: "updated" });
    } else {
      //insert to student register
      const student = new StudentRegister({
        email_id: email_id,
        register_type: "gmail",
        full_name: full_name,
      });
      await student.save();
      
      res.json({ status: "success", message: "inserted" });
    }
  } catch (e) {
    
    res.json({ status: "failed", message: "error login gmail" });
  }
};

exports.studentBoiData = async (req, res) => {
  try {
    const email_id = req.params.email_id;
    const stuentData = await StudentRegister.findOne({ email_id: email_id });
    
    res.json({ status: "success", data: stuentData });
  } catch (e) {
    
    res.json({ status: "failed", message: "error getting boi data" });
  }
};
