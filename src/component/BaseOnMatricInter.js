import React, { useState } from 'react';
import classes from "./BaseOnMatricInder.module.css";
import Layout from './Layout';
// import Slider from "@mui/material/Slider";
import Box from "@mui/material/Box";

const TestPassCard = ({ testPass, sliderValue, handleSliderChange, valuetext, marks, payMe }) => {
    return(
        <div className={classes.testseries_testpass_div}>
            <div className={classes.book_img}>
            <img src={testPass.src} alt={testPass.name} />
            </div>
            <div className={classes.content_div}>
            <h4>{testPass.name}</h4>            
            {/* <p>Total Test : {testPass.number}</p> */}
            <p className={classes.price_para}>Price : {sliderValue}</p>
            {/* <p>Expire Period : {sliderValue} days</p> */}
            <Box sx={{ width: 300 }}>
                {/* <Slider
                    aria-label="Custom marks"
                    defaultValue={20}
                    value={sliderValue}
                    onChange={handleSliderChange}
                    getAriaValueText={valuetext}
                    step={10}
                    valueLabelDisplay="auto"
                    marks={marks}
                /> */}
            </Box>
            </div>
            {/* <button className={classes.testseries_buy_button}
                onClick={payMe}>
                Buy Now
            </button> */}

        </div>
    );
};

const BaseOnMatricInter = () => {
    const [sliderValue, setSliderValue] = useState(20);

    const testPassData = [
        {_id: "1", name: "SSC GD", exam: "SSC", src:"https://ssccglpinnacle.com/admin/drag/uploads/mts_27_set_hindi.png", number: "100"},
        {_id: "2", name: "SSC CHSL", exam: "SSC", src:"https://ssccglpinnacle.com/admin/drag/uploads/mts_27_set_hindi.png", number:"100"},
        {_id: "3", name: "SSC MTS", exam: "SSC", src:"https://ssccglpinnacle.com/admin/drag/uploads/mts_27_set_hindi.png", number:"100"},
        {_id: "4", name: "SSC Stenographer", exam: "SSC", src:"https://ssccglpinnacle.com/admin/drag/uploads/mts_27_set_hindi.png", number:"100"},
        {_id: "5", name: "RRB Group D", exam: "SSC", src:"https://ssccglpinnacle.com/admin/drag/uploads/mts_27_set_hindi.png", number:"100"},
        {_id: "6", name: "Delhi Police Constable", exam: "SSC", src:"https://ssccglpinnacle.com/admin/drag/uploads/mts_27_set_hindi.png", number:"100"},
        // {_id: "3", name: "SSC MTS", exam: "SSC", src:"https://ssccglpinnacle.com/admin/drag/uploads/mts_27_set_hindi.png", number:"100"},
        // {_id: "3", name: "SSC MTS", exam: "SSC", src:"https://ssccglpinnacle.com/admin/drag/uploads/mts_27_set_hindi.png", number:"100"},
        // {_id: "3", name: "SSC MTS", exam: "SSC", src:"https://ssccglpinnacle.com/admin/drag/uploads/mts_27_set_hindi.png", number:"100"},
    ];

    const sectionNames = [
        "BASE ON 10 / 10+2",
    ];

    // const handleSliderChange = (event, newValue) => {
    //     setSliderValue(newValue);
    // };

    const valuetext = (value) => {
        return `${value}`;
    };

    const marks = [
        { value: 0, label: '0'},
        { value: 20, label: '20'},
        { value: 40, label: '40'},
        { value: 60, label: '60'},
        { value: 80, label: '80'},
        { value: 100, label: '100'}
    ]

    const payMe = () => {
        alert("Proceed to payment");
    };

  return (
    <Layout>
        {sectionNames.map(section => (
            <div key={section} className={classes.all_exam_tier2_div}>
                <div className={classes.heading_of_individual_sub_section}>
                    <h1>{section}</h1>
                </div>
                <div className={classes.individual_card_section}>
                    {testPassData.map(testPass => (
                        <TestPassCard
                        key={testPass._id}
                        testPass={testPass}
                        sliderValue={sliderValue}
                        // handleSliderChange={handleSliderChange}
                        valuetext={valuetext}
                        marks={marks}
                        payMe={payMe}
                        />
                    ))}
                </div>
            </div>
        ))}
    </Layout>
  )
}

export default BaseOnMatricInter;
