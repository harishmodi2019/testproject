import "./CashFreeButton";
import "./mobilestyle.css";
import "./header1.css";
import { Row, Col, Modal, Button, Table } from "react-bootstrap";
import CountDownTimerSection from "./CountDownTimerSection";
import QuestionNavigationSection from "./QuestionNavigationSection";
// import Questions from "./Questions";
import QuestionsSection from "./QuestionsSection";
import { FaAngleRight, FaAngleLeft } from "react-icons/fa";
import { IoReorderThreeOutline } from "react-icons/io5";
import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { FullScreen, useFullScreenHandle } from "react-full-screen";
import QinstructionSection from "./QinstructionSection";
import { useCookies } from "react-cookie";
import logo from "../images/Bubble-Preloader.gif";
import { useSelector } from "react-redux";
import { useAuthContext } from "../hooks/useAuthContext";
/**
 * Represents the header component for a specific section (e.g., a test or quiz section).
 * This component is responsible for rendering and managing the header UI, including timers,
 * test series information, and other related details. It utilizes Redux for state management
 * and an authentication context for user-related data.
 *
 * @param {Object} props - The properties passed to the component.
 * @param {number} props.hrss - The hours remaining for the test or section.
 * @param {number} props.minss - The minutes remaining for the test or section.
 * @param {string} props.test_series_id - The unique identifier for the test series.
 * @returns {JSX.Element} - The rendered header section component.
 */
