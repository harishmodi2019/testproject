import React, { useState } from "react";
import Layout from "./Layout";
import classes from "./ExamBaseOnGraduationLevel.module.css";
import { Box } from "@mui/material";

const TestPassCard = ({
  testPass,
  sliderValue,
  handleSliderChange,
  valueText,
  marks,
  payMe,
}) => {
  return (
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
    </div>
  );
};

const ExamBaseOnGraduationLevel = () => {
  const [sliderValue, setSliderValue] = useState(20);

  const testPassData = [
    { _id: "1", name: "SSC CGL", exam: "SSC", src: "https://ssccglpinnacle.com/admin/drag/uploads/mts_27_set_hindi.png" },
    { _id: "2", name: "SSC CPO", exam: "SSC", src: "https://ssccglpinnacle.com/admin/drag/uploads/mts_27_set_hindi.png" },
    { _id: "3", name: "SSC RRB NTPC", exam: "SSC", src: "https://ssccglpinnacle.com/admin/drag/uploads/mts_27_set_hindi.png" },
    { _id: "1", name: "SSC JE", exam: "SSC", src: "https://ssccglpinnacle.com/admin/drag/uploads/mts_27_set_hindi.png" },
    { _id: "2", name: "UPSC CDS", exam: "SSC", src: "https://ssccglpinnacle.com/admin/drag/uploads/mts_27_set_hindi.png" },
    { _id: "3", name: "SSC FCI", exam: "SSC", src: "https://ssccglpinnacle.com/admin/drag/uploads/mts_27_set_hindi.png" },
    { _id: "1", name: "SSC GD", exam: "SSC", src: "https://ssccglpinnacle.com/admin/drag/uploads/mts_27_set_hindi.png" },
    { _id: "2", name: "SSC CHSL", exam: "SSC", src: "https://ssccglpinnacle.com/admin/drag/uploads/mts_27_set_hindi.png" },
    { _id: "3", name: "SSC MTS", exam: "SSC", src: "https://ssccglpinnacle.com/admin/drag/uploads/mts_27_set_hindi.png" },
    { _id: "1", name: "SSC GD", exam: "SSC", src: "https://ssccglpinnacle.com/admin/drag/uploads/mts_27_set_hindi.png" },
    { _id: "2", name: "SSC CHSL", exam: "SSC", src: "https://ssccglpinnacle.com/admin/drag/uploads/mts_27_set_hindi.png" },
    { _id: "3", name: "SSC MTS", exam: "SSC", src: "https://ssccglpinnacle.com/admin/drag/uploads/mts_27_set_hindi.png" },
  ];

  const sectionNames = ["Exam Base On Graduation level"];

  const valuetext = (value) => {
    return `${value}`;
  };

  // const marks = [
  //     { value: 0, label:'0'},
  //     { value: 0, label:'0'},
  //     ]

  return (
    <Layout>
      {sectionNames.map((section) => (
        <div className={classes.all_exam_tier2_div}>
          <div className={classes.heading_of_individual_sub_section}>
            <h1>{section}</h1>
          </div>
          <div className={classes.individual_card_section}>
            {testPassData.map((testPass) => (
              <TestPassCard
                key={testPass._id}
                testPass={testPass}
                sliderValue={sliderValue}
                valuetext={valuetext}
                // marks={marks}
                // payMe={payMe}
              />
            ))}
          </div>
        </div>
      ))}
    </Layout>
  );
};

export default ExamBaseOnGraduationLevel;
