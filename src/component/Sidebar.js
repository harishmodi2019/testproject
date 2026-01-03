// import React, { useState } from "react";
// import classes from "./Sidebar.module.css";
// import { useNavigate } from "react-router-dom";
// import pinnacle from "../images/pinnacle.png";

// import { BsJournalRichtext } from "react-icons/bs";
// import { GoQuestion } from "react-icons/go";
// // import { IoListOutline } from "react-icons/io5";
// // import { TbCategoryPlus } from "react-icons/tb";
// import { BiCategoryAlt } from "react-icons/bi";
// import { MdBurstMode } from "react-icons/md";
// import { BiCart } from "react-icons/bi";

// const Sidebar = () => {
//   const [selectedExam, setSelectedExam] = useState(null);
//   const [selectedCategory, setSelectedCategory] = useState(null);
//   const [selectedMode, setSelectedMode] = useState(null);
//   const [showExams, setShowExams] = useState(false);
//   const [showCategories, setShowCategories] = useState(false);
//   const [showModes, setShowModes] = useState(false);

//   const navigate = useNavigate();

//   const exams = [
//     { id: 121, name: "SSC" },
//     // { id: 123, name: "Delhi Police" },
//     { id: 122, name: "Railway" },
//   ];

//   const modes = [
//     { id: 128, name: "Full Test" },
//     { id: 129, name: "Sectional Test" },
//     { id: 130, name: "Chapter Test" },
//     { id: 131, name: "Previous Test" },
//   ];

//   const categories = [
//     { id: 126, name: "Tier 1" },
//     { id: 127, name: "Tier 2" },
//   ];

//   const handleExamChange = (product_id) => {
//     setSelectedExam(product_id);
//     navigate(`/individualexamtestpasssection/${product_id}`);
//   };

//   const handleCategoryChange = (product_id) => {
//     setSelectedCategory(product_id);
//     navigate(`/individualexamtestpasssection/${product_id}`);
//   };

//   const handleModeChange = (product_id) => {
//     setSelectedMode(product_id);
//     navigate(`/individualexamtestpasssection/${product_id}`);
//   };

//   const handleCheckMyOrder = () => {
//     navigate(`/myorders`);
//   };

//   const handleAdminSection = () => {
//     // Navigate to the /admin route
//     navigate("/admin");
//   };

//   const handleFreetestClick = () => {
//     navigate("/freetest");
//   };

//   const handleShowMyTestSeries = () => {
//     navigate("/mytestseries");
//   };

//   return (
//     <div className={classes.sidebar_testseries}>
//       <div className={classes.filter_section}>
//         <ul className={classes.sub_list_item}>
//           <li
//             className={classes.side_bar_heading_section}
//             onClick={handleFreetestClick}
//           >
//             <span>
//               <GoQuestion />
//             </span>{" "}
//             Free Test
//           </li>

//           {/* <li className={classes.side_bar_heading_section}>Paid Test</li> */}
//           {/* <li className={classes.side_bar_heading_section}>Select all</li> */}
//           <li
//             className={classes.side_bar_heading_section}
//             onClick={() => setShowExams(!showExams)}
//           >
//             <span>
//               <BsJournalRichtext />
//             </span>{" "}
//             Based on Exams
//             {showExams && (
//               <ul>
//                 <div className={classes.nest_sub_list_item}>
//                   {exams.map((exam) => (
//                     <li
//                       className={classes.sub_list_item}
//                       key={exam.id}
//                       onClick={() => handleExamChange(exam.id)}
//                     >
//                       {exam.name}
//                     </li>
//                   ))}
//                 </div>
//               </ul>
//             )}
//           </li>
//           <li
//             className={classes.side_bar_heading_section}
//             onClick={() => setShowCategories(!showCategories)}
//           >
//             {" "}
//             <span>
//               <BiCategoryAlt />
//             </span>{" "}
//             Based on category
//             {showCategories && (
//               <ul>
//                 <div className={classes.nest_sub_list_item}>
//                   {categories.map((tier) => (
//                     <li
//                       key={tier.id}
//                       onClick={() => handleCategoryChange(tier.id)}
//                     >
//                       {tier.name}
//                     </li>
//                   ))}
//                 </div>
//               </ul>
//             )}
//           </li>
//           <li
//             className={classes.side_bar_heading_section}
//             onClick={() => setShowModes(!showModes)}
//           >
//             <span>
//               <MdBurstMode />
//             </span>{" "}
//             Based on Exam mode
//             {showModes && (
//               <ul>
//                 <div className={classes.nest_sub_list_item}>
//                   {modes.map((mode) => (
//                     <li
//                       className={classes.sub_list_item}
//                       key={mode.id}
//                       onClick={() => handleModeChange(mode.id)}
//                     >
//                       {mode.name}
//                     </li>
//                   ))}
//                 </div>
//               </ul>
//             )}
//           </li>
//           <li
//             className={classes.side_bar_heading_section}
//             onClick={handleCheckMyOrder}
//           >
//             {" "}
//             <span>
//               <BiCart />
//             </span>{" "}
//             My Orders
//           </li>
//           {/* <li onClick={handleAdminSection}>admin</li> */}
//           <li
//             className={classes.side_bar_heading_section}
//             onClick={handleShowMyTestSeries}
//           >
//             {" "}
//             My Test series
//           </li>
//         </ul>
//       </div>
//     </div>
//   );
// };