function Header1SectionMts({
  hrss,
  minss,
  test_series_id,
  exam_mode_id,
  secss,
  paper_code,
  NotVisited,
  subjectID,
  subject_name,
  Answered,
  NotAnswered,
  Marked,
  MarkedAnswered,
  title,
  languages,
  section,
  pids,
  TestTp,
  exam_post_tier,
  exam_id,
  post_id,
  product_id,
  attempt_no,
}) {
  const [hoursMinSecs, setHoursMinSecs] = useState({
    hours: hrss,
    minutes: minss,
    seconds: secss,
  });

  const [hrs, setHrs] = useState(hrss);
  const [mins, setMins] = useState(minss);
  const [secs, setSecs] = useState(secss);
  const [togglevalue, settogglevalue] = useState(false);
  const [sectionStatus, setSectionStatus] = useState(false);
  const [sectionSubmitstate, setSectionSubmitstate] = useState(false);
  //   const [userProfile] = useCookies();
  const [paperid, setPaperid] = useState(pids);
  const [option, setOption] = useState();
  const [testType, setTestType] = useState("sectional");
  const [data, setData] = useState([]);
  const [language, setLanguage] = useState(languages);
  const [subject, setSubject] = useState(subjectID);
  const [subjectData, setSubjectData] = useState([]);
  const [attempted, setAttempted] = useState([]);
  const [unAttempted, setUnAttempted] = useState([]);
  const [marked, setMarked] = useState([]);
  const [AnswerStatus, setAnswerStatus] = useState([]);
  const [AnsweredCount, setAnsweredCount] = useState(Answered);
  const [NotAnsweredCount, setNotAnsweredCount] = useState(NotAnswered);
  const [MarkedCount, setMarkedCount] = useState(Marked);
  const [MarkedAnsweredCount, setMarkedAnsweredCount] = useState(
    MarkedAnswered
  );
  const [NotVisitedCount, setNotVisitedCount] = useState(NotVisited);
  const [paper_ids, setPaper_ids] = useState();
  const [SubjectName, setSubjectName] = useState(subject_name);
  const [SingleTm, setSingleTm] = useState();
  const [sectionValue, setSectionValue] = useState(section);
  const [sectionCurrentValue, setSectionCurrentValue] = useState(section);
  const [show, setShow] = useState(false);
  const [pause, setPause] = useState(false);
  const [show2, setShow2] = useState(false);
  const [lastshow, setlastshow] = useState(false);
  const [sectionshow, setsectionshow] = useState(false);
  const [rmTm, setrmTm] = useState();
  const [eidData, setEidData] = useState();
  const [PauseDetails, setPauseDetails] = useState([]);
  const [show_paper, setshow_paper] = useState(false);
  const [showQuestions, setshowQuestions] = useState(true);
  const [instructionShow, setInstructionShow] = useState(false);
  const [Next, setNext] = useState("Next");
  const [buttonType, setButtonType] = useState();
  const navigate = useNavigate();
  const handle = useFullScreenHandle();
  const [theArray, setTheArray] = useState([]);
  const [FirstLetter, setFirstLetter] = useState();
  const [isLoading, setLoading] = useState(true);
  const [isActive, setIsActive] = useState(false);
  const [choosed_answer, setchoosed_answer] = useState();
  const [PrevValue, setPrevValue] = useState();
  const [CurrentPaperId, setCurrentPaperId] = useState();
  const [questionNavId, setQuestionNavId] = useState();
  const [lastQuestion, setLastQuestion] = useState();
  //const [sectionTimeEnd, setSectionTimeEnd] = useState(false)
  const tier_id = exam_post_tier;

  const userProfile = useSelector((state) => state.userProfile);
  const { token } = useAuthContext();

  //   if (userProfile.email_id) {
  //     history.pushState(null, null, location.href);
  //     window.onpopstate = function (event) {
  //       history.go(1);
  //     };
  //   }

  const activeThreeoutline = (event) => {
    setIsActive((current) => !current);
  };
/**
 * Resets the exam state and navigates to the first question.
 *
 * This function performs the following actions:
 * - Hides the last shown question.
 * - Sets the paper ID to 1 (indicating the first paper).
 * - Assigns the `subjectID` to the selected subject.
 */
  const GoToFirstFun = () => {
    setlastshow(false);
    setPaperid(1);
    setSubject(subjectID);
    setOption(choosed_answer);
  };
/**
 * Checks if the current exam is a Tier 2 full test.
 * This function verifies whether the `exam_post_tier` variable 
 * is equal to "11" and returns `true` if the condition is met.
 */
  const checkChslTier2FullTest = () => {
    if (exam_post_tier == "11") {
      return true;
    }
    return false;
  };
  /**
 * Resets the section visibility and submission state.
 * This function ensures that the section view is hidden 
 * and resets the section submission state when navigating 
 * back to the first section.
 */
  const GoToFirstSection = async () => {
    
    setsectionshow(false);
    setSectionSubmitstate(false);

    let paper_details = {
      email_id: userProfile.email_id,
      paper_code: paper_code,
      exam_mode_id: exam_mode_id,
      test_series_id: test_series_id,
      section: sectionCurrentValue,
      rTem: rmTm,
      attempt_no,
    };
    let answers_result = await fetch(
      process.env.REACT_APP_PINNACLE_BASE_URL + "/sectionSubmit",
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
    

    setSectionStatus("true");

    if (sectionValue == 2) {
      setPaperid(41);
      setSubject(7);
    }

    

    let paper_code_details = {
      email_id: userProfile.email_id,
      paper_code: paper_code,
      section: sectionValue,
      paper_id: paperid,
      attempt_no,
    };

    let paper_code_res = await fetch(
      process.env.REACT_APP_PINNACLE_BASE_URL + "/paperCodeDetailsSection",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify(paper_code_details),
      }
    );

    paper_code_res = await paper_code_res.json();
    

    hrss = paper_code_res.hrs;
    minss = paper_code_res.mins;
    secss = paper_code_res.secs;

    setHoursMinSecs({ hours: hrss, minutes: minss, seconds: secss });
    setHrs(hrss);
    setMins(minss);
    setSecs(secss);

    let rTem =
      hrs.toString().padStart(2, "0") +
      ":" +
      mins.toString().padStart(2, "0") +
      ":" +
      secs.toString().padStart(2, "0");

    rmTimeFun(rTem);

    let answers = {
      email_id: userProfile.email_id,
      paper_code: paper_code,
      test_series_id: test_series_id,
      exam_mode_id: exam_mode_id,
      paper_id: paperid,
      CurrentPaperId: paperid,
      option: "",
      answer_status: 2,
      SingleTm: SingleTm,
      rTem: rmTm,
      subject: subject,
      section: sectionCurrentValue,
      attempt_no,
    };

    

    let answers_res = await fetch(
      process.env.REACT_APP_PINNACLE_BASE_URL + "/save_nextsection",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify(answers),
      }
    );
    answers_res = await answers_res.json();
    

    setOption(answers_res.choosed_answer);

    setAnsweredCount(0);
    setNotAnsweredCount(0);
    setMarkedCount(0);
    setMarkedAnsweredCount(0);
    setNotVisitedCount(0);

    if (sectionCurrentValue < 2) {
      setSectionCurrentValue(sectionValue);
    } else {
      setSectionCurrentValue(sectionCurrentValue);
      submitTest();
    }
  };

  const GoToNextSection = async () => {
    // 
    setsectionshow(false);
    setSectionSubmitstate(false);
    let sectValue = parseInt(sectionCurrentValue) + 1;
    
    let paper_details = {
      attempt_no,
      email_id: userProfile.email_id,
      paper_code: paper_code,
      exam_mode_id: exam_mode_id,
      test_series_id: test_series_id,
      section: sectionCurrentValue,
      rTem: rmTm,
    };
    let answers_result = await fetch(
      process.env.REACT_APP_PINNACLE_BASE_URL + "/sectionSubmit",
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

    setSectionStatus("true");

    if (sectionCurrentValue == 1) {
      setPaperid(41);
      setSubject(7);
    }

    let paper_code_details = {
      attempt_no,
      email_id: userProfile.email_id,
      paper_code: paper_code,
      section: sectValue,
    };

    let paper_code_res = await fetch(
      process.env.REACT_APP_PINNACLE_BASE_URL + "/paperCodeDetailsSection",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify(paper_code_details),
      }
    );

    paper_code_res = await paper_code_res.json();

    hrss = paper_code_res.hrs;
    minss = paper_code_res.mins;
    secss = paper_code_res.secs;

    setHoursMinSecs({ hours: hrss, minutes: minss, seconds: secss });
    setHrs(hrss);
    setMins(minss);
    setSecs(secss);

    let rTem =
      hrs.toString().padStart(2, "0") +
      ":" +
      mins.toString().padStart(2, "0") +
      ":" +
      secs.toString().padStart(2, "0");

    rmTimeFun(rTem);

    let answers = {
      attempt_no,
      email_id: userProfile.email_id,
      paper_code: paper_code,
      test_series_id: test_series_id,
      exam_mode_id: exam_mode_id,
      paper_id: paperid,
      CurrentPaperId: paperid,
      option: option,
      answer_status: 2,
      SingleTm: SingleTm,
      rTem: rmTm,
      subject: subject,
      section: sectionCurrentValue,
    };

    let answers_res = await fetch(
      process.env.REACT_APP_PINNACLE_BASE_URL + "/save_nextsection",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify(answers),
      }
    );
    answers_res = await answers_res.json();
    setOption(answers_res.choosed_answer);

    setAnsweredCount(0);
    setNotAnsweredCount(0);
    setMarkedCount(0);
    setMarkedAnsweredCount(0);
    setNotVisitedCount(0);

    if (sectionCurrentValue < 2) {
      setSectionCurrentValue(parseInt(sectionCurrentValue) + 1);
      setSectionValue(parseInt(sectionCurrentValue) + 1);
    } else {
      setSectionCurrentValue(sectionCurrentValue);
      submitTest();
    }
    // 
  };
