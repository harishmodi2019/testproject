import React, { useEffect, useState } from "react";
import classes from "./Navbar2.module.css";
import { FaHome, FaUser, FaPencilAlt, FaKeyboard } from "react-icons/fa";
import { BsFillMenuButtonWideFill } from "react-icons/bs";
import { PiHandCoinsBold } from "react-icons/pi";
import { HiOutlineBookOpen } from "react-icons/hi";
import { AiOutlineLineChart, AiOutlineUser } from "react-icons/ai";
import {  MdOndemandVideo,  MdOutlineDirectionsRailwayFilled } from "react-icons/md";
import { ImBlogger } from "react-icons/im";
// import {  } from "react-icons/ai";

import { CSSTransition } from "react-transition-group";
import { Link, useNavigate } from "react-router-dom";
// import { useAuth } from "../../Context/AuthContext";
import { useCookies } from "react-cookie";
import Logout from "./loginComponent/Logout";
import UserProfile from "./UserProfile.js";
import { useSelector } from "react-redux";

function Navbar1(props) {
  //   const { isLoggedIn, logout } = useAuth();
  const [showDropdown, setShowDropdown] = useState(false);

  const navigate = useNavigate();

  const [cookies] = useCookies(["token"]);
  const [hasTypingAccess, setHasTypingAccess] = useState(false);
  const [isUserMenuVisible, setIsUserMenuVisible] = useState(false);
 /**
 * Toggles the visibility of a dropdown menu.
 * This function updates the `showDropdown` state by inverting its previous value.
 * If the dropdown is currently open, it will be closed, and vice versa.
 */
  const toggleDropdown = () => {
    setShowDropdown((prevState) => !prevState);
  };

  const handleShowMessage = (msg) => {
    // setMessage(msg);
    
  };
 /**
 * Handles user logout.
 * This function hides the user menu by setting `isUserMenuVisible` to `false`.
 * Additional logout logic can be added if needed, such as clearing user session 
 * data, redirecting to the login page, or calling an API to invalidate the session.
 */
  const handleLogout = () => {
    setIsUserMenuVisible(false); // Close the user menu on logout
    // Additional logout logic if needed
  };

  const user = useSelector((state) => state.userProfile);
  

  const firstLetter = user.full_name
    ? user.full_name.charAt(0).toUpperCase()
    : "";

    /**
 * Toggles the visibility of the user menu.
 * This function updates the state variable `isUserMenuVisible`, 
 * switching between `true` and `false` whenever it is invoked.
 */
  const userMenuChange = () => {
    setIsUserMenuVisible(!isUserMenuVisible);
  };

  useEffect(() => {
    /**
 * Checks user access to the Typing Product.
 *
 * This asynchronous function fetches user access permissions from the API endpoint.
 * It sends a request to verify whether the user has access to the typing product.
 *
 * @async
 * @function checkAccessTypingProduct
 * @returns {Promise<void>} Resolves when the fetch request is completed.
 * @throws {Error} Logs an error if the API request fails.
 */
    const checkAccessTypingProduct = async () => {
      try {
        const response = await fetch(
          "https://auth.ssccglpinnacle.com/api/checkAccessTypingProduct",
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Accept: "application/json",
              Authorization: `Bearer ${cookies.token}`,
            },
            body: JSON.stringify({ product_id: "999" }),
          }
        );

        if (response.ok) {
          const { access: productAccess } = await response.json();
          setHasTypingAccess(productAccess === "access");
        } else {
          
        }
      } catch (error) {
        console.error("Error checking product access:", error);
      }
    };

    checkAccessTypingProduct();
  }, [cookies.token]);

  //   const handleAccountClick = () => {
  //     if (!isLoggedIn) {
  //       window.location.href = "https://testportal.ssccglpinnacle.com/login";
  //     } else {
  //       toggleDropdown();
  //     }
  //   };

  return (
    <>
      <nav className={classes.nav2}>
        <ul className={classes.navlists}>
          <li>
            <Link
              className={classes.none_video}
              to="https://testportal.ssccglpinnacle.com"
            >
              <FaHome className={classes.home} color="white" fontSize="1.5em" />
              &nbsp;Home
            </Link>
          </li>
          <li>
            <Link
              className={classes.none_video}
              to="https://home.ssccglpinnacle.com/digital-catalog"
            >
              <BsFillMenuButtonWideFill
                className={classes.digital}
                color="white"
                fontSize="1.5em"
              />
              &nbsp;Digital Catalogue
            </Link>
          </li>
          <li>
            <Link
              className={classes.none_video}
              to="https://home.ssccglpinnacle.com/typing"
            >
              <FaKeyboard
                className={classes.upcoming}
                color="white"
                fontSize="1.5em"
              />
              &nbsp;Typing
            </Link>
          </li>
          <li>
            <Link
              className={classes.none_video}
              to="https://home.ssccglpinnacle.com/books-catalog"
            >
              <HiOutlineBookOpen
                className={classes.book}
                color="white"
                fontSize="1.5em"
              />
              &nbsp;Books
            </Link>
          </li>
          <li>
            <Link
              className={classes.none_video}
              to="https://home.ssccglpinnacle.com/videos"
            >
              <MdOndemandVideo
                className={classes.videoicon}
                color="white"
                fontSize="1.5em"
              />
              &nbsp;Videos{" "}
            </Link>
          </li>
          <li
            onClick={() =>
              (window.location.href = "https://testportal.ssccglpinnacle.com/")
            }
          >
            <AiOutlineLineChart
              className={classes.line}
              color="white"
              fontSize="1.5em"
            />
            &nbsp;Test pass
          </li>

          {/* <li>
            <FaPencilAlt
              className={classes.home}
              color="white"
              fontSize="1.5em"
            />
            &nbsp;SSC Kit
          </li>
          <li>
            <MdOutlineDirectionsRailwayFilled
              className={classes.home}
              color="white"
              fontSize="1.5em"
            />
            &nbsp;Railway Kit
          </li>
          <li>
            <PiHandCoinsBold
              className={classes.home}
              color="white"
              fontSize="1.5em"
            />
            &nbsp;Collect coins
          </li> */}
          <li>
            <Link
              className={classes.none_video}
              to="https://home.ssccglpinnacle.com/blog"
            >
              <ImBlogger
                className={classes.home}
                color="white"
                fontSize="1.5em"
              />
              &nbsp;BLOG
            </Link>
          </li>

          {/* <div className={classes.log_in_out_div}> */}
          {/* <li className={classes.log_in_out_div}>
            
          </li> */}
          {/* </div> */}

          <li>
            {/* <AiOutlineUser
              className={classes.home}
              color="white"
              fontSize="1.5em"
            /> */}
            <Logout
              onShowMessage={handleShowMessage}
              // onClick={handleChangeUserProfile}
              onLogout={handleLogout}
            />
          </li>

          {/* First letter icon  */}

          <li className={classes.icon_user_li}>
            <div
              className={classes.icon_user}
              onClick={userMenuChange}
              onMouseEnter={userMenuChange}
              onMouseLeave={userMenuChange}
            >
              {firstLetter ? (
                <div className={classes.latterIcon}>
                  {firstLetter}
                  {isUserMenuVisible && (
                    <div className={classes.user_menu}>
                      <UserProfile user={user} firstLetter={firstLetter} />
                    </div>
                  )}
                </div>
              ) : (
                <FaUser />
              )}

              {/* {user ? <FaUser /> : <FcBusinessman />} */}
              {/* <FaUser /> */}
              {/**/}
              {/* {isUserMenuVisible && (
                <div className={classes.user_menu}> */}
              {/* <button onClick={handleChangeUserProfile}>User Profile</button> */}
              {/* <UserProfileCard
                    user={user}
                    onShowMessage={handleShowMessage}
                  /> */}
              {/* <UserProfile /> */}
              {/* Add more menu items here */}
              {/* </div>
              )} */}
            </div>
          </li>
        </ul>

        <CSSTransition
          in={showDropdown}
          timeout={200}
          classNames={{
            enter: classes.dropdownEnter,
            enterActive: classes.dropdownEnterActive,
            exit: classes.dropdownExit,
            exitActive: classes.dropdownExitActive,
          }}
          unmountOnExit
        >
          <div className={classes.dropdownMenu}>
            {/* <Link to="/settings" className={classes.dropdownItem}>Profile</Link>
              <Link to="/settings" className={classes.dropdownItem}>Settings</Link>
              <Link to="/change-password" className={classes.dropdownItem}>Change Password</Link> */}
            {/* <button onClick={logout} className={classes.dropdownItem}>Logout</button> */}
          </div>
        </CSSTransition>
      </nav>
    </>
  );
}

export default Navbar1;
