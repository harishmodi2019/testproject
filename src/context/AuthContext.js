import { createContext, useReducer, useEffect } from "react";
import { useDispatch } from "react-redux";
import { addProfile, reset } from "../redux/slices/userProfileSlice"; // Update the path as needed
import Cookies from "universal-cookie";

export const AuthContext = createContext();
/**
 * Authentication reducer function to manage authentication-related state changes.
 * Handles different authentication actions such as login, logout, and loading states.
 */
export const authReducer = (state, action) => {
  switch (action.type) {
    case "LOGIN":
      return { ...state, token: action.payload, loading: false };
    case "LOGOUT":
      return { ...state, token: null, loading: false };
    case "LOADING":
      return { ...state, loading: true };
    case "FINISHED_LOADING":
      return { ...state, loading: false };
    default:
      return state;
  }
};
/**
 * Checks if a given string is a valid JSON string.
 *
 * @param {string} str - The string to be checked.
 * @returns {boolean} Returns `true` if the string is valid JSON, otherwise `false`.
 */
const isJSONString = (str) => {
  if (typeof str !== "string") return false;
  try {
    JSON.parse(str);
    return true;
  } catch (e) {
    return false;
  }
};
/**
 * AuthContextProvider Component
 * Provides authentication context to the entire application, managing login state, 
 * token verification, and user session handling.
 */
export const AuthContextProvider = ({ children }) => {
  const [state, dispatch] = useReducer(authReducer, {
    token: null,
    loading: true,
  });

  const reduxDispatch = useDispatch();

  // const items = useSelector((state) => state.userProfile);

  useEffect(() => {
    const cookies = new Cookies();
    // const token = localStorage.getItem("token");
    // 
    // // const token = localStorage.getItem("token") || cookies.get("token");
    const token = cookies.get("token");

    // 
    const userData =
      // localStorage.getItem("userData") || cookies.get("userData");
      cookies.get("userData");
    // 
    // 

    // 
    // 

    // if (token) {
    //   dispatch({ type: "LOGIN", payload: token });
    // }

    if (token) {
      dispatch({
        type: "LOGIN",
        payload: token,
      });
    }

    // if (userData) {
    //   reduxDispatch(addProfile(JSON.parse(userData)));
    // }

    if (userData) {
      // 
      // 
      try {
        const parsedUserData =
          typeof userData === "string" ? JSON.parse(userData) : userData;
        reduxDispatch(addProfile(parsedUserData));
      } catch (error) {
        
        // localStorage.removeItem("userData");
        cookies.remove("userData", { domain: ".ssccglpinnacle.com" });
      }
    }

    
    /**
 * Verifies the authentication token by making a request to the server.
 * This function sends the token to the backend API for validation and 
 * retrieves the authentication status.
 */
    // skipcq: JS-0123
    const verifyToken = async (token) => {
      try {
        const response = await fetch(
          // process.env.REACT_APP_PINNACLE_BASE_URL +
          //   "/api/v1/users/verify-token",
          `${process.env.REACT_APP_PINNACLE_BASE_URL}/api/v1/users/verify-token`,
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({ token }),
          }
        );

        const data = await response.json();
        
        // 
        // 

        // if (data.valid) {
        //     dispatch({ type: 'LOGIN', payload: token });
        // } else {
        //     localStorage.removeItem('token');
        //     localStorage.removeItem('userData');
        //     localStorage.removeItem('expiration');
        //     dispatch({ type: 'LOGOUT' });
        // }
        if (!data.valid) {
          // 
          // localStorage.removeItem("token");
          // localStorage.removeItem("userData");
          // localStorage.removeItem("expiration");
          cookies.remove("token", { domain: ".ssccglpinnacle.com" });
          cookies.remove("userData", { domain: ".ssccglpinnacle.com" });

          dispatch({ type: "LOGOUT", payload: null });
          // Clear user profile from Redux store
          reduxDispatch(reset());
        } else {
          
          dispatch({ type: "LOGIN", payload: token });

          const parsedUserData = isJSONString(userData)
            ? JSON.parse(userData)
            : userData;
          reduxDispatch(addProfile(parsedUserData));
        }
      } catch (error) {
        // console.error("Error verifying token:", error);
        // localStorage.removeItem("token");
        // localStorage.removeItem("userData");
        // localStorage.removeItem("expiration");
        
        cookies.remove("token", { domain: ".ssccglpinnacle.com" });
        cookies.remove("userData", { domain: ".ssccglpinnacle.com" });
        dispatch({ type: "LOGOUT" });
        // Clear user profile from Redux store
        reduxDispatch(reset());
      }
    };

    if (token) {
      verifyToken(token);
    } else {
      dispatch({ type: "FINISHED_LOADING" });
    }
  }, []);

  // 

  //   if (token) {
  //     verifyToken(token);
  //   } else {
  //     dispatch({ type: "FINISHED_LOADING" });
  //   }
  // }, [reduxDispatch]);

  // 
  // 

  if (state.loading) {
    return (
      <div
        style={{
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          height: "100vh",
        }}
      >
        <div className="spinner"/>
        <h1>LOADING...</h1>
      </div>
    );
  }

  return (
    <AuthContext.Provider value={{ ...state, dispatch }}>
      {children}
    </AuthContext.Provider>
  );
};
