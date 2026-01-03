import React, { useState, useRef } from "react";
import { FaExclamationTriangle } from "react-icons/fa";
import { Modal, Button, Overlay, Tooltip } from "react-bootstrap";
import { useCookies } from "react-cookie";
import { useSelector } from "react-redux";

/** 
 * This component handles the report modal functionality. It manages modal visibility, 
 * state handling, and interactions related to a report.
 */

function ReportModel({ question_id, paper_code }) {
  const [mshow, setMShow] = useState(false);
/*
 * Closes the modal by setting its visibility state to false.
 * This function updates the `mshow` state to hide the modal.
 */
  const handleClose = () => setMShow(false);
  const [show, setShow] = useState(false);
  const [cookies] = useCookies();
  const target = useRef(null);
  const [reportData, setReportData] = useState();
  const [reportID, setReportID] = useState();

  const userProfile = useSelector((state) => state.userProfile);

  // 

  const email_id = userProfile.email_id;
  const token = cookies.token;
/**
 * Handles the visibility of a modal or report display.
 * 
 * @param {Event} e - The event object triggered by the user interaction.
 * @returns {void}
 */
  const handleShow = (e) => {
    setMShow(true);
    setShow(!show);
    setReportID(e.target.id);
  };

  /**
 * Handles the visibility toggle for the formatting modal.
 * 
 * This function:
 * - Opens the modal by setting `mshow` to `true`.
 * - Toggles the `show` state.
 * - Updates the report ID based on the clicked element.
 *
 * @param {Event} e - The event object triggered by user interaction.
 */

  const FormattingShow = (e) => {
    setMShow(true);
    setShow(!show);
    setReportID(e.target.id);
  };
  /**
 * Handles the visibility toggle for the translation modal.
 * 
 * This function:
 * - Sets the modal visibility state to `true`.
 * - Toggles the `show` state.
 * - Updates the report ID based on the clicked element.
 *
 * @param {Event} e - The event object triggered by user interaction.
 */
  const TranslationShow = (e) => {
    setMShow(true);
    setShow(!show);
    setReportID(e.target.id);
  };

  /**
 * Handles the visibility toggle for a modal or additional UI element.
 * 
 * This function:
 * - Sets the modal visibility state to `true`.
 * - Toggles the `show` state.
 * - Updates the report ID based on the clicked element.
 *
 * @param {Event} e - The event object from the triggered action.
 */

  const OthersShow = (e) => {
    setMShow(true);
    setShow(!show);
    setReportID(e.target.id);
  };
  /**
 * Handles input changes for the report data field.
 * Updates the state with the user's input value.
 *
 * @param {Event} e - The input change event.
 */
  const reportdata = (e) => {
    setReportData(e.target.value);
  };

  /**
 * Handles the report submission process.
 * Prevents the default form submission behavior, gathers report data, 
 * and sends it to the backend for processing.
 *
 * @async
 * @function submitReport
 * @param {Event} e - The form submission event.
 * @returns {Promise<void>} - Resolves when the report submission is complete.
 */
  const submitReport = async (e) => {
    e.preventDefault();
    let rdata = {
      email_id,
      exam_mode_id: 1,
      test_series_id: 2,
      reportID: reportID,
      reportdata: reportData,
      paper_code: paper_code,
      question_id: question_id,
    };

    // const response = await axios.post(
    //   process.env.REACT_APP_PINNACLE_BASE_URL +
    //     "/api/v1/admin/getpapercodesoftestseries",
    //   { test_series_id: id },
    //   {
    //     headers: {
    //       Authorization: `Bearer ${token} `,
    //     },
    //   }
    // );

    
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
        <span className="m-1"/> <FaExclamationTriangle />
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

export default ReportModel;
