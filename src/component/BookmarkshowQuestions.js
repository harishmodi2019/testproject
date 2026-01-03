import React, { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom"; // Import useNavigate
import Layout from "./Layout";
import { useSelector } from "react-redux";
import { useAuthContext } from "../hooks/useAuthContext";
import axios from "axios";
import classes from "./BookmarkshowQuestions.module.css";
import SolutionReport from "./SolutionReport";

const BookmarkshowQuestions = () => {
  const { test_series_id } = useParams(); // Retrieve test_series_id from the URL
  const [questions, setQuestions] = useState([]);
  const [showSolutionMap, setShowSolutionMap] = useState({}); // Track solution visibility for each question
  const [error, setError] = useState(null);
  const [language, setLanguage] = useState("english"); // Track selected language
  const userProfile = useSelector((state) => state.userProfile);
  const { token } = useAuthContext();
  const navigate = useNavigate(); // Initialize useNavigate

  // console.log("question", questions);

    const fetchBookmarkedQuestions = async () => {
      try {
        const response = await axios.post(
          `${process.env.REACT_APP_PINNACLE_BASE_URL}/allbookmarkquestionsshow`,
          { email_id: userProfile.email_id, test_series_id },
          {
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${token}`,
            },
          }
        );

        if (response.data.papers) {
          setQuestions(response.data.papers || []);
        } else {
          setError("No questions found for this test series.");
        }
      } catch (err) {
        console.error("Error fetching bookmarked questions:", err);
        setError(
          "Failed to load bookmarked questions. Please try again later."
        );
      }
    };
    useEffect(() => {
    fetchBookmarkedQuestions();
  }, [test_series_id, userProfile.email_id, token]);

  const toggleSolution = (index) => {
    setShowSolutionMap((prev) => ({
      ...prev,
      [index]: !prev[index], // Toggle solution visibility for the question at the given index
    }));
  };

  const handleLanguageChange = (lang) => {
    setLanguage(lang); // Update the selected language
  };

  const deleteQuestion = async (ques_no, paper_code) => {
    const confirmDelete = window.confirm("Do you want to delete this question?");
    if (!confirmDelete) {
      return; // Exit if the user cancels the action
    }
    try {
      await axios.post(
        `${process.env.REACT_APP_PINNACLE_BASE_URL}/deletebookmarkedquestion`,
        { email_id: userProfile.email_id, test_series_id, paper_code, ques_no },
        {
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
        }
      );

    // Check if this is the last question
    if (questions.length === 1) {
      navigate("/saved-questions", { replace: true });
    } else {
      // Refresh the data after deletion
      fetchBookmarkedQuestions();
    }
    } catch (err) {
      alert("Failed to delete the question. Please try again later.");
    }
  };

  return (
    <Layout>
      <div className={classes.bookmark_page}>
        <h2>Questions</h2>
        <div className={classes.buttons_container}>
          <button
            className={classes.back_button}
            onClick={() => navigate(-1)} // Go back to the previous page
          >
            &#x2B05; Back
          </button>
          <div className={classes.language_buttons}>
            <button
              className={language === "hindi" ? classes.active_button : ""}
              onClick={() => handleLanguageChange("hindi")}
            >
              Hindi
            </button>
            <button
              className={language === "english" ? classes.active_button : ""}
              onClick={() => handleLanguageChange("english")}
            >
              English
            </button>
          </div>
        </div>
        <div className={classes.questions_list}>
          {questions.map((q, index) => (
            <div key={q.ques_no || index} className={classes.question_detail}>
              <SolutionReport
                question_id={q.paper_id}
                paper_code={q.paper_code}
                exam_mode_id={q.test_title.exam_mode_id}
                test_series_id={test_series_id}
              />
              <h6>
                Test Title:- {q.test_title.test_title || "No Title Available"}
              </h6>
              <div
                dangerouslySetInnerHTML={{
                  __html:
                    language === "english"
                      ? q.eng_question || "No question data available."
                      : q.hindi_question ||
                        "\u092A\u094D\u0930\u0936\u094D\u0928 \u0915\u0947 \u0921\u0947\u091F\u093E \u0909\u092A\u0932\u092C\u094D\u0927 \u0928\u0939\u0940\u0902 \u0939\u0948।",
                }}
              />
              <div className={classes.option}>
                <strong>(a) </strong>
                <span
                  dangerouslySetInnerHTML={{
                    __html:
                      language === "english"
                        ? q.option1 || "No option available."
                        : q.option1_hindi ||
                          "\u0935\u093F\u0915\u0932\u094D\u092A \u0928\u0939\u0940\u0902 \u0909\u092A\u0932\u092C\u094D\u0927 \u0939\u0948।",
                  }}
                />
              </div>
              <div className={classes.option}>
                <strong>(b) </strong>
                <span
                  dangerouslySetInnerHTML={{
                    __html:
                      language === "english"
                        ? q.option2 || "No option available."
                        : q.option2_hindi ||
                          "\u0935\u093F\u0915\u0932\u094D\u092A \u0928\u0939\u0940\u0902 \u0909\u092A\u0932\u092C\u094D\u0927 \u0939\u0948।",
                  }}
                />
              </div>
              <div className={classes.option}>
                <strong>(c) </strong>
                <span
                  dangerouslySetInnerHTML={{
                    __html:
                      language === "english"
                        ? q.option3 || "No option available."
                        : q.option3_hindi ||
                          "\u0935\u093F\u0915\u0932\u094D\u092A \u0928\u0939\u0940\u0902 \u0909\u092A\u0932\u092C\u094D\u0927 \u0939\u0948।",
                  }}
                />
              </div>
              <div className={classes.option}>
                <strong>(d) </strong>
                <span
                  dangerouslySetInnerHTML={{
                    __html:
                      language === "english"
                        ? q.option4 || "No option available."
                        : q.option3_hindi ||
                          "\u0935\u093F\u0915\u0932\u094D\u092A \u0928\u0939\u0940\u0902 \u0909\u092A\u0932\u092C\u094D\u0927 \u0939\u0948।",
                  }}
                />
              </div>
              <div className={classes.double_buttons_container}>
                <button
                  className={classes.solution_button}
                  onClick={() => toggleSolution(index)}
                >
                  {showSolutionMap[index] ? "Hide Solution" : "Show Solution"}
                </button>
                <button
                  className={classes.delete_button}
                  onClick={() => deleteQuestion(q.paper_id, q.paper_code)}
                >
                  Delete Question
                </button>
              </div>
              {showSolutionMap[index] && (
                <div className={classes.solution}>
                  <p>
                    <strong>Correct Answer:</strong>{" "}
                    {q.correct_answer || "Not provided"}
                  </p>
                  <h4>Solution:</h4>
                  <div
                    dangerouslySetInnerHTML={{
                      __html:
                        language === "english"
                          ? q.solution ||
                            "Solution is not available for this question."
                          : q.hindi_solution ||
                            "\u0938\u092E\u093E\u0927\u093E\u0928 \u0909\u092A\u0932\u092C\u094D\u0927 \u0928\u0939\u0940\u0902 \u0939\u0948।",
                    }}
                  />
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </Layout>
  );
};

export default BookmarkshowQuestions;
