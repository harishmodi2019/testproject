import React, { useState, useRef, useEffect } from "react";
import { FaExclamationTriangle } from "react-icons/fa";
import { Modal, Button, Overlay, Tooltip } from "react-bootstrap";
import { useCookies } from "react-cookie";
import { useSelector } from "react-redux";
import { useAuthContext } from "../hooks/useAuthContext";

/**
 * Renders the Solution Report component.
 * - Displays detailed information about a specific question.
 * - Uses `useAuthContext` and `useSelector` to access user authentication and Redux store data.
 * - Handles interactions related to reporting an issue with a question.
 */
function SolutionReport({
  question_id,
  paper_code,
  exam_mode_id,
  test_series_id,
}) {
  const [cookies] = useCookies();
  const [mshow, setMShow] = useState(false);
  const [show, setShow] = useState(false);
  const [reportData, setReportData] = useState();
  const [reportID, setReportID] = useState();
    const userProfile = useSelector((state) => state.userProfile);
    const { token } = useAuthContext();
  
  const target = useRef(null);

 /**
 * Closes the report modal.
 * - Sets `mShow` to `false`, hiding the modal.
 * - Ensures the report submission form or popup is closed when triggered.
 */
  const handleClose = () => setMShow(false);

  /**
 * Handles the display of the report modal.
 * - Opens the modal (`mShow`) to allow users to report an issue.
 * - Toggles the `show` state to control the visibility of the report section.
 * - Updates the `reportID` state with the selected issue's ID.
 */
  const handleShow = (e) => {
    setMShow(true);
    setShow(!show);
    setReportID(e.target.id);
  };

  /**
 * Handles the "Formatting Issue" report action.
 * - Opens a modal (`mShow`) for reporting formatting-related issues.
 * - Toggles the `show` state, controlling visibility of the report section.
 * - Updates the `reportID` state with the event target's ID.
 */
  const FormattingShow = (e) => {
    setMShow(true);
    setShow(!show);
    setReportID(e.target.id);
  };
  /**
 * Handles the "Translation Issue" report action.
 * - Displays the modal (`mShow`) for reporting translation-related issues.
 * - Toggles the `show` state, controlling visibility of the report section.
 * - Updates the `reportID` state with the event target's ID.
 */
  const TranslationShow = (e) => {
    setMShow(true);
    setShow(!show);
    setReportID(e.target.id);
  };
  /**
 * Handles the "Others" option in the report section.
 * - Sets `mShow` to `true`, likely displaying a modal for additional reporting options.
 * - Toggles the `show` state to manage the visibility of the report section.
 * - Updates the `reportID` state with the event target's ID.
 */
  const OthersShow = (e) => {
    setMShow(true);
    setShow(!show);
    setReportID(e.target.id);
  };
  /**
 * Handles the "Wrong Answer" action by updating UI states.
 * - Sets `mShow` to `true`, likely displaying a modal for reporting a wrong answer.
 * - Toggles the `show` state, controlling the visibility of a report section.
 * - Updates the `reportID` state with the event target's ID.
 */
  const WrongAnswer = (e) => {
    setMShow(true);
    setShow(!show);
    setReportID(e.target.id);
  };

 /**
 * Handles the "No Solution" action by updating UI states.
 * - Sets `mShow` to `true`, likely opening a modal or message.
 * - Toggles the `show` state, controlling visibility of a section.
 * - Updates the `reportID` state with the event target's ID.
 */
  const NoSolution = (e) => {
    setMShow(true);
    setShow(!show);
    setReportID(e.target.id);
  };

 /**
 * Handles the input change event for report data.
 * 
 * - Updates the `reportData` state with the user's input value.
 * - Used to track and manage user input for report submission.
 */
  const reportdata = (e) => {
    setReportData(e.target.value);
  };

  /**
 * Submits the report data to the server.
 * - Constructs the report data (`rdata`) including the user's email.
 * - Sends the data to an API for processing (to be implemented).
 * - Can be extended to handle responses, validation, and error handling.
 */

  const submitReport = async () => {
    let rdata = {
      // email_id: cookies.email_id,
      // email_id: "anshulji100@gmail.com",
      email_id: userProfile.email_id,
      exam_mode_id: exam_mode_id,
      test_series_id: test_series_id,
      reportID: reportID,
      reportdata: reportData,
      paper_code: paper_code,
      question_id: question_id,
    };
    const response = await fetch(process.env.REACT_APP_PINNACLE_BASE_URL + "/report", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
        Authorization: "Bearer YOS8V94dc1Snf7pAkfm4M6bvv7EZEqDGCXkfwxHZ",
      },
      body: JSON.stringify(rdata),
    });
    const responseData = await response.json();
    

    setMShow(false);
  };

  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const ref = useRef();
  useEffect(() => {
 /**
 * Checks if the user clicks outside a specific referenced element.
 * - If the menu is open and the click target is outside `ref.current`, it closes the menu.
 * - Prevents unintended interactions by detecting clicks outside a designated area.
 */
    const checkIfClickedOutside = (e) => {
      if (isMenuOpen && ref.current && !ref.current.contains(e.target)) {
        setIsMenuOpen(false);
      }
    };

    document.addEventListener("mousedown", checkIfClickedOutside);

    return () => {
      document.removeEventListener("mousedown", checkIfClickedOutside);
    };
  }, [isMenuOpen]);

  return (
    <>
      <span className="sol-report" ref={target} onClick={() => setShow(!show)}>
        <FaExclamationTriangle /> Report
      </span>
      <Overlay target={target.current} show={show} placement="bottom">
        {(props) => (
          <Tooltip id="overlay-example" {...props}>
            <p onClick={handleShow} id="1">
              Wrong Question
            </p>
            <p onClick={WrongAnswer} id="5">
              Wrong Answer
            </p>
            <p onClick={FormattingShow} id="2">
              Formatting Issue
            </p>
            <p onClick={TranslationShow} id="3">
              Wrong Translation
            </p>
            <p onClick={NoSolution} id="6">
              No Solution
            </p>
            <p onClick={OthersShow} id="4">
              Others
            </p>
          </Tooltip>
        )}
      </Overlay>

      {/*  <div className="wrapper" ref={ref}>
                <button className="sol-report" onClick={() => setIsMenuOpen(oldState => !oldState)}>
                <FaExclamationTriangle /> Report
                </button>
                {isMenuOpen && (
                    <ul className="tooltip-inner">
                        <li onClick={NoSolution} id="6">No Solution</li>
                        <li onClick={OthersShow} id="4">Others</li>
                        <li onClick={handleShow} id="1">Wrong Question</li>
                        <li onClick={WrongAnswer} id="5">Wrong Answer</li>
                        <li onClick={FormattingShow} id="2">Formatting Issue</li>
                        <li onClick={TranslationShow} id="3">Wrong Translation</li>
                    </ul>
                )}
            </div> */}
      <Modal show={mshow} onHide={handleClose} keyboard={false}>
        <Modal.Header closeButton>
          <Modal.Title>Tell Us more</Modal.Title>
        </Modal.Header>
        <Modal.Body className="report-model">
          <textarea
            className="report-text"
            name="reporttext"
            onChange={reportdata}
            placeholder="Please tell us more about the issue for the quick resolution."
          />
        </Modal.Body>
        <Modal.Footer>
          <Button variant="info" onClick={submitReport}>
            Submit
          </Button>
        </Modal.Footer>
      </Modal>
    </>
  );
}

