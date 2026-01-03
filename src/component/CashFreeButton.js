import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Swal from "sweetalert2";
import { load } from "@cashfreepayments/cashfree-js";

const CashFreeButton = ({
  productId,
  user,
  buttonText = "Buy It Now", // Default button text
  className = "", // Default class name
  style = {}, // Default styles
  redeemcoins
}) => {
  
  // 

  // let cashfree;

  const [cashfree, setCashfree] = useState(null);
  const navigate = useNavigate(); // Initialize navigate

  useEffect(() => {
    const initializeSDK = async () => {
      const sdk = await load({
         mode: "production",
        // mode: "sandbox"
      });
      setCashfree(sdk);
      
    };
    initializeSDK();
  }, []);
  // var initializeSDK = async function () {
  //   cashfree = await load({
  //     mode: "Production",
  //   });
  // };
  // initializeSDK();

  const doPayment = async (id, orderId) => {
    if (cashfree) {
      try {
        
        cashfree.checkout({
          paymentSessionId: id,
          // returnUrl: `https://testportal.ssccglpinnacle.com`,
          // returnUrl: `https://onlineexam.ssccglpinnacle.com/api/v1/payment/status/${orderId}`,
          // returnUrl: `https://onlineexam.ssccglpinnacle.com/paymentsuccess?order_id=${orderId}`,

           returnUrl: `https://testportal.ssccglpinnacle.com/paymentsuccess?order_id=${orderId}`,
         //returnUrl: `https://02df-103-87-59-236.ngrok-free.app/paymentsuccess?order_id=${orderId}`,

          // returnUrl: `https://onlineexam.sscglpinnacle.com/api/v1/payment/status/${orderId}`,
          // returnUrl: `http://localhost:5000/payment/status/{order_id}`,
          // process.env.REACT_APP_PINNACLE_BASE_URL +
          // "/api/v1/payment/status/{order_id}",
          redirectTarget: "_blank",
          onSuccess: (paymentResponse) => {
            
          },
          onFailure: (paymentResponse) => {
            console.error("PAYMENT FAILED", paymentResponse);
          },
        });
      } catch (error) {
        console.error("Error during cashfree checkout initiation", error);
      }
    } else {
      console.error("cashfree SDK not loaded");
    }
  };

  const payMe = async (productId) => {
    try {
      if (!user || !user._id) {
        Swal.fire({
          icon: "error",
          title: "Error",
          html: `
            <p>Please log in to make a purchase.</p>
          `,
          showConfirmButton: true,
          confirmButtonText: "Go to Login",
          allowOutsideClick: false,
        }).then((result) => {
          if (result.isConfirmed) {
            navigate("/login"); // Navigate to login page without refresh
          }
        });
        return;
      }

      const data = {
        userId: user._id,
        productId,
        redeemcoins,
      };

      //const url = "https://02df-103-87-59-236.ngrok-free.app/api/v1/payment";
      
      const url = "https://onlineexam.ssccglpinnacle.com/api/v1/payment";

      const response = await fetch(url, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(data),
      });

      if (response.ok) {
        const responseData = await response.json();

        if (responseData.error) {
          Swal.fire({
            icon: "error",
            title: "Error",
            text: responseData.error,
          });
        } else {
          const { cftoken, orderId } = responseData;

          // Initiate the payment process
          doPayment(cftoken, orderId);


          console.log("orderId:", orderId);
          console.log("userId:", user._id);
          console.log("coinsToRedeem:", redeemcoins);

          // Schedule redeem API call after 1 minute
          setTimeout(async () => {
            const redeemUrl = `https://onlineexam.ssccglpinnacle.com/api/redeem-coinstest/${orderId}`;
            const redeemData = {
              userId: user._id,
              coinsToRedeem: redeemcoins,
            };

            try {
              const redeemResponse = await fetch(redeemUrl, {
                method: "PUT",
                headers: {
                  "Content-Type": "application/json",
                },
                body: JSON.stringify(redeemData),
              });

              if (redeemResponse.ok) {
                const redeemResult = await redeemResponse.json();
                console.log("Redeem Response:", redeemResult);
                Swal.fire({
                  icon: "success",
                  title: "Success",
                  text: "Coins redeemed successfully.",
                });
              } else {
                const error = await redeemResponse.json();
                console.error("Redeem Error:", error.message);
                Swal.fire({
                  icon: "error",
                  title: "Error",
                  text: error.message || "Failed to redeem coins.",
                });
              }
            } catch (redeemError) {
              console.error("Error during redeem API call:", redeemError);
              Swal.fire({
                icon: "error",
                title: "Error",
                text: "An error occurred while redeeming coins.",
              });
            }
          }, 60000); // 60000ms = 1 minute
        }
      } else {
        Swal.fire({
          icon: "error",
          title: "Error",
          text: "Failed to initiate payment. Please try again.",
        });
      }
    } catch (err) {
      console.error("Error fetching data:", err);
      Swal.fire({
        icon: "error",
        title: "Error",
        text: "An error occurred. Please try again.",
      });
    }
  };


  return (
    <button
      onClick={() => payMe(productId)}
      className={className}
      style={style}
    >
      {buttonText}
    </button>
  );
};