/**
 * Hides the first section display.
 * This function updates the state to ensure that the first section 
 * is no longer visible when needed.
 */
  const handleNoFirst = () => {
    setlastshow(false);
  };
  /**
 * Hides the section display.
 * This function updates the state to ensure that the section view
 * is hidden when no section is selected or available.
 */
  const handleNoSection = () => {
    setsectionshow(false);
  };

  const handleClose = async (e) => {
    // 
    setButtonType(e.target.value);
    setShow(false);
    setPause(!pause);
    setShow2(true);
    let paper_details = {
      attempt_no,
      email_id: userProfile.email_id,
      paper_code: paper_code,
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

  const submitSection = async (e) => {
    // 
    setsectionshow(true);
    let section_details = {
      email_id: userProfile.email_id,
      paper_code: paper_code,
      exam_mode_id: exam_mode_id,
      test_series_id: test_series_id,
      section: sectionCurrentValue,
      attempt_no,
    };
    let section_result = await fetch(
      process.env.REACT_APP_PINNACLE_BASE_URL + "/sectionSummary",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify(section_details),
      }
    );
    section_result = await section_result.json();

    setAttempted(section_result.attempted);
    setUnAttempted(section_result.unattempted);
    setMarked(section_result.marked);
    if (sectionCurrentValue < 2) {
      setSectionValue(parseInt(sectionCurrentValue) + 1);
    } else {
      setSectionValue(parseInt(sectionCurrentValue));
    }
  };

  /**
 * Handles the closing action for a secondary UI component (e.g., modal, dialog).
 * This function sets the `show2` state to `false` to hide the component and updates the `pause` state.
 * It is typically triggered by a user action, such as clicking a close button or canceling an operation.
 */
  const handleClose2 = () => {
    setShow2(false);
    setPause(!pause);
  };

  // const handleCloseTest = async () => {
  //   let pause_details = {
  //     email_id: userProfile.email_id,
  //     paper_code: paper_code,
  //     exam_mode_id: exam_mode_id,
  //     test_series_id: test_series_id,
  //     rTem: rmTm,
  //     pause_question: paperid,
  //     section: sectionValue,
  //   };
  //   await fetch(process.env.REACT_APP_PINNACLE_BASE_URL + "/pauseSectionTest", {
  //     method: "POST",
  //     headers: {
  //       "Content-Type": "application/json",
  //       Accept: "application/json",
  //     },
  //     body: JSON.stringify(pause_details),
  //   });
  //   navigate(`/testseries/${userProfile.email_id}`);
  // };

  const handleCloseTest = async () => {
    // 
    let pause_details = {
      attempt_no,
      email_id: userProfile.email_id,
      paper_code: paper_code,
      exam_mode_id: exam_mode_id,
      test_series_id: test_series_id,
      rTem: rmTm,
      pause_question: paperid,
      section: sectionValue,
    };
    await fetch(process.env.REACT_APP_PINNACLE_BASE_URL + "/pauseSectionTest", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(pause_details),
    });
    // navigate(`/testseries/${userProfile.email_id}`);
    navigate(
      `/testseriessingle/${exam_id}/${post_id}/${tier_id}/${product_id}`
    );
  };
/**
 * Sets the `show` state to `false`, typically used to hide a modal, dialog, or any UI component.
 * This function is often triggered in response to a user action, such as clicking a "No" button
 * or closing a dialog, to hide the displayed component or section.
 */
  const handleCloseNo = () => {
    setShow(false);
  };
