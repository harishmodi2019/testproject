// import React, { useEffect, useState } from "react";
// import { useParams } from "react-router-dom";
// import CashFreeButton from "./CashFreeButton";
// import ProductHeader from "./ProductHeader"; // Import the new component
// import classes from "./IndividualExamTestPassBuy.module.css"; // Import CSS module
// import { useDispatch, useSelector } from "react-redux";
// import { useAuthContext } from "../hooks/useAuthContext";
// import { useNavigate } from "react-router-dom";
// import Layout from "./Layout"; //

// function IndividualExamTestPassBuy() {
//   const { token, dispatch: authDispatch } = useAuthContext();
//   const reduxDispatch = useDispatch();
//   const user = useSelector((state) => state.userProfile);
//   const navigate = useNavigate();

//   const { product_id } = useParams(); // Get product_id from route params
//   const [product, setProduct] = useState(null);
//   const [examName, setExamName] = useState([]);
//   const [examPostName, setExamPostName] = useState([]);
//   const [examModeName, setExamModeName] = useState([]);
//   const [loading, setLoading] = useState(true); // Add loading state

//   const handleBuyProduct = () => {
//     // navigate(`/individualexamtestpassbuy/${121}`);
//     navigate(`/buy/ssc-tcs-test-pass`);
//   };

//   useEffect(() => {
//     // Fetch the product details using product_id
//     const fetchProduct = async () => {
//       setLoading(true); // Start loading
//       try {
//         const response = await fetch(
//           `${process.env.REACT_APP_PINNACLE_BASE_URL}/individualexamtestpassbuy/${product_id}`
//         );

//         if (!response.ok) {
//           throw new Error(`Error fetching product: ${response.statusText}`);
//         }

//         const data = await response.json();

//         if (data.data && data.data.length > 0) {
//           setProduct(data.data[0]); // Assuming the API returns an array
//         } else {
//           setProduct(null); // If no product is found
//         }
//         setExamName(data.exam_name_list);
//         setExamPostName(data.exam_post_names_list);
//         setExamModeName(data.exam_mode_list);
//       } catch (error) {
//         console.error(error);
//       } finally {
//         setLoading(false); // End loading
//       }
//     };

//     fetchProduct();
//   }, [product_id]); // Add product_id as a dependency to refetch when it changes

//   // Show a loading message while the product is being fetched
//   if (loading) {
//     return <div>Loading...</div>; // You can replace this with a loading spinner component
//   }

  

//   return (
//     <Layout>
//       <div className={classes.container}>
//         <div className={classes.header}>
//           <ProductHeader
//             title="Pinnacle SSC TCS Test Pass"
//             handleBuyProduct={handleBuyProduct}
//             price="499"
//             offer="Festival offer"
//           />
//           <div className={classes.product_title_div}>
//           <h1 className={classes.product_title}>{product.Product_title}</h1>
//           </div>
//           <p className={classes.offer}>
//             Special offer till 11:59 PM today Rs {product.product_price}/-
//           </p>
//         </div>
//         <div className={classes.content}>
//           {/* Render the description on the left */}
//           {product.description && product.description.length > 0 && (
//             <div className={classes.descriptionSection}>
//               <div className={classes.buttonSection}>
//                 <h5>Exam:</h5>
//                 {examName.map((exam, index) => (
//                   <button key={index} className={classes.infoButton}>
//                     {exam}
//                   </button>
//                 ))}
//               </div>
//               <div className={classes.buttonSection}>
//                 <h5>Exam Included:</h5>
//                 {examPostName.map((post, index) => (
//                   <button key={index} className={classes.infoButton}>
//                     {post}
//                   </button>
//                 ))}
//               </div>
//               {/* Render Exam Modes buttons */}
//               <div className={classes.buttonSection}>
//                 <h5>Exam Modes:</h5>
//                 {examModeName.map((mode, index) => (
//                   <button key={index} className={classes.infoButton}>
//                     {mode}
//                   </button>
//                 ))}
//               </div>
//               <div className={classes.description}>
//                 <h5>Product Description</h5>
//                 <div className={classes.product_discription_div} dangerouslySetInnerHTML={{ __html: product.description1[0] }}/>
//               </div>
//             </div>
//           )}
//         </div>
//         <div className={classes.full_card}>
//         <div className={classes.card}>
//           <div className={classes.card_heading}>
//             <h2>{product.Product_title}</h2>
//           </div>
//           <div>
//           <img
//             src={product.imgUrl[0]}
//             className={classes.product_img}
//             // alt="Product"
//           />
//           </div>
//           <div>
//           <p>Validity: {product.product_validation_period} days</p>
//           <p>
//             Price: <strong>{product.product_price}</strong> {"  "}{" "}
//             <strike>{product.product_max_price}</strike>
//           </p>
//           <CashFreeButton
//             productId={product.id}
//             user={user}
//             buttonText="Buy Now"
//             className={classes.buyNowBtn}
//           />
//           </div>
//         </div>
//         </div>
//       </div>
//     </Layout>
//   );
// }

