import React, { useRef, useState } from "react";
// import { useSubmit, Form } from "react-router-dom";

import classes from "./DummyComponent.module.css";

// const correctOTP = "123456" // fetched from your server

function OtpVerification({ numberOfDigits = 6, handleVerifyOtp, termsAccepted }) {
  //   const submit = useSubmit();

  const [otp, setOtp] = useState(new Array(numberOfDigits).fill(""));
  // const [otp, setOtpLocal] = useState(new Array(numberOfDigits).fill(""));
  const [otpError, setOtpError] = useState(null);
  const otpBoxReference = useRef([]);
/**
 * Handles changes in the OTP input fields.
 * - Updates the OTP state with the entered digit.
 * - Moves focus to the next input field if a digit is entered.
 * - Clears any previous OTP error messages.
 */
  function handleChange(value, index) {
    setOtpError(null);
    let newArr = [...otp];
    newArr[index] = value;
    setOtp(newArr);
    // setOtpLocal(newArr);
    // setOtp(newArr.join(""));
    
    

    if (value && index < numberOfDigits - 1) {
      otpBoxReference.current[index + 1].focus();
    }
  }

  /**
 * Handles keyboard navigation in the OTP input fields.
 * - Moves focus to the previous field when backspace is pressed in an empty field.
 * - Moves focus to the next field when a key is entered or Enter is pressed.
 */
  function handleBackspaceAndEnter(e, index) {
    setOtpError(null);
    if (e.key === "Backspace" && !e.target.value && index > 0) {
      otpBoxReference.current[index - 1].focus();
    }

    if (
      (e.target.value && index < numberOfDigits - 1) ||
      (e.key === "Enter" && index < numberOfDigits - 1)
    ) {
      otpBoxReference.current[index + 1].focus();
    }
  }

  /**
 * Handles the submission of the OTP for verification. 
 * This function collects the OTP entered by the user, validates it, 
 * and triggers the OTP verification process.
 */
  async function handleOnSubmit() {
    const mobileOtp = parseInt(otp.join(""), 10);
    
    if (mobileOtp.toString().length === 6) {
      
      //   submit({ mobileOtp }, { action: "/MobileVerify", method: "post" });

      handleVerifyOtp(mobileOtp);

      // const data = { otp: mobileOtp}
      // try{
      //     const response = await fetch (process.env.REACT_APP_PINNACLE_BASE_URL + '/api/v1/users/mobileOtpVerificationReport', {
      //       method: 'POST',
      //       headers: { 'Content-Type': 'application/json' },
      //       body: JSON.stringify(data),
      //     })

      //     if(response.ok){
      //       const responseData = await response.json();
      //       

      //     }
      //   } catch(e){
      //     console.error('Error fetching data:', e);
      //   }
    } else {
      setOtpError("❌ Wrong OTP Please Check Again");
    }
  }

  // useEffect(() => {
  //   if(otp.join("") !== "" && otp.join("") !== correctOTP){
  //     setOtpError("❌ Wrong OTP Please Check Again")
  //   }else{
  //     setOtpError(null)
  //   }
  //  }, [otp]);

  return (
    <>
      <div className={` ${classes.otpInputDiv}`}>
        {otp.map((digit, index) => (
          <input
            key={index}
            value={digit}
            name="mobileOtp"
            maxLength={1}
            onChange={(e) => handleChange(e.target.value, index)}
            onKeyUp={(e) => handleBackspaceAndEnter(e, index)}
            ref={(reference) => (otpBoxReference.current[index] = reference)}
            // className={classes.otpInputBox}
            className={classes.input}
          />
        ))}
        <button
          className={` ${classes.actionButton} `}
          onClick={handleOnSubmit}
          disabled={!termsAccepted} // Disable button if terms are not accepted
        >
          Verify OTP
        </button>
      </div>
      <p className={`text-lg mt-4 ${otpError ? classes.errorMessage : ""}`}>
        {otpError}
      </p>

      <div className={` ${classes.resendOtp} `}/>
      {/*
      <p className="text-base text-white mt-6 mb-4">One Time Password (OTP)</p>
      <p className="text-2xl font-medium text-white mt-12">OTP Input With Validation</p>
        <p className="text-base text-white mt-4 bg-[#323232] p-4 rounded-md">A special type of input box where as user types, it checks if the otp is correct else it shows an error message below with a shake animation.</p>
     <p className={`text-lg text-white mt-4 ${otpError ? 'error-show' : ''}`}>{otpError}</p>
     <Form method="post" >
      </Form>
    */}
    </>
  );
}

export default OtpVerification;