/**
 * Sets the `show` state to `true`, typically used to display a modal, dialog, or any UI component.
 * This function is a simple state updater that triggers the visibility of a component or section
 * when invoked, often in response to a user action like a button click.
 */
  const handleShow = () => setShow(true);
  /**
 * Handles the submission of a test or form. This function is asynchronous and typically used
 * to validate and submit user input or test results. It checks if the current section value
 * is less than 4 and constructs a `paper_details` object containing user information (e.g., email)
 * for further processing or API submission.
 */
  const submitTest = async () => {
    if (sectionCurrentValue < 4) {
      let paper_details = {
        attempt_no,
        email_id: userProfile.email_id,
        paper_code: paper_code,
        exam_mode_id: exam_mode_id,
        test_series_id: test_series_id,
        section: sectionCurrentValue,
        rTem: rmTm,
      };
      let answers_result = await fetch(
        process.env.REACT_APP_PINNACLE_BASE_URL + "/sectionSubmit",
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
      
    }

    let submit_details = {
      attempt_no,
      email_id: userProfile.email_id,
      paper_code: paper_code,
      exam_mode_id: exam_mode_id,
      test_series_id: test_series_id,
      rTem: rmTm,
    };
    let submit_result = await fetch(
      process.env.REACT_APP_PINNACLE_BASE_URL + "/submitSectionTest",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify(submit_details),
      }
    );
    submit_result = await submit_result.json();
    
    if (submit_result.status == "success") {
      if (TestTp == "live") {
        navigate(
          `/LiveTestResult/${btoa(exam_mode_id)}/${btoa(paper_code)}/${btoa(
            test_series_id
          )}`
        );
      } else {
        navigate(
          `/attemptedsection/${btoa(exam_mode_id)}/${btoa(paper_code)}/${btoa(
            test_series_id
          )}/${title}/${tier_id}/${exam_id}/${post_id}/${product_id}/${attempt_no}`
        );
      }
    }
  };
  /**
 * Toggles the state of `togglevalue` between `true` and `false`.
 * This function is typically used to switch a boolean state, such as showing or hiding a component,
 * or enabling/disabling a feature. It checks the current value of `togglevalue` and sets it to the opposite.
 */
  const toggle = () => {
    if (!togglevalue) settogglevalue(true);
    else settogglevalue(false);
  };
  /**
 * Handles the increment logic, typically used to navigate to the previous question or item.
 * This function asynchronously updates the state or performs an action based on the current `paperid`.
 * It decrements the `paperid` by 1 to navigate to the previous item.
 */
  const increment = async (e) => {
    
    let y = paperid - 1;
    
    
    
    if (data[y].answer == "0" && option == "0") {
      data[y].answer = "0";
    } else if (option == "0" && data[y].answer != "0") {
      // Do nothing, if this case is valid to skip
    } else {
      data[y].answer = option;
    }

    // data[y].answer == "0" && option == "0"
    //   ? (data[y].answer = "0")
    //   : option == "0" && data[y].answer != "0"
    //   ? ""
    //   : (data[y].answer = option);

    let data_length;

    

    setQuestionNavId(paperid);

    if (sectionCurrentValue == 1) {
      data_length = 40;
    } else if (sectionCurrentValue == 2) {
      data_length = 90;
      if (checkChslTier2FullTest()) {
        data_length = 40;
      }
    // } else if (sectionCurrentValue == 3) {
    //   data_length = 150;
    //   if (checkChslTier2FullTest()) {
    //     data_length = 135;
    //   }
    }

    if (parseInt(paperid) == data_length) {
      await answerFun(e.target.id, parseInt(paperid), "nxt");
      setsectionshow(true);
      let section_details = {
        attempt_no,
        email_id: userProfile.email_id,
        paper_code: paper_code,
        exam_mode_id: exam_mode_id,
        test_series_id: test_series_id,
        section: sectionCurrentValue,
      };
      let section_result = await fetch(
        process.env.REACT_APP_PINNACLE_BASE_URL + "/sectionSummary",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
          },
          body: JSON.stringify(section_details),
        }
      );
      section_result = await section_result.json();

      setAttempted(section_result.attempted);
      setUnAttempted(section_result.unattempted);
      setMarked(section_result.marked);
      if (sectionCurrentValue < 3) {
        setNext("Next");
        answerFun(e.target.id, parseInt(paperid), "nxt");
        
        setSectionValue(parseInt(sectionCurrentValue) + 1);
        if (
          e.target.id == 1 &&
          (data[y].answer == "0" ||
            data[y].answer == "" ||
            data[y].answer == undefined) &&
          (option == "" ||
            option == undefined ||
            option == 0 ||
            option == "undefined")
        ) {
          setPrevValue("2");
          const obj = {
            item_no: paperid,
            Type: 2,
            SingleTm: SingleTm,
            option: option,
          };
          setTheArray([...theArray, obj]);
        } else if (
          e.target.id == 1 &&
          (data[y].answer != "0" || option != "0") &&
          (data[y].answer != "" || option != "") &&
          (data[y].answer != "" || option != "0")
        ) {
          setPrevValue("1");
          const obj = {
            item_no: paperid,
            Type: 1,
            SingleTm: SingleTm,
            option: option,
          };
          setTheArray([...theArray, obj]);
        } else if (
          e.target.id == 4 &&
          data[y].answer == "0" &&
          (option == "0" || option == "")
        ) {
          setPrevValue("3");
          const obj = {
            item_no: paperid,
            Type: 3,
            SingleTm: SingleTm,
            option: option,
          };
          setTheArray([...theArray, obj]);
        } else if (
          e.target.id == 4 &&
          (data[y].answer != "0" || option != "0" || option == "")
        ) {
          setPrevValue("4");
          const obj = {
            item_no: paperid,
            Type: 4,
            SingleTm: SingleTm,
            option: option,
          };
          setTheArray([...theArray, obj]);
        } else {
          setPrevValue("2");
        }
      } else {
        setSectionValue(parseInt(sectionCurrentValue));
        setNext("Next");
        answerFun(e.target.id, parseInt(paperid), "nxt");
      }
    } else {
      setPaperid(parseInt(paperid) + 1);
      setOption("0");
      setLastQuestion(parseInt(paperid) + 1);
      if (
        e.target.id == 1 &&
        (data[y].answer == "0" ||
          data[y].answer == "" ||
          data[y].answer == undefined) &&
        (option == "" ||
          option == undefined ||
          option == 0 ||
          option == "undefined")
      ) {
        setPrevValue("2");
        const obj = {
          item_no: paperid,
          Type: 2,
          SingleTm: SingleTm,
          option: option,
        };
        setTheArray([...theArray, obj]);
        
      } else if (
        e.target.id == 1 &&
        (data[y].answer != "0" || option != "0") &&
        (data[y].answer != "" || option != "") &&
        (data[y].answer != "" || option != "0")
      ) {
        setPrevValue("1");
        const obj = {
          item_no: paperid,
          Type: 1,
          SingleTm: SingleTm,
          option: option,
        };
        setTheArray([...theArray, obj]);
        
      } else if (
        e.target.id == 4 &&
        data[y].answer == "0" &&
        (option == "0" || option == "")
      ) {
        setPrevValue("3");
        const obj = {
          item_no: paperid,
          Type: 3,
          SingleTm: SingleTm,
          option: option,
        };
        setTheArray([...theArray, obj]);
        
      } else if (
        e.target.id == 4 &&
        (data[y].answer != "0" || option != "0" || option == "")
      ) {
        setPrevValue("4");
        const obj = {
          item_no: paperid,
          Type: 4,
          SingleTm: SingleTm,
          option: option,
        };
        setTheArray([...theArray, obj]);
        
      } else {
        setPrevValue("2");
      }
      setchoosed_answer("");
      answerFun(e.target.id, parseInt(paperid) + 1, "nxt");
      setNext("Next");
    }

    setSectionStatus("false");
  };
  /**
 * Handles the logic when the answer value loses focus (on blur event).
 * This function is typically used to update the state or perform validation
 * when the user finishes interacting with an input field or similar component.
 */
  const BlurAnswerValue = (prevAnswerValue) => {
    
    

    setPrevValue(prevAnswerValue);
  };
  /**
 * Handles navigation between questions by updating the paper ID based on the selected value.
 * This function is triggered by an event (e.g., a change in a dropdown or button click) and
 * sets the new paper ID to the state using the `setPaperid` function.
 */
  const questionNavigationFun = (e) => {
    setPaperid(e.target.value);
    
    

    let z = e.target.value - 1;
    // setOption(data[z].answer);
    
    
    setCurrentPaperId(e.target.value);

    if (questionNavId == e.target.value) {
    } else {
      setQuestionNavId(e.target.value);
      setOption(data[z].answer ? data[z].answer : "");

      if (
        typeof PrevValue === "string" &&
        PrevValue !== "1" &&
        PrevValue !== "2" &&
        PrevValue !== "3" &&
        PrevValue !== "4"
      ) {
        
        var PrevStatus = PrevValue.split(",").pop();
        
      } else {
        var PrevStatus = PrevValue;
      }

      // if (
      //   PrevValue != undefined ||
      //   PrevValue != "1" ||
      //   PrevValue != "2" ||
      //   PrevValue != "3" ||
      //   PrevValue != "4"
      // ) {
      //   var PrevStatus = PrevValue.split(",").pop();
      // } else {
      //   var PrevStatus = PrevValue;
      // }

      if (PrevStatus == undefined || PrevStatus == "0") {
        answerFun("2", e.target.value, "nav");
      } else if (PrevStatus == 1) {
        answerFun("1", e.target.value, "nav");
      } else if (PrevStatus == 2) {
        answerFun("2", e.target.value, "nav");
      } else if (PrevStatus == 3) {
        answerFun("3", e.target.value, "nav");
      } else if (PrevStatus == 4) {
        answerFun("4", e.target.value, "nav");
      }

      // if (PrevStatus == undefined || PrevStatus == "0") {
      //   answerFun("2", e.target.value, "nav");
      // } else if (PrevStatus == 1) {
      //   answerFun("1", e.target.value, "nav");
      // } else if (PrevStatus == 2) {
      //   answerFun("2", e.target.value, "nav");
      // } else if (PrevStatus == 3) {
      //   answerFun("3", e.target.value, "nav");
      // } else if (PrevStatus == 4) {
      //   answerFun("4", e.target.value, "nav");
      // }

      if (PrevStatus == undefined || PrevStatus == "0") {
        const obj = {
          item_no: paperid,
          Type: 2,
          SingleTm: SingleTm,
          option: option,
        };
        setTheArray([...theArray, obj]);
        
      } else if (
        PrevStatus == 1 && lastQuestion != undefined
          ? data[lastQuestion - 1].answer != "0" &&
            data[lastQuestion - 1].answer != "" &&
            data[lastQuestion - 1].answer != undefined
          : PrevStatus == 1
      ) {
        const obj = {
          item_no: paperid,
          Type: 1,
          SingleTm: SingleTm,
          option: option,
        };
        setTheArray([...theArray, obj]);
        
      } else if (
        PrevStatus == 2 && lastQuestion != undefined
          ? data[lastQuestion - 1].answer == "0" ||
            data[lastQuestion - 1].answer == ""
          : PrevStatus == 2
      ) {
        const obj = {
          item_no: paperid,
          Type: 2,
          SingleTm: SingleTm,
          option: option,
        };
        setTheArray([...theArray, obj]);
        
      } else if (PrevStatus == 3) {
        const obj = {
          item_no: paperid,
          Type: 2,
          SingleTm: SingleTm,
          option: option,
        };
        setTheArray([...theArray, obj]);
        
      } else if (PrevValue == 4) {
        const obj = {
          item_no: paperid,
          Type: 2,
          SingleTm: SingleTm,
          option: option,
        };
        setTheArray([...theArray, obj]);
        
      }
      setIsActive(false);
    }

    setLastQuestion(e.target.value);
  };
  /**
 * Handles the submission or update of an answer.
 * This function processes the answer by updating its status,
 * associating it with the current paper, and determining the save type.
 */
  const answerFun = async (answer_status, CurrentPaperId, SaveType) => {
    let z = paperid - 1;
    
    
    
    

    let answers = {
      attempt_no,
      email_id: userProfile.email_id,
      paper_code: paper_code,
      test_series_id: test_series_id,
      exam_mode_id: exam_mode_id,
      paper_id: paperid,
      CurrentPaperId: CurrentPaperId,
      option:
        option == "0" && data[z].answer != "0"
          ? data[z].answer
          : option == undefined
          ? ""
          : option != "0"
          ? option
          : "",
      answer_status: answer_status,
      SingleTm: SingleTm,
      rTem: rmTm,
      subject: subject,
      section: sectionCurrentValue,
      SaveType: SaveType,
    };

    

    let answers_res = await fetch(
      process.env.REACT_APP_PINNACLE_BASE_URL + "/save_nextsection",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify(answers),
      }
    );
    answers_res = await answers_res.json();
    
    setSubject(answers_res.sub_id);
    setSubjectName(answers_res.subjectname);
    setAnswerStatus(answers_res.answer_status);
    setPrevValue("" + answers_res.answer_status_new);
    setAnsweredCount(answers_res.answered_count);
    setNotAnsweredCount(answers_res.notanswered_count);
    setMarkedCount(answers_res.marked_count);
    setMarkedAnsweredCount(answers_res.marked_answered_count);
    setNotVisitedCount(answers_res.not_visited);
    setPaper_ids(answers_res.paper_ids);
  };
  /**
 * Handles the selection of an option.
 * This function updates the selected option state based on user input.
 * It extracts the value from the event target and updates the state accordingly.
 */
  const chooseFun = (e) => {
    setOption(e.target.value);
  };
  /**
 * Resets the selected radio option state. *
 * This asynchronous function clears the currently selected option
 * by setting the state to an empty string. Additionally, it calculates
 * a new value for `c` based on `paperid`.
 */
  const resetRadioState = async () => {
    setOption("");

    let c = paperid - 1;
    data[c].answer = "";
    setPrevValue("2");
    data[c].answered_ques = "2";

    const obj = {
      item_no: paperid,
      Type: 2,
      SingleTm: SingleTm,
      option: option,
    };
    setTheArray([...theArray, obj]);

    let cleardt = {
      attempt_no,
      paper_code: paper_code,
      email_id: userProfile.email_id,
      exam_mode_id: exam_mode_id,
      test_series_id: test_series_id,
      paper_id: paperid,
    };
    await fetch(process.env.REACT_APP_PINNACLE_BASE_URL + "/clearResponse", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify(cleardt),
    });
  };

  const testTypeFun = (e) => {
    const testType = e.target.value;
    setTestType(testType);
  };

  useEffect(() => {
    /**
 * Fetches data related to the user's paper code and email ID.
 * This asynchronous function constructs a data object containing
 * the paper code and the user's email ID, which can be used for 
 * API requests or data processing.
 */
    async function fetchdata() {
      let dt = {
        attempt_no,
        paper_code: paper_code,
        email_id: userProfile.email_id,
        exam_mode_id: exam_mode_id,
        test_series_id: test_series_id,
      };
      let state_res = await fetch(
        process.env.REACT_APP_PINNACLE_BASE_URL + "/indexSection",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
          },
          body: JSON.stringify(dt),
        }
      );
      state_res = await state_res.json();
      setData(state_res[0]["details"]);
      
      // 

      setSubjectData(state_res[0]["subjects"]);
      // 
      setLoading(false);
    }
    fetchdata();
  }, []);

  useEffect(() => {
    async function paperdata() {
      // 
      let dt = {
        attempt_no,
        paper_code: paper_code,
        email_id: userProfile.email_id,
        exam_mode_id: exam_mode_id,
        test_series_id: test_series_id,
        question_no: paperid,
      };
      let state_res = await fetch(
        process.env.REACT_APP_PINNACLE_BASE_URL +
          "/pauseQuestionChoosedAnswerSection",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
          },
          body: JSON.stringify(dt),
        }
      );
      state_res = await state_res.json();
      setchoosed_answer(state_res.choosed_answer);
      setOption(state_res.choosed_answer);
      setPrevValue(state_res.answer_status);
      setAnswerStatus(state_res.answer_status);
      setQuestionNavId(paperid);
    }
    paperdata();
  }, []);

  useEffect(() => {
  /**
 * Fetches the EID (Electronic Identification) information for the user.
 * This asynchronous function retrieves the user's email ID from the user profile
 * and makes an API request to fetch the EID details.
 */
    async function eid() {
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
      setEidData(eid_req[0]["full_name"]);
      setFirstLetter(eid_req[0]["full_name"].charAt(0));
    }
    eid();
  }, []);
