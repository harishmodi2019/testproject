import "./TestSeries.css";
import { Row, Col, Modal, Button } from "react-bootstrap";
import { useEffect, useState } from "react";
import { useCookies } from "react-cookie";
import { useNavigate, useParams } from "react-router-dom";
import check from "../images/check.png";
// import {  } from "react-router-dom";

import { useAuthContext } from "../hooks/useAuthContext";
import { addProfile } from "../redux/slices/userProfileSlice";
import { useSelector } from "react-redux";


/**
 * TestOverview component manages the display, access, and navigation of a single test series.
 * It handles user authentication, test unlock functionality, and interactions for attempting tests.
 *
 * @component
 * @param {Object} props - The component props.
 * @param {number} props.ExamID - The unique identifier for the exam.
 * @param {number} props.TierID - The unique identifier for the exam tier.
 * @param {string} props.TierName - The name of the exam tier.
 * @returns {JSX.Element} The TestOverview component rendering the test details and access controls.
 */

function TestOverview({
  ExamID,
  TierID,
  TierName,
  exam_mode_id,
  test_series_id,
  test_series_name,
  post_id,
  product_id,
}) {
  const navigate = useNavigate();
  const [cookies, setCookie] = useCookies();
  const [TestAccess, setTestAccess] = useState();
  const [show, setShow] = useState(false);
  const [otpshow, setOtpShow] = useState(false);
  const [showEmail, setEmailShow] = useState(false);
  const [RegisteredStd, setRegistered] = useState();
  const [mobile, setMobile] = useState("");
  const [Otp, setOtp] = useState();
  const [EnterOtp, setEnterOtp] = useState();
  const [EmailID, setEmailID] = useState();
  const [FullTest, setFullTest] = useState(0);
  const [SectionalTest, setSectionalTest] = useState(0);
  const [ChapterTest, setChapterTest] = useState(0);
  const [PreviousTest, setPreviousTest] = useState(0);
  const [TestSeriesName, setTestSeriesName] = useState(0);
  const [FullName, setFullName] = useState();

  const userProfile = useSelector((state) => state.userProfile);
  const { token } = useAuthContext();

  // 
  // 

  useEffect(() => {

    /**
 * Fetches the name of the test series from the server.
 * Sends a request with the `test_series_id` and retrieves the corresponding test series name.
 * This function is asynchronous as it involves a network request.
 *
 * @async
 * @returns {Promise<Response>} Resolves with the API response containing the test series name.
 */

    async function testName() {
      let test_name = { test_series_id: test_series_id };
      let test_series_request = await fetch(
        process.env.REACT_APP_PINNACLE_BASE_URL + "/testSeriesName",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(test_name),
        }
      );
      let test_series_response = await test_series_request.json();
      setTestSeriesName(test_series_response.test_series_name);
    }

    testName();
  }, []);

  // useEffect(() => {
  //   async function freeTestDataWeb() {
  //     let free_test_data_web = { exam_post_tier_id: TierID };
  //     let free_test_data_web_request = await fetch(
  //       process.env.REACT_APP_PINNACLE_BASE_URL + "/teatDetails",
  //       {
  //         method: "POST",
  //         headers: {
  //           "Content-Type": "application/json",
  //         },
  //         body: JSON.stringify(free_test_data_web),
  //       }
  //     );

  //     let free_test_data_web_response = await free_test_data_web_request.json();
  //     setFullTest(free_test_data_web_response.FullTest);
  //     setSectionalTest(free_test_data_web_response.SectionalTest);
  //     setChapterTest(free_test_data_web_response.ChapterTest);
  //     setPreviousTest(free_test_data_web_response.PreviousTest);
  //   }

  //   freeTestDataWeb();
  // }, []);

  // ***************************

  /**
 * Fetches free test data for the user from the server.
 * Retrieves test details based on the user's email and other parameters.
 * The function is asynchronous as it involves a network request.
 *
 * @async
 * @returns {Promise<void>} Resolves once the data is fetched and processed.
 */

  useEffect(() => {

    // * Fetches and processes free test data from the web.
    // * This function is responsible for retrieving test data, typically from an API or a predefined
    
    async function freeTestDataWeb() {
      let free_test_data_web = [
        {
          // email_id: "anishkumar@ssccglpinnacle.com",
          email_id: userProfile.email_id,
          exam_id: ExamID,
          tier_id: TierID,
        },
      ];

      let free_test_data_web_request = await fetch(
        process.env.REACT_APP_PINNACLE_BASE_URL + "/NewTestsWeb",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(free_test_data_web),
        }
      );

      let free_test_data_web_response = await free_test_data_web_request.json();
      

      // Initialize counters for each test type
      let fullTestCount = 0;
      let sectionalTestCount = 0;
      let chapterTestCount = 0;
      let previousTestCount = 0;

      // Iterate through the response to sum the test counts
      free_test_data_web_response.forEach((testData) => {
        testData.TestType.forEach((testType) => {
          switch (testType.exam_mode_id) {
            case 1:
              fullTestCount += testType.TotalTests;
              break;
            case 2:
              sectionalTestCount += testType.TotalTests;
              break;
            case 3:
              chapterTestCount += testType.TotalTests;
              break;
            case 4:
              previousTestCount += testType.TotalTests;
              break;
            default:
              break;
          }
        });
      });

      // Set the state with the summed values
      setFullTest(fullTestCount);
      setSectionalTest(sectionalTestCount);
      setChapterTest(chapterTestCount);
      setPreviousTest(previousTestCount);
    }

    freeTestDataWeb();
  }, [ExamID, TierID]);

  useEffect(() => {
    async function testAccess() {
      
      
       // Log post_id
       // Log ExamID
      
      // let test_access = [{ email_id: "neerajit@ssccglpinnacle.com" }];
      let test_access = [
        {
          //
          // email_id: "harishmodi@ssccglpinnacle.com",
          // email_id: "anishkumar@ssccglpinnacle.com",
          email_id: userProfile.email_id,
          post_id: post_id,
          exam_id: ExamID,
          tier_id: TierID,
          exam_mode_id: exam_mode_id,
          product_id: product_id,
        },
      ];
      let test_access_request = await fetch(
        process.env.REACT_APP_PINNACLE_BASE_URL + "/testSeriesAccess",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(test_access),
        }
      );
      let test_access_response = await test_access_request.json();
      setTestAccess(test_access_response.user_status);
    }

    testAccess();
  }, []);

  // Function to handle the closing action of a modal or UI component
