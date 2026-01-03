import React from "react";
import classes from "./TierCard.module.css";

const TierCard = ({ data }) => {
  return (
    <div className={classes.TierCard1_container}>
      <div className={classes.TierCard1_heading_section}>
        <h4 className={classes.TierCard1_describe_category}>
          {data && data.test_series_name}
        </h4>
      </div>
      <div className={classes.TierCard1_card_description_section}>
        <h5>Features</h5>
        <div className={classes.TierCard1_individual_unorder_list}>
          <ul className={classes.TierCard1_basic_list_item}>
            <li>Mock Test based on latest pattern</li>
            <li>Previous year included pdf</li>
            <li>sectional based on different level </li>
            <li>chapterwise based on weightage</li>
          </ul>
        </div>
        <div className={classes.TierCard1_card_footer_section}>
          <div className={classes.TierCard1_card_btn_div}>
          <button className={classes.TierCard1_buy_now_section} 
            // onClick={() => handleJoinTestPassChange(passdata.exam_id)}
             >
            buy now
          </button>

          <button className={classes.TierCard1_show_more}>
            show more
          </button>
          </div>
          <div className={classes.TierCard1_price_sub_section}>
            {/* <label className={classes.strike_through_section}>
              {passdata && passdata.max_price} */}
            {/* </label> */}
            {/* <label>{passdata && passdata.price}</label> */}
          </div>
          <div className={classes.TierCard1_footer_sub_section}>
            <p>use coupon code for extra discount.... Apply code</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TierCard;
