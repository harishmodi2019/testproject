// import "./Solution.css";
import "./SolutionSection.css";
import "./mobilestyle.css";
import ReactStars from "react-rating-stars-component";
import { Link } from "react-router-dom";
import { FaRegSurprise, FaRegAngry, FaBookmark, FaEye, FaAngleRight, FaAngleLeft } from "react-icons/fa";
import { useState, useEffect} from "react";
import MathElement from "./MathMl";
// import MathJax from "react-mathjax-preview";
import { MathJax, MathJaxContext } from "better-react-mathjax";
import SolutionReport from "./SolutionReport";
import { IoReorderThreeOutline } from "react-icons/io5";
import SolutionInstruction from "./SolutionInstruction";
import { Row, Col, Modal, Button, Table } from "react-bootstrap";
import logo from "../images/Bubble-Preloader.gif";
import { useParams } from "react-router";
import { useCookies } from "react-cookie";
// import {  } from "react-icons/fa";
import { useSelector } from "react-redux";
import { useAuthContext } from "../hooks/useAuthContext";
import { useNavigate } from "react-router-dom";


/**
 * SolutionSection Component
 * - Manages the display and logic of the solution section.
 * - Retrieves user-related data using Redux and cookies.
 * - Handles different exam modes and toggles UI states.
 */