/**
 * Handles language selection and updates the state accordingly.
 *
 * This function is triggered when the user selects a language from a dropdown or another input source.
 * It updates the language state based on the selected value and sets the next step in the process.
 *
 * @function languageFun
 * @param {Event} e - The event object triggered by the language selection.
 */
  const languageFun = (e) => {
    setLanguage(e.target.value);
    setNext("Lg");
    // answerFun("2");
  };
  /**
 * Handles subject selection and updates the subject name.
 *
 * This asynchronous function is triggered when a subject selection event occurs.
 * It compares the selected value with the current section value and updates the subject name accordingly.
 *
 * @async
 * @function subjectFun
 * @param {Event} e - The event object triggered by the selection.
 */
  const subjectFun = async (e) => {
    if (e.target.value > sectionCurrentValue) {
      setSubjectName(e.target.getAttribute("data-id"));
      

      setSectionValue(e.target.value);

      setsectionshow(true);

      let section_details = {
        attempt_no,
        email_id: userProfile.email_id,
        paper_code: paper_code,
        exam_mode_id: exam_mode_id,
        test_series_id: test_series_id,
        section: sectionCurrentValue,
        status: 1,
      };
      let section_result = await fetch(
        process.env.REACT_APP_PINNACLE_BASE_URL + "/sectionSummary",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
          },
          body: JSON.stringify(section_details),
        }
      );
      section_result = await section_result.json();

      setAttempted(section_result.attempted);
      setUnAttempted(section_result.unattempted);
      setMarked(section_result.marked);
    } else {
    }
  };
  // * Updates the single-time state.
  // * This function sets the single-time state with the provided time value.
  // * It is typically used for managing and updating a specific time-

  const sTimeFun = (sTm) => {
    setSingleTm(sTm);
  };
  // * Handles subject selection or updates the subject state.
  // * This function is intended to update or manage the subject state dynamically.
  // * It takes a subject identifier and performs relevant updates.
  const subjectFn = (gh) => {
    
  };

  /**
 * Updates the remaining time state.
 *
 * This function sets the `rmTm` state to the provided value, allowing the 
 * application to track and update the remaining time dynamically.
 *
 * @function rmTimeFun
 * @param {number} rTm - The remaining time to be set.
 */
  const rmTimeFun = (rTm) => {
    setrmTm(rTm);
  };
  /**
 * Updates the section status.
 *
 * This function sets the state variable `sectionStatus` to the provided value `stat`.
 * It is used to track the current status of a section.
 *
 * @function sectionS
 * @param {string} stat - The new section status.
 */
  const sectionS = (stat) => {
    setSectionStatus(stat);
  };
