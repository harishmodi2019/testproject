import "./Attempted.css";
import "./mobilestyle.css";
import logo from "../images/Bubble-Preloader.gif";
import { Row, Col, Container, Button } from "react-bootstrap";
import ReactStars from "react-rating-stars-component";
import {
  FaPercent,
  FaFileAlt,
  FaRegStar,
  FaUserCircle,
  FaExclamationCircle,
} from "react-icons/fa";
import { BsTrophy } from "react-icons/bs";
import { SiApplepodcasts } from "react-icons/si";
import { Line } from "react-chartjs-2";
import React, { Fragment, useEffect, useState } from "react";
import { useCookies } from "react-cookie";
import axios from "axios";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
} from "chart.js";
import { useNavigate } from "react-router-dom";
import { useParams } from "react-router";

import { useSelector } from "react-redux";
import Swal from "sweetalert2";

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend
);

const AttemptedSection = () => {
  // const [cookies] = useCookies();
  const navigate = useNavigate();
  const [data, setData] = useState([]);
  const [totalMark, setTotalmarks] = useState();
  const [label, setLabel] = useState([]);
  const [graphdata, setGraphData] = useState([]);
  const [isLoading, setLoading] = useState(true);
  const [cutoff, setCutoff] = useState();
  const {
    exam_mode_id,
    paper_code,
    test_series_id,
    title,
    tier_id,
    exam_id,
    post_id,
    product_id,
    attempt_no,
  } = useParams();
  const [selectedAttempt, setSelectedAttempt] = useState(parseInt(attempt_no));

  // console.log("attempt_no:", attempt_no);

  // console.log("data:", data);

  //
  //
  //
  //

  const exam_mode_ids = atob(exam_mode_id);
  const papercode = atob(paper_code);
  const testseriesid = atob(test_series_id);
  const testtitle = title;
  const [SubjectID, setSubjectID] = useState();
  const [rating, setRating] = useState(null);
  const [attempts, setAttempts] = useState([]);
  const [error, setError] = useState(null); // Initialize error state

  const userProfile = useSelector((state) => state.userProfile);
  const cookies = useCookies();

  const ratingChanged = async (newRating) => {
    let rating_data = {
      paper_code: papercode,
      email_id: userProfile.email_id,
      exam_mode_id: exam_mode_ids,
      test_series_id: testseriesid,
      rating: newRating,
    };
    const response = await fetch(
      process.env.REACT_APP_PINNACLE_BASE_URL + "/ratingSection",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify(rating_data),
      }
    );
    setRating(newRating);
  };

  const handleButtonClick = (attemptNo) => {
    // console.log(`Attempt ${attemptNo} selected.`);
    setSelectedAttempt(attemptNo);
    setLoading(true);

    // Update the URL dynamically with the correct attempt number
    navigate(
      `/attemptedsection/${exam_mode_id}/${paper_code}/${test_series_id}/${title}/${tier_id}/${exam_id}/${post_id}/${product_id}/${attemptNo}`
    );
  };

  useEffect(() => {
    const fetchAttempts = async () => {
      // Log the data being sent to the API
      const requestData = {
        paper_code: papercode,
        email_id: userProfile.email_id,
      };

      const response = await axios.post(
        `${process.env.REACT_APP_PINNACLE_BASE_URL}/allattempts`,
        requestData
      );
      setAttempts(response.data.attempts || []);
    };

    fetchAttempts();
  }, [papercode, userProfile.email_id]);

  useEffect(() => {
    // Push the current state into the history stack
    window.history.pushState(null, document.title, window.location.href);

    const handlePopState = () => {
      // Whenever the back or forward button is pressed, we push the state again
      window.history.pushState(null, document.title, window.location.href);
    };

    // Listen for popstate event, which occurs when the back or forward buttons are clicked
    window.addEventListener("popstate", handlePopState);

    return () => {
      // Cleanup event listener when the component unmounts
      window.removeEventListener("popstate", handlePopState);
    };
  }, [navigate]);

  useEffect(() => {
    async function fetchPaperDetails() {
      try {
        setLoading(true);

        // Prepare paper details for the API request
        const paperDetails = {
          attempt_no: selectedAttempt,
          paper_code: papercode,
          email_id: userProfile.email_id,
          exam_mode_id: exam_mode_ids,
          test_series_id: testseriesid,
        };

        // Make the API call
        const response = await fetch(
          `${process.env.REACT_APP_PINNACLE_BASE_URL}/attemptedSection`,
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Accept: "application/json",
            },
            body: JSON.stringify(paperDetails),
          }
        );

        if (!response.ok) {
          throw new Error(`HTTP error! Status: ${response.status}`);
        }

        const result = await response.json();

        // Update state with the response data
        setData(result);
        setTotalmarks(result[0]?.TotalMarks || 0); // Handle undefined gracefully
        setLabel(result[0]?.graph[0]?.label || []);
        setGraphData(result[0]?.graph[0]?.data || []);
        setCutoff(result[0]?.obc || 0);
        setSubjectID(result[0]?.Subjects[0]?.subject_id || null);
      } catch (err) {
        console.error("Error fetching attempts:", err);
        setError(err.message || "Failed to fetch attempts.");
      } finally {
        setLoading(false);
      }
    }

    // Trigger API call when dependencies change
    fetchPaperDetails();
  }, [
    selectedAttempt,
    papercode,
    userProfile.email_id,
    exam_mode_ids,
    testseriesid,
  ]);

  const marks_distribution = {
    labels: label,
    datasets: [
      {
        label: "Students",
        fill: false,
        lineTension: 0.0,
        backgroundColor: "rgba(75,192,192,1)",
        borderColor: "rgba(0,0,0,1)",
        borderWidth: 2,
        data: graphdata,
      },
    ],
  };

  const GOtoSolution = () => {
    navigate(
      `/solutionsection/${btoa(exam_mode_ids)}/${btoa(papercode)}/${btoa(
        testseriesid
      )}/${testtitle}/${btoa(
        SubjectID
      )}/${tier_id}/${exam_id}/${post_id}/${product_id}/${attempt_no}`
    );
  };

  const CutoffFuction = (e) => {
    setCutoff(e.target.value);
  };

  // const GoToTestFun = () => {
  //   navigate(`/testseries/${userProfile.email_id}`);
  // };

  const GoToTestFun = () => {
    navigate(
      `/TestSeriesUnlockSection/${exam_id}/${post_id}/${testseriesid}
/${tier_id}/${exam_mode_ids}/${product_id}`
    );
  };

  const ReattemptTest = async () => {
    try {
      const confirmation = await Swal.fire({
        title: "Are you sure?",
        text: "Reattempting the test will not affect your previous attempt data.",
        icon: "warning",
        showCancelButton: true,
        confirmButtonColor: "#3085d6",
        cancelButtonColor: "#d33",
        confirmButtonText: "Yes, reattempt!",
        cancelButtonText: "Cancel",
      });

      if (confirmation.isConfirmed) {
        const response = await axios.post(
          `${process.env.REACT_APP_PINNACLE_BASE_URL}/re-attemptedSection`,
          {
            email_id: userProfile.email_id,
            paper_code: papercode,
          }
        );

        Swal.fire({
          icon: "success",
          title: "Reattempt Successful",
          text: "You can now proceed with the test.",
          showConfirmButton: true,
        });
        if (
          (tier_id === 4 && exam_mode_ids === 1) ||
          (tier_id === 4 && exam_mode_ids === 5)
        ) {
          navigate(
            `/instructionmtssection/${btoa(exam_mode_ids)}/${btoa(
              papercode
            )}/${btoa(testseriesid)}/${btoa(
              testtitle
            )}/${tier_id}/${exam_id}/${post_id}/${product_id}/${
              response.data.Attempt_No
            }`
          );
        } else {
          navigate(
            `/instructionsection/${btoa(exam_mode_ids)}/${btoa(
              papercode
            )}/${btoa(testseriesid)}/${btoa(
              testtitle
            )}/${tier_id}/${exam_id}/${post_id}/${product_id}/${
              response.data.Attempt_No
            }`
          );
        }
        //   navigate(
        //       `/instructionsection/${btoa(exam_mode_ids)}/${btoa(papercode)}/${btoa(
        //         testseriesid
        //       )}/${btoa(testtitle)}/${tier_id}/${exam_id}/${post_id}/${product_id}`
        //     );
      }
    } catch (caughtError) {
      console.error("Error during reattempt:", caughtError);
      Swal.fire({
        icon: "error",
        title: "Failed to reattempt test",
        text: caughtError.message,
        showConfirmButton: true,
      });
    }
  };

  return (
    <>
      <div className="MyContainer">
        <Row className="section1 mobile-row">
          <Col md={1} className="mobile-display-none" style={{ padding: "0" }}>
            <img
              src="https://ssccglpinnacle.com/images/pinnacle_logo.png"
              alt="logo"
            />
          </Col>
          <Col md={5}>
            <p className="test-title mobile-fontsize15">{testtitle} </p>
          </Col>
          <Col md={3} className="rating_area mobile-display-none">
            <p className="rate-title">Rate the Test</p>
            <p className="rate-test">
              <ReactStars
                count={5}
                onChange={ratingChanged}
                size={30}
                activeColor="#ffd700"
              />
            </p>
          </Col>
          <Col md={2} className="mobile-display-none_tierII">
            <button className="gtt" onClick={GoToTestFun}>
              Go To Tests
            </button>
            <button className="go-sol" onClick={GOtoSolution}>
              Solution
            </button>
          </Col>
        </Row>
        <div className="section2">
          <div className="AttemptsList">
            {attempts.length !== 1 &&
              attempts.map((attemptNo) => (
                <Button
                  key={attemptNo}
                  className="m-2"
                  onClick={() => handleButtonClick(attemptNo)}
                  disabled={selectedAttempt === attemptNo} // Disable button for the selected attempt
                >
                  Attempt {attemptNo}
                </Button>
              ))}
          </div>
          <div className="reattempt-test-container">
            <div className="reattempt-card">
              <div className="reattempt-info">
                <h4>Reattempt Test with PINNACLE</h4>
                <p>Learn from past mistakes & improve</p>
              </div>
              <button className="reattempt-button" onClick={ReattemptTest}>
                Reattempt Test
              </button>
            </div>
          </div>
          <Container className="mobile-container95 mobile-padding0">
            <Row className="mobile-width100-perc mobile-margin0 mobile-row">
              <Col>
                <h5 className="performance-title">
                  Overall Performance Summary
                </h5>
              </Col>
            </Row>
            {isLoading ? (
              <h3 style={{ textAlign: "center" }}>
                <img src={logo} alt="loading..." />
              </h3>
            ) : (
              data.map((item, i) => (
                <Fragment key={i}>
                  <Row
                    className="performance-div mobile-height-auto-important mobile-float-left mobile-width100 mobile-row"
                    style={{ alignItems: "center" }}
                  >
                    <Col
                      md={3}
                      className="performance-icon mobile-width50-perc mobile-margin-bottom12 mobile-margin-top12"
                    >
                      <div className="rank-icon">
                        <FaRegStar />
                      </div>
                      <div className="title-div">
                        <p>
                          {item.Rank} <span>/ {item.TotalStudent}</span>
                        </p>
                        <p className="help-text">Rank</p>
                      </div>
                    </Col>
                    <Col
                      md={3}
                      className="performance-icon mobile-width50-perc mobile-margin-bottom12 mobile-margin-top12"
                    >
                      <div className="trophy-icon">
                        <BsTrophy />
                      </div>
                      <div className="title-div">
                        <p>
                          {item.Score} <span>/ {item.TotalMarks}</span>
                        </p>
                        <p className="help-text">Score</p>
                      </div>
                    </Col>
                    <Col
                      md={2}
                      className="performance-icon mobile-width50-perc mobile-margin-bottom12 mobile-margin-top12"
                    >
                      <div className="attempted-icon">
                        <FaFileAlt />
                      </div>
                      <div className="title-div">
                        <p>
                          {item.Attempted} <span>/ {item.TotalQuestions}</span>
                        </p>
                        <p className="help-text">Attempted</p>
                      </div>
                    </Col>
                    <Col
                      md={2}
                      className="performance-icon mobile-width50-perc mobile-margin-bottom12 mobile-margin-top12"
                    >
                      <div className="accuracy-icon">
                        <SiApplepodcasts />
                      </div>
                      <div className="title-div">
                        <p>
                          {item.Accuracy} <span> %</span>
                        </p>
                        <p className="help-text">Accuracy</p>
                      </div>
                    </Col>
                    <Col
                      md={2}
                      className="performance-icon mobile-width50-perc mobile-margin-bottom12 mobile-margin-top12"
                    >
                      <div className="percentile-icon">
                        <FaPercent />
                      </div>
                      <div className="title-div">
                        <p>
                          {item.Percentile} <span> %</span>
                        </p>
                        <p className="help-text">Percentile</p>
                      </div>
                    </Col>
                  </Row>

                  <Row className="Sectional-Summary mobile-width100 mobile-row">
                    <Col md={3}>
                      <h5 className="Summary-name">Sectional Summary</h5>
                    </Col>
                    {item.cutoff_status == 0 ? (
                      ""
                    ) : (
                      <Col md={9} className="cutoff-section">
                        <h6>Estimated cutoffs :</h6>
                        <select className="cutoff" onChange={CutoffFuction}>
                          <option value={item.obc}>OBC</option>
                          <option value={item.ews}>EWS</option>
                          <option value={item.sc}>SC</option>
                          <option value={item.st}>ST</option>
                          <option value={item.esm}>ESM</option>
                          <option value={item.ur}>UR</option>
                          <option value={item.oh}>OH</option>
                          <option value={item.vh}>HH</option>
                          <option value={item.vh}>VH</option>
                          <option value={item.Others_PWD}>Others-PWD </option>
                        </select>
                      </Col>
                    )}
                  </Row>

                  <Row className="tb-card mobile-width100 overflow-x-scroll mobile-row">
                    <table className="table-grid" id="table-id">
                      <thead>
                        <tr>
                          <th scope="col">
                            <span className="lt-blue">
                              Section Name<span/>
                            </span>
                          </th>
                          <th scope="col">
                            <span className="lt-blue">Score</span>
                          </th>
                          <th scope="col">
                            <span className="lt-blue">Attempted</span>
                          </th>
                          <th scope="col">
                            <span className="lt-blue">Accuracy</span>
                          </th>
                          <th scope="col">
                            <span className="lt-blue">Time</span>
                          </th>
                        </tr>
                      </thead>
                      <tbody>
                        {item.Subjects.map((sb, j) => (
                          <>
                            <tr key={j}>
                              <td data-label="Section Name">
                                <span className="txt-bold">
                                  Section {sb.SubjectName}
                                </span>
                              </td>

                              <td data-label="Score" className="score">
                                <div
                                  className="indicator_progress marks_indicator_progress"
                                  style={{
                                    width:
                                      `${
                                        sb.score_percentage > 100
                                          ? 100
                                          : sb.score_percentage
                                      }` + "%",
                                  }}
                                />
                                <span className="txt-bold">{sb.SubScore}</span>
                                <span className="lt-blue">
                                  {" "}
                                  / {sb.SubTotalMarks}
                                </span>
                                {sb.SubjectName == "1" ? (
                                  <p
                                    style={{
                                      marginBottom: "0px",
                                      fontSize: "13px",
                                      color: "#f44160",
                                    }}
                                  >
                                    <span
                                      style={{
                                        background: "#f44160",
                                        borderRadius: "50%",
                                        padding: "1px 6px",
                                        color: "white",
                                      }}
                                    >
                                      !
                                    </span>{" "}
                                    <span>54 cut-off</span>
                                  </p>
                                ) : sb.SubjectName == "2" ? (
                                  <p
                                    style={{
                                      marginBottom: "0px",
                                      fontSize: "13px",
                                      color: "#f44160",
                                    }}
                                  >
                                    <span
                                      style={{
                                        background: "#f44160",
                                        borderRadius: "50%",
                                        padding: "1px 6px",
                                        color: "white",
                                      }}
                                    >
                                      !
                                    </span>{" "}
                                    <span>63 cut-off</span>
                                  </p>
                                ) : (
                                  <p
                                    style={{
                                      marginBottom: "0px",
                                      fontSize: "13px",
                                      color: "#f44160",
                                    }}
                                  >
                                    <span
                                      style={{
                                        background: "#f44160",
                                        borderRadius: "50%",
                                        padding: "1px 6px",
                                        color: "white",
                                      }}
                                    >
                                      !
                                    </span>{" "}
                                    <span>18 cut-off</span>
                                  </p>
                                )}
                              </td>

                              <td data-label="Attempted" className="attempted">
                                <div
                                  className="indicator_progress attempted_indicator_progress"
                                  style={{
                                    width:
                                      `${
                                        sb.attempted_percentage > 100
                                          ? 100
                                          : sb.attempted_percentage
                                      }` + "%",
                                  }}
                                />
                                <span className="txt-bold">
                                  {sb.SubAttempted}
                                </span>
                                <span className="lt-blue">
                                  {" "}
                                  / {sb.SubTotalQuestion}
                                </span>
                              </td>

                              <td data-label="Accuracy" className="accuracy">
                                <div
                                  className="indicator_progress accuracy_indicator_progress"
                                  style={{
                                    width:
                                      `${
                                        sb.SubAccuracy > 100
                                          ? 100
                                          : sb.SubAccuracy
                                      }` + "%",
                                  }}
                                />
                                <span className="txt-bold">
                                  {sb.SubAccuracy} %
                                </span>
                              </td>

                              <td data-label="Time" className="time">
                                <div
                                  className="indicator_progress time_indicator_progress"
                                  style={{
                                    width:
                                      `${
                                        sb.time_percentage > 100
                                          ? 100
                                          : sb.time_percentage
                                      }` + "%",
                                  }}
                                />
                                <span className="txt-bold">
                                  {sb.SubTakingTime}
                                </span>
                                <span className="lt-blue">
                                  {" "}
                                  / {sb.SubTotalTime} min
                                </span>
                              </td>
                            </tr>
                          </>
                        ))}
                        <tr>
                          <td scope="row" data-label="Section Name">
                            <h6>Overall</h6>
                          </td>

                          <td data-label="Score" className="score">
                            <div
                              className="indicator_progress marks_indicator_progress"
                              style={{
                                width:
                                  `${
                                    item.your_score_perc > 100
                                      ? 100
                                      : item.your_score_perc
                                  }` + "%",
                              }}
                            />
                            <h6 style={{ margin: "0px" }}>
                              {item.Score}
                              <span className="lt-blue">
                                {" "}
                                /{item.TotalMarks}
                              </span>
                            </h6>
                            {item.cutoff_status == 0 ? (
                              ""
                            ) : (
                              <h6 style={{ fontSize: "12px", color: "red" }}>
                                <FaExclamationCircle /> {cutoff} cut-off
                              </h6>
                            )}{" "}
                            <span
                              className="lt-blue"
                              style={{ color: "#e4174f" }}
                            >
                              <i
                                className="fas fa-exclamation-circle"
                                aria-hidden="true"
                              />
                            </span>
                          </td>

                          <td data-label="Attempted" className="attempted">
                            <div
                              className="indicator_progress attempted_indicator_progress"
                              style={{
                                width:
                                  `${
                                    item.y_total_attempted > 100
                                      ? 100
                                      : item.y_total_attempted
                                  }` + "%",
                              }}
                            />
                            <h6>
                              {item.Attempted}
                              <span className="lt-blue">
                                {" "}
                                /{item.TotalQuestions}
                              </span>
                            </h6>
                          </td>

                          <td data-label="Accuracy" className="accuracy">
                            <div
                              className="indicator_progress accuracy_indicator_progress"
                              style={{
                                width:
                                  `${
                                    item.Accuracy > 100 ? 100 : item.Accuracy
                                  }` + "%",
                              }}
                            />
                            <h6>{item.Accuracy} %</h6>
                          </td>
                          <td data-label="Time" className="time">
                            <div
                              className="indicator_progress time_indicator_progress"
                              style={{
                                width:
                                  `${
                                    item.your_time_perc > 100
                                      ? 100
                                      : item.your_time_perc
                                  }` + "%",
                              }}
                            />
                            <h6>
                              {item.TotalTimeTaken}
                              <span className="lt-blue">
                                {" "}
                                / {item.Totaltime} min
                              </span>
                            </h6>
                          </td>
                        </tr>
                      </tbody>
                    </table>
                  </Row>
                  <Row className="compare-topper-div mobile-width100 mobile-margin0 mobile-row">
                    <Col md={9} className="mobile-padding0">
                      <Row className="mobile-row">
                        <Col>
                          <h5 className="compare-title">Compare with Topper</h5>
                        </Col>
                      </Row>
                      <div className="compare-div overflow-x-scroll">
                        <table>
                          <thead>
                            <tr>
                              <th> </th>
                              <th>Score</th>
                              <th>Accuracy</th>
                              <th>Correct</th>
                              <th>Wrong</th>
                              <th>Time</th>
                            </tr>
                          </thead>
                          {item.compare.map((cmp, k) => (
                            <tbody key={k}>
                              <tr>
                                <td>You</td>
                                <td>
                                  <div
                                    className="indicator_progress marks_indicator_progress"
                                    style={{
                                      width:
                                        `${
                                          cmp.your_score_perc > 100
                                            ? 100
                                            : cmp.your_score_perc
                                        }` + "%",
                                    }}
                                  />
                                  <span className="c-txt-bold">
                                    {cmp.YourScore}
                                  </span>
                                  <span className="c-lt-blue">
                                    {" "}
                                    / {cmp.TotalScore}
                                  </span>
                                </td>
                                <td>
                                  <div
                                    className="indicator_progress accuracy_indicator_progress"
                                    style={{
                                      width:
                                        `${
                                          cmp.YourAccuracy > 100
                                            ? 100
                                            : cmp.YourAccuracy
                                        }` + "%",
                                    }}
                                  />
                                  <span className="c-txt-bold">
                                    {cmp.YourAccuracy}%
                                  </span>
                                </td>
                                <td>
                                  <div
                                    className="indicator_progress correct_indicator_progress"
                                    style={{
                                      width:
                                        `${
                                          cmp.your_correct_perc > 100
                                            ? 100
                                            : cmp.your_correct_perc
                                        }` + "%",
                                    }}
                                  />
                                  <span className="c-txt-bold">
                                    {cmp.YourCorrect}
                                  </span>
                                  <span className="c-lt-blue">
                                    {" "}
                                    / {item.TotalQuestions}
                                  </span>
                                </td>
                                <td>
                                  <div
                                    className="indicator_progress wrong_indicator_progress"
                                    style={{
                                      width:
                                        `${
                                          cmp.your_wrong_perc > 100
                                            ? 100
                                            : cmp.your_wrong_perc
                                        }` + "%",
                                    }}
                                  />
                                  <span className="c-txt-bold">
                                    {cmp.YourWrong}
                                  </span>
                                  <span className="c-lt-blue">
                                    {" "}
                                    / {item.TotalQuestions}
                                  </span>
                                </td>
                                <td>
                                  <div
                                    className="indicator_progress time_indicator_progress"
                                    style={{
                                      width:
                                        `${
                                          cmp.your_time_perc > 100
                                            ? 100
                                            : cmp.your_time_perc
                                        }` + "%",
                                    }}
                                  />
                                  <span className="c-txt-bold">
                                    {item.TotalTimeTaken}
                                  </span>
                                  <span className="c-lt-blue">
                                    {" "}
                                    / {item.Totaltime} mins
                                  </span>
                                </td>
                              </tr>
                              <tr>
                                <td>Topper</td>
                                <td>
                                  <div
                                    className="indicator_progress marks_indicator_progress"
                                    style={{
                                      width:
                                        `${
                                          cmp.topper_score_perc > 100
                                            ? 100
                                            : cmp.topper_score_perc
                                        }` + "%",
                                    }}
                                  />
                                  <span className="c-txt-bold">
                                    {cmp.TopperScore}
                                  </span>
                                  <span className="c-lt-blue">
                                    {" "}
                                    / {cmp.TotalScore}
                                  </span>
                                </td>
                                <td>
                                  <div
                                    className="indicator_progress accuracy_indicator_progress"
                                    style={{
                                      width:
                                        `${
                                          cmp.TopperAccuracy > 100
                                            ? 100
                                            : cmp.TopperAccuracy
                                        }` + "%",
                                    }}
                                  />
                                  <span className="c-txt-bold">
                                    {cmp.TopperAccuracy}%
                                  </span>
                                </td>
                                <td>
                                  <div
                                    className="indicator_progress correct_indicator_progress"
                                    style={{
                                      width:
                                        `${
                                          cmp.topper_correct_perc > 100
                                            ? 100
                                            : cmp.topper_correct_perc
                                        }` + "%",
                                    }}
                                  />
                                  <span className="c-txt-bold">
                                    {cmp.TopperCorrect}
                                  </span>
                                  <span className="c-lt-blue">
                                    {" "}
                                    / {item.TotalQuestions}
                                  </span>
                                </td>
                                <td>
                                  <div
                                    className="indicator_progress wrong_indicator_progress"
                                    style={{
                                      width:
                                        `${
                                          cmp.topper_wrong_perc > 100
                                            ? 100
                                            : cmp.topper_wrong_perc
                                        }` + "%",
                                    }}
                                  />
                                  <span className="c-txt-bold">
                                    {cmp.TopperWrong}
                                  </span>
                                  <span className="c-lt-blue">
                                    {" "}
                                    / {item.TotalQuestions}
                                  </span>
                                </td>
                                <td>
                                  <div
                                    className="indicator_progress time_indicator_progress"
                                    style={{
                                      width:
                                        `${
                                          cmp.topper_time_perc > 100
                                            ? 100
                                            : cmp.topper_time_perc
                                        }` + "%",
                                    }}
                                  />
                                  <span className="c-txt-bold">
                                    {cmp.TopperTime}
                                  </span>
                                  <span className="c-lt-blue">
                                    {" "}
                                    / {item.Totaltime} mins
                                  </span>
                                </td>
                              </tr>
                            </tbody>
                          ))}
                        </table>
                      </div>
                          <Row className="mobile-row">
                            <Col>
                              <h5 className="mark-distribution-title">
                                Marks Distribution
                              </h5>
                            </Col>
                          </Row>
                          <Row className="mark-distribution mobile-row">
                            <Col className="mobile-width100 mobile-padding-right0">
                              <Line
                                data={marks_distribution}
                                options={{
                                  title: {
                                    display: true,
                                    text: "Marks Distribution",
                                    fontSize: 20,
                                  },
                                  legend: {
                                    display: true,
                                    position: "right",
                                  },
                                }}
                              />
                            </Col>
                          </Row>
                    </Col>
                    <Col md={3} className="mobile-padding0">
                      <Row className="mobile-row">
                        <Col>
                          <h5 className="compare-title">Top Rankers</h5>
                          {attempts.length !== 1 && (
                            <Row className="mobile-row">
                              <div className="ranker-card">
                                <p>
                                  Top Rank is generated on the basis of Attempt
                                  1 of the students.
                                </p>
                              </div>
                            </Row>
                          )}
                        </Col>
                      </Row>
                      <Row className="ranker-div mobile-width100-perc mobile-overflow-x-scroll mobile-margin0 mobile-row">
                        {item.TopRanker.map((tp, m) => (
                          <>
                            <Col key={m}>
                              <span className="ranking">{m + 1}.</span>
                              <div className="ranker-img">
                                <FaUserCircle />
                              </div>
                              <div className="ranker-marks">
                                <p
                                  className="ranker-help-text"
                                  style={{ textTransform: "uppercase" }}
                                >
                                  {" "}
                                  {tp.Name}
                                </p>
                                <p className="om">
                                  {tp.RankerMarks}{" "}
                                  <span className="tm">/ {totalMark}</span>
                                </p>
                              </div>
                            </Col>
                            <hr />
                          </>
                        ))}
                      </Row>
                    </Col>
                  </Row>
                </Fragment>
              ))
            )}
          </Container>
        </div>
      </div>
    </>
  );
};
export default AttemptedSection;