export default SolutionReport;



// import React, { useState, useRef, useEffect } from "react";
// import { FaExclamationTriangle } from "react-icons/fa";
// import { Modal, Button, Overlay, Tooltip } from "react-bootstrap";
// import { useCookies } from "react-cookie";

// function SolutionReport({
//   question_id,
//   paper_code,
//   exam_mode_id,
//   test_series_id,
// }) {
//   const [cookies] = useCookies();
//   const [mshow, setMShow] = useState(false);
//   const handleClose = () => setMShow(false);
//   const [show, setShow] = useState(false);
//   const target = useRef(null);
//   const tooltipRef = useRef(null);
//   const [reportData, setReportData] = useState();
//   const [reportID, setReportID] = useState();

//   const handleShow = (e) => {
//     setMShow(true);
//     setShow(false);
//     setReportID(e.target.id);
//   };
//   const FormattingShow = (e) => {
//     setMShow(true);
//     setShow(false);
//     setReportID(e.target.id);
//   };
//   const TranslationShow = (e) => {
//     setMShow(true);
//     setShow(false);
//     setReportID(e.target.id);
//   };
//   const OthersShow = (e) => {
//     setMShow(true);
//     setShow(false);
//     setReportID(e.target.id);
//   };
//   const WrongAnswer = (e) => {
//     setMShow(true);
//     setShow(false);
//     setReportID(e.target.id);
//   };
//   const NoSolution = (e) => {
//     setMShow(true);
//     setShow(false);
//     setReportID(e.target.id);
//   };
//   const reportdata = (e) => {
//     setReportData(e.target.value);
//   };
//   const submitReport = async () => {
//     let rdata = {
//       // email_id: cookies.email_id,
//       email_id: "anshulji100@gmail.com",
//       exam_mode_id: exam_mode_id,
//       test_series_id: test_series_id,
//       reportID: reportID,
//       reportdata: reportData,
//       paper_code: paper_code,
//       question_id: question_id,
//     };
//     const response = await fetch(process.env.REACT_APP_PINNACLE_BASE_URL + "/report", {
//       method: "POST",
//       headers: {
//         "Content-Type": "application/json",
//         Accept: "application/json",
//         Authorization: "Bearer YOS8V94dc1Snf7pAkfm4M6bvv7EZEqDGCXkfwxHZ",
//       },
//       body: JSON.stringify(rdata),
//     });
//     const responseData = await response.json();
//     

