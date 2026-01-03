// import React, { useState, useEffect } from "react";
// import axios from "axios";
// import "./OfferCarousel.css";
// import { useNavigate } from "react-router-dom";

// const OfferCarousel = () => {
//   const [content, setContent] = useState([]);
//   const [currentIndex, setCurrentIndex] = useState(0);
//   const navigate = useNavigate();

//   useEffect(() => {
//     const fetchOffers = async () => {
//       try {
//         const response = await axios.get(process.env.REACT_APP_PINNACLE_BASE_URL + "/api/v1/products/offers");
//         setContent(response.data); // Update state with the fetched data
//         
//       } catch (error) {
//         console.error("Error fetching offers:", error);
//       }
//     };

//     // Call the async function
//     fetchOffers();
//   }, []);

//   // useEffect(() => {
//   //   if (content.length > 0){
//   //   const interval = setInterval(() => {
//   //     setCurrentIndex((prevIndex) => (prevIndex + 1) % content.length);
//   //   }, 5000); // Change slide every 5 seconds

//   //   // Cleanup interval on component unmount
//   //   // return () => clearInterval(interval);
//   // }, []);

//   useEffect(() => {
//     if (content.length > 0) {
//       const interval = setInterval(() => {
//         setCurrentIndex((prevIndex) => (prevIndex + 1) % content.length);
//       }, 5000);
//       return () => clearInterval(interval);
//     }
//   }, [content.length]);

//   const nextSlide = () => {
//     setCurrentIndex((prevIndex) => (prevIndex + 1) % content.length);
//   };

//   const prevSlide = () => {
//     setCurrentIndex((prevIndex) =>
//       prevIndex === 0 ? content.length - 1 : prevIndex - 1
//     );
//   };

//   // const handleImageClick = () => {
//   //   window.location.href =
//   //     "https://testportal.ssccglpinnacle.com/individualexamtestpassbuy/121";
//   // };

//   // const handleImageClick = () => {
//   //   // const selectedProductId = content[currentIndex].productId; 
//   //   window.location.href = "https://testportal.ssccglpinnacle.com/individualexamtestpassbuy/121";
//   // };

//   const handleShowMoreTestChange = (product) => {
//     const id = product.productsId.id
//     
//     navigate(`/individualexamtestpassbuy/${id}`);
//   };

//   console.log("content",content   )

//   if (content.length === 0) return <p></p>;

//   return (
//     <div className="carousel">
//       <div className="carousel-content" >
//       {content.length > 0 && content[currentIndex] && (
//         <div className="carousel-slide" onClick={() => handleShowMoreTestChange(content[currentIndex])} >  
//           <div className="title_div">
//             <h2>{content[currentIndex].title}</h2>
//             <p>{content[currentIndex].productsId.Product_title}</p>
//             {/* <p className="sub_title">SSC CGL tier 1, SSC CGL tier 2, SSC CPO Tier 1, SSC CPO Tier 2</p> */}
//             <p className="sub_title">{content[currentIndex].description1}</p>
//             {/* <p className="sub_title">SSC CPO Tier 1, SSC CPO Tier 2</p> */}
//             {/* <p className="sub_title">SSC CHSL Tier 1, SSC CGL Tier 2, SSC GD , Selection Post And Other SSC Exams</p> */}
//             {/* <p className="sub_title">Section 2 tests : 100, computer tests : 100, PYP New tests : 5, PYP old tests : 19</p> */}
//             {/* <p className="sub_title">SSC GD , Selection Post </p> */}
//             {/* <p className="sub_title">And Other SSC Exams</p> */}
//           </div>
//           <div className="price_div">
//             <p className="total_test_no">{content[currentIndex].tests}</p>
//             <div className="carousel-pricing">
//               <p className="price">{content[currentIndex].productsId.product_price}</p>
//               <p className="original-price">
//                 {content[currentIndex].productsId.product_max_price}
//               </p>
//             </div>
//           </div>
//           <div className="offer_div">
//             <p className="offer-title">Offer ending</p>
//             <p className="offer-today">today at</p>
//             <p className="offer-time">{content[currentIndex].offerTime}</p>
//           </div>
//         </div>)}
//       </div>
//       <button className="carousel-prev" onClick={prevSlide}>
//         &#8249;
//       </button>
//       <button className="carousel-next" onClick={nextSlide}>
//         &#8250;
//       </button>
//       <div className="carousel-dots">
//         {content.map((_, index) => (
//           <span
//             key={index}
//             className={`dot ${index === currentIndex ? "active" : ""}`}
//             onClick={() => setCurrentIndex(index)}
//           ></span>
//         ))}
//       </div>
//     </div>
//   );
// };