const SolutionSection = () => {
  const cookies = useCookies();
  const navigate = useNavigate();
  const {
    exam_mode_ids,
    papercode,
    testseriesid,
    testtitle,
    SubjectID,
    exam_id,
    post_id,
    product_id,
    tier_id,
    attempt_no,
  } = useParams();

  // const TierID = tier_id;
  const exam_mode_id = atob(exam_mode_ids);
  const paper_code = atob(papercode);
  const test_series_id = atob(testseriesid);
  const test_title = testtitle;
  const [isToggled, setIsToggled] = useState(true);
  const [isOptionToggled, setIsOptionToggled] = useState(false);
  const [paperid, setPaperid] = useState(1);
  const [data, setData] = useState([]);
  const [subjectData, setSubjectData] = useState([]);
  const [subject, setSubject] = useState(atob(SubjectID));
  const [SubjectName, setSubjectName] = useState();
  const [sectionData, setSectionData] = useState([]);
  const [sectionId, setSectionId] = useState();
  const [sectionName, setSectionName] = useState();
  const [optionItem, setOption] = useState();
  const [CorrectCount, setCorrectCount] = useState();
  const [IncorrectCount, setIncorrectCount] = useState();
  const [UnattemptedCount, setUnattemptedCount] = useState();
  const [language, setLanguage] = useState("English");
  const [Next, setNext] = useState("Next");
  // skipcq: JS-0128
  const [savedquestion, setSavedQuestion] = useState();
  // skipcq: JS-0128
  const [saveText, setSavedText] = useState("Save");
  const [show_paper, setshow_paper] = useState(false);
  const [showQuestions, setshowQuestions] = useState(true);
  const [show2, setShow2] = useState(false);
  const [PauseDetails, setPauseDetails] = useState([]);
  const [isLoading, setLoading] = useState(true);
  const [studentName, setStudentName] = useState();
  const [FirstLetter, setFirstLetter] = useState();
  const [ToggledType, setIsToggledType] = useState("");
  const [togglevalue, settogglevalue] = useState(false);
  const [lastshow, setlastshow] = useState(false);
  const [isActive, setIsActive] = useState(false);
  const userProfile = useSelector((state) => state.userProfile);
  const [theArray, setTheArray] = useState([]);
  const [attempts, setAttempts] = useState([]);
  const [selectedAttempt, setSelectedAttempt] = useState(attempt_no); // Default to the current attempt

  // console.log("attempt_no:", attempt_no);
  // console.log("attempts:", attempts);

const { token } = useAuthContext();
  
/**
 * Toggles the state of `togglevalue` between `true` and `false`.
 * - If `togglevalue` is `false`, it sets it to `true`.
 * - If `togglevalue` is `true`, it sets it to `false`.
 * - Controls the visibility or state of a UI component.
 */
  const toggle = () => {
    if (!togglevalue) settogglevalue(true);
    else settogglevalue(false);
  };

  /**
 * Toggles the active state for a three-outline section.
 * - Reverses the `isActive` state, switching between active and inactive.
 * - Likely used to control the visibility or styling of a UI component.
 */
  const activeThreeoutline = (event) => {
    setIsActive((current) => !current);
  };

 /**
 * Resets the UI state and navigates to the first question or section.
 * - Sets `lastshow` to `false`, likely hiding a modal or message.
 * - Resets `paperid` to `1`, indicating a return to the first paper.
 * - Sets `subject` to `17`, possibly initializing a default subject.
 */

  const GoToFirstFun = () => {
    setlastshow(false);
    setPaperid(1);
    setSubject(17);

    var currentPaperId = 1;
    var res = data.filter(function (item) {
      return item.qid == currentPaperId;
    });
    var currentSectionId = res[0].section;
    setSectionId(currentSectionId);

    var res2 = subjectData.filter(function (item) {
      return item.sb_id == currentSectionId;
    });
    setCorrectCount(res2[0].correct_count);
    setIncorrectCount(res2[0].incorrect_count);
    setUnattemptedCount(res2[0].unattempted_ques);

    if (currentSectionId == "1") {
      setSectionName("Section 1");
    } else if (currentSectionId == "2") {
      setSectionName("Section 2");
    } else if (currentSectionId == "3") {
      setSectionName("Section 3");
    }
  };

  /**
 * Handles the action for "No" selection in the first step.
 * - Sets the `lastshow` state to `false`, likely hiding a UI component.
 */

  const handleNoFirst = () => {
    setlastshow(false);
  };

  /**
 * Toggles the visibility state and updates UI behavior. 
 * - Flips the `isToggled` state to show or hide a specific section.
 * - Enables the `isOptionToggled` state to indicate an option has been selected.
 * - Sets `isToggledType` to `"togglebtn"` to define the type of UI interaction.
 */

  const onToggle = () => {
    setIsToggled(!isToggled);
    setIsOptionToggled(true);
    setIsToggledType("togglebtn");
  };
  /**
 * Toggles the display of the solution section.
 * - Flips the `isToggled` state to either show or hide the solution.
 * - Updates `isToggledType` to `"option"` to control the UI behavior.
 */
  const showSolution = () => {
    setIsToggled(!isToggled);
    setIsToggledType("option");
  };

  /**
 * Handles the selection of an option.
 * - Updates the `option` state with the selected value from the event target.
 * - Resets the `isOptionToggled` state to `false`, indicating an option has been chosen.
 * - Toggles the `isToggled` state to manage UI behavior.
 */

  const chooseOption = (e) => {
    setOption(e.target.value);
    setIsOptionToggled(false);
    setIsToggled(!isToggled);
    setIsToggledType("option");
  };

  /**
 * Increments the paper ID and manages navigation logic.
 * - If the current `paperid` reaches the length of `data`, it sets `lastshow` to `true`, 
 *   indicating the last paper is reached.
 * - Otherwise, it increments the `paperid` to navigate to the next paper.
 */

  const increment = async (e) => {
    if (parseInt(paperid) == data.length) {
      setlastshow(true);
    } else {
      setPaperid(parseInt(paperid) + 1);
      setSubject(e.target.value);
      setNext("Next");
      setSavedQuestion(parseInt(paperid) + 1);
      setSavedText("Save");
      if (ToggledType == "option") {
        setIsToggled(true);
      } else {
        setIsToggled(isToggled);
      }

      var currentPaperId = parseInt(paperid) + 1;
      var res = data.filter(function (item) {
        return item.qid == currentPaperId;
      });
      var currentSectionId = res[0].section;
      setSectionId(currentSectionId);

      var res2 = subjectData.filter(function (item) {
        return item.sb_id == currentSectionId;
      });
      setCorrectCount(res2[0].correct_count);
      setIncorrectCount(res2[0].incorrect_count);
      setUnattemptedCount(res2[0].unattempted_ques);

      if (currentSectionId == "1") {
        setSectionName("Section 1");
      } else if (currentSectionId == "2") {
        setSectionName("Section 2");
      } else if (currentSectionId == "3") {
        setSectionName("Section 3");
      }
    }
  };

  /**
 * Decrements the paper ID and updates the subject selection.
 * - Reduces the `paperid` value by 1 to navigate to the previous paper.
 * - Updates the `subject` state based on the selected value.
 * - Sets the `next` state to `"Next"`, possibly triggering a UI update.
 */

  const decrement = async (e) => {
    setPaperid(parseInt(paperid) - 1);
    setSubject(e.target.value);
    setNext("Next");

    var currentPaperId = parseInt(paperid) - 1;
    var res = data.filter(function (item) {
      return item.qid == currentPaperId;
    });
    var currentSectionId = res[0].section;
    setSectionId(currentSectionId);

    var res2 = subjectData.filter(function (item) {
      return item.sb_id == currentSectionId;
    });
    setCorrectCount(res2[0].correct_count);
    setIncorrectCount(res2[0].incorrect_count);
    setUnattemptedCount(res2[0].unattempted_ques);

    if (currentSectionId == "1") {
      setSectionName("Section 1");
    } else if (currentSectionId == "2") {
      setSectionName("Section 2");
    } else if (currentSectionId == "3") {
      setSectionName("Section 3");
    }
  };
  /**
 * Handles the navigation between questions.
 * - Updates the `paperId` state with the selected question value.
 * - Sets the `savedText` state to `"Save"` to indicate a change has been made.
 * - Checks if the `ToggledType` is `"option"` to trigger specific behavior.
 */
  const questionNavBtn = (e) => {
    setPaperid(e.target.value);
    setSavedText("Save");
    if (ToggledType == "option") {
      setIsToggled(true);
    } else {
      setIsToggled(isToggled);
    }
    setIsActive(false);
  };

  /**
 * Handles the change in user rating for a paper. 
 * This function captures the new rating given by the user, constructs a `rating_data`
 * object containing the `paper_code` and `email_id`, and can be used to send
 */
  const ratingChanged = async (newRating) => {
    let rating_data = {
      paper_code: paper_code,
      email_id: userProfile.email_id,
      exam_mode_id: exam_mode_id,
      test_series_id: test_series_id,
      rating: newRating,
    };
    await fetch(process.env.REACT_APP_PINNACLE_BASE_URL + "/rating", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify(rating_data),
    });
  };

  // useEffect(() => {
  //   async function data() {
  //     let dt = {
  //       paper_code: paper_code,
  //       email_id: userProfile.email_id,
  //       exam_mode_id: exam_mode_id,
  //       test_series_id: test_series_id,
  //     };
  //     let state_res = await fetch(
  //       process.env.REACT_APP_PINNACLE_BASE_URL + "/solutionSectionTesting",
  //       {
  //         method: "POST",
  //         headers: {
  //           "Content-Type": "application/json",
  //           Accept: "application/json",
  //         },
  //         body: JSON.stringify(dt),
  //       }
  //     );
  //     state_res = await state_res.json();
      
  //     setData(state_res[0]["details"]);
  //     setCorrectCount(state_res[0]["subjects"][0]["correct_count"]);
  //     setIncorrectCount(state_res[0]["subjects"][0]["incorrect_count"]);
  //     setUnattemptedCount(state_res[0]["subjects"][0]["unattempted_ques"]);
  //     setSubjectData(state_res[0]["subjects"]);
  //     setSubject(17);
  //     setSectionData(state_res[0]["subjects"]);
  //     setSectionId("1");
  //     setSectionName("Section 1");
  //     setLoading(false);
  //   }
  //   data();
  // }, []);
  

  useEffect(() => {
 /**
 * Fetches data related to the user's paper details.
 * This function constructs a payload containing the `paper_code` and `email_id` 
 * and can be used to send a request to fetch relevant data from an API.
 */
    async function fetchData() {
      const payload = {
        paper_code,
        email_id: userProfile.email_id,
        exam_mode_id,
        test_series_id,
      };
  
      try {
        const response = await fetch(
          `${process.env.REACT_APP_PINNACLE_BASE_URL}/solutionSectionTesting`,
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Accept: "application/json",
            },
            body: JSON.stringify(payload),
          }
        );
  
        if (!response.ok) {
          throw new Error("Failed to fetch data");
        }
  
        const responseData = await response.json();
  
        if (!responseData || !responseData[0]) {
          throw new Error("Invalid response data structure");
        }
  
        // Set question and subject data
        setData(responseData[0].details); // Replaced square-bracket notation
        setSubjectData(responseData[0].subjects);
  
        // Set initial saved questions based on bookmark_ques
        const savedQuestions = responseData[0].details
          .filter((item) => item.bookmark_ques === "Savednvg")
          .map((item) => item.qid);
  
        setTheArray(savedQuestions);
  
        const subjects = responseData[0].subjects;
  
        // Ensure subject data exists before accessing
        if (subjects?.[0]) {
          setCorrectCount(subjects[0].correct_count);
          setIncorrectCount(subjects[0].incorrect_count);
          setUnattemptedCount(subjects[0].unattempted_ques);
        }
  
        // Set default subject and section
        setSubject(17);
        setSectionData(subjects);
        setSectionId("1");
        setSectionName("Section 1");
      } catch (error) {
        console.error("Error fetching data:", error);
      } finally {
        setLoading(false); // Ensure loading state is updated
      }
    }
  
    fetchData();
  }, []); // Empty dependency array to run only once

  const fetchAttemptData = async (attemptNo) => {
    setLoading(true); // Start loading
    try {
      const response = await fetch(
        `${process.env.REACT_APP_PINNACLE_BASE_URL}/solutionSection`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            paper_code: paper_code, // Pass the paper code
            email_id: userProfile.email_id, // User's email
            exam_mode_id: exam_mode_id, // Exam mode ID
            test_series_id: test_series_id, // Test series ID
            attempt_no: attemptNo, // The attempt number
          }),
        }
      );
  
      if (!response.ok) {
        throw new Error(`HTTP error! Status: ${response.status}`);
      }
  
      const result = await response.json();
  
      // Process the response data
      const details = result[0]?.details || [];
      const subjects = result[0]?.subjects || [];
      setData(details); // Set question data
      setSubjectData(subjects); // Set subject data
      setCorrectCount(details[0]?.correct_count || 0);
      setIncorrectCount(details[0]?.incorrect_count || 0);
      setUnattemptedCount(details[0]?.unattempted_ques || 0);
  
      // Update bookmarked questions
      const savedQuestions = details
        .filter((item) => item.bookmark_ques === "Savednvg")
        .map((item) => item.qid);
      setTheArray(savedQuestions);
  
      setLoading(false); // Stop loading
    } catch (error) {
      console.error("Error fetching attempt data:", error);
      setLoading(false); // Stop loading in case of an error
    }
  };
  
  
  
  const subjectFun = (e) => {
    setSubject(e.target.value);
    setSectionId(e.target.value);

    var res2 = subjectData.filter(function (item) {
      return item.sb_id == e.target.value;
    });
    setCorrectCount(res2[0].correct_count);
    setIncorrectCount(res2[0].incorrect_count);
    setUnattemptedCount(res2[0].unattempted_ques);

    if (e.target.value == "1") {
      setSectionName("Section 1");
    } else if (e.target.value == "2") {
      setSectionName("Section 2");
    } else if (e.target.value == "3") {
      setSectionName("Section 3");
    }
    setPaperid(e.target.id);
    setSubjectName(e.target.getAttribute("data-id"));
  };
 /**
 * Handles language selection and updates related state variables.
 * - Updates the `language` state with the selected language value from the event target.
 * - Sets the `next` state to `"lg"`, possibly triggering a UI change or navigation.
 */
  const languageFun = (e) => {
    
    setLanguage(e.target.value);
    setNext("Lg");
  };

  // const savedQuestion = async (e) => {
  //   const questionValue = e.target.value; // Store the value locally
  //   setSavedQuestion(e.target.value);
  //   if (theArray.includes(e.target.value)) {
  //   } else {
  //     setTheArray([...theArray, `${e.target.value}`]);
  //   }

  //   if (saveText == "Save") {
  //     setSavedText("Saved");
  //     let dt = {
  //       paper_code: paper_code,
  //       email_id: userProfile.email_id,
  //       exam_mode_id: exam_mode_id,
  //       test_series_id: test_series_id,
  //       // savedquestion: savedquestion,
  //       savedquestion: questionValue, // Use the local variable instead of savedquestion state
  //       type: "Save",
  //     };
  //     let state_res = await fetch(
  //       process.env.REACT_APP_PINNACLE_BASE_URL + "/bookmark",
  //       {
  //         method: "POST",
  //         headers: {
  //           "Content-Type": "application/json",
  //           Accept: "application/json",
  //         },
  //         body: JSON.stringify(dt),
  //       }
  //     );
  //   } else {
  //     setSavedText("Save");
  //     let dt = {
  //       paper_code: paper_code,
  //       email_id: userProfile.email_id,
  //       exam_mode_id: exam_mode_id,
  //       test_series_id: test_series_id,
  //       savedquestion: savedquestion,
  //       type: "Saved",
  //     };
  //     let state_res = await fetch(
  //       process.env.REACT_APP_PINNACLE_BASE_URL + "/bookmark",
  //       {
  //         method: "POST",
  //         headers: {
  //           "Content-Type": "application/json",
  //           Accept: "application/json",
  //         },
  //         body: JSON.stringify(dt),
  //       }
  //     );
  //   }
  // };

  const savedQuestion = async (e) => {
    const questionValue = Number(e.target.value); // Explicit type casting
    const isAlreadySaved = theArray.includes(questionValue);
  
    // Update local state immediately for a smoother UI
    setTheArray((prev) =>
      isAlreadySaved
        ? prev.filter((qid) => qid !== questionValue)
        : [...prev, questionValue]
    );
  
    // Prepare payload for the server
    const payload = {
      paper_code,
      email_id: userProfile.email_id,
      exam_mode_id,
      test_series_id,
      savedquestion: questionValue,
      type: isAlreadySaved ? "Unsave" : "Save",
    };
  
    try {
      const response = await fetch(
        `${process.env.REACT_APP_PINNACLE_BASE_URL}/bookmark`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
          },
          body: JSON.stringify(payload),
        }
      );
  
      if (!response.ok) {
        throw new Error("Failed to update bookmark");
      }
    } catch (error) {
      console.error("Error updating bookmark:", error);
  
      // Revert local state in case of error
      setTheArray((prev) =>
        isAlreadySaved
          ? [...prev, questionValue]
          : prev.filter((qid) => qid !== questionValue)
      );
    }
  };
 /**
 * Toggles the visibility of the question paper.
 * - If `show_paper` is `false`, it sets `show_paper` to `true`, making the question paper visible.
 * - Simultaneously hides the questions section by setting `showQuestions` to `false`.
 */ 

  const questionPaperFun = () => {
    if (!show_paper) {
      setshow_paper(true);
      setshowQuestions(false);
    } else {
      setshow_paper(false);
      setshowQuestions(true);
    }
  };

  /**
 * Handles the closing event and updates the UI state.
 * - Sets `show2` state to `true`, triggering the display of a modal or UI component.
 * - Prepares `paper_details` object for further processing.
 */

  const handleClose = async (e) => {
    setShow2(true);
    let paper_details = {
      paper_code: paper_code,
      email_id: userProfile.email_id,
      exam_mode_id: exam_mode_id,
      test_series_id: test_series_id,
    };
    let answers_result = await fetch(
      process.env.REACT_APP_PINNACLE_BASE_URL + "/answerDetailsSection",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify(paper_details),
      }
    );
    answers_result = await answers_result.json();
    setPauseDetails(answers_result);
  };

  /**
 * Closes the modal or hides a specific UI element.
 * This function updates the `show2` state to `false`, effectively hiding the 
 * associated component or modal.
 */

  const handleClose2 = () => {
    setShow2(false);
  };

  useEffect(() => {
 /**
 * Sends a request to fetch test-related data based on the user's email ID.
 * This function constructs a request payload containing the user's email ID 
 * and makes an API call to fetch test-related data.
 */
    async function email() {
      let eid = [{ email_id: userProfile.email_id }];
      let eid_req = await fetch(
        process.env.REACT_APP_PINNACLE_BASE_URL + "/testName",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
          },
          body: JSON.stringify(eid),
        }
      );
      eid_req = await eid_req.json();
      // setStudentName(eid_req[0]["full_name"]);
      // setFirstLetter(eid_req[0]["full_name"].charAt(0));
    }

    setStudentName(userProfile.full_name);
    setFirstLetter(userProfile.full_name.charAt(0));
  }, []);

  var rex = /<img[^>]+src="?([^"\s]+)"?\s*\/>/g;

  // Sanitize the input by removing unwanted characters and tags
  // const sanitizeText = (text) => {
  //   if (!text) return "";
  //   return text
  //     .replace(/<[^>]*>?/gm, "") // Removes HTML tags
  //     .replace(/\\n|\\r|\n|\r/g, " ") // Replace newlines with spaces
  //     .trim(); // Remove leading and trailing whitespace
  // };

  const replaceNewlinesAndCarriageReturns = (text) => {
    return text?.replace(/\\n|\\r|\n|\r/g, " ");
  };
  const config = {
    loader: { load: ["input/tex", "input/mml", "output/chtml"] }, // Load both TeX and MathML for MathJax
    tex: {
      inlineMath: [
        ["$", "$"],
        ["\\(", "\\)"],
      ],
    },
  };

  /**
 * Checks if a given text contains HTML tags.
 * This function uses a regular expression to detect if the text includes
 * HTML-like syntax, indicating the presence of HTML elements.
 */

  const hasHtmlContent = (text) => /<[^>]+>/.test(text);

 /**
 * Renders mathematical content, handling both plain text and HTML content.
 * If the provided content contains HTML tags, it is rendered using `dangerouslySetInnerHTML`
 * to properly display mixed content including mathematical equations or formatted text.
 */
  const renderMathContent = (content) => {
    return hasHtmlContent(content) ? (
      // If content includes HTML, render with dangerouslySetInnerHTML for mixed content
      <div dangerouslySetInnerHTML={{ __html: content }} />
    ) : (
      // If pure math content, render with MathJax
      <MathJax>{content}</MathJax>
    );
  };

  useEffect(() => {
    async function fetchAttempts() {
      try {
        const response = await fetch(
          `${process.env.REACT_APP_PINNACLE_BASE_URL}/allattempts`,
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${token}`,
            },
            body: JSON.stringify({
              paper_code: paper_code,
              email_id: userProfile.email_id,
              exam_mode_id: exam_mode_id,
              test_series_id: test_series_id,
            }),
          }
        );
        const result = await response.json();
        setAttempts(result.attempts); // Store all attempts
      } catch (error) {
        console.error("Error fetching attempts:", error);
      }
    }

    fetchAttempts();
  }, [paper_code, userProfile.email_id, exam_mode_id, test_series_id, token]);

  const handleAttemptChange = (e) => {
    const selectedValue = e.target.value;
    setSelectedAttempt(selectedValue);

    // Construct the correct route and navigate
    navigate(
      `/solutionsection/${exam_mode_ids}/${papercode}/${testseriesid}/${testtitle}/${SubjectID}/${tier_id}/${exam_id}/${post_id}/${product_id}/${selectedValue}`
    );

    // Fetch data dynamically for the new attempt
    fetchAttemptData(selectedValue);
  };

  return (
    <>
      <MathJaxContext config={config}>
        <Row
          className="solution-header mobile-height-10vh"
          style={{ justifyContent: "space-between" }}
        >
          <Col md={6} className="Tests" style={{ flex: "1" }}>
            <p className="paper_test">Tests</p>
            <p className="paper_title">{test_title}</p>
          </Col>
          <Col md={3} className="subject">
          { attempts.length !== 1 && (
            <div className="attempt-selector">
              <select
                id="attempts"
                value={selectedAttempt}
                onChange={handleAttemptChange}
              >
                {attempts.map((attempt) => (
                  <option key={attempt} value={attempt}>
                    Attempt {attempt}
                  </option>
                ))}
              </select>
            </div>
          )}
          </Col>

          <Col md={3} className="rating mobile-display-none">
            <p className="sol-rate-title">Rate the Test</p>
            <p className="sol-rate-test">
              <ReactStars
                count={5}
                onChange={ratingChanged}
                size={35}
                activeColor="#ffd700"
              />
            </p>
          </Col>
          <Col
            md={2}
            className="mobile-display-none"
            style={{ textAlign: "center" }}
          >
            <Link
              to={`/TestSeriesUnlockSection/${exam_id}/${post_id}/${test_series_id}/${tier_id}/${exam_mode_id}/${product_id}`}
              className="gttt"
            >
              Go To Tests
            </Link>
          </Col>
          <Col md={1} className="mobile-display-none">
            {/* <Link
            to={
              "/attemptedsection/" +
              btoa(exam_mode_id) +
              "/" +
              btoa(paper_code) +
              "/" +
              btoa(test_series_id) +
              "/" +
              btoa(test_title)
            }
            className="analysis"
          > */}
            <Link
              to={`/attemptedsection/${btoa(exam_mode_id)}/${btoa(paper_code)}/${btoa(test_series_id)}/${test_title}/${tier_id}/${exam_id}/${post_id}/${product_id}/${attempt_no}`}
              className="analysis"
            >
              ANALYTICS
            </Link>
          </Col>
        </Row>
        {isLoading ? (
          <h3 style={{ textAlign: "center" }}>
            <img src={logo} alt="loading..." />
          </h3>
        ) : (
          <Row className="solution-header2">
            {showQuestions && (
              <Col
                md={togglevalue == true ? 12 : 9}
                className={
                  togglevalue == true
                    ? "solution-left-div fullscreenmode mobile-width100"
                    : "solution-left-div mobile-width100"
                }
              >
                <Row className="test-section-list">
                  <h5 className="section-title mobile-display-none">SECTION</h5>
                  <Col
                    md={9}
                    className="test-section mobile-subject-scroll mobile-left0"
                  >
                    {sectionData &&
                      sectionData.map((sbj) => (
                        <button
                          className={
                            sbj.sb_id == sectionId
                              ? "sol-subject active"
                              : "sol-subject"
                          }
                          onClick={subjectFun}
                          key={sbj.sb_id}
                          value={sbj.sb_id}
                          id={sbj.ppr_id}
                          data-id={sbj.subject_name}
                        >
                          {sbj.subject_name}
                        </button>
                      ))}
                  </Col>
                  <Col
                    md={2}
                    className="sol-language-section mobile-display-none-tierII"
                  >
                    View in &nbsp;
                    <select onChange={languageFun}>
                      <option value="English">English</option>
                      <option value="Hindi">Hindi</option>
                    </select>
                  </Col>
                </Row>
                {data &&
                  data
                    .filter((pid) => pid.qid == paperid)
                    .map((item) => {
                      const sanitizedQuestion = replaceNewlinesAndCarriageReturns(
                        item.question
                      );
                      const sanitizedOption1 = replaceNewlinesAndCarriageReturns(
                        item.option1
                      );
                      const sanitizedOption2 = replaceNewlinesAndCarriageReturns(
                        item.option2
                      );
                      const sanitizedOption3 = replaceNewlinesAndCarriageReturns(
                        item.option3
                      );
                      const sanitizedOption4 = replaceNewlinesAndCarriageReturns(
                        item.option4
                      );
                      const sanitizedHindiQuestion = replaceNewlinesAndCarriageReturns(
                        item.hindi_question
                      );
                      const sanitizedHindiOption1 = replaceNewlinesAndCarriageReturns(
                        item.hindi_option1
                      );
                      const sanitizedHindiOption2 = replaceNewlinesAndCarriageReturns(
                        item.hindi_option2
                      );
                      const sanitizedHindiOption3 = replaceNewlinesAndCarriageReturns(
                        item.hindi_option3
                      );
                      const sanitizedHindiOption4 = replaceNewlinesAndCarriageReturns(
                        item.hindi_option4
                      );
                      const sanitizedSolution = replaceNewlinesAndCarriageReturns(
                        item.solution
                      );
                      const sanitizedHindiSolution = replaceNewlinesAndCarriageReturns(
                        item.hindi_solution
                      );

                      return (
                        <>
                          <Row className="question-holder" key={item.qid}>
                            <Row className="inner-header">
                              <Col md={9} className="qdt">
                                <p className="sub-ques-no mobile-margin0">
                                  Question No.{item.question_id}
                                </p>
                                <p
                                  className={
                                    "mobile-display-none sol-correct-sub" +
                                    item.answer_type
                                  }
                                >
                                  {item.answer_type}
                                </p>
                                <p className="mobile-display-none">
                                  {item.time_status == "You are Superfast" ? (
                                    <span className="sol-spped-icon ttip">
                                      <FaRegSurprise />{" "}
                                      <span className="tooltiptext">
                                        {item.time_status}
                                      </span>
                                    </span>
                                  ) : item.time_status == "You were Slow" ? (
                                    <span className="sol-speed-slow-icon ttip">
                                      <FaRegAngry />
                                      <span className="tooltiptext">
                                        {item.time_status}
                                      </span>
                                    </span>
                                  ) : (
                                    <span className="sol-spped-notcorrect-icon ttip">
                                      <FaRegSurprise />
                                      <span className="tooltiptext">
                                        {item.time_status}
                                      </span>
                                    </span>
                                  )}
                                </p>
                                <p className="mobile-display-none">
                                  You: {item.question_time}
                                </p>
                                <p className="mobile-display-none">Marks</p>
                                <p className="mobile-display-none">
                                  {item.answer_type == "Skipped" ? (
                                    ""
                                  ) : item.answer_type == "Correct" ? (
                                    <span className="sol-marks">
                                      {item.positive_marks}
                                    </span>
                                  ) : (
                                    <span className="sol-correct-subIncorrect">
                                      {item.negative_marks}
                                    </span>
                                  )}
                                </p>
                              </Col>
                              <Col
                                md={3}
                                className={
                                  togglevalue == true
                                    ? "fullscreenmode-srdt mobile-display-none"
                                    : "srdt mobile-display-none"
                                }
                              >
                                <SolutionReport
                                  question_id={item.qid}
                                  paper_code={paper_code}
                                  exam_mode_id={exam_mode_id}
                                  test_series_id={test_series_id}
                                />
                                {/* <button
                                  className={
                                    saveText == "Saved"
                                      ? "savebookmark bookmarked"
                                      : item.bookmark_ques == "Savednvg"
                                      ? "1 savebookmark bookmarked" +
                                        setSavedText("Saved")
                                      : "savebookmark"
                                  }
                                  onClick={savedQuestion}
                                  value={item.qid}
                                >
                                  <FaBookmark /> {saveText}
                                </button> */}
                                <button
                                  className={
                                    theArray.includes(item.qid)
                                      ? "savebookmark bookmarked"
                                      : "savebookmark"
                                  }
                                  onClick={savedQuestion}
                                  value={item.qid}
                                >
                                  <FaBookmark />{" "}
                                  {theArray.includes(item.qid)
                                    ? "Saved"
                                    : "Save"}
                                </button>
                              </Col>
                            </Row>
                            <div className="sol-question-section">
                              <div className="sol-questions mobile-padding10-important">
                                {rex.exec(item.question) ? "" : ""}
                                {Next == "Next"
                                  ? language == "Hindi" && subject != 7
                                    ? // <MathElement elements={item.hindi_question} />
                                      renderMathContent(sanitizedHindiQuestion)
                                    : // <MathElement elements={item.question} />
                                      renderMathContent(sanitizedQuestion)
                                  : language == "Hindi" && subject != 7
                                  ? rex.exec(item.question) == "" ||
                                    rex.exec(item.question) == null
                                    ? // <MathJax math={item.hindi_question} />
                                      renderMathContent(sanitizedHindiQuestion)
                                    : // <MathElement elements={item.hindi_question} />
                                      renderMathContent(sanitizedHindiQuestion)
                                  : rex.exec(item.question) == "" ||
                                    rex.exec(item.question) == null
                                  ? // <MathJax math={item.question} />
                                    renderMathContent(sanitizedQuestion)
                                  : // <MathElement elements={item.question} />
                                    renderMathContent(sanitizedQuestion)}
                              </div>
                              <div className="sol-option-section mobile-padding10-important">
                                <div className="sol-aption">
                                  {isToggled == false ? (
                                    <label
                                      className={
                                        isOptionToggled == false
                                          ? optionItem == "a" &&
                                            item.correct_answer == "a"
                                            ? "c-option"
                                            : optionItem == "a"
                                            ? "correct-no"
                                            : item.correct_answer == "a"
                                            ? "c-option"
                                            : "xyz"
                                          : item.answer_type == "Correct"
                                          ? item.choose_answer == "a"
                                            ? "correct-yes"
                                            : "Incorrectone"
                                          : item.answer_type == "Incorrect"
                                          ? item.choose_answer == "a"
                                            ? "correct-no"
                                            : item.correct_answer == "a"
                                            ? "c-option"
                                            : "xyz"
                                          : item.answer_type == "Skipped" &&
                                            item.correct_answer == "a"
                                          ? "c-option"
                                          : "skp"
                                      }
                                    >
                                      <span>
                                        {Next == "Next"
                                          ? language == "Hindi" && subject != 7
                                            ? // <MathElement
                                              //   elements={item.hindi_option1}
                                              // />
                                              renderMathContent(
                                                sanitizedHindiOption1
                                              )
                                            : // <MathElement
                                              //   elements={item.option1}
                                              // />
                                              renderMathContent(
                                                sanitizedOption1
                                              )
                                          : language == "Hindi" && subject != 7
                                          ? rex.exec(item.option1) == "" ||
                                            rex.exec(item.option1) == null
                                            ? // <MathJax math={item.hindi_option1} />
                                              renderMathContent(
                                                sanitizedHindiOption1
                                              )
                                            : // <MathElement
                                              //   elements={item.hindi_option1}
                                              // />
                                              renderMathContent(
                                                sanitizedHindiOption1
                                              )
                                          : rex.exec(item.option1) == "" ||
                                            rex.exec(item.option1) == null
                                          ? // <MathJax math={item.hindi_option1} />
                                            renderMathContent(
                                              sanitizedHindiOption1
                                            )
                                          : // <MathElement elements={item.option1} />
                                            renderMathContent(sanitizedOption1)}
                                      </span>
                                    </label>
                                  ) : (
                                    <label className="reattempt-option">
                                      <input
                                        type="radio"
                                        value="a"
                                        name="option"
                                        onChange={chooseOption}
                                      />{" "}
                                      {Next == "Next"
                                        ? language == "Hindi" && subject != 7
                                          ? // <MathElement
                                            //   elements={item.hindi_option1}
                                            // />
                                            renderMathContent(
                                              sanitizedHindiOption1
                                            )
                                          : // <MathElement elements={item.option1} />
                                            renderMathContent(sanitizedOption1)
                                        : language == "Hindi" && subject != 7
                                        ? rex.exec(item.option1) == "" ||
                                          rex.exec(item.option1) == null
                                          ? // <MathJax math={item.hindi_option1} />
                                            renderMathContent(
                                              sanitizedHindiOption1
                                            )
                                          : // <MathElement
                                            //   elements={item.hindi_option1}
                                            // />
                                            renderMathContent(
                                              sanitizedHindiOption1
                                            )
                                        : rex.exec(item.option1) == "" ||
                                          rex.exec(item.option1) == null
                                        ? // <MathJax math={item.option1} />
                                          renderMathContent(sanitizedOption1)
                                        : // <MathElement elements={item.option1} />
                                          renderMathContent(sanitizedOption1)}
                                    </label>
                                  )}
                                </div>
                                <div className="sol-aption">
                                  {isToggled == false ? (
                                    <label
                                      className={
                                        isOptionToggled == false
                                          ? optionItem == "b" &&
                                            item.correct_answer == "b"
                                            ? "c-option"
                                            : optionItem == "b"
                                            ? "correct-no"
                                            : item.correct_answer == "b"
                                            ? "c-option"
                                            : "xyz"
                                          : item.answer_type == "Correct"
                                          ? item.choose_answer == "b"
                                            ? "correct-yes"
                                            : "Incorrectone"
                                          : item.answer_type == "Incorrect"
                                          ? item.choose_answer == "b"
                                            ? "correct-no"
                                            : item.correct_answer == "b"
                                            ? "c-option"
                                            : "xyz"
                                          : item.answer_type == "Skipped" &&
                                            item.correct_answer == "b"
                                          ? "c-option"
                                          : "skp"
                                      }
                                    >
                                      <span>
                                        {Next == "Next"
                                          ? language == "Hindi" && subject != 7
                                            ? // <MathElement
                                              //   elements={item.hindi_option2}
                                              // />
                                              renderMathContent(
                                                sanitizedHindiOption2
                                              )
                                            : // <MathElement
                                              //   elements={item.option2}
                                              // />
                                              renderMathContent(
                                                sanitizedOption2
                                              )
                                          : language == "Hindi" && subject != 7
                                          ? rex.exec(item.option2) == "" ||
                                            rex.exec(item.option2) == null
                                            ? // <MathJax math={item.hindi_option2} />
                                              renderMathContent(
                                                sanitizedHindiOption2
                                              )
                                            : // <MathElement
                                              //   elements={item.hindi_option2}
                                              // />
                                              renderMathContent(
                                                sanitizedHindiOption2
                                              )
                                          : rex.exec(item.option2) == "" ||
                                            rex.exec(item.option2) == null
                                          ? // <MathJax math={item.hindi_option2} />
                                            renderMathContent(
                                              sanitizedHindiOption2
                                            )
                                          : // <MathElement elements={item.option2} />
                                            renderMathContent(sanitizedOption2)}
                                      </span>
                                    </label>
                                  ) : (
                                    <label className="reattempt-option">
                                      <input
                                        type="radio"
                                        value="b"
                                        name="option"
                                        onChange={chooseOption}
                                      />{" "}
                                      {Next == "Next"
                                        ? language == "Hindi" && subject != 7
                                          ? // <MathElement
                                            //   elements={item.hindi_option2}
                                            // />
                                            renderMathContent(
                                              sanitizedHindiOption2
                                            )
                                          : // <MathElement elements={item.option2} />
                                            renderMathContent(sanitizedOption2)
                                        : language == "Hindi" && subject != 7
                                        ? rex.exec(item.option2) == "" ||
                                          rex.exec(item.option2) == null
                                          ? // <MathJax math={item.hindi_option2} />
                                            renderMathContent(
                                              sanitizedHindiOption2
                                            )
                                          : // <MathElement
                                            //   elements={item.hindi_option2}
                                            // />
                                            renderMathContent(
                                              sanitizedHindiOption2
                                            )
                                        : rex.exec(item.option2) == "" ||
                                          rex.exec(item.option2) == null
                                        ? // <MathJax math={item.option2} />
                                          renderMathContent(sanitizedOption2)
                                        : // <MathElement elements={item.option2} />
                                          renderMathContent(sanitizedOption2)}
                                    </label>
                                  )}
                                </div>
                                <div className="sol-aption">
                                  {isToggled == false ? (
                                    <label
                                      className={
                                        isOptionToggled == false
                                          ? optionItem == "c" &&
                                            item.correct_answer == "c"
                                            ? "c-option"
                                            : optionItem == "c"
                                            ? "correct-no"
                                            : item.correct_answer == "c"
                                            ? "c-option"
                                            : "xyz"
                                          : item.answer_type == "Correct"
                                          ? item.choose_answer == "c"
                                            ? "correct-yes"
                                            : "Incorrectone"
                                          : item.answer_type == "Incorrect"
                                          ? item.choose_answer == "c"
                                            ? "correct-no"
                                            : item.correct_answer == "c"
                                            ? "c-option"
                                            : "xyz"
                                          : item.answer_type == "Skipped" &&
                                            item.correct_answer == "c"
                                          ? "c-option"
                                          : "skp"
                                      }
                                    >
                                      <span>
                                        {Next == "Next"
                                          ? language == "Hindi" && subject != 7
                                            ? // <MathElement
                                              //   elements={item.hindi_option3}
                                              // />
                                              renderMathContent(
                                                sanitizedHindiOption3
                                              )
                                            : // <MathElement
                                              //   elements={item.option3}
                                              // />
                                              renderMathContent(
                                                sanitizedOption3
                                              )
                                          : language == "Hindi" && subject != 7
                                          ? rex.exec(item.option3) == "" ||
                                            rex.exec(item.option3) == null
                                            ? // <MathJax math={item.hindi_option3} />
                                              renderMathContent(
                                                sanitizedHindiOption3
                                              )
                                            : // <MathElement
                                              //   elements={item.hindi_option3}
                                              // />
                                              renderMathContent(
                                                sanitizedHindiOption3
                                              )
                                          : rex.exec(item.option3) == "" ||
                                            rex.exec(item.option3) == null
                                          ? // <MathJax math={item.hindi_option3} />
                                            renderMathContent(
                                              sanitizedHindiOption3
                                            )
                                          : // <MathElement elements={item.option3} />
                                            renderMathContent(sanitizedOption3)}
                                      </span>
                                    </label>
                                  ) : (
                                    <label className="reattempt-option">
                                      <input
                                        type="radio"
                                        value="c"
                                        name="option"
                                        onChange={chooseOption}
                                      />{" "}
                                      {Next == "Next"
                                        ? language == "Hindi" && subject != 7
                                          ? // <MathElement
                                            //   elements={item.hindi_option3}
                                            // />
                                            renderMathContent(
                                              sanitizedHindiOption3
                                            )
                                          : // <MathElement elements={item.option3} />
                                            renderMathContent(sanitizedOption3)
                                        : language == "Hindi" && subject != 7
                                        ? rex.exec(item.option3) == "" ||
                                          rex.exec(item.option3) == null
                                          ? // <MathJax math={item.hindi_option3} />
                                            renderMathContent(
                                              sanitizedHindiOption3
                                            )
                                          : // <MathElement
                                            //   elements={item.hindi_option3}
                                            // />
                                            renderMathContent(
                                              sanitizedHindiOption3
                                            )
                                        : rex.exec(item.option3) == "" ||
                                          rex.exec(item.option3) == null
                                        ? // <MathJax math={item.option3} />
                                          renderMathContent(sanitizedOption3)
                                        : // <MathElement elements={item.option3} />
                                          renderMathContent(sanitizedOption3)}
                                    </label>
                                  )}
                                </div>
                                <div className="sol-aption">
                                  {isToggled == false ? (
                                    <label
                                      className={
                                        isOptionToggled == false
                                          ? optionItem == "d" &&
                                            item.correct_answer == "d"
                                            ? "c-option"
                                            : optionItem == "d"
                                            ? "correct-no"
                                            : item.correct_answer == "d"
                                            ? "c-option"
                                            : "xyz"
                                          : item.answer_type == "Correct"
                                          ? item.choose_answer == "d"
                                            ? "correct-yes"
                                            : "Incorrectone"
                                          : item.answer_type == "Incorrect"
                                          ? item.choose_answer == "d"
                                            ? "correct-no"
                                            : item.correct_answer == "d"
                                            ? "c-option"
                                            : "xyz"
                                          : item.answer_type == "Skipped" &&
                                            item.correct_answer == "d"
                                          ? "c-option"
                                          : "skp"
                                      }
                                    >
                                      <span>
                                        {Next == "Next"
                                          ? language == "Hindi" && subject != 7
                                            ? // <MathElement
                                              //   elements={item.hindi_option4}
                                              // />
                                              renderMathContent(
                                                sanitizedHindiOption4
                                              )
                                            : // <MathElement
                                              //   elements={item.option4}
                                              // />
                                              renderMathContent(
                                                sanitizedOption4
                                              )
                                          : language == "Hindi" && subject != 7
                                          ? rex.exec(item.option4) == "" ||
                                            rex.exec(item.option4) == null
                                            ? // <MathJax math={item.hindi_option4} />
                                              renderMathContent(
                                                sanitizedHindiOption4
                                              )
                                            : // <MathElement
                                              //   elements={item.hindi_option4}
                                              // />
                                              renderMathContent(
                                                sanitizedHindiOption4
                                              )
                                          : rex.exec(item.option4) == "" ||
                                            rex.exec(item.option4) == null
                                          ? // <MathJax math={item.hindi_option4} />
                                            renderMathContent(
                                              sanitizedHindiOption4
                                            )
                                          : // <MathElement elements={item.option4} />
                                            renderMathContent(sanitizedOption4)}
                                      </span>
                                    </label>
                                  ) : (
                                    <label className="reattempt-option">
                                      <input
                                        type="radio"
                                        value="d"
                                        name="option"
                                        onChange={chooseOption}
                                      />{" "}
                                      {Next == "Next"
                                        ? language == "Hindi" && subject != 7
                                          ? // <MathElement
                                            //   elements={item.hindi_option4}
                                            // />
                                            renderMathContent(
                                              sanitizedHindiOption4
                                            )
                                          : // <MathElement elements={item.option4} />
                                            renderMathContent(sanitizedOption4)
                                        : language == "Hindi" && subject != 7
                                        ? rex.exec(item.option4) == "" ||
                                          rex.exec(item.option4) == null
                                          ? // <MathJax math={item.hindi_option4} />
                                            renderMathContent(
                                              sanitizedHindiOption4
                                            )
                                          : // <MathElement
                                            //   elements={item.hindi_option4}
                                            // />
                                            renderMathContent(
                                              sanitizedHindiOption4
                                            )
                                        : rex.exec(item.option4) == "" ||
                                          rex.exec(item.option4) == null
                                        ? // <MathJax math={item.option4} />
                                          renderMathContent(sanitizedOption4)
                                        : // <MathElement elements={item.option4} />
                                          renderMathContent(sanitizedOption4)}
                                    </label>
                                  )}
                                </div>
                              </div>

                              <div className="reattempt-section mobile-display-none">
                                {isToggled == true ? (
                                  <>
                                    <p className="reattempt-mode">
                                      Re-attempt mode: ON
                                    </p>
                                    <p className="reattempt-content">
                                      Now You can re-attempt the question
                                    </p>
                                  </>
                                ) : (
                                  <p className="reattempt-content">
                                    {" "}
                                    Re-attempt is off. turn it on from bottom
                                    bar
                                  </p>
                                )}
                              </div>
                              <div className="see-solution">
                                {isToggled == true ? (
                                  <>
                                    <button
                                      className="see-solution-mode"
                                      onClick={showSolution}
                                    >
                                      <FaEye /> View Solution
                                    </button>
                                    <span className="see-solution-content">
                                      click here to see the solution
                                    </span>
                                  </>
                                ) : (
                                  <p style={{ textDecoration: "underline" }}>
                                    Solution
                                  </p>
                                )}
                              </div>
                              <div className="ans-solution">
                                {isToggled == false
                                  ? Next == "Next"
                                    ? language == "Hindi" && subject != 7
                                      ? // <MathElement
                                        //   elements={item.hindi_solution}
                                        // />
                                        renderMathContent(
                                          sanitizedHindiSolution
                                        )
                                      : // <MathElement elements={item.solution} />
                                        renderMathContent(sanitizedSolution)
                                    : language == "Hindi"
                                    ? // <MathJax math={item.hindi_solution} />
                                      renderMathContent(sanitizedHindiSolution)
                                    : // <MathJax math={item.solution} />
                                      renderMathContent(sanitizedSolution)
                                  : ""}
                              </div>
                            </div>

                            <button
                              className="mobile-display-block mobile-three-outline_tierII desktop-display-none"
                              onClick={activeThreeoutline}
                            >
                              <IoReorderThreeOutline />
                            </button>

                            <Row className="footer-section mobile-height-8-5">
                              {item.qid == 1 ? (
                                <button
                                  style={{ visibility: "hidden" }}
                                  className="sol-previous"
                                  onClick={decrement}
                                  value={item.section}
                                >
                                  Previous
                                </button>
                              ) : (
                                <button
                                  style={{ visibility: "show" }}
                                  className="sol-previous"
                                  onClick={decrement}
                                  value={item.section}
                                >
                                  Previous
                                </button>
                              )}

                              <label className="toggle-switch mobile-display-none">
                                <span className="toggle-content mobile-display-none">
                                  Re-attempt questions
                                </span>
                                <input
                                  type="checkbox"
                                  checked={isToggled}
                                  onChange={onToggle}
                                />
                                <span className="switch mobile-display-none" />
                              </label>
                              <button
                                className="sol-next"
                                onClick={increment}
                                value={item.section}
                              >
                                Next
                              </button>
                            </Row>
                          </Row>
                          <Row>
                            <button
                              className="outer-buttton-full mobile-display-none arrow"
                              onClick={toggle}
                            >
                              {togglevalue == true ? (
                                <FaAngleLeft />
                              ) : (
                                <FaAngleRight />
                              )}
                            </button>
                          </Row>
                        </>
                      );
                    })}
              </Col>
            )}
            <SolutionInstruction
              data={data}
              show_paper={show_paper}
              questionPaperFun={questionPaperFun}
            />

            {togglevalue == true ? (
              ""
            ) : (
              <Col
                md={3}
                className={
                  isActive
                    ? "mobile-nav-plate mobile-display-block mobile-height-81-5 solution-right-div"
                    : "solution-right-div mobile-display-none"
                }
              >
                <div className="sidebar-content">
                  <Row className="student-details mobile-height-7  m-0">
                    <Col
                      md={12}
                      style={{ padding: "0px" }}
                      className="studentName"
                    >
                      <span className="picon">{FirstLetter}</span>
                      <span
                        className="pname mobile-margin-left15"
                        style={{ marginLeft: "2%" }}
                      >
                        {studentName}
                      </span>
                    </Col>
                  </Row>
                  <Row className="question-states mobile-height-16 m-0">
                    <Col
                      md={3}
                      className="mobile-width50-perc mobile-margin-bottom15"
                    >
                      <span className="sol-answer-count">{CorrectCount}</span>
                      <span className="qps-state">Correct</span>
                    </Col>
                    <Col
                      md={5}
                      className="mobile-width50-perc -margin-bottom15"
                    >
                      <span className="sol-not-visite-count">
                        {UnattemptedCount}
                      </span>
                      <span className="qps-state">Unattempted</span>
                    </Col>
                    <Col
                      md={4}
                      className="mobile-width50-perc mobile-margin-bottom15"
                    >
                      <span className="sol-not-answer-count">
                        {IncorrectCount}
                      </span>
                      <span className="qps-state">Incorrect</span>
                    </Col>
                  </Row>

                  <Row className="time-indicators mobile-display-none m-0">
                    <Col md={12} style={{ padding: "0px" }}>
                      <span style={{ fontSize: "14px" }}>SPEED INDICATORS</span>
                    </Col>
                    <Col md={3} className="speedIndication">
                      <p className="spped-icon">
                        <FaRegSurprise />
                      </p>
                      <p className="speed-text">Superfast</p>
                    </Col>
                    <Col md={3} className="speedIndication">
                      <p className="spped-icon">
                        <FaRegSurprise />
                      </p>
                      <p className="speed-text">On Time</p>
                    </Col>
                    <Col md={3} className="speedIndication">
                      <p className="spped-slow-icon">
                        <FaRegAngry />
                      </p>
                      <p className="speed-slow-text">Slow</p>
                    </Col>
                    <Col
                      md={3}
                      style={{ padding: "0px" }}
                      className="speedIndication"
                    >
                      <p className="spped-notcorrect-icon">
                        <FaRegSurprise />
                      </p>
                      <p className="speed-text-notcorrect">
                        On Time but not Correct
                      </p>
                    </Col>
                  </Row>
                  <div className="question-number-holder mobile-height-45vh mobile-top-23vh mobile-width100 mobile-float-left">
                    <Row className="sol-subject-section mobile-width100 mobile-float-left">
                      <Col md={3}>
                        <strong>SECTION:</strong>
                      </Col>
                      <Col md={9}>
                        <span className="subject-name">{sectionName}</span>
                      </Col>
                    </Row>
                    <div className="sol-navigation-btn mobile-position-relative mobile-top0">
                      {data &&
                        data
                          .filter((nvg) => nvg.section == sectionId)
                          .map((qs, z) => (
                            <button
                              key={z}
                              className={
                                theArray
                                  .filter((svq) => svq == qs.qid)
                                  .map((tt, y) =>
                                    tt == qs.qid
                                      ? "onedigit" +
                                        qs.answered_ques +
                                        " Savednvg"
                                      : ""
                                  ) +
                                " onedigit" +
                                qs.answered_ques +
                                " " +
                                qs.bookmark_ques
                              }
                              onClick={questionNavBtn}
                              value={qs.qid}
                            >
                              {qs.question_id}{" "}
                            </button>
                          ))}
                    </div>
                  </div>
                  <Row>
                    <Col md={12} className="marks-action">
                      <button
                        className="question-paper-sol"
                        onClick={questionPaperFun}
                      >
                        Question Paper
                      </button>
                      <button className="summary-sol" onClick={handleClose}>
                        Summary
                      </button>
                    </Col>
                  </Row>
                </div>
              </Col>
            )}
          </Row>
        )}
        <Modal size="lg" backdrop="static" show={show2} onHide={handleClose2}>
          <Modal.Header closeButton>
            <Modal.Title>Summary</Modal.Title>
          </Modal.Header>
          <Modal.Body className="mobile-width100 overflow-x-scroll">
            <Table bordered>
              <thead className="model-thead">
                <tr>
                  <th>Section</th>
                  <th>No. of Questions</th>
                  <th>Answered</th>
                  <th>Not Answered</th>
                  <th>Marked for Review</th>
                  <th>Not Visited</th>
                </tr>
              </thead>
              <tbody className="model-tbody">
                {PauseDetails &&
                  PauseDetails.map((dt, i) => (
                    <tr key={i}>
                      <td>{dt.subject_name}</td>
                      <td>{dt.questions}</td>
                      <td>{dt.answered}</td>
                      <td>{dt.notanswered_count}</td>
                      <td>{dt.marked_answered_count}</td>
                      <td>{dt.not_visited}</td>
                    </tr>
                  ))}
              </tbody>
            </Table>
          </Modal.Body>
          <Modal.Footer className="mobile-float-left mobile-display-block">
            <Button
              variant="secondary"
              className="sol-go-to-submit-test mobile-float-left mobile-margin-right-inherit"
              onClick={handleClose2}
            >
              Close
            </Button>
            <div className="desktop-analysis mobile-analysis">
              <Link
                // to={`/attemptedsection/" +
                //    ${exam_mode_ids} +
                //   "/" +
                //   ${paper_code} +
                //   "/" +
                //   ${test_series_id} +
                //   "/" +
                //   ${test_title} + "/"+${tier_id} +"/" ${exam_id} + "/"${post_id} +"/" +${product_id}`}

                to={`/attemptedsection/${btoa(exam_mode_id)}/${btoa(
                  paper_code
                )}/${btoa(
                  test_series_id
                )}/${test_title}/${tier_id}/${exam_id}/${post_id}/${product_id}`}
                className="test-analysis mobile-float-right mobile-position-relative-important"
              >
                Test Analysis
              </Link>
            </div>
          </Modal.Footer>
        </Modal>
        <Modal size="md" backdrop="static" show={lastshow}>
          <Modal.Body className="are-you-sure" style={{ fontSize: "14px" }}>
            You have reached the last question of the exam. Do you want to go to
            the first question ?
          </Modal.Body>
          <Modal.Footer>
            <Button variant="secondary" onClick={handleNoFirst}>
              No
            </Button>
            <Button
              variant="primary"
              className="pause-yes"
              onClick={GoToFirstFun}
              value="pause"
            >
              Yes
            </Button>
          </Modal.Footer>
        </Modal>
      </MathJaxContext>
    </>
  );
};
export default SolutionSection;