//     setMShow(false);
//   };

//   const [isMenuOpen, setIsMenuOpen] = useState(false);
//   const ref = useRef();
//   useEffect(() => {
//     const checkIfClickedOutside = (e) => {
//       if (
//         (show && tooltipRef.current && !tooltipRef.current.contains(e.target)) ||
//         (isMenuOpen && ref.current && !ref.current.contains(e.target))
//       ) {
//         setShow(false);
//         setIsMenuOpen(false);
//       }
//     };

//     document.addEventListener("mousedown", checkIfClickedOutside);

//     return () => {
//       document.removeEventListener("mousedown", checkIfClickedOutside);
//     };
//   }, [show, isMenuOpen]);

//   return (
//     <>      
//       <span className="sol-report" ref={target} onClick={() => setShow(!show)}>
//         <FaExclamationTriangle /> Report
//       </span>
//       <Overlay target={target.current} show={show} placement="bottom">
//         {(props) => (
//           <Tooltip id="overlay-example" {...props} ref={tooltipRef}>
//             <p onClick={handleShow} id="1">
//               Wrong Question
//             </p>
//             <p onClick={WrongAnswer} id="5">
//               Wrong Answer
//             </p>
//             <p onClick={FormattingShow} id="2">
//               Formatting Issue
//             </p>
//             <p onClick={TranslationShow} id="3">
//               Wrong Translation
//             </p>
//             <p onClick={NoSolution} id="6">
//               No Solution
//             </p>
//             <p onClick={OthersShow} id="4">
//               Others
//             </p>
//           </Tooltip>
//         )}
//       </Overlay>