// Sets the `show` state to `false`, effectively hiding the component

  const handleClose = () => setShow(false);
  /**
 * Opens a modal or UI component.
 * Sets the `show` state to `true`, making the component visible.
 */
  const handleShow = () => setShow(true);
  /*    const handleOtp = async () => {
      setOtpShow(true);
      setShow(false);
      let otp_data = { 'mobile': mobile, 'name': 'Student' }
      let otp_request = await fetch(process.env.REACT_APP_PINNACLE_BASE_URL + "/otp", {
         method: 'POST',
         headers: {
            "Content-Type": "application/json",
            "Accept": "application/json",
            "Authorization": "Bearer YOS8V94dc1Snf7pAkfm4M6bvv7EZEqDGCXkfwxHZ"
         },
         body: JSON.stringify(otp_data)
      });
      let otp_response = await otp_request.json();
      setOtp(otp_response.OTP)
   } */

  const handleEmail = () => {
    if (EnterOtp == Otp) {
      setOtpShow(false);
      setEmailShow(true);
    } else {
      alert("Please enter the OTP sent to " + mobile);
    }
  };

  const BuyFun = () => {
    // window.location.href =
    //   "https://ssccglpinnacle.com/product/Pinnacle-Test-Pass-";
    navigate(`/individualexamtestpassbuy/${product_id}`);
  };

  /**
 * Handles the email submission process.
 * Sets a cookie for the user's email with a 1-year expiration period.
 * This function is asynchronous as it may involve API calls.
 */

  const handleEmailSubmit = async () => {
    let days = 365;
    let expires = new Date();
    expires.setTime(expires.getTime() + days * 24 * 60 * 60 * 1000);
    setCookie("email_id", EmailID, {
      path: "/",
      expires,
    });
    setEmailShow(false);
    let std_details = [{ mobile, Otp, EmailID, FullName }];
    let product_buy_request = await fetch(
      process.env.REACT_APP_PINNACLE_BASE_URL + "/studentInfo",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(std_details),
      }
    );
    let product_buy_response = await product_buy_request.json();
    if (product_buy_response[0]["email_id"] != "") {
      window.location.href = `https://ssccglpinnacle.com/product.php?email_id=${EmailID}`;
    }
  };

  /**
 * Handles mobile number input change event.
 * Updates the state with the entered mobile number from the user input field.
 */

  const MobileFun = (e) => {
    setMobile(e.target.value);
  };

  /**
 * Handles OTP input change event.
 * Updates the state with the entered OTP value from the user input field.
 */

  const OtpFun = (e) => {
    setEnterOtp(e.target.value);
  };

  /*  useEffect(async () => {
      let email = { 'email_id': cookies.email_id }
      let result = await fetch(process.env.REACT_APP_PINNACLE_BASE_URL + '/checkregistration', {
         method: 'POST',
         headers: {
            "Content-Type": "application/json",
            "Accept": "application/json",
            "Authorization": "Bearer YOS8V94dc1Snf7pAkfm4M6bvv7EZEqDGCXkfwxHZ"
         },
         body: JSON.stringify(email)
      })
      let email_result = await result.json()
      setRegistered(0)
   }, []) */

  const HomeFun = () => {
    // window.location.href = "https://ssccglpinnacle.com";
    navigate('/');
  };

  /**
 * Navigates the user to the test series page.
 * If the user is not logged in (email_id is undefined), redirects to the home page.
 * Otherwise, navigates to the test series page associated with the user's email ID.
 */

  const TestSeriesFun = () => {
    if (cookies.email_id == undefined || cookies.email_id == "undefined") {
      navigate('/');
    } else {
      navigate(`/testseries/${cookies.email_id}`);
    }
  };

  /**
 * Navigates to the category exam page.
 * Redirects the user to the exam category based on the `ExamID`.
 */

  const ExamFun = () => {
    navigate(`/CategoryExam/${ExamID}`);
  };

  /**
 * Navigates to the test series page for the selected exam tier.
 * Redirects the user to the appropriate test series based on the `TierID`.
 */

  const ExamTietFun = () => {
    navigate(`/TestSeriesSingle/${TierID}`);
  };

  /**
 * Navigates to the test series list page based on the selected exam mode and tier.
 * Redirects the user to the appropriate test series listing.
 */
  const TestseriesListFun = () => {
    navigate(`/TestseriesList/${exam_mode_id}/${TierID}`);
  };

  /**
 * Displays an alert message for invalid mobile number input.
 * Used for validating user input before proceeding further.
 *
 * @returns {void} This function does not return anything.
 */

  const ValidationFun = () => {
    alert("Please Enter Valid Mobile Number");
  };
  return (
    <>
      <div className="section-first-category-exam-page font-size12 margin-top10 margin-bottom10">
        <div className="test-pass-container">
          <ul className="breadcrumb">
            <li
              className="secondary"
              // onClick={HomeFun}
              style={{ cursor: "pointer" }}
            >
              Home
            </li>
            <li
              className="secondary"
              // onClick={TestSeriesFun}
              style={{ cursor: "pointer" }}
            >
              Test Series
            </li>
            <li
              className="secondary"
              // onClick={ExamFun}
              style={{ cursor: "pointer" }}
            >
              {ExamID == 1 ? "SSC" : ExamID == 2 ? "Delhi Police" : "Railway"}
            </li>
            <li
              className="secondary"
              // onClick={ExamTietFun}
              // style={{ cursor: "pointer" }}
            >
              {TierName}
            </li>
            {exam_mode_id && (
              <li
                className="secondary"
                // onClick={TestseriesListFun}
                // style={{ cursor: "pointer" }}
              >
                {exam_mode_id == 1
                  ? "Full Test"
                  : exam_mode_id == 2
                  ? "Sectional Test"
                  : exam_mode_id == 3
                  ? "Chapter Wise Test"
                  : exam_mode_id == 4
                  ? "PYP Test"
                  : ""}
              </li>
            )}
            {test_series_name && (
              <li
                className="secondary"
                // onClick={ExamTietFun}
                // style={{ cursor: "pointer" }}
              >
                {test_series_name}
              </li>
            )}
            {/* {TestSeriesName && <li className="gray">{TestSeriesName}</li>} */}
          </ul>
        </div>
      </div>
      <div className="full-width bg-skyblue div-padding2025">
        <div className="test-pass-container">
          <h5 className="center-align">
            {TierName}: India's most comprehensive Test Series
          </h5>
          <p className="center-align">
            Full length Mock tests | PYP TCS | Sectional Tests | Chapter wise
            Test
          </p>
          <Row className="margin-center">
            <Col md={5} style={{ padding: "0px", fontSize: "14px" }}>
              {/* <svg
                className="bg-secondary bg-width"
                xmlns="http://www.w3.org/2000/svg"
                width="20.133"
                height="20.533"
                viewBox="0 0 20.133 20.533"
              >
                <path
                  id="ios-checkmark-circle"
                  d="M13.442,3.375A10.166,10.166,0,0,0,3.375,13.642,10.166,10.166,0,0,0,13.442,23.908,10.166,10.166,0,0,0,23.508,13.642,10.166,10.166,0,0,0,13.442,3.375ZM18.6,10.8l-6.47,6.629h0a.867.867,0,0,1-.562.272.842.842,0,0,1-.566-.281L8.282,14.658a.2.2,0,0,1,0-.281l.862-.879a.185.185,0,0,1,.271,0l2.149,2.192,5.9-6.066a.19.19,0,0,1,.136-.059.175.175,0,0,1,.136.059l.847.894A.2.2,0,0,1,18.6,10.8Z"
                  transform="translate(-3.375 -3.375)"
                  fill="#e71134"
                />
              </svg> */}
              <p>
                <img
                  style={{ height: "18px", width: "18px" }}
                  src={check}
                  alt=""
                />{" "}
                {FullTest} Full Test, {PreviousTest} PYP Test, {SectionalTest}{" "}
                Sectional Test, {ChapterTest} Chapter Test
                {/* {exam_mode_id ? 
                
                  <>
                    {exam_mode_id == 1
                      ? "Full Test"
                      : exam_mode_id == 2
                      ? "Sectional Test"
                      : exam_mode_id == 3
                      ? "Chapter Wise Test"
                      : exam_mode_id == 4
                      ? "PYP Test"
                      : "" } 
                  </>
                : TierName} */}
              </p>
            </Col>
            <Col md={4} style={{ padding: "0px", fontSize: "14px" }}>
              {/* <svg
                className="bg-secondary bg-width"
                xmlns="http://www.w3.org/2000/svg"
                width="20.133"
                height="20.533"
                viewBox="0 0 20.133 20.533"
              >
                <path
                  id="ios-checkmark-circle"
                  d="M13.442,3.375A10.166,10.166,0,0,0,3.375,13.642,10.166,10.166,0,0,0,13.442,23.908,10.166,10.166,0,0,0,23.508,13.642,10.166,10.166,0,0,0,13.442,3.375ZM18.6,10.8l-6.47,6.629h0a.867.867,0,0,1-.562.272.842.842,0,0,1-.566-.281L8.282,14.658a.2.2,0,0,1,0-.281l.862-.879a.185.185,0,0,1,.271,0l2.149,2.192,5.9-6.066a.19.19,0,0,1,.136-.059.175.175,0,0,1,.136.059l.847.894A.2.2,0,0,1,18.6,10.8Z"
                  transform="translate(-3.375 -3.375)"
                  fill="#e71134"
                />
              </svg> */}
              <p>
                <img
                  style={{ height: "18px", width: "18px" }}
                  src={check}
                  alt=""
                />{" "}
                Test Series Available in Hindi & English
              </p>
            </Col>
            <Col md={3} style={{ padding: "0px", fontSize: "14px" }}>
              {/* <svg
                className="bg-secondary bg-width"
                xmlns="http://www.w3.org/2000/svg"
                width="20.133"
                height="20.533"
                viewBox="0 0 20.133 20.533"
              >
                <path
                  id="ios-checkmark-circle"
                  d="M13.442,3.375A10.166,10.166,0,0,0,3.375,13.642,10.166,10.166,0,0,0,13.442,23.908,10.166,10.166,0,0,0,23.508,13.642,10.166,10.166,0,0,0,13.442,3.375ZM18.6,10.8l-6.47,6.629h0a.867.867,0,0,1-.562.272.842.842,0,0,1-.566-.281L8.282,14.658a.2.2,0,0,1,0-.281l.862-.879a.185.185,0,0,1,.271,0l2.149,2.192,5.9-6.066a.19.19,0,0,1,.136-.059.175.175,0,0,1,.136.059l.847.894A.2.2,0,0,1,18.6,10.8Z"
                  transform="translate(-3.375 -3.375)"
                  fill="#e71134"
                />
              </svg> */}
              <p>
                <img
                  style={{ height: "18px", width: "18px" }}
                  src={check}
                  alt=""
                />{" "}
                Paper Solutions by CGL Experts
              </p>
            </Col>
          </Row>
          <div className="wd50 margin-center center-align fln">
            {TestAccess == 1 ? (
              ""
            ) : (
              <button
                className="unlock-button br2 unlock-button-padding wd50"
                onClick={RegisteredStd == "0" ? handleShow : BuyFun}
              >
                Unlock all exams
              </button>
            )}
          </div>
        </div>
      </div>

      <Modal show={show} onHide={handleClose}>
        <div className="mobilebody">
          <p
            style={{ textAlign: "center", fontSize: "18px", fontWeight: "600" }}
          >
            Continue to Attempt
          </p>
          <p style={{ textAlign: "center", fontSize: "13px" }}>
            Boost your exam preparation with us
          </p>
          <input
            type="number"
            placeholder="Enter Mobile Number"
            className="entermobile"
            onChange={MobileFun}
          />
        </div>
        {/* <Button onClick={(mobile.length < 10 || mobile.length > 12) ? ValidationFun : handleOtp} className='continue-btn'>
               Continue
            </Button> */}
      </Modal>

      <Modal show={otpshow}>
        <div className="mobilebody">
          <p
            style={{ textAlign: "center", fontSize: "18px", fontWeight: "600" }}
          >
            Enter OTP
          </p>
          <p style={{ textAlign: "center", fontSize: "13px" }}>
            Please enter the OTP sent to {mobile}
          </p>
          <input
            type="number"
            placeholder="Enter OTP"
            className="entermobile"
            onChange={OtpFun}
          />
        </div>
        <Button onClick={handleEmail} className="continue-btn">
          Submit OTP
        </Button>
      </Modal>

      <Modal show={showEmail}>
        <div className="mobilebody">
          <p
            style={{
              textAlign: "center",
              fontSize: "18px",
              fontWeight: "600",
              marginTop: "4%",
              marginBottom: "1%",
            }}
          >
            Enter Your Name
          </p>
          <input
            type="text"
            placeholder="Enter Name"
            className="entermobile"
            onChange={(e) => setFullName(e.target.value)}
          />
          <p
            style={{
              textAlign: "center",
              fontSize: "18px",
              fontWeight: "600",
              marginTop: "4%",
              marginBottom: "1%",
            }}
          >
            Enter Email ID
          </p>
          <input
            type="text"
            placeholder="Enter Email ID"
            className="entermobile"
            onChange={(e) => setEmailID(e.target.value)}
          />
        </div>
        <Button onClick={handleEmailSubmit} className="continue-btn">
          Continue
        </Button>
      </Modal>
    </>
  );
}

export default TestOverview;