// export default Sidebar;

import React, { useState } from "react";
import Cookies from "universal-cookie";
import LoginPopup from "./LoginPopup";

import classes from "./Sidebar.module.css";
import { useNavigate } from "react-router-dom";
import { BsJournalRichtext } from "react-icons/bs";
import { GoQuestion } from "react-icons/go";
import { BiCategoryAlt, BiCart } from "react-icons/bi";
import { MdBurstMode, MdBookmark } from "react-icons/md";
import { SiTestcafe } from "react-icons/si";

/**
 * Sidebar component for navigating different test categories, exams, and modes.
 * This component allows users to select and filter test options based on
 * available categories, exams, and modes.
 */
const Sidebar = () => {
  const [selectedExam, setSelectedExam] = useState(null);
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [selectedMode, setSelectedMode] = useState(null);
  const [showExams, setShowExams] = useState(false);
  const [showCategories, setShowCategories] = useState(false);
  const [showModes, setShowModes] = useState(false);
  const [showLoginPopup, setShowLoginPopup] = useState(false);

  const navigate = useNavigate();

  const exams = [
    { id: 121, name: "SSC", slug: "ssc-tcs-test-pass" },
    { id: 122, name: "Railway", slug: "railway-tcs-test-pass" },
  ];

  const modes = [
    { id: 128, name: "Full Test", slug: "full-mock-tests-for-all-ssc-exams" },
    { id: 129, name: "Sectional Test", slug: "sectional-test" },
    { id: 130, name: "Chapter Test", slug: "chapter-test" },
    { id: 131, name: "Previous Test", slug: "previous-year-tests" },
  ];

  const categories = [
    { id: 126, name: "Tier 1", slug: "all-ssc-exams-tier-1" },
    { id: 127, name: "Tier 2", slug: "all-exams-tier-2" },
  ];

  /**
 * Converts a given text into a URL-friendly slug.
 * This function trims leading and trailing spaces and converts the text to lowercase.
 * Additional processing like replacing spaces with hyphens can be added if needed.
 */

  const generateSlug = (text) => {
    return text
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9\s-]/g, "") // Remove special characters
      .replace(/\s+/g, "-"); // Replace spaces with hyphens
  };

  /**
 * Handles the exam selection event from the sidebar.
 * This function extracts the product ID (slug) and generates a formatted exam slug.
 * It then updates the selected exam state.
 */

  const handleExamChange = (product) => {
    const product_id = product.slug;
    const exam = generateSlug(product.name);
    setSelectedExam(product_id);
    // Scroll to top when navigating to prevent sidebar jump
    window.scrollTo(0, 0);
    navigate(`/${exam}/${product_id}`);
    // navigate(`/individualexamtestpasssection/${product_id}`);
  };

  /**
 * Handles category selection in the sidebar.
 * This function updates the selected category state, scrolls to the top,
 * and navigates the user to the relevant test pass section.
 */

  const handleCategoryChange = (product_id) => {
    setSelectedCategory(product_id);
    window.scrollTo(0, 0);
    navigate(`/individualexamtestpasssection/${product_id}`);
  };

  /**
 * Handles the mode selection change in the sidebar.
 * This function updates the selected mode state, scrolls to the top,
 * and navigates the user to the relevant test pass section.
 */

  const handleModeChange = (product_id) => {
    setSelectedMode(product_id);
    window.scrollTo(0, 0);
    navigate(`/individualexamtestpasssection/${product_id}`);
  };

  /**
 * Closes the login popup when the user cancels the action.
 * This function sets the `showLoginPopup` state to `false`, 
 * ensuring the popup is hidden.
 */

  const handleCancel = () => {
    setShowLoginPopup(false); // Close the popup
};


