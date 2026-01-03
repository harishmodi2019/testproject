import React, { useState, useEffect } from "react";
import Layout from "./Layout";
import { useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { useAuthContext } from "../hooks/useAuthContext";
import classes from "./BookmarkQuestions.module.css";
import axios from "axios";

const BookmarkQuestions = () => {
  const [bookmarkedQuestions, setBookmarkedQuestions] = useState([]);
  const [testSeries, setTestSeries] = useState([]);
  const [error, setError] = useState(null);
  const navigate = useNavigate(); // Initialize navigation

  // console.log("testSeries", testSeries);
  // console.log("bookmarkedQuestions", bookmarkedQuestions);

  const userProfile = useSelector((state) => state.userProfile);
  const { token } = useAuthContext();

  useEffect(() => {
    const fetchBookmarkedQuestions = async () => {
      try {
        const response = await axios.get(
          `${process.env.REACT_APP_PINNACLE_BASE_URL}/allbookmarkquestions`,
          {
            params: {
              email_id: userProfile.email_id,
            },
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${token}`,
            },
          }
        );

        if (response.data) {
          setBookmarkedQuestions(response.data.bookmarks || []);
          setTestSeries(response.data.testseriesname || []);
        }
      } catch (error) {
        setError(
          "Failed to load bookmarked questions. Please try again later."
        );
      }
    };

    if (userProfile?.email_id && token) {
      fetchBookmarkedQuestions();
    }
  }, [userProfile?.email_id, token]);

  const handleViewQuestions = (item) => {
    navigate(`/saved-questions-view/${item.id}`);
  };

  return (
    <Layout>
      <div className={classes.bookmark_page}>
        <h2>Saved Questions</h2>
        <button
          className={classes.back_button}
          onClick={() => navigate(-1)} // Go back to the previous page
        >
          &#x2B05; Back
        </button>
        {testSeries.length > 0 ? (
          <table className={classes.table}>
            <thead>
              <tr>
                <th>S.No.</th>
                <th>Test Series Title</th>
                <th>Saved Questions</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {testSeries.map((item, index) => (
                <tr key={item._id}>
                  <td>{index + 1}</td>
                  <td>{item.test_series_name}</td>
                  <td>{item.count}</td>
                  <td>
                    <button
                      className={classes.view_button}
                      onClick={() => handleViewQuestions(item)}
                    >
                      View Questions
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <p className={classes.no_data_message}>No saved questions found.</p>
        )}
      </div>
    </Layout>
  );
};

export default BookmarkQuestions;
