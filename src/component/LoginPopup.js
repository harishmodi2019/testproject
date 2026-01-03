// import React from "react";
// import { useNavigate } from "react-router-dom";
// import styles from "./LoginPopup.module.css"; // Add styles for your popup

// const LoginPopup = () => {
//     const navigate = useNavigate();

//     return (
//         <div className={styles.popupOverlay}>
//             <div className={styles.popupContent}>
//                 <h2>Login Required</h2>
//                 <p>You need to log in to view your Test Series.</p>
//                 <button
//                     onClick={() => navigate("/login")} // Correctly using navigate here
//                     className={styles.loginButton}
//                 >
//                     Login
//                 </button>
//             </div>
//         </div>
//     );
// };

// export default LoginPopup;

import React from "react";
import { useNavigate } from "react-router-dom";
import styles from "./LoginPopup.module.css"; // Add styles for your popup

const LoginPopup = ({ onCancel }) => {
  const navigate = useNavigate();

  return (
    <div className={styles.popupOverlay}>
      <div className={styles.popupContent}>
        <h2>Login Required</h2>
        <p>You need to log in to view your Test Series.</p>
        <div className={styles.buttonGroup}>
          <button onClick={onCancel} className={styles.cancelButton}>
            Cancel
          </button>
          <button
            onClick={() => navigate("/login")}
            className={styles.loginButton}
          >
            Login
          </button>
        </div>
      </div>
    </div>
  );
};

export default LoginPopup;