// export default IndividualExamTestPassBuy;

// import React, { useEffect, useState } from "react";
// import { useParams } from "react-router-dom";
// import CashFreeButton from "./CashFreeButton";
// import ProductHeader from "./ProductHeader"; // Import the new component
// import classes from "./IndividualExamTestPassBuy.module.css"; // Import CSS module
// import { useDispatch, useSelector } from "react-redux";
// import { useAuthContext } from "../hooks/useAuthContext";
// import { useNavigate } from "react-router-dom";
// import Layout from "./Layout"; //
// import { useCookies } from "react-cookie";

// function IndividualExamTestPassBuy() {
//   const { token, dispatch: authDispatch } = useAuthContext();
//   const reduxDispatch = useDispatch();
//   const user = useSelector((state) => state.userProfile);
//   const navigate = useNavigate();

//   const { product_id } = useParams(); // Get product_id from route params
//   const [product, setProduct] = useState(null);
//   const [examName, setExamName] = useState([]);
//   const [examPostName, setExamPostName] = useState([]);
//   const [examModeName, setExamModeName] = useState([]);
//   const [loading, setLoading] = useState(true); // Add loading state
//   const [cookies] = useCookies(["token", "email_id"]);
//   const [totalCoins, setTotalCoins] = useState(0);
//   const [redeemCoins, setRedeemCoins] = useState(0);
//   const [savedAmount, setSavedAmount] = useState(0);
//   const [showMessage, setShowMessage] = useState(false);
//   const [discountedPrice, setDiscountedPrice] = useState(0);

//   const handleBuyProduct = () => {
//     navigate(`/buy/ssc-tcs-test-pass`);
//   };

//   const handleRedeemCoins = () => {
//     if (redeemCoins <= totalCoins && redeemCoins >= 0 && discountedPrice >= redeemCoins) {
//       setTotalCoins((prevTotal) => prevTotal - redeemCoins); // Deduct redeemed coins from total coins
//       setSavedAmount((prevSaved) => prevSaved + redeemCoins); // Add redeemed coins to saved amount
//       setDiscountedPrice((prevPrice) => prevPrice - redeemCoins); // Update discounted price
//       setShowMessage(true); // Show the celebration message
//       setRedeemCoins('');
//       // Hide the message after 3 seconds
//       setTimeout(() => {
//         setShowMessage(false);
//       }, 3000);
//     } else {
//       alert("Invalid redeem amount. Please enter a valid number of coins.");
//     }
//   };
  

//   useEffect(() => {
//     const fetchCoins = async () => {
//       try {
//         const response = await fetch(
//           `https://auth.ssccglpinnacle.com/api/coins/${user?._id}`,
//           {
//             headers: {
//               Authorization: `Bearer ${cookies.token}`,
//             },
//           }
//         );

//         if (!response.ok) {
//           throw new Error("Failed to fetch coin data");
//         }

//         const result = await response.json();
//         const coins =
//           result.data?.reduce((sum, item) => sum + (item.coins || 0), 0) || 0;
//         setTotalCoins(coins);
//       } catch (error) {
//         console.error("Error fetching coins:", error.message);
//       }
//     };

//     if (user?._id) {
//       fetchCoins();
//     }
//   }, [user, cookies.token]);

//   useEffect(() => {
//     const fetchProduct = async () => {
//       setLoading(true);
//       try {
//         const response = await fetch(
//           `${process.env.REACT_APP_PINNACLE_BASE_URL}/individualexamtestpassbuy/${product_id}`
//         );

//         if (!response.ok) {
//           throw new Error(`Error fetching product: ${response.statusText}`);
//         }

//         const data = await response.json();

//         if (data.data && data.data.length > 0) {
//           setProduct(data.data[0]);
//           setDiscountedPrice(data.data[0].product_price); // Set initial discounted price
//         } else {
//           setProduct(null);
//         }
//         setExamName(data.exam_name_list);
//         setExamPostName(data.exam_post_names_list);
//         setExamModeName(data.exam_mode_list);
//       } catch (error) {
//         console.error(error);
//       } finally {
//         setLoading(false);
//       }
//     };

