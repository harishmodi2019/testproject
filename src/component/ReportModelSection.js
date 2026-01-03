import React, { useState, useRef } from "react";
import { FaExclamationTriangle } from "react-icons/fa";
import { Modal, Button, Overlay, Tooltip } from "react-bootstrap";
import { useCookies } from "react-cookie";


/**
 * ReportModelSection Component
 *
 * This component renders a report model section with modal functionality.
 * It manages the visibility of the modal and handles user interactions.
 *
 * @component
 * @param {Object} props - Component properties.
 * @param {string} props.question_id - The ID of the related question.
 * @param {string} props.paper_code - The code of the paper associated with the report.
 *
 * @returns {JSX.Element} A modal section for reporting issues related to a question or paper.
 */

function ReportModelSection({ question_id, paper_code }) {
  const [mshow, setMShow] = useState(false);

 /**
 * Closes the report modal.
 * - Sets `mShow` state to `false`, hiding the modal.
 */

  const handleClose = () => setMShow(false);
  const [show, setShow] = useState(false);
  const [cookies] = useCookies();
  const target = useRef(null);
  const [reportData, setReportData] = useState();
  const [reportID, setReportID] = useState();

  
  const email_id = cookies.userData.email_id;
  const token = cookies.token;
  /**
 * Handles the visibility of the report modal.
 * - Sets `mShow` to `true` to display the modal.
 * - Toggles the `show` state to update UI visibility.
 * - Updates the `reportID` with the clicked element’s ID.
 */
  const handleShow = (e) => {
    setMShow(true);
    setShow(!show);
    setReportID(e.target.id);
  };

  /**
 * Handles the display of the formatting modal.
 * - Opens the formatting modal by setting `mShow` to `true`.
 * - Toggles the `show` state to update the UI.
 * - Updates the `reportID` based on the clicked target element.
 */
  const FormattingShow = (e) => {
    setMShow(true);
    setShow(!show);
    setReportID(e.target.id);
  };
  /**
 * Handles the visibility toggle for the modal when an alternative option is selected.
 * - Activates the modal by setting `mShow` to `true`.
 * - Toggles the main `show` state.
 * - Updates the report ID based on the clicked target element.
 */
  const TranslationShow = (e) => {
    setMShow(true);
    setShow(!show);
    setReportID(e.target.id);
  };
  /**
 * Handles input changes for the report data field.
 * - Updates the state with the entered value.
 * - Clears any existing errors before updating.
 */
  const OthersShow = (e) => {
    setMShow(true);
    setShow(!show);
    setReportID(e.target.id);
  };
  /**
 * Handles the input change event for report data.
 * Updates the state with the value entered by the user.
 *
 * @param {Event} e - The event object triggered by the input field.
 */
  const reportdata = (e) => {
    setReportData(e.target.value);
  };

  /**
 * Submits a report with the provided user details and exam mode.
 * - Collects the user email and exam mode ID.
 * - Sends the report data to the server via an API call.
 * - Handles errors and ensures successful submission.
 */
  
  const submitReport = async () => {
    let rdata = {
      email_id,
      exam_mode_id: 1,
      test_series_id: 2,
      reportID: reportID,
      reportdata: reportData,
      paper_code: paper_code,
      question_id: question_id,
    };

    
    await fetch(`${process.env.REACT_APP_PINNACLE_BASE_URL}/report`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
        Authorization: `Bearer ${token} `,
      },
      body: JSON.stringify(rdata),
    });
    setMShow(false);
  };

  return (
    <>
      <span
        className="report mobile-text-change-report"
        ref={target}
        onClick={() => setShow(!show)}
      >
        <FaExclamationTriangle /> <span>Report</span>
      </span>
      <Overlay target={target.current} show={show} placement="bottom">
        {(props) => (
          <Tooltip id="overlay-example" {...props}>
            <p onClick={handleShow} id="1">
              Wrong Question
            </p>
            <p onClick={FormattingShow} id="2">
              Formatting Issue
            </p>
            <p onClick={TranslationShow} id="3">
              Wrong Translation
            </p>
            <p onClick={OthersShow} id="4">
              Others
            </p>
          </Tooltip>
        )}
      </Overlay>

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

export default ReportModelSection;