/**
 * Handles navigation to the "My Orders" page.
 * This function checks if the user is logged in by verifying stored cookies.
 * If the user is not logged in, it shows the login popup instead of navigating.
 */
  const handleCheckMyOrder = () => {
    const cookies = new Cookies();
    let userData = cookies.get("userData");
    if (!userData) {
      setShowLoginPopup(true); // Show login popup if no user data
      return;
    }
    if (typeof userData === "string") {
      try {
        userData = JSON.parse(userData);
      } catch (error) {
        console.error("Error parsing user data from cookies:", error);
        setShowLoginPopup(true);
        return;
      }
    }

    if (!userData || !userData.email_id) {
      setShowLoginPopup(true);
      return;
    }

    window.scrollTo(0, 0);
    navigate('/myorders');
  };

  // * Handles navigation to the "Free Test" page.
  // * This function ensures the page scrolls to the top before navigating.

  const handleFreetestClick = () => {
    window.scrollTo(0, 0);
    navigate("/freetest");
  };

  /**
 * Handles navigation to the "My Test Series" page.
 * If user data is not found in cookies, it triggers the login popup.
 */

  const handleShowMyTestSeries = () => {
    const cookies = new Cookies();
    let userData = cookies.get("userData");
    if (!userData) {
      setShowLoginPopup(true); // Show login popup if no user data
      return;
    }
    if (typeof userData === "string") {
      try {
        userData = JSON.parse(userData);
      } catch (error) {
        console.error("Error parsing user data from cookies:", error);
        setShowLoginPopup(true);
        return;
      }
    }

    if (!userData || !userData.email_id) {
      setShowLoginPopup(true);
      return;
    }

    window.scrollTo(0, 0);
    navigate("/mytestseries");
  };

  /**
 * Navigates the user to the saved questions page.
 * Scrolls the page to the top before navigating to ensure a smooth user experience.
 */
  const handleBookmarkQuestions = () => {
    window.scrollTo(0, 0);
    navigate("/saved-questions");
  };

  return (
    <div className={classes.sidebar_testseries}>
            {/* {showLoginPopup && <LoginPopup />} */}
            {showLoginPopup && <LoginPopup onCancel={handleCancel} />}

      
      <div className={classes.filter_section}>
        <ul className={classes.sub_list_item}>
          <li
            className={classes.side_bar_heading_section}
            onClick={handleCheckMyOrder}
          >
            {" "}
            <span>
              <BiCart />
            </span>{" "}
            My Orders
          </li>
          <li
            className={classes.side_bar_heading_section}
            onClick={handleShowMyTestSeries}
          >
            <SiTestcafe /> My Test series
          </li>
          <li
            className={classes.side_bar_heading_section}
            onClick={handleFreetestClick}
          >
            <span>
              <GoQuestion />
            </span>{" "}
            Free Test
          </li>

          <li
            className={classes.side_bar_heading_section}
            onClick={() => setShowExams(!showExams)}
          >
            <span>
              <BsJournalRichtext />
            </span>{" "}
            Based on Exams
            {showExams && (
              <ul>
                <div className={classes.nest_sub_list_item}>
                  {exams.map((exam) => (
                    <li
                      className={classes.sub_list_item}
                      key={exam.id}
                      onClick={() => handleExamChange(exam)}
                    >
                      {exam.name}
                    </li>
                  ))}
                </div>
              </ul>
            )}
          </li>
          <li
            className={classes.side_bar_heading_section}
            onClick={() => setShowCategories(!showCategories)}
          >
            {" "}
            <span>
              <BiCategoryAlt />
            </span>{" "}
            Based on category
            {showCategories && (
              <ul>
                <div className={classes.nest_sub_list_item}>
                  {categories.map((tier) => (
                    <li key={tier.id} onClick={() => handleExamChange(tier)}>
                      {tier.name}
                    </li>
                  ))}
                </div>
              </ul>
            )}
          </li>
          <li
            className={classes.side_bar_heading_section}
            onClick={() => setShowModes(!showModes)}
          >
            <span>
              <MdBurstMode />
            </span>{" "}
            Based on Exam mode
            {showModes && (
              <ul>
                <div className={classes.nest_sub_list_item}>
                  {modes.map((mode) => (
                    <li
                      className={classes.sub_list_item}
                      key={mode.id}
                      onClick={() => handleExamChange(mode)}
                    >
                      {mode.name}
                    </li>
                  ))}
                </div>
              </ul>
            )}
          </li>
          {/* New Bookmark Questions */}
          <li
            className={classes.side_bar_heading_section}
            onClick={handleBookmarkQuestions}
          >
            <span>
              <MdBookmark />
            </span>{" "}
            Saved Questions
          </li>
        </ul>
      </div>
    </div>
  );
};

export default Sidebar;