//     fetchProduct();
//   }, [product_id]);

//   if (loading) {
//     return <div>Loading...</div>;
//   }

//   return (
//     <Layout>
//       <div className={classes.container}>
//         <div className={classes.header}>
//           <ProductHeader
//             title="Pinnacle SSC TCS Test Pass"
//             handleBuyProduct={handleBuyProduct}
//             price="499"
//             offer="Festival offer"
//           />
//           <div className={classes.product_title_div}>
//             <h1 className={classes.product_title}>{product.Product_title}</h1>
//           </div>
//           <p className={classes.offer}>
//             Special offer till 11:59 PM today Rs {discountedPrice}/-
//           </p>
//         </div>
//         <div className={classes.content}>
//           {product.description && product.description.length > 0 && (
//             <div className={classes.descriptionSection}>
//               <div className={classes.buttonSection}>
//                 <h5>Exam:</h5>
//                 {examName.map((exam, index) => (
//                   <button key={index} className={classes.infoButton}>
//                     {exam}
//                   </button>
//                 ))}
//               </div>
//               <div className={classes.buttonSection}>
//                 <h5>Exam Included:</h5>
//                 {examPostName.map((post, index) => (
//                   <button key={index} className={classes.infoButton}>
//                     {post}
//                   </button>
//                 ))}
//               </div>
//               <div className={classes.buttonSection}>
//                 <h5>Exam Modes:</h5>
//                 {examModeName.map((mode, index) => (
//                   <button key={index} className={classes.infoButton}>
//                     {mode}
//                   </button>
//                 ))}
//               </div>
//               <div className={classes.description}>
//                 <h5>Product Description</h5>
//                 <div
//                   className={classes.product_discription_div}
//                   dangerouslySetInnerHTML={{ __html: product.description1[0] }}
//                 />
//               </div>
//             </div>
//           )}
//         </div>
//         <div className={classes.full_card}>
//           <div className={classes.card}>
//             <div className={classes.card_heading}>
//               <h2>{product.Product_title}</h2>
//             </div>
//             <div>
//               <img
//                 src={product.imgUrl[0]}
//                 className={classes.product_img}
//                 alt="Product"
//               />
//             </div>
//             <div>
//               <p>Validity: {product.product_validation_period} days</p>
//               <p>
//                 Price: <strong>{discountedPrice}</strong> {"  "} {" "}
//                 <strike>{product.product_max_price}</strike>
//               </p>
//             </div>
//             <div className={classes.redeemSection}>
//               <h5
//                 style={{
//                   fontSize: "1.5rem",
//                   fontWeight: "bold",
//                   color: "#DAA520",
//                   textShadow: "1px 1px 2px #555",
//                   fontFamily: "'Poppins', sans-serif",
//                 }}
//               >
//                 Total Coins Earned: {totalCoins}
//                 <span style={{ marginLeft: "5px" }}>
//                   <svg
//                     xmlns="http://www.w3.org/2000/svg"
//                     viewBox="0 0 24 24"
//                     fill="gold"
//                     width="20px"
//                     height="20px"
//                   >
//                     <circle cx="12" cy="12" r="10" />
//                     <text
//                       x="50%"
//                       y="55%"
//                       dominantBaseline="middle"
//                       textAnchor="middle"
//                       fontSize="10"
//                       fill="black"
//                       fontWeight="bold"
//                     >
//                       $
//                     </text>
//                   </svg>
//                 </span>
//               </h5>
              
//               <div>
//               <input
//   type="number"
//   className={classes.redeemInput}
//   value={redeemCoins || ""}
//   onChange={(e) => setRedeemCoins(Number(e.target.value) || 0)}
//   placeholder="Coins to redeem"
//   onWheel={(e) => e.target.blur()}
// />
// <button
//   className={classes.redeemButton}
//   onClick={handleRedeemCoins}
//   disabled={redeemCoins <= 0 || redeemCoins > totalCoins || redeemCoins > discountedPrice}
// >
//   Redeem Coins
// </button>
//               </div>
//               {showMessage && (
//                 <div className={classes.celebrationMessage}>
//                   🎉 Congrats! You have saved ₹{savedAmount}! 🎉
//                 </div>
//               )}
//             </div>
//             <CashFreeButton
//               productId={product.id}
//               user={user}
//               buttonText="Buy Now"
//               className={classes.buyNowBtn}
//               redeemcoins={savedAmount}
//             />
//           </div>
//         </div>
//       </div>
//     </Layout>
//   );
// }