//       {/*  <div className="wrapper" ref={ref}>
//                 <button className="sol-report" onClick={() => setIsMenuOpen(oldState => !oldState)}>
//                 <FaExclamationTriangle /> Report
//                 </button>
//                 {isMenuOpen && (
//                     <ul className="tooltip-inner">
//                         <li onClick={NoSolution} id="6">No Solution</li>
//                         <li onClick={OthersShow} id="4">Others</li>
//                         <li onClick={handleShow} id="1">Wrong Question</li>
//                         <li onClick={WrongAnswer} id="5">Wrong Answer</li>
//                         <li onClick={FormattingShow} id="2">Formatting Issue</li>
//                         <li onClick={TranslationShow} id="3">Wrong Translation</li>
//                     </ul>
//                 )}
//             </div> */}
//       <Modal show={mshow} onHide={handleClose} keyboard={false}>
//         <Modal.Header closeButton>
//           <Modal.Title>Tell Us more</Modal.Title>
//         </Modal.Header>
//         <Modal.Body className="report-model">
//           <textarea
//             className="report-text"
//             name="reporttext"
//             onChange={reportdata}
//             placeholder="Please tell us more about the issue for the quick resolution."
//           ></textarea>
//         </Modal.Body>
//         <Modal.Footer>
//           <Button variant="info" onClick={submitReport}>
//             Submit
//           </Button>
//         </Modal.Footer>
//       </Modal>
//     </>
//   );
// }

// export default SolutionReport;




// import React, { useState, useRef, useEffect } from "react";
// import { FaExclamationTriangle } from "react-icons/fa";
// import { Modal, Button, Overlay, Tooltip } from "react-bootstrap";
// import { useCookies } from "react-cookie";

// import "./SolutionReport.css";

// function SolutionReport({
//   question_id,
//   paper_code,
//   exam_mode_id,
//   test_series_id,
// }) {
//   const [cookies] = useCookies();
//   const [mshow, setMShow] = useState(false);
//   const handleClose = () => setMShow(false);
//   const [show, setShow] = useState(false);
//   const target = useRef(null);
//   const tooltipRef = useRef(null);
//   const [reportData, setReportData] = useState("");
//   const [reportID, setReportID] = useState();

//   const handleShow = (e) => {
//     setMShow(true);
//     setShow(false);
//     setReportID(e.target.id);
//   };

//   const handleIssueClick = (e) => {
//     setMShow(true);
//     setShow(false);
//     setReportID(e.target.id);
//   };

//   const reportdata = (e) => {
//     setReportData(e.target.value);
//   };

//   const submitReport = async () => {
//     let rdata = {
//       email_id: "anshulji100@gmail.com",
//       exam_mode_id: exam_mode_id,
//       test_series_id: test_series_id,
//       reportID: reportID,
//       reportdata: reportData,
//       paper_code: paper_code,
//       question_id: question_id,
//     };
//     const response = await fetch(process.env.REACT_APP_PINNACLE_BASE_URL + "/report", {
//       method: "POST",
//       headers: {
//         "Content-Type": "application/json",
//         Accept: "application/json",
//         Authorization: "Bearer YOS8V94dc1Snf7pAkfm4M6bvv7EZEqDGCXkfwxHZ",
//       },
//       body: JSON.stringify(rdata),
//     });
//     const responseData = await response.json();
//     

//     setMShow(false);
//   };

//   useEffect(() => {
//     const checkIfClickedOutside = (e) => {
//       if (show && tooltipRef.current && !tooltipRef.current.contains(e.target) && !target.current.contains(e.target)) {
//         setShow(false);
//       }
//     };

//     document.addEventListener("mousedown", checkIfClickedOutside);

//     return () => {
//       document.removeEventListener("mousedown", checkIfClickedOutside);
//     };
//   }, [show]);

//   return (
//     <div >
//       <span className="sol-report" ref={target} onClick={() => setShow(!show)}>
//         <FaExclamationTriangle /> Report
//       </span>
//       <Overlay target={target.current} show={show} placement="bottom" containerPadding={20} className="TooltipOverlay">
//         {(props) => (
//           <Tooltip id="overlay-example" {...props} ref={tooltipRef}>
//             <p onClick={handleIssueClick} id="1">
//               Wrong Question
//             </p>
//             <p onClick={handleIssueClick} id="5">
//               Wrong Answer
//             </p>
//             <p onClick={handleIssueClick} id="2">
//               Formatting Issue
//             </p>
//             <p onClick={handleIssueClick} id="3">
//               Wrong Translation
//             </p>
//             <p onClick={handleIssueClick} id="6">
//               No Solution
//             </p>
//             <p onClick={handleIssueClick} id="4">
//               Others
//             </p>
//           </Tooltip>
//         )}
//       </Overlay>