// export default OfferCarousel;


import React, { useState, useEffect } from "react";
import axios from "axios";
import "./OfferCarousel.css";
import { useNavigate } from "react-router-dom";

/**
 * OfferCarousel Component - Displays a carousel for product offers.
 * This component fetches, stores, and navigates through product offers using React state.
 * It allows users to cycle through offers and interact with them.
 */
const OfferCarousel = () => {
  const [content, setContent] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const navigate = useNavigate();

  useEffect(() => {
    /**
 * Fetches the latest product offers from the API.
 * This function makes an asynchronous GET request to retrieve offer data.
 * It uses Axios to fetch data from the backend and updates the state accordingly.
 */
    const fetchOffers = async () => {
      try {
        const response = await axios.get(
          // process.env.REACT_APP_PINNACLE_BASE_URL + "/api/v1/products/offers"
          `${process.env.REACT_APP_PINNACLE_BASE_URL}/api/v1/products/offers`
        );
        setContent(response.data);
        
      } catch (error) {
        console.error("Error fetching offers:", error);
      }
    };

    fetchOffers();
  }, []);

  /**
 * Fetches a list of product offers from the API.
 * This function makes an asynchronous GET request to retrieve offer details.
 * It fetches data from the API endpoint and handles potential errors gracefully.
 */
  useEffect(() => {
    if (content.length > 0) {
      const interval = setInterval(() => {
        setCurrentIndex((prevIndex) => (prevIndex + 1) % content.length);
      }, 5000);
      return () => clearInterval(interval);
    }
  }, [content.length]);
/**
 * Moves the carousel to the next slide.
 * This function updates the `currentIndex` state by incrementing the index.
 * If the current index reaches the last slide, it loops back to the first slide.
 */
  const nextSlide = () => {
    setCurrentIndex((prevIndex) => (prevIndex + 1) % content.length);
  };
  /**
 * Moves the carousel to the previous slide.
 * This function updates the `currentIndex` state by decrementing the index.
 * If the current index is at the first slide (`0`), it loops back to the last slide.
 */
  const prevSlide = () => {
    setCurrentIndex((prevIndex) =>
      prevIndex === 0 ? content.length - 1 : prevIndex - 1
    );
  };
  /**
 * Handles the "Show More" functionality for a given product.
 *
 * This function checks if the product has a valid `productsId` and, if present, 
 * extracts its `slug` for further processing (e.g., navigation, fetching more details).
 *
 * @param {Object} product - The product object.
 * @param {Object} product.productsId - The nested product identifier.
 * @param {string} product.productsId.id - The unique product ID.
 * @param {string} product.productsId.slug - The slug of the product.
 */
  const handleShowMoreTestChange = (product) => {
    if (product.productsId?.id) {
      const productId = product.productsId.slug;
      
      // navigate(`/individualexamtestpassbuy/${productId}`);
      navigate(`/buy/${productId}`);
    } else {
      console.error("Product ID not found");
    }
  };

  if (content.length === 0) return <p>Loading offers...</p>;

  return (
    <div className="carousel">
      <div
        className="carousel-content"
        onClick={() => handleShowMoreTestChange(content[currentIndex])}
      >
        {content.length > 0 && content[currentIndex] && (
          <div className="carousel-slide">
            <div className="title_div">
              <h2>{content[currentIndex].title}</h2>
              <p>{content[currentIndex].productsId?.Product_title || "N/A"}</p>
              <p className="sub_title">
                {content[currentIndex]?.description1 || "Additional details"}
              </p>
            </div>
            <div className="price_div">
              <p className="total_test_no">{content[currentIndex].tests}</p>
              <div className="carousel-pricing">
                <p className="price">
                  {content[currentIndex].productsId?.product_price || "N/A"}
                </p>
                <p className="original-price">
                  {content[currentIndex].productsId?.product_max_price || "N/A"}
                </p>
              </div>
            </div>
            <div className="offer_div">
              <p className="offer-title">Offer ending</p>
              <p className="offer-today">today at</p>
              <p className="offer-time">
                {content[currentIndex]?.offerTime || "N/A"}
              </p>
            </div>
          </div>
        )}
      </div>
      <button className="carousel-prev" onClick={prevSlide}>
        &#8249;
      </button>
      <button className="carousel-next" onClick={nextSlide}>
        &#8250;
      </button>
      <div className="carousel-dots">
        {content.map((_, index) => (
          <span
            key={index}
            className={`dot ${index === currentIndex ? "active" : ""}`}
            onClick={() => setCurrentIndex(index)}
          />
        ))}
      </div>
    </div>
  );
};

export default OfferCarousel;