export default CashFreeButton;

// import React from 'react'
// import Swal from "sweetalert2";
// import { load } from "@cashfreepayments/cashfree-js";

// const CashFreeButton = ({productId, user}) => {

//   let cashfree;
//   var initializeSDK = async function () {
//     cashfree = await load({
//       mode: "sandbox",
//     });
//   };
//   initializeSDK();

//   const doPayment = async (id) => {
//     // let checkoutOptions = {
//     //   paymentSessionId: id,
//     //   returnUrl: 'http://localhost:3001/api/status/{order_id}',
//     //   redirectTarget: "_self",
//     // };
//     // 
//     // cashfree.checkout(checkoutOptions);

//     // Assuming Cashfree's checkout is available and initialized in your project
//     cashfree.checkout({
//       paymentSessionId: id,
//       returnUrl: 'http://localhost:3001/api/status/{order_id}',
//       redirectTarget: "_self",
//       onSuccess: (paymentResponse) => {
//         
//         // Handle success (e.g., show a success message, update order status)
//       },
//       onFailure: (paymentResponse) => {
//         console.error('PAYMENT FAILED', paymentResponse);
//         // Handle failure (e.g., show an error message)
//       },
//     });

//   };

//   // const createOrder = async () => {
//   //   try {
//   //     let data = { email_id: "haridattbhatt0@gmail.com" };
//   //     let url = "http://localhost:3001/payment";
//   //     
//   //     
//   //     const response = await fetch(url, {
//   //       method: "POST",
//   //       headers: {
//   //         "Content-Type": "application/json",
//   //       },
//   //       body: JSON.stringify(data),
//   //     });

//   //     
//   //     

//   //     if (response.ok) {
//   //       const responseData = await response.json();
//   //       
//   //       
//   //       // 
//   //       
//   //       // 
//   //       
//   //       doPayment(responseData.message);
//   //     } else {
//   //       
//   //     }
//   //   } catch (err) {
//   //     
//   //     console.error(err);
//   //   }
//   // };

//     const payMe = async (productId) => {
//         // 
//         // createOrder();
//         try {
//           if (!user || !user._id) {
//             Swal.fire({
//               icon: "error",
//               title: "Error",
//               text: "Please log in to make a purchase.",
//             });
//             return;
//           }

//           let data = { userId: user._id , productId };
//           let url = "http://localhost:3001/payment";
//           
//           
//           const response = await fetch(url, {
//             method: "POST",
//             headers: {
//               "Content-Type": "application/json",
//             },
//             body: JSON.stringify(data),
//           });

//           
//           // 

//           if (response.ok) {
//             const responseData = await response.json();
//             
//             
//             // 
//             
//             // 
//             
//             doPayment(responseData.message);
//           } else {
//             
//           }
//         } catch (err) {
//           
//           console.error(err);
//         }
//       };
//   return (
//     <div>
//         <button className= "buyButton-intro" onClick={() => payMe(productId)}>Buy It Now</button>
//     </div>
//   )
// }

// export default CashFreeButton