//       <Modal show={mshow} onHide={handleClose} keyboard={false}>
//         <Modal.Header closeButton>
//           <Modal.Title>Tell Us more</Modal.Title>
//         </Modal.Header>
//         <Modal.Body className="report-model">
//           <textarea
//             className="report-text"
//             name="reporttext"
//             onChange={reportdata}
//             placeholder="Please tell us more about the issue for the quick resolution."
//           ></textarea>
//         </Modal.Body>
//         <Modal.Footer>
//           <Button variant="info" onClick={submitReport}>
//             Submit
//           </Button>
//         </Modal.Footer>
//       </Modal>
//     </div>
//   );
// }

// export default SolutionReport;



// import React, { useState, useRef, useEffect } from "react";
// import { FaExclamationTriangle } from "react-icons/fa";
// import { Modal, Button } from "react-bootstrap";
// import { useCookies } from "react-cookie";
// import CustomOverlay from "./CustomOverlay"; // Import the custom overlay

// function SolutionReport({
//   question_id,
//   paper_code,
//   exam_mode_id,
//   test_series_id,
// }) {
//   const [cookies] = useCookies();
//   const [mshow, setMShow] = useState(false);
//   const handleClose = () => setMShow(false);
//   const [show, setShow] = useState(false);
//   const target = useRef(null);
//   const [reportData, setReportData] = useState("");
//   const [reportID, setReportID] = useState();

//   const handleShow = (e) => {
//     setMShow(true);
//     setShow(false);
//     setReportID(e.target.id);
//   };

//   const handleIssueClick = (e) => {
//     setMShow(true);
//     setShow(false);
//     setReportID(e.target.id);
//   };

//   const reportdata = (e) => {
//     setReportData(e.target.value);
//   };

//   const submitReport = async () => {
//     let rdata = {
//       email_id: "anshulji100@gmail.com",
//       exam_mode_id: exam_mode_id,
//       test_series_id: test_series_id,
//       reportID: reportID,
//       reportdata: reportData,
//       paper_code: paper_code,
//       question_id: question_id,
//     };
//     const response = await fetch(process.env.REACT_APP_PINNACLE_BASE_URL + "/report", {
//       method: "POST",
//       headers: {
//         "Content-Type": "application/json",
//         Accept: "application/json",
//         Authorization: "Bearer YOS8V94dc1Snf7pAkfm4M6bvv7EZEqDGCXkfwxHZ",
//       },
//       body: JSON.stringify(rdata),
//     });
//     const responseData = await response.json();
//     

//     setMShow(false);
//   };

//   return (
//     <>
//       <span className="sol-report" ref={target} onClick={() => setShow(!show)}>
//         <FaExclamationTriangle /> Report
//       </span>
//       <CustomOverlay show={show} target={target} onClose={() => setShow(false)}>
//         <div>
//           <p onClick={handleIssueClick} id="1">
//             Wrong Question
//           </p>
//           <p onClick={handleIssueClick} id="5">
//             Wrong Answer
//           </p>
//           <p onClick={handleIssueClick} id="2">
//             Formatting Issue
//           </p>
//           <p onClick={handleIssueClick} id="3">
//             Wrong Translation
//           </p>
//           <p onClick={handleIssueClick} id="6">
//             No Solution
//           </p>
//           <p onClick={handleIssueClick} id="4">
//             Others
//           </p>
//         </div>
//       </CustomOverlay>

//       <Modal show={mshow} onHide={handleClose} keyboard={false}>
//         <Modal.Header closeButton>
//           <Modal.Title>Tell Us more</Modal.Title>
//         </Modal.Header>
//         <Modal.Body className="report-model">
//           <textarea
//             className="report-text"
//             name="reporttext"
//             onChange={reportdata}
//             placeholder="Please tell us more about the issue for the quick resolution."
//           ></textarea>
//         </Modal.Body>
//         <Modal.Footer>
//           <Button variant="info" onClick={submitReport}>
//             Submit
//           </Button>
//         </Modal.Footer>
//       </Modal>
//     </>
//   );
// }

// export default SolutionReport;
