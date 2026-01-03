import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import classes from "./Card.module.css";
import TestSeriesUnlockOverlay from "./TestSeriesUnlockOverlay";
import check from "../images/check.png";
// import axios from "axios";

const Card = ({ passdata, productData }) => {
  
  
  // const [individualTestPass, setIndividualTestPass] = useState(null);
  // const [testPassExamValue, setTestPassExamValue] = useState();
  const [isModelOpen, setIsModelOpen] = useState(false);

  const navigate = useNavigate();

  // const handleJoinTestPassChange = (examid) => {
  //   // setTestPassExamValue(examid);
  //   // navigate(`/individualexamtestpasssection/${examid}`);
  //   setIsModelOpen(!isModelOpen);
  // };

  // Ensure productData is an array even if it's null or undefined
  const isPurchased = (productData || []).some(
    (product) => parseInt(product.product_id) === passdata.id
  );

  const generateSlug = (text) => {
    return text
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9\s-]/g, "") // Remove special characters
      .replace(/\s+/g, "-"); // Replace spaces with hyphens
  };

  const handleJoinTestPassChange = (product) => {
    
    const product_id = product.id;
    const slug = product.slug;
    window.clevertap.event.push("Product Purchased", {
      ProductID: product_id, // Unique ID for the product
      ProductTitle: passdata.Product_title, // Name of the product
      ProductPrice: passdata.product_price, // Actual price paid
      MaxPrice: passdata.product_max_price, // Original price (before discounts)
      TotalTestsIncluded: passdata.totalTests, // Number of tests included
      PurchaseDate: new Date().toISOString(), // Purchase date
    });
    // setIsModelOpen(!isModelOpen);
    navigate(`/buy/${slug}`);
  };


  const handleShowMoreTestChange = (productData) => {
    const slug = productData.slug;
    const examName = generateSlug(productData.examName);
    
    navigate(`/${examName}/${slug}`);
    // navigate(`/test-product/${product_id}`);
  };
  
  // const handleShowMoreTestChange = (product_id) => {
  //   
  //   navigate(`/individualexamtestpasssection/${product_id}`);
  // };

  return (
    <>
      <div className={classes.container}>
        {/* {isModelOpen && (
          <TestSeriesUnlockOverlay
            passData={passdata}
            handleModelChange={handleJoinTestPassChange}
          />
        )} */}

        <div className={classes.full_card_div}>
          <div className={classes.heading_section}>
            <h4 className={classes.describe_category}>
              {passdata && passdata.Product_title}
            </h4>
          </div>
          <div className={classes.card_description_section}>
            <h5>Features</h5>
            <div className={classes.individual_unorder_list}>
              <ul className={classes.basic_list_item}>
                <li style={{ display: "flex", gap: "1rem" }}>
                  <img src={check} />
                  Included Test :{passdata.totalTests}{" "}
                </li>
                {passdata.description.map((item, index) => (
                  <li key={index} style={{ display: "flex", gap: "1rem" }}>
                    <img src={check} alt="check" />
                    {item}
                  </li>
                ))}

                {/* <li style={{ display: "flex", gap: "1rem" }}>
                  {" "}
                  <img src={check} />
                  Full Mock Test based on Latest Pattern
                </li>
                <li style={{ display: "flex", gap: "1rem" }}>
                  {" "}
                  <img src={check} />
                  sectional based on different level{" "}
                </li>
                <li style={{ display: "flex", gap: "1rem" }}>
                  {" "}
                  <img src={check} />
                  chapterwise based on weightage
                </li>
                <li style={{ display: "flex", gap: "1rem" }}>
                  {" "}
                  <img src={check} />
                  Previous Year Included
                </li> */}
              </ul>
            </div>

            <div className={classes.footer_sub_section}>
              <p>
                Price :
                <span className={classes.card_price_p}>
                  ₹ {passdata.product_max_price}
                </span>
              </p>
              <p> ₹ {passdata.product_price}</p>{" "}
              {/* use coupon code for extra discount...<b>Apply code</b> */}
            </div>

            <div className={classes.card_footer_section}>
              <div className={classes.card_btn_div}>
                <button
                  className={classes.show_more_btn}
                  onClick={() => handleShowMoreTestChange(passdata)}
                >
                  show more
                </button>
                {/* <button
                  className={classes.buy_now_section}
                  // onClick={() => handleJoinTestPassChange(passdata.exam_id)}
                  onClick={() => handleJoinTestPassChange(passdata.id)}
                >
                  buy now
                </button> */}
                {isPurchased ? (
                  <p className={classes.purchased_text}>Purchased</p>
                ) : (
                  <button
                    className={classes.buy_now_section}
                    onClick={() => handleJoinTestPassChange(passdata)}
                  >
                    Buy Now
                  </button>
                )}
              </div>
              <div className={classes.price_sub_section}>
                <label className={classes.strike_through_section}>
                  {/* {passdata && passdata.max_price} */}
                </label>
                {/* <label>{passdata && passdata.price}</label> */}
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default Card;
