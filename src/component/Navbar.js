import React from "react";
import classes from "./Navbar.module.css";
// import SearchBar from "./SearchBar";
// import user from "./images/user.svg";
// import google from "./images/google_1.png"

import { BiUserCircle } from 'react-icons/bi';
import google from "../images/google.svg";
// import gmail1 from "../images/gmail1.svg";


function Navbar() {
  return (
    <>
     <nav className={classes.nav}>
     <a href="https://play.google.com/store/apps/details?id=com.ssccgl.pinnacle.testportal"><img src={google} /> </a>

      {/* <p className ={
        classes.getiton}> GET IT ON </p> */}
      {/* <p className ={
        classes.google
      }>Google play</p>       */}
      {/* <a href="/"><img src={user} /></a> */}
    </nav>
    </>
  );
}

export default Navbar;