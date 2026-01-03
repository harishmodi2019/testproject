// import { useEffect, useState } from "react";
// import CleverTap from "clevertap-web-sdk";

// const useCleverTap = (location) => {
//   const [cleverTapInitialized, setCleverTapInitialized] = useState(false);

//   useEffect(() => {
//     if (!cleverTapInitialized) {
//       try {
//         // Initialize CleverTap
//         CleverTap.init(
//           { id: "84R-Z4K-RK7Z" } // Replace with your CleverTap Account ID
//           //   { region: "eu1" } // Replace with your CleverTap account region (e.g., "in1", "us1")
//           // Correct domain for cross-subdomain cookies
//         );
//         
//         CleverTap.setDebugLevel(3);
//         

//         // Make CleverTap global for debugging
//         // window.clevertap = CleverTap;

//         // Push a test event to verify initialization
//         CleverTap.event.push("App Opened", { debug: true });
//         

//         setCleverTapInitialized(true);
//       } catch (err) {
//         console.error("CleverTap Initialization Error:", err);
//       }
//     }
//   }, [cleverTapInitialized]);

//   useEffect(() => {
//     if (cleverTapInitialized && location) {
//       // Track page views whenever location changes
//       CleverTap.event.push("Page Viewed", { pageName: location.pathname });
//       
//     }
//   }, [location, cleverTapInitialized]);
// };

// export default useCleverTap;