/**
 * Updates the section submission status.
 *
 * This function sets the state variable `sectionSubmitstate` to the provided value `stt`.
 * It is typically used to track whether a section has been submitted.
 *
 * @function sectionSubmitstat
 * @param {boolean} stt - The new submission status (true for submitted, false otherwise).
 */
  const sectionSubmitstat = (stt) => {
    setSectionSubmitstate(stt);
  };
  /**
 * Toggles the visibility of the question paper section.
 *
 * If the `show_paper` state is false, this function enables the question paper display
 * while ensuring that the question section is hidden.
 *
 * @function questionPaperFun
 */
  const questionPaperFun = () => {
    if (!show_paper) {
      setshow_paper(true);
      setshowQuestions(false);
      setInstructionShow(false);
    } else {
      setshow_paper(false);
      setshowQuestions(true);
      setInstructionShow(false);
    }
  };

  /**
 * Toggles the visibility of instruction-related components.
 *
 * This function checks if the `instructionShow` state is false,
 * and if so, it hides the question paper and question sections.
 *
 * @function instructionFun
 */
  const instructionFun = () => {
    if (!instructionShow) {
      setshow_paper(false);
      setshowQuestions(false);
      setInstructionShow(true);
    } else {
      setshow_paper(false);
      setshowQuestions(true);
      setInstructionShow(false);
    }
  };

  if (sectionSubmitstate == true && sectionCurrentValue == 1) {
    // console.log(
    //   `GoToNextSection1: sectionSubmitstate: ${sectionSubmitstate}, sectionCurrentValue: ${sectionCurrentValue}`
    // );
    GoToNextSection();
  } else if (sectionSubmitstate == true && sectionCurrentValue == 2) {
    // // 
    // console.log(
    //   `GoToNextSection2: sectionSubmitstate: ${sectionSubmitstate}, sectionCurrentValue: ${sectionCurrentValue}`
    // );
    GoToNextSection();
  } else if (rmTm == "00:00:00" && sectionCurrentValue == 3) {
    submitTest();
  }

  //if(sectionTimeEnd == true){
  //setsectionshow(true)
  //}

  return (
    <React.Fragment>
      <FullScreen handle={handle}>
        {isLoading ? (
          <h3 style={{ textAlign: "center" }}>
            <img src={logo} alt="loading..." />
          </h3>
        ) : (
          <Row className="main-container">
            <Row className="header1 mobile-box-shadow-none mobile-padding0 mobile-height-14vh">
              <Col
                md={1}
                className="mobile-padding0 mobile-box-shadow80808042"
                style={{ padding: "0" }}
              >
                <h2>
                  <img
                    className="mobile-pinnacle-logo"
                    src="https://ssccglpinnacle.com/images/pinnacle_logo.png"
                    alt="logo"
                  />
                </h2>
              </Col>
              <Col md={5}>
                <h2 className="papercode-tile mobile-margin-top10 mobile-text-align-center">
                  {title}
                </h2>
              </Col>
              <Col md={3}>
                <h2 className="timer mobile-timer">
                  Time Left:{" "}
                  <CountDownTimerSection
                    hoursMinSecs={hoursMinSecs}
                    sectionSubmitstat={sectionSubmitstat}
                    sectionS={sectionS}
                    sectionState={sectionStatus}
                    paper_code={paper_code}
                    Paper_id={paperid}
                    pause={pause}
                    rmTimeFun={rmTimeFun}
                  />
                </h2>
              </Col>
              <Col
                md={2}
                className="mobile-display-none"
                style={{ paddingRight: "5px" }}
              >
                <button
                  className="full-screen"
                  onClick={handle.active == false ? handle.enter : handle.exit}
                >
                  Switch Full Screen
                </button>
              </Col>
              <Col
                md={1}
                className="mobile-display-none"
                style={{ paddingLeft: "0px" }}
              >
                {handle.active == true ? (
                  ""
                ) : (
                  <button className="pause" onClick={handleShow}>
                    Pause
                  </button>
                )}
              </Col>
            </Row>

            <Row className="q-sction mobile-q-sction">
              {togglevalue == true ? (
                <Col md={12} className="ques-row fullscreenmode">
                  <Row className="header2 mobile-header2">
                    <Col md={1}>
                      <h2 className="section">SECTIONS</h2>
                    </Col>
                    {testType && testType == "full" ? (
                      <Col md={9}>
                        <button className="subject active">Full Test</button>
                      </Col>
                    ) : (
                      <Col md={9} className="mobile-subject-scroll"/>
                    )}
                    <Col md={2}>
                      <span style={{ fontSize: "14px" }}>View In </span>
                      <select className="lang" onChange={languageFun}>
                        <option value="English">English</option>
                        <option value="Hindi">Hindi</option>
                      </select>
                    </Col>
                  </Row>
                  <Row className="questin-div">
                    <Col md={12} className="question-section">
                      {data &&
                        data
                          .filter((pid) => pid.qid == paperid)
                          .map((item) => {
                            return (
                              <QuestionsSection
                                key={item.qid}
                                question_id={item.question_id}
                                paper_code={paper_code}
                                chooseOption={chooseFun}
                                optionItem={option}
                                {...item}
                                language={language}
                                singleTm={sTimeFun}
                                pause={pause}
                                subject={subject}
                                Next={Next}
                                choosed_answer={item.answer}
                                theArray={theArray}
                              />
                            );
                          })}
                    </Col>
                  </Row>
                  <Row className="bottom-div fullscreenbottom">
                    <Col>
                      <button
                        className="mark-review"
                        id="4"
                        onClick={increment}
                      >
                        Mark for Review & Next
                      </button>
                      <button
                        className="clear-response"
                        onClick={resetRadioState}
                      >
                        Clear Response
                      </button>
                      <button className="save-next" id="1" onClick={increment}>
                        Save & Next
                      </button>
                    </Col>
                  </Row>
                  <Row>
                    <button
                      className="outer-buttton-full arrow"
                      onClick={toggle}
                    >
                      <FaAngleLeft />
                    </button>
                  </Row>
                </Col>
              ) : (
                showQuestions && (
                  <Col md={9} className="ques-row mobile-width100">
                    <Row className="header2 mobile-header2">
                      <Col md={1} className="mobile-display-none">
                        <h2 className="section">SECTIONS</h2>
                      </Col>
                      {testType && testType == "full" ? (
                        <Col md={9}>
                          <button className="subject active">Full Test</button>
                        </Col>
                      ) : (
                        <Col md={9} className="mobile-subject-scroll">
                          {subjectData &&
                            subjectData.map((sbj) => (
                              <button
                                className={`subject ${
                                  sbj.section_id == sectionCurrentValue
                                    ? "active"
                                    : ""
                                } mobile-subject`}
                                style={{ textTransform: "inherit" }}
                                value={sbj.section_id}
                                data-subject={sbj.subject_id}
                                data-paperid={sbj.ppr_id}
                                id={sbj.ppr_id}
                                data-id={sbj.subject_name}
                                key={sbj.ppr_id}
                                onClick={subjectFun}
                              >
                                {sbj.section}
                                {sbj.section_id == 1
                                  ? "(Math | Reasoning)"
                                  : sbj.section_id == 2
                                  ? "(English | GK)"
                                  : "(Computer Knowledge)"}
                              </button>
                            ))}
                        </Col>
                      )}
                      <Col md={2} className="mobile-display-none">
                        <span style={{ fontSize: "14px" }}>View In </span>
                        <select className="lang" onChange={languageFun}>
                          <option value="English">English</option>
                          <option value="Hindi">Hindi</option>
                        </select>
                      </Col>
                    </Row>
                    <Row className="questin-div">
                      <Col md={12} className="question-section">
                        {data &&
                          data
                            .filter((pid) => pid.qid == paperid)
                            .map((item) => {
                              return (
                                <QuestionsSection
                                  key={item.qid}
                                  question_id={item.question_id}
                                  paper_code={paper_code}
                                  chooseOption={chooseFun}
                                  optionItem={option}
                                  {...item}
                                  language={language}
                                  singleTm={sTimeFun}
                                  pause={pause}
                                  subject={subject}
                                  Next={Next}
                                  choosed_answer={item.answer}
                                  theArray={theArray}
                                />
                              );
                            })}
                      </Col>
                    </Row>
                    <Row className="bottom-div mobile-width100-perc">
                      <Col>
                        <button
                          className="mark-review mobile-font-size12 mobile-text-change"
                          id="4"
                          onClick={increment}
                        >
                          <span id="4">Mark for Review & Next</span>
                        </button>
                        <button
                          className="clear-response mobile-font-size12 mobile-text-change-clear"
                          onClick={resetRadioState}
                        >
                          <span onClick={resetRadioState}>Clear Response</span>
                        </button>
                        <button
                          className="save-next"
                          id="1"
                          onClick={increment}
                        >
                          Save & Next
                        </button>
                      </Col>
                    </Row>
                    <Row>
                      <button
                        className="outer-buttton mobile-display-none"
                        onClick={toggle}
                      >
                        <FaAngleRight />
                      </button>
                    </Row>
                  </Col>
                )
              )}

              <QinstructionSection
                data={data}
                show_paper={show_paper}
                instructionShow={instructionShow}
                questionPaperFun={questionPaperFun}
                instructionFun={instructionFun}
                language={language}
              />

              <button
                className="mobile-display-block mobile-three-outline desktop-display-none"
                onClick={activeThreeoutline}
              >
                <IoReorderThreeOutline />
              </button>

              {togglevalue == true ? (
                ""
              ) : (
                <Col
                  md={3}
                  className={
                    isActive
                      ? "nav-plate mobile-display-block mobile-nav-plate"
                      : "nav-plate mobile-display-none"
                  }
                >
                  <Row className="navigation_plate">
                    <Col className="plate">
                      <QuestionNavigationSection
                        questionNavigationfun={questionNavigationFun}
                        paper_code={paper_code}
                        section={sectionCurrentValue}
                        full_name={eidData}
                        FirstLetter={FirstLetter}
                        test_type={testTypeFun}
                        qno={data}
                        subject={sectionCurrentValue}
                        testType={testType}
                        AnswerStatus={AnswerStatus}
                        AnsweredCount={AnsweredCount}
                        NotAnsweredCount={NotAnsweredCount}
                        MarkedCount={MarkedCount}
                        MarkedAnsweredCount={MarkedAnsweredCount}
                        NotVisitedCount={NotVisitedCount}
                        paper_ids={paper_ids}
                        theArray={theArray}
                        BlurAnswerValue={BlurAnswerValue}
                      />

                      <Row className="submit-colum">
                        <Row className="instruction-column m-0 p-0">
                          <Col style={{ padding: "0" }}>
                            <button onClick={questionPaperFun}>
                              Question Paper
                            </button>
                            <button onClick={instructionFun}>
                              Instructions
                            </button>
                          </Col>
                        </Row>
                        <Row className="submit-test">
                          <Col md={6} style={{padding: "1px 2px 0 0" }}>
                            <button
                              onClick={submitSection}
                              value={sectionCurrentValue}
                            >
                              Submit Section {sectionCurrentValue}
                            </button>
                          </Col>
                          <Col md={6} style={{padding: "1px 0 0 2px" }}>
                            {handle.active == true ? (
                              ""
                            ) : (
                              <button onClick={handleClose} value="submit">
                                Submit Test
                              </button>
                            )}
                          </Col>
                        </Row>
                      </Row>
                    </Col>
                  </Row>
                </Col>
              )}
            </Row>
          </Row>
        )}

        <Modal size="md" backdrop="static" show={show}>
          <Modal.Body className="are-you-sure">
            Are you sure you want to pause this test?
          </Modal.Body>
          <Modal.Footer>
            <Button variant="secondary" onClick={handleCloseNo}>
              No
            </Button>
            <Button
              variant="primary"
              className="pause-yes"
              onClick={handleClose}
              value="pause"
            >
              Yes
            </Button>
          </Modal.Footer>
        </Modal>

        <Modal size="lg" backdrop="static" show={show2} onHide={handleClose2}>
          <Modal.Body>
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
          {buttonType == "submit" || buttonType == "" ? (
            <Modal.Footer>
              <Button
                variant="secondary"
                className="go-to-submit-test"
                onClick={handleClose2}
              >
                Close
              </Button>
              <Button
                variant="primary"
                className="resume-test"
                onClick={submitTest}
              >
                Submit
              </Button>
            </Modal.Footer>
          ) : (
            <Modal.Footer>
              <Button
                variant="secondary"
                className="go-to-test"
                onClick={handleCloseTest}
              >
                Tests
              </Button>
              <Button
                variant="primary"
                className="resume-test"
                onClick={handleClose2}
              >
                Resume Test
              </Button>
            </Modal.Footer>
          )}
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

        <Modal
          size="md"
          backdrop="static"
          show={sectionshow}
          container={document.fullscreenElement || document.body}
        >
          <Modal.Header
            className="are-you-sure"
            style={{ fontSize: "14px", textAlign: "center", display: "block" }}
          >
            Summary of Section {sectionCurrentValue}
            {sectionCurrentValue == 1
              ? "(Math | Reasoning)"
              : sectionCurrentValue == 2
              ? "(English | GK)"
              : "(Computer Knowledge)"}
          </Modal.Header>
          <Modal.Body className="are-you-sure" style={{ fontSize: "14px" }}>
            <Row className="border-bottom1px padding13px0px">
              <Col md={8}>
                <span>Sectional Time Left:</span>
              </Col>
              <Col md={4} className="text-align-right">
                <span>{rmTm}</span>
              </Col>
            </Row>
            <Row className="border-bottom1px padding13px0px">
              <Col md={8}>
                <span>Attempted:</span>
              </Col>
              <Col md={4} className="text-align-right">
                <span>{attempted}</span>
              </Col>
            </Row>
            <Row className="border-bottom1px padding13px0px">
              <Col md={8}>
                <span>Unattempted:</span>
              </Col>
              <Col md={4} className="text-align-right">
                <span>{unAttempted}</span>
              </Col>
            </Row>
            <Row className="border-bottom1px padding13px0px">
              <Col md={8}>
                <span>Marked:</span>
              </Col>
              <Col md={4} className="text-align-right">
                <span>{marked}</span>
              </Col>
            </Row>
          </Modal.Body>
          <Modal.Footer>
            <Row style={{ width: "100%" }}>
              <Col md={12}>Are you sure you want to submit this section?</Col>
            </Row>
            <Button variant="secondary" onClick={handleNoSection}>
              No
            </Button>
            <Button
              variant="primary"
              className="pause-yes"
              section="section"
              onClick={GoToFirstSection}
              // onClick={GoToNextSection}
            >
              Yes
            </Button>
          </Modal.Footer>
        </Modal>
      </FullScreen>
    </React.Fragment>
  );
}
export default Header1SectionMts;
