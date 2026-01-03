import React, { useState, useEffect } from "react";
import axios from "axios";
import Cookies from "universal-cookie";
import Layout from "./Layout";
import check from "../images/check.png";
import { useNavigate } from "react-router-dom";
import LoginPopup from "./LoginPopup";
import classes from "./MyTestSeries.module.css";

const MyTestSeries = () => {
  const [testSeriesData, setTestSeriesData] = useState([]);
  // const [showLoginPopup, setShowLoginPopup] = useState(false);

  const navigate = useNavigate();

  // useEffect(() => {
  //   const fetchTestSeries = async () => {
  //     // 
  //     try {
  //       console.log("MY TEST SERIES");
  //       const cookies = new Cookies();
  //       let userData = cookies.get("userData");
  //       console.log("userData",userData);

  //       if (typeof userData == "string") {
  //         try {
  //           userData = JSON.parse(userData);
  //           console.log("INSIDE TRY MY TEST SERIES", userData);
  //         } catch (error) {
  //           console.log("INSIDE CATCH MY TEST SERIES")
  //           console.error("Error parsing userData from cookies", error);
  //           return;
  //         }
  //       } else {
  //         <LoginPopup />
  //         return;
  //       }



  //       const { email_id } = userData;
  //       // const email_id = "neerajit@ssccglpinnacle.com"

  //       const response = await axios.post(
  //         process.env.REACT_APP_PINNACLE_BASE_URL + "/mytestseries",
  //         {
  //           email_id,
  //         }
  //       );
  //       console.log("TEST SERIES DATA", response.data);
  //       setTestSeriesData(response.data);
  //     } catch (error) {
        
  //     }
  //   };
  //   fetchTestSeries();
  // }, []);


useEffect(() => {
    const fetchTestSeries = async () => {
        try {
            const cookies = new Cookies();
            let userData = cookies.get("userData");

            if (!userData) {
                // setShowLoginPopup(true); // Show login popup if no user data
                return;
            }

            if (typeof userData === "string") {
                try {
                    userData = JSON.parse(userData);
                } catch (error) {
                    console.error("Error parsing user data from cookies:", error);
                    // setShowLoginPopup(true);
                    return;
                }
            }

            if (!userData || !userData.email_id) {
                // setShowLoginPopup(true);
                return;
            }

            const { email_id } = userData;

            const response = await axios.post(
                `${process.env.REACT_APP_PINNACLE_BASE_URL}/mytestseries`,
                { email_id }
            );

            if (response && response.data) {
                setTestSeriesData(response.data);
            } else {
                console.warn("No test series data received from the server.");
            }
        } catch (error) {
            console.error("Error fetching test series data:", error);
        }
    };

    fetchTestSeries();
}, []);

// // Conditional rendering for the popup
// if (showLoginPopup) {
//     return <LoginPopup />;
// }


  const generateSlug = (text) => {
    return text
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9\s-]/g, "") // Remove special characters
      .replace(/\s+/g, "-"); // Replace spaces with hyphens
  };  


  
  const showMore = (product) => {
    const product_id = product.slug;
    console.log("PRODUCT_SLUG", product_id);
    const examName = generateSlug(product.examName)
    navigate(`/${examName}/${product_id}`);
    // navigate(`/individualexamtestpasssection/${product_id}`);
  };
  
  return (
    <Layout>
      {/* {showLoginPopup && <LoginPopup />} */}

      <div className={classes.my_test_series_main_div}>
        {testSeriesData &&
          testSeriesData.map((testdata, index) => (
            <div key={index} className={classes.test_data_div}>
              <h3>{testdata.Product_title}</h3>
              <ul className={classes.my_test_series_ul}>
                {testdata.description.map((desc, descIndex) => (
                  <>
                    <li key={descIndex} className={classes.my_test_series_li}>
                      <img src={check} alt="check" />
                      {desc}
                    </li>
                  </>
                ))}
                <li className={classes.btn_div}>
                  <button
                    className={classes.show_more_btn}
                    onClick={() => showMore(testdata)} // Pass the ID to showMore
                  >
                    Show More
                  </button>
                </li>
              </ul>
            </div>
          ))}
      </div>
    </Layout>
  );
};

export default MyTestSeries;