// export default IndividualExamTestPassBuy;


import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import CashFreeButton from "./CashFreeButton";
import ProductHeader from "./ProductHeader"; // Import the new component
import classes from "./IndividualExamTestPassBuy.module.css"; // Import CSS module
import { useDispatch, useSelector } from "react-redux";
import { useAuthContext } from "../hooks/useAuthContext";
import Layout from "./Layout"; //
import { useCookies } from "react-cookie";

/**
 * Component for handling the purchase of an individual exam test pass.
 * This component integrates user authentication, Redux state management,
 * and cookies for session management.
 */

function IndividualExamTestPassBuy() {
  const { token, dispatch: authDispatch } = useAuthContext();
  const reduxDispatch = useDispatch();
  const user = useSelector((state) => state.userProfile);
  const navigate = useNavigate();

  const { product_id } = useParams(); // Get product_id from route params
  const [product, setProduct] = useState(null);
  const [examName, setExamName] = useState([]);
  const [examPostName, setExamPostName] = useState([]);
  const [examModeName, setExamModeName] = useState([]);
  const [loading, setLoading] = useState(true); // Add loading state
  const [cookies] = useCookies(["token", "email_id"]);
  const [totalCoins, setTotalCoins] = useState(0);
  const [redeemCoins, setRedeemCoins] = useState(0);
  const [savedAmount, setSavedAmount] = useState(0);
  const [showMessage, setShowMessage] = useState(false);
  const [discountedPrice, setDiscountedPrice] = useState(0);


  /**
 * Redirects the user to the purchase page for the SSC TCS Test Pass.
 * This function is triggered when the user decides to buy the product.
 */

  const handleBuyProduct = () => {
    navigate('/buy/ssc-tcs-test-pass');
  };

  /**
 * Handles the redemption of user coins for a discount.
 * This function ensures that the user has sufficient coins and that 
 * the redeemable amount does not exceed the discounted price.
 * 
 * - If valid, it deducts the redeemed coins from the total available coins.
 * - It also updates the saved amount with the redeemed coins.
 */

  const handleRedeemCoins = () => {
    if (redeemCoins <= totalCoins && redeemCoins >= 0 && discountedPrice >= redeemCoins) {
      setTotalCoins((prevTotal) => prevTotal - redeemCoins); // Deduct redeemed coins from total coins
      setSavedAmount((prevSaved) => prevSaved + redeemCoins); // Add redeemed coins to saved amount
      setDiscountedPrice((prevPrice) => prevPrice - redeemCoins); // Update discounted price
      setShowMessage(true); // Show the celebration message
      setRedeemCoins('');
      // Hide the message after 3 seconds
      setTimeout(() => {
        setShowMessage(false);
      }, 3000);
    } else {
      alert("Invalid redeem amount. Please enter a valid number of coins.");
    }
  };
  

  useEffect(() => {

    /**
 * Fetches the number of coins available for the logged-in user.
 * This function calls an API endpoint using the user's ID and updates
 * the state with the retrieved coin balance.
 */
    const fetchCoins = async () => {
      try {
        const response = await fetch(
          `https://auth.ssccglpinnacle.com/api/coins/${user?._id}`,
          {
            headers: {
              Authorization: `Bearer ${cookies.token}`,
            },
          }
        );

        if (!response.ok) {
          throw new Error("Failed to fetch coin data");
        }

        const result = await response.json();
        const coins =
          result.data?.reduce((sum, item) => sum + (item.coins || 0), 0) || 0;
        setTotalCoins(coins);
      } catch (error) {
        console.error("Error fetching coins:", error.message);
      }
    };

    if (user?._id) {
      fetchCoins();
    }
  }, [user, cookies.token]);

  useEffect(() => {

    /**
 * Fetches product details from the API and updates the state.
 * This function is called inside a `useEffect` hook to load product data
 * when the component mounts.
 */

    const fetchProduct = async () => {
      setLoading(true);
      try {
        const response = await fetch(
          `${process.env.REACT_APP_PINNACLE_BASE_URL}/individualexamtestpassbuy/${product_id}`
        );

        if (!response.ok) {
          throw new Error(`Error fetching product: ${response.statusText}`);
        }

        const data = await response.json();

        if (data.data && data.data.length > 0) {
          setProduct(data.data[0]);
          setDiscountedPrice(data.data[0].product_price); // Set initial discounted price
        } else {
          setProduct(null);
        }
        setExamName(data.exam_name_list);
        setExamPostName(data.exam_post_names_list);
        setExamModeName(data.exam_mode_list);
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };

    fetchProduct();
  }, [product_id]);

  if (loading) {
    return <div>Loading...</div>;
  }

  return (
    <Layout>
      <div className={classes.container}>
        <div className={classes.header}>
          <ProductHeader
            title="Pinnacle SSC TCS Test Pass"
            handleBuyProduct={handleBuyProduct}
            price="499"
            offer="Festival offer"
          />
          <div className={classes.product_title_div}>
            <h1 className={classes.product_title}>{product.Product_title}</h1>
          </div>
          <p className={classes.offer}>
            Special offer till 11:59 PM today Rs {discountedPrice}/-
          </p>
        </div>
        <div className={classes.content}>
          {product.description && product.description.length > 0 && (
            <div className={classes.descriptionSection}>
              <div className={classes.buttonSection}>
                <h5>Exam:</h5>
                {examName.map((exam, index) => (
                  <button key={index} className={classes.infoButton}>
                    {exam}
                  </button>
                ))}
              </div>
              <div className={classes.buttonSection}>
                <h5>Exam Included:</h5>
                {examPostName.map((post, index) => (
                  <button key={index} className={classes.infoButton}>
                    {post}
                  </button>
                ))}
              </div>
              <div className={classes.buttonSection}>
                <h5>Exam Modes:</h5>
                {examModeName.map((mode, index) => (
                  <button key={index} className={classes.infoButton}>
                    {mode}
                  </button>
                ))}
              </div>
              <div className={classes.description}>
                <h5>Product Description</h5>
                <div
                  className={classes.product_discription_div}
                  dangerouslySetInnerHTML={{ __html: product.description1[0] }}
                />
              </div>
            </div>
          )}
        </div>
        <div className={classes.full_card}>
          <div className={classes.card}>
            <div className={classes.card_heading}>
              <h2>{product.Product_title}</h2>
            </div>
            <div>
              <img
                src={product.imgUrl[0]}
                className={classes.product_img}
                alt="Product"
              />
            </div>
            <div>
              <p>Validity: {product.product_validation_period} days</p>
              <p>
                Price: <strong>{discountedPrice}</strong> {"  "} {" "}
                <strike>{product.product_max_price}</strike>
              </p>
            </div>
            <div className={classes.redeemSection}>
  {user?._id ? (
    <>
      <h5
        style={{
          fontSize: "1.5rem",
          fontWeight: "bold",
          color: "#DAA520",
          textShadow: "1px 1px 2px #555",
          fontFamily: "'Poppins', sans-serif",
        }}
      >
        Total Coins Earned: {totalCoins}
        <span style={{ marginLeft: "5px" }}>
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill="gold"
            width="20px"
            height="20px"
          >
            <circle cx="12" cy="12" r="10" />
            <text
              x="50%"
              y="55%"
              dominantBaseline="middle"
              textAnchor="middle"
              fontSize="10"
              fill="black"
              fontWeight="bold"
            >
              $
            </text>
          </svg>
        </span>
      </h5>
      {totalCoins === 0 && (
        <p
          style={{
            color: "#FF6347",
            fontSize: "1rem",
            fontWeight: "bold",
            marginTop: "10px",
          }}
        >
          Scan the pinnacle book to earn coins
        </p>
      )}
      <div>
        <input
          type="number"
          className={classes.redeemInput}
          value={redeemCoins || ""}
          onChange={(e) => setRedeemCoins(Number(e.target.value) || 0)}
          placeholder="Coins to redeem"
          onWheel={(e) => e.target.blur()}
        />
        <button
          className={classes.redeemButton}
          onClick={handleRedeemCoins}
          disabled={
            redeemCoins <= 0 ||
            redeemCoins > totalCoins ||
            redeemCoins > discountedPrice
          }
        >
          Redeem Coins
        </button>
      </div>
      {showMessage && (
        <div className={classes.celebrationMessage}>
          🎉 Congrats! You have saved ₹{savedAmount}! 🎉
        </div>
      )}
    </>
  ) : (
    <p
  className={classes.loginMessage}
  onClick={() => window.location.href = "https://testportal.ssccglpinnacle.com/login"}
  style={{ cursor: "pointer" }}
>
  Please log in to use coins.
</p>

  )}
</div>

            <CashFreeButton
              productId={product.id}
              user={user}
              buttonText="Buy Now"
              className={classes.buyNowBtn}
              redeemcoins={savedAmount}
            />
          </div>
        </div>
      </div>
    </Layout>
  );
}

export default IndividualExamTestPassBuy;
