const { TestSeriesName } = require("../models/TestSeriesName");
const { PaperCodeMasterTable } = require("../models/PaperCodeMasterTable");
const { SubjectMasterTable } = require("../models/SubjectMasterTable");
const { AnswerList } = require("../models/AnswerList");
const { AnswerListCgltier2 } = require("../models/AnswerListCgltier2");
const mongoose = require("mongoose");
const { FullTestTableCgltier2 } = require("../models/FullTestTableCgltier2");
const { FullTestTable } = require("../models/FullTestTable");
const {
  PreviousTestTableCgltier2,
} = require("../models/PreviousTestTableCgltier2");
const { PaperStatusTable } = require("../models/PaperStatusTable");
const {
  PaperCodeMasterTableCgltier2,
} = require("../models/PaperCodeMasterTableCgltier2");
const { StudentRegister } = require("../models/student-register");
const { RegisteredUser } = require("../models/RegisteredUser");
const {
  PaperStatusTableCgltier2,
} = require("../models/PaperStatusTableCgltier2");

// exports.index = async (req, res) => {
//   try {
//     const { paper_code, email_id, test_series_id, exam_mode_id } = req.body;

//     console.log(
//       `PAPER_CODE: ${paper_code}, email_id: ${email_id}, test_series_id: ${test_series_id}, exam_mode_id: ${exam_mode_id}`
//     );
//     let table;

//     if (exam_mode_id == 1) {
//       table = "full_test_table";
//     } else if (exam_mode_id == 2) {
//       table = "subject_test_table";
//     } else if (exam_mode_id == 3) {
//       table = "chapter_test_table";
//     } else {
//       table = "previous_test_table";
//     }

//     let subjectRangeObj = {};

//     const data = await mongoose
//       .model(table)
//       .find({ paper_code })
//       .sort({ paper_id: 1 });
//     // const data = await FullTestTable.find({ paper_code }).sort({ paper_id: 1 });

//     // Fetch user details
//     const resumedMock = await PaperStatusTable.findOne({ email_id, paper_code });
//     

//     if(!resumedMock){
//       const response = await Promise.all(
//         data.map(async (query) => {
//           const {
//             paper_id,
//             question_id,
//             subject_id,
//             marks: positive_marks,
//             minus_marking: negative_marks,
//             hindi_question,
//             option1: option1,
//             option2: option2,
//             option3: option3,
//             option4: option4,
//             hindi_option1,
//             hindi_option2,
//             hindi_option3,
//             hindi_option4,
//             eng_question,
//           } = query;

//           // Check if subject_id already exists in subjectRangeObj
//           if (!(subject_id in subjectRangeObj)) {
//             // If not, add it to subjectRangeObj with the current paper_id
//             subjectRangeObj[subject_id] = paper_id;
//           }

//           

//           // 

//           let answered_ques, answer, hrs, mins, secs;

//           answered_ques = 0;
//           answer = 0;
//           hrs = 0;
//           mins = 0;
//           secs = 1;

//           return {
//             qid: paper_id,
//             question_id,
//             subject_id,
//             question: eng_question,
//             option1,
//             option2,
//             option3,
//             option4,
//             hindi_question,
//             hindi_option1,
//             hindi_option2,
//             hindi_option3,
//             hindi_option4,
//             positive_marks,
//             negative_marks,
//             answered_ques,
//             hrs,
//             mins,
//             secs,
//             answer,
//           };
//         })
//       );
//           // 

//     const subjectData = [];

//     // Fetch all subject details once
//     const subjectDetails = await SubjectMasterTable.find({ });

//     // Iterate over subjectRangeObj and build subjectData array
//     for (const [key, value] of Object.entries(subjectRangeObj)) {

//       // Find the subject object directly
//       const subjectObj = subjectDetails.find(subject => subject.id === parseInt(key));

//       if (subjectObj) {
//         const subjectDataObj = {
//           sb_id: parseInt(key),
//           ppr_id: value,
//           subject_name: subjectObj.subject_name,
//         };
//         subjectData.push(subjectDataObj);
//       } else {
//         
//       }
//     }

//     const arrangedSubjectData = subjectData.sort((a, b) => a.ppr_id - b.ppr_id);

//     // 

//     const resp = [
//       {
//         subjects: arrangedSubjectData,
//         details: response,
//       },
//     ];

//     return res.json(resp);

//     }

//     const answerArray = await AnswerList.find({
//       paper_code,
//       email_id,
//       exam_mode_id,
//       test_series_id,
//     });

//     const response = await Promise.all(
//       data.map(async (query) => {
//         const {
//           paper_id,
//           question_id,
//           subject_id,
//           marks: positive_marks,
//           minus_marking: negative_marks,
//           hindi_question,
//           option1: option1,
//           option2: option2,
//           option3: option3,
//           option4: option4,
//           hindi_option1,
//           hindi_option2,
//           hindi_option3,
//           hindi_option4,
//           eng_question,
//         } = query;

//         // Check if subject_id already exists in subjectRangeObj
//         if (!(subject_id in subjectRangeObj)) {
//           // If not, add it to subjectRangeObj with the current paper_id
//           subjectRangeObj[subject_id] = paper_id;
//         }

//         

//         const answerData = answerArray.find((answer) => answer.question_no === paper_id);

//         // 

//         let answered_ques, answer, hrs, mins, secs;

//         if (answerData === null) {
//           answered_ques = 0;
//           answer = 0;
//           hrs = 0;
//           mins = 0;
//           secs = 1;
//         } else {
//           const ans_status = answerData.answer_status;
//           const answer_time = answerData.answer_time;
//           answer = answerData.answer;
//           const timesplit = answer_time.split(":");
//           hrs = timesplit[0];
//           mins = timesplit[1];
//           secs = timesplit[2];

//           if (ans_status == 1) {
//             answered_ques = 1;
//           } else if (ans_status == 2) {
//             answered_ques = 2;
//           } else if (ans_status == 3) {
//             answered_ques = 3;
//           } else if (ans_status == 4) {
//             answered_ques = 4;
//           } else {
//             answered_ques = 4;
//           }
//         }

//         return {
//           qid: paper_id,
//           question_id,
//           subject_id,
//           question: eng_question,
//           option1,
//           option2,
//           option3,
//           option4,
//           hindi_question,
//           hindi_option1,
//           hindi_option2,
//           hindi_option3,
//           hindi_option4,
//           positive_marks,
//           negative_marks,
//           answered_ques,
//           hrs,
//           mins,
//           secs,
//           answer,
//         };
//       })
//     );

//     // 

//     const subjectData = [];

//     // Fetch all subject details once
//     const subjectDetails = await SubjectMasterTable.find({ });

//     // Iterate over subjectRangeObj and build subjectData array
//     for (const [key, value] of Object.entries(subjectRangeObj)) {

//       // Find the subject object directly
//       const subjectObj = subjectDetails.find(subject => subject.id === parseInt(key));

//       if (subjectObj) {
//         const subjectDataObj = {
//           sb_id: parseInt(key),
//           ppr_id: value,
//           subject_name: subjectObj.subject_name,
//         };
//         subjectData.push(subjectDataObj);
//       } else {
//         
//       }
//     }

//     const arrangedSubjectData = subjectData.sort((a, b) => a.ppr_id - b.ppr_id);

//     // 

//     const resp = [
//       {
//         subjects: arrangedSubjectData,
//         details: response,
//       },
//     ];

//     res.json(resp);
//   } catch (error) {
//     console.error(error);
//     res.status(500).json({ error: "Internal Server Error" });
//   }
// };

exports.index = async (req, res) => {
  try {
    const { paper_code, email_id, test_series_id, exam_mode_id } = req.body;

    let table;
    let tier = 1;

    // Try to find paper code details in the first table
    let paper_details = await PaperCodeMasterTable.find({ paper_code });

    // If not found, check in the second table
    if (paper_details.length === 0) {
      paper_details = await PaperCodeMasterTableCgltier2.find({ paper_code });

      if (paper_details.length === 0) {
        return res
          .status(200)
          .json({ status: "Fail", message: "Invalid Paper Code", match: [] });
      }
      tier = 2;
      // 
      table = getTableForExamMode(paper_details[0].exam_mode_id, true);
    } else {
      // 
      table = getTableForExamMode(paper_details[0].exam_mode_id, false);
    }

    if (!table) {
      return res.status(200).json({
        status: "Fail",
        error: "Invalid exam mode ID",
        message: "Invalid exam mode ID",
      });
    }

    // 

    

    console.log(
      `PAPER_CODE: ${paper_code}, email_id: ${email_id}, test_series_id: ${test_series_id}, exam_mode_id: ${exam_mode_id}`
    );

    // let table;

    // switch (parseInt(exam_mode_id)) {
    //   case 1:
    //     table = "full_test_table";
    //     break;
    //   case 2:
    //     table = "subject_test_table";
    //     break;
    //   case 3:
    //     table = "chapter_test_table";
    //     break;
    //   default:
    //     table = "previous_test_table";
    // }
    // 

    const subjectRangeObj = {};

    // 

    // Fetch data from the specified table
    const data = await mongoose
      .model(table)
      .find({ paper_code })
      .sort({ paper_id: 1 });

    // 
    const statusTable =
      tier === 2 ? PaperStatusTableCgltier2 : PaperStatusTable;

    // Fetch user details to check if the test is resumed
    const resumedMock = await statusTable.findOne({
      email_id,
      paper_code,
    });

    // 
    if (!resumedMock) {
      // Process data if test is not resumed
      const response = await processTestData(data, subjectRangeObj);
      // 

      // 

      // Fetch and arrange subject data
      const arrangedSubjectData = await fetchAndArrangeSubjectData(
        subjectRangeObj
      );

      // 
      const resp = [{ subjects: arrangedSubjectData, details: response }];
      return res.json(resp);
    }

    // Fetch answers if the test is resumed
    const answerArray = await AnswerList.find({
      paper_code,
      email_id,
      exam_mode_id,
      test_series_id,
    });

    // Process data with answer details
    const response = await processTestDataWithAnswers(
      data,
      subjectRangeObj,
      answerArray
    );

    // Fetch and arrange subject data
    const arrangedSubjectData = await fetchAndArrangeSubjectData(
      subjectRangeObj
    );

    const resp = [{ subjects: arrangedSubjectData, details: response }];
    res.json(resp);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Internal Server Error" });
  }
};

// Function to process test data without answers
async function processTestData(data, subjectRangeObj) {
  return await Promise.all(
    data.map(async (query) => {
      const {
        paper_id,
        question_id,
        subject_id,
        marks: positive_marks,
        minus_marking: negative_marks,
        hindi_question,
        option1,
        option2,
        option3,
        option4,
        // hindi_option1,
        option1_hindi,
        option2_hindi,
        option3_hindi,
        option4_hindi,
        eng_question,
      } = query;

      // Update subjectRangeObj
      if (!(subject_id in subjectRangeObj)) {
        subjectRangeObj[subject_id] = paper_id;
      }

      return {
        qid: paper_id,
        question_id,
        subject_id,
        question: eng_question,
        option1,
        option2,
        option3,
        option4,
        hindi_question,
        option1_hindi,
        option2_hindi,
        option3_hindi,
        option4_hindi,
        positive_marks,
        negative_marks,
        answered_ques: 0,
        hrs: 0,
        mins: 0,
        secs: 1,
        answer: 0,
      };
    })
  );
}

// Function to process test data with answers
async function processTestDataWithAnswers(data, subjectRangeObj, answerArray) {
  return await Promise.all(
    data.map(async (query) => {
      const {
        paper_id,
        question_id,
        subject_id,
        marks: positive_marks,
        minus_marking: negative_marks,
        hindi_question,
        option1,
        option2,
        option3,
        option4,
        option1_hindi,
        option2_hindi,
        option3_hindi,
        option4_hindi,
        eng_question,
      } = query;

      // Update subjectRangeObj
      if (!(subject_id in subjectRangeObj)) {
        subjectRangeObj[subject_id] = paper_id;
      }

      // Find corresponding answer
      const answerData = answerArray.find(
        (answer) => answer.question_no === paper_id
      );

      let answered_ques, answer, hrs, mins, secs;

      if (!answerData) {
        answered_ques = 0;
        answer = 0;
        hrs = 0;
        mins = 0;
        secs = 1;
      } else {
        const { answer_status: ans_status, answer_time } = answerData;
        // 
        answer = answerData.answer;
        // [hrs, mins, secs] = answer_time?.split(":");
        [hrs = "00", mins = "00", secs = "01"] = answer_time?.split(":") ?? [];

        answered_ques = [1, 2, 3, 4].includes(ans_status) ? ans_status : 4;
      }

      return {
        qid: paper_id,
        question_id,
        subject_id,
        question: eng_question,
        option1,
        option2,
        option3,
        option4,
        hindi_question,
        option1_hindi,
        option2_hindi,
        option3_hindi,
        option4_hindi,
        positive_marks,
        negative_marks,
        answered_ques,
        hrs,
        mins,
        secs,
        answer,
      };
    })
  );
}

// Function to fetch and arrange subject data
async function fetchAndArrangeSubjectData(subjectRangeObj) {
  const subjectData = [];

  // Fetch all subject details once
  const subjectDetails = await SubjectMasterTable.find({});

  // Iterate over subjectRangeObj and build subjectData array
  for (const [key, value] of Object.entries(subjectRangeObj)) {
    // Find the subject object directly
    const subjectObj = subjectDetails.find(
      (subject) => subject.id === parseInt(key)
    );

    if (subjectObj) {
      subjectData.push({
        sb_id: parseInt(key),
        ppr_id: value,
        subject_name: subjectObj.subject_name,
      });
    } else {
      
    }
  }

  return subjectData.sort((a, b) => a.ppr_id - b.ppr_id);
}

// exports.index = async (req, res) => {
//   try {
//     const { paper_code, email_id, test_series_id, exam_mode_id } = req.body;

//     let table;

//     if (exam_mode_id == 1) {
//       table = "full_test_table";
//     } else if (exam_mode_id == 2) {
//       table = "subject_test_table";
//     } else if (exam_mode_id == 3) {
//       table = "chapter_test_table";
//     } else {
//       table = "previous_test_table";
//     }

//     let subjectRangeObj = {};

//     const data = await FullTestTable.find({ paper_code }).sort({ paper_id: 1 });

//     const response = await Promise.all(
//       data.map(async (query) => {
//         const {
//           paper_id,
//           question_id,
//           subject_id,
//           marks: positive_marks,
//           minus_marking: negative_marks,
//           hindi_question,
//           option1: option1,
//           option2: option2,
//           option3: option3,
//           option4: option4,
//           hindi_option1,
//           hindi_option2,
//           hindi_option3,
//           hindi_option4,
//           eng_question,
//         } = query;

//         // Check if subject_id already exists in subjectRangeObj
//         if (!(subject_id in subjectRangeObj)) {
//           // If not, add it to subjectRangeObj with the current paper_id
//           subjectRangeObj[subject_id] = paper_id;
//         }

//         const answerData = await AnswerList.findOne({
//           paper_code,
//           email_id,
//           exam_mode_id,
//           test_series_id,
//           question_no: paper_id,
//         });

//         let answered_ques, answer, hrs, mins, secs;

//         if (answerData === null) {
//           answered_ques = 0;
//           answer = 0;
//           hrs = 0;
//           mins = 0;
//           secs = 1;
//         } else {
//           const ans_status = answerData.answer_status;
//           const answer_time = answerData.answer_time;
//           answer = answerData.answer;
//           const timesplit = answer_time.split(":");
//           hrs = timesplit[0];
//           mins = timesplit[1];
//           secs = timesplit[2];

//           if (ans_status == 1) {
//             answered_ques = 1;
//           } else if (ans_status == 2) {
//             answered_ques = 2;
//           } else if (ans_status == 3) {
//             answered_ques = 3;
//           } else if (ans_status == 4) {
//             answered_ques = 4;
//           } else {
//             answered_ques = 4;
//           }
//         }

//         return {
//           qid: paper_id,
//           question_id,
//           subject_id,
//           question: eng_question,
//           option1,
//           option2,
//           option3,
//           option4,
//           hindi_question,
//           hindi_option1,
//           hindi_option2,
//           hindi_option3,
//           hindi_option4,
//           positive_marks,
//           negative_marks,
//           answered_ques,
//           hrs,
//           mins,
//           secs,
//           answer,
//         };
//       })
//     );

//     // Find subjects related to the paper_code
//     const subjects = await PaperCodeMasterTable.aggregate([
//       {
//         $match: {
//           paper_code,
//         },
//       },
//       {
//         $group: {
//           _id: "$subject_id",
//         },
//       },
//     ]);

//     
//     

//     const subjectData = await Promise.all(
//       subjects.map(async (subject) => {
//         const { _id: subject_id } = subject;
//         const subjectDetails = await SubjectMasterTable.findOne({
//           id: subject_id,
//         });

//         
//         // subjectRangeObj

//         
//         // if (subject_id === subject)
//         

//         return {
//           sb_id: subject_id,
//           // ppr_id: subjectDetails.paper_id,
//           ppr_id: subjectRangeObj[subject_id],
//           subject_name: subjectDetails.subject_name,
//         };
//       })
//     );

//     const arrangedSubjectData = subjectData.sort((a, b) => a.ppr_id - b.ppr_id);

//     
//     

//     const resp = [
//       {
//         subjects: arrangedSubjectData,
//         details: response,
//       },
//     ];

//     res.json(resp);
//   } catch (error) {
//     console.error(error);
//     res.status(500).json({ error: "Internal Server Error" });
//   }
// };

// exports.indexSection = async (req, res) => {
//   try {
//     const { paper_code, email_id } = req.body;
//     // 

//     const test_series_id = req.body.test_series_id;

//     const exam_mode_id = parseInt(req.body.exam_mode_id);
//     let table;

//     if (exam_mode_id == 1) {
//       
//       table = FullTestTableCgltier2;
//     } else if (exam_mode_id == 5) {
//       table = PreviousTestTableCgltier2;
//     }

//     const sb_data  =  await table.aggregate([
//       {$match:{paper_code}},
//       {
//         $group:{
//           _id:"$section",
//           paper_id:{$first:"$paper_id"}
//         }
//       },
//       {$sort:{paper_id:1}}

//     ]);

//     const ar =[];

//     for (const sb of sb_data) {
//       const sectionid = sb._id,
//       const section_name = `Section ${sectionid}`,
//       const ppr_id =sb.paper_id;

//       const section_data = await table.aggregate[(
//         {$match:{paper_code ,section:sectionid}},
//         {
//           $group:{
//             _id:'$subject_id'
//           }
//         }
//       )];

//       const sbid =section_data.map(secb=>{
//         return {subjb_id:`Subject ${secb._id}`};
//       });

//       ar.push({
//         section_id:sectionid,
//         section:section_name,
//         sb_id:sbid,
//         ppr_id
//       })
//     }

//     const question_data = await table.aggregate([
//       {$match:{paper_code}},
//       {
//         $project:{
//           paper_id:1,
//           question_id:1,
//           subject_id:1,
//           marks:1,
//           minus_marking:1,
//           eng_question:1,
//           option1:1,
//           option2:1,
//           option3:1,
//           option4:1,
//           hindi_question:1,
//           option1_hindi:1,
//           option2_hindi:1,
//           option3_hindi:1,
//           option4_hindi:1,
//           section:1
//         }
//       },
//       {$sort:{paper_id:1}}
//     ]);

//     const response =[];
//     for (const query of question_data) {
//       const {
//         paper_id,
//         question_id,
//         subject_id,
//         makrs:positive_marks,
//         minus_marking:negative_marks,
//         eng_question,
//         hindi_question,
//         option1,
//         option2,
//         option3,
//         option4,
//         option1_hindi:hindi_option1,
//         option2_hindi:hindi_option2,
//         option3_hindi:hindi_option3,
//         option4_hindi:hindi_option4,
//         section,

//       } = query;

//     // const data = await table.find({ paper_code }).sort({ paper_id: 1 });

//     // const response = await Promise.all(
//     //   data.map(async (query) => {
//     //     const {
//     //       paper_id,
//     //       question_id,
//     //       subject_id,
//     //       marks: positive_marks,
//     //       section,
//     //       minus_marking: negative_marks,
//     //       hindi_question,
//     //       option1,
//     //       option2,
//     //       option3,
//     //       option4,
//     //       hindi_option1,
//     //       hindi_option2,
//     //       hindi_option3,
//     //       hindi_option4,
//     //       eng_question,
//     //     } = query;

//         const answerData = await AnswerListCgltier2.findOne({
//           paper_code,
//           email_id,
//           exam_mode_id,
//           test_series_id,
//           question_no: paper_id,
//         });

//         let answered_ques, answer, hrs, mins, secs;

//         if (answerData === null) {
//           answered_ques = 0;
//           answer = 0;
//           hrs = 0;
//           mins = 0;
//           secs = 1;
//         } else {
//           const ans_status = answerData.answer_status;
//           const answer_time = answerData.answer_time;
//           answer = answerData.answer;
//           const timesplit = answer_time.split(":");
//           hrs = timesplit[0];
//           mins = timesplit[1];
//           secs = timesplit[2];

//           if (ans_status == 1) {
//             answered_ques = 1;
//           } else if (ans_status == 2) {
//             answered_ques = 2;
//           } else if (ans_status == 3) {
//             answered_ques = 3;
//           } else if (ans_status == 4) {
//             answered_ques = 4;
//           } else {
//             answered_ques = 4;
//           }
//         }

//         return {
//           qid: paper_id,
//           section,
//           question_id,
//           subject_id,
//           question: eng_question,
//           option1,
//           option2,
//           option3,
//           option4,
//           hindi_question,
//           hindi_option1,
//           hindi_option2,
//           hindi_option3,
//           hindi_option4,
//           positive_marks,
//           negative_marks,
//           answered_ques,
//           hrs,
//           mins,
//           secs,
//           answer,
//         };
//       })
//     }
//     );

//     const resp = [
//       {
//         subjects: ar,
//         details: response,
//       },
//     ];

//     res.json(resp);
//   } catch (error) {
//     console.error(error);
//     res.status(500).json({ error: "Internal Server Error" });
//   }
// };

exports.indexSection = async (req, res) => {
  try {
    const { paper_code, email_id } = req.body;
    const test_series_id = req.body.test_series_id;
    const exam_mode_id = parseInt(req.body.exam_mode_id);
    let table;

    // Selecting table based on exam_mode_id
    if (exam_mode_id === 1) {
      table = FullTestTableCgltier2;
    } else if (exam_mode_id === 5) {
      table = PreviousTestTableCgltier2;
    } else {
      return res.status(400).json({ error: "Invalid exam_mode_id" });
    }

    // Aggregation for section data
    const sb_data = await table.aggregate([
      { $match: { paper_code } },
      {
        $group: {
          _id: "$section",
          paper_id: { $first: "$paper_id" },
        },
      },
      { $sort: { paper_id: 1 } },
    ]);

    // 

    const ar = [];

    // Processing each section
    for (const sb of sb_data) {
      const sectionid = sb._id;
      const section_name = `Section ${sectionid}`;
      const ppr_id = sb.paper_id;

      // Aggregation for section data grouped by 'subject_id'
      const section_data = await table.aggregate([
        { $match: { paper_code, section: sectionid } },
        {
          $group: {
            _id: "$subject_id",
          },
        },
      ]);

      const sbid = section_data.map((secb) => {
        return { subjb_id: `Subject ${secb._id}` };
      });

      ar.push({
        section_id: sectionid,
        section: section_name,
        sb_id: sbid,
        ppr_id,
      });
    }

    // Aggregation for question data
    const question_data = await table.aggregate([
      { $match: { paper_code } },
      {
        $project: {
          paper_id: 1,
          question_id: 1,
          subject_id: 1,
          marks: 1,
          minus_marking: 1,
          eng_question: 1,
          option1: 1,
          option2: 1,
          option3: 1,
          option4: 1,
          hindi_question: 1,
          option1_hindi: 1,
          option2_hindi: 1,
          option3_hindi: 1,
          option4_hindi: 1,
          section: 1,
        },
      },
      { $sort: { paper_id: 1 } },
    ]);

    // Fetching all answers in one query to avoid multiple queries in the loop
    const answerDataList = await AnswerListCgltier2.find({
      paper_code,
      email_id,
      exam_mode_id,
      test_series_id,
    }).lean();

    // 

    const response = question_data.map((query) => {
      const {
        paper_id,
        question_id,
        subject_id,
        marks: positive_marks,
        minus_marking: negative_marks,
        eng_question,
        hindi_question,
        option1,
        option2,
        option3,
        option4,
        option1_hindi: hindi_option1,
        option2_hindi: hindi_option2,
        option3_hindi: hindi_option3,
        option4_hindi: hindi_option4,
        section,
      } = query;

      // 

      // Finding the answer for the current question
      const answerData =
        answerDataList.find((a) => a.question_no === paper_id) || null;

      let answered_ques = 0,
        answer = 0,
        hrs = 0,
        mins = 0,
        secs = 1;

      if (answerData) {
        const { answer_status, answer_time, answer: ans } = answerData;
        answer = ans;

        // 

        const timesplit = answer_time.split(":");
        hrs = parseInt(timesplit[0], 10);
        mins = parseInt(timesplit[1], 10);
        secs = parseInt(timesplit[2], 10);

        answered_ques = answer_status;
      }

      return {
        qid: paper_id,
        section,
        question_id,
        subject_id,
        question: eng_question,
        option1,
        option2,
        option3,
        option4,
        hindi_question,
        hindi_option1,
        hindi_option2,
        hindi_option3,
        hindi_option4,
        positive_marks,
        negative_marks,
        answered_ques,
        hrs,
        mins,
        secs,
        answer,
      };
    });

    const resp = [
      {
        subjects: ar,
        details: response,
      },
    ];

    res.json(resp);
  } catch (error) {
    console.error("Error:", error);
    res.status(500).json({ error: "Internal Server Error" });
  }
};

// exports.save_next = async (req, res) => {
//   try {
//     const {
//       paper_code,
//       email_id,
//       exam_mode_id,
//       test_series_id,
//       paper_id,
//       option,
//       answer_status,
//       SingleTm,
//       rTem,
//       subject,
//       CurrentPaperId,
//       SaveType,
//     } = req.body;

//     

//     //  paper_code = 3219,
//     //       paper_id = 78,
//     //       option = ,
//     //       answer_status = 1,
//     //       email_id = neerajit@ssccglpinnacle.com,
//     //       SingleTm = 00:06:01,
//     //       rTem = 15:53:09,
//     //       test_series_id = 2,
//     //       exam_mode_id = 1,
//     //       subject = 7,
//     //       CurrentPaperId = 79,
//     //       SaveType = nxt

//     // console.log(`
//     // paper_code = ${paper_code},
//     //   paper_id = ${paper_id},
//     //   option = ${option}  ${typeof option},
//     //   answer_status = ${answer_status} ${typeof answer_status},
//     //   email_id = ${email_id},
//     //   SingleTm = ${SingleTm},
//     //   rTem = ${rTem},
//     //   test_series_id = ${test_series_id},
//     //   exam_mode_id = ${exam_mode_id},
//     //   subject = ${subject},
//     //   CurrentPaperId = ${CurrentPaperId},
//     //   SaveType = ${SaveType}
//     //   `);

//     // Handle answer_status mapping
//     let mappedAnswerStatus;
//     if (answer_status === "1" && option !== "") {
//       mappedAnswerStatus = 1;
//     } else if (answer_status === "1" && option === "") {
//       mappedAnswerStatus = 2;
//     } else if (answer_status === "4" && option === "") {
//       mappedAnswerStatus = 3;
//     } else if (answer_status === "4" && option !== "") {
//       mappedAnswerStatus = 4;
//     } else if (answer_status === "5" && option === "") {
//       mappedAnswerStatus = 2;
//     } else if (answer_status === "5" && option !== "") {
//       mappedAnswerStatus = 1;
//     }

//     const ts = new Date().toISOString();
//     // 

//     const table =
//       exam_mode_id == 1
//         ? "full_test_table"
//         : exam_mode_id == 2
//         ? "subject_test_table"
//         : exam_mode_id == 3
//         ? "chapter_test_table"
//         : "previous_test_table";

//     const corrData = await mongoose
//       .model(table)
//       .findOne({ paper_code, paper_id })
//       .select("correct_answer");

//     // 
//     // 

//     // 
//     // 

//     const correct_answer = corrData.correct_answer;

//     const answerListModelData = {
//       email_id,
//       paper_code,
//       exam_mode_id,
//       test_series_id,
//       question_no: paper_id,
//       subject_id: subject,
//       answer: option,
//       correct_answer,
//       answer_status: mappedAnswerStatus,
//       answer_time: SingleTm,
//       time: ts,
//     };
//     

//     // const paperStatusTableData = {
//     //   email_id,
//     //   paper_code,
//     //   exam_mode_id,
//     //   test_series_id,
//     //   status: 0,
//     //   remaining_time: rTem,
//     //   pause_question: paper_id,
//     //   ts: ts,
//     // };

//     if (SaveType === "nxt") {
//       await AnswerList.updateOne(
//         {
//           email_id,
//           paper_code,
//           question_no: paper_id,
//           exam_mode_id,
//           test_series_id,
//         },
//         answerListModelData,
//         { upsert: true }
//       );
//     } else {
//       await AnswerList.updateOne(
//         {
//           email_id,
//           paper_code,
//           question_no: paper_id,
//           exam_mode_id,
//           test_series_id,
//         },
//         {
//           ...answerListModelData,
//           correct_answer,
//         },
//         { upsert: true }
//       );
//     }

//     existingPaperStatus = await PaperStatusTable.findOne({
//       email_id,
//       paper_code,
//       exam_mode_id,
//       test_series_id,
//     });

//     let paperStatusTableData;

//     if (existingPaperStatus) {
//       paperStatusTableData = {
//         email_id,
//         paper_code,
//         exam_mode_id,
//         test_series_id,
//         status: 0,
//         remaining_time: rTem,
//         pause_question: paper_id,
//         ts: ts,
//       };

//       await PaperStatusTable.updateOne(
//         {
//           email_id,
//           paper_code,
//           exam_mode_id,
//           test_series_id,
//         },
//         paperStatusTableData
//       );
//     } else {
//       const lastidObj = await PaperStatusTable.findOne().sort({ id: -1 });
//       const newId = lastidObj.id + 1;

//       paperStatusTableData = {
//         id: newId,
//         email_id,
//         paper_code,
//         exam_mode_id,
//         test_series_id,
//         status: 0,
//         remaining_time: rTem,
//         pause_question: paper_id,
//         ts: ts,
//       };

//       await PaperStatusTable.create(paperStatusTableData);
//     }

//     // await PaperStatusTable.updateOne(
//     //   {
//     //     email_id,
//     //     paper_code,
//     //     exam_mode_id,
//     //     test_series_id,
//     //   },
//     //   paperStatusTableData,
//     //   { upsert: true }
//     // );

//     const s_data_count = await mongoose.model(table).countDocuments({
//       paper_code,
//     });

//     let s_data;

//     if (paper_id === s_data_count) {
//       // 
//       s_data = await mongoose
//         .model(table)
//         .findOne({ paper_code, paper_id })
//         .select("subject_id");
//     } else {
//       // console.log(
//       //   "CHECKING else PAPERCODE AND PAPERID",
//       //   paper_id,
//       //   paper_code,
//       //   CurrentPaperId
//       // );
//       s_data = await mongoose
//         .model(table)
//         .findOne({ paper_code, paper_id: CurrentPaperId })
//         .select("subject_id");
//     }

//     // 
//     // 
//     // 
//     const sub_id = s_data.subject_id;

//     const answered_count = await AnswerList.countDocuments({
//       paper_code,
//       email_id,
//       exam_mode_id,
//       test_series_id,
//       answer_status: { $in: [1, 4] },
//     });

//     const notanswered_count = await AnswerList.countDocuments({
//       paper_code,
//       email_id,
//       exam_mode_id,
//       test_series_id,
//       answer_status: { $in: [2, 3] },
//     });

//     const marked_count = await AnswerList.countDocuments({
//       paper_code,
//       email_id,
//       exam_mode_id,
//       test_series_id,
//       answer_status: 3,
//     });

//     const marked_answered_count = await AnswerList.countDocuments({
//       paper_code,
//       email_id,
//       exam_mode_id,
//       test_series_id,
//       answer_status: 4,
//     });

//     const total_answered = await AnswerList.countDocuments({
//       paper_code,
//       email_id,
//       exam_mode_id,
//       test_series_id,
//     });

//     const paper_count = await PaperCodeMasterTable.findOne({
//       paper_code,
//       exam_mode_id,
//     });

//     const questions = paper_count.questions;
//     const not_visited = questions - total_answered;

//     const subject_sql = await SubjectMasterTable.findOne({ id: sub_id }).select(
//       "subject_name"
//     );

//     const subjectname = subject_sql.subject_name;

//     const answered_check = await AnswerList.findOne({
//       paper_code,
//       email_id,
//       exam_mode_id,
//       test_series_id,
//       question_no: CurrentPaperId,
//       // answer_status: { $in: [1, 4] },
//     });

//     // 

//     const choosed_answer = answered_check ? answered_check.answer : "";

//     const answere_status_check = await AnswerList.findOne({
//       paper_code,
//       email_id,
//       exam_mode_id,
//       test_series_id,
//       question_no: CurrentPaperId,
//     });

//     const answer_status_new = answere_status_check
//       ? answere_status_check.answer_status
//       : "2";

//     const response = {
//       sub_id,
//       answer_status: mappedAnswerStatus,
//       answer_status_new,
//       answered_count,
//       notanswered_count,
//       marked_count,
//       marked_answered_count,
//       not_visited,
//       // paper_ids: paper_id,
//       paper_ids: CurrentPaperId,
//       status: 1,
//       subjectname,
//       choosed_answer,
//     };

//     // console.log(`
//     // sub_id: ${sub_id},
//     // mappedAnswerStatus: ${mappedAnswerStatus},
//     // answer_status_new : ${answer_status_new},
//     // answered_count: ${answered_count},
//     // notanswered_count: ${notanswered_count},
//     // marked_count: ${marked_count},
//     // marked_answered_count: ${marked_answered_count},
//     // not_visited: ${not_visited},
//     // paper_ids: ${CurrentPaperId},
//     // status: 1,
//     // subjectname: ${subjectname},
//     // choosed_answer: ${choosed_answer}
//     // `);

//     res.json(response);
//   } catch (error) {
//     console.error(error);
//     res.status(500).json({ error: "Something went wrong" });
//   }
// };



exports.save_next = async (req, res) => {
  try {
    const {
      paper_code,
      email_id,
      exam_mode_id,
      test_series_id,
      paper_id,
      option,
      answer_status,
      SingleTm,
      rTem,
      subject,
      CurrentPaperId,
      SaveType,
    } = req.body;

    // 

    // Handle answer_status mapping
    let mappedAnswerStatus;
    if (answer_status === "1" && option !== "") {
      mappedAnswerStatus = 1;
    } else if (answer_status === "1" && option === "") {
      mappedAnswerStatus = 2;
    } else if (answer_status === "4" && option === "") {
      mappedAnswerStatus = 3;
    } else if (answer_status === "4" && option !== "") {
      mappedAnswerStatus = 4;
    } else if (answer_status === "5" && option === "") {
      mappedAnswerStatus = 2;
    } else if (answer_status === "5" && option !== "") {
      mappedAnswerStatus = 1;
    }

    const ts = new Date().toISOString();

    // Determine the table based on exam_mode_id
    const table =
      exam_mode_id == 1
        ? "full_test_table"
        : exam_mode_id == 2
        ? "subject_test_table"
        : exam_mode_id == 3
        ? "chapter_test_table"
        : "previous_test_table";

    // Fetch correct answer for the question
    const corrData = await mongoose
      .model(table)
      .findOne({ paper_code, paper_id })
      .select("correct_answer subject_id");

    if (!corrData) {
      return res.status(404).json({ error: "Correct answer not found." });
    }

    const correct_answer = corrData.correct_answer;
    const currentSubjectId = corrData.subject_id;

    const answerListModelData = {
      email_id,
      paper_code,
      exam_mode_id,
      test_series_id,
      question_no: paper_id,
      subject_id: currentSubjectId,
      answer: option,
      correct_answer,
      answer_status: mappedAnswerStatus,
      answer_time: SingleTm,
      time: ts,
    };

    

    // Update or insert the answer
    await AnswerList.updateOne(
      {
        email_id,
        paper_code,
        question_no: paper_id,
        exam_mode_id,
        test_series_id,
      },
      answerListModelData,
      { upsert: true }
    );

    // Fetch or create paper status
    let existingPaperStatus = await PaperStatusTable.findOne({
      email_id,
      paper_code,
      exam_mode_id,
      test_series_id,
    });

    if (!existingPaperStatus) {
      const lastidObj = await PaperStatusTable.findOne().sort({ id: -1 });
      const newId = lastidObj ? lastidObj.id + 1 : 1;

      await PaperStatusTable.create({
        id: newId,
        email_id,
        paper_code,
        exam_mode_id,
        test_series_id,
        status: 0,
        remaining_time: rTem,
        pause_question: paper_id,
        ts: ts,
      });
    } else {
      await PaperStatusTable.updateOne(
        {
          email_id,
          paper_code,
          exam_mode_id,
          test_series_id,
        },
        {
          status: 0,
          remaining_time: rTem,
          pause_question: paper_id,
          ts: ts,
        }
      );
    }

    // Transition to the next question and handle subject changes
    const s_data = await mongoose
      .model(table)
      .findOne({ paper_code, paper_id: CurrentPaperId })
      .select("subject_id");

    if (!s_data) {
      
      return res.json({
        status: 0,
        message: "No more questions available.",
      });
    }

    const nextSubjectId = s_data.subject_id;

    // Collect statistics
    const answered_count = await AnswerList.countDocuments({
      paper_code,
      email_id,
      exam_mode_id,
      test_series_id,
      answer_status: { $in: [1, 4] },
    });

    const notanswered_count = await AnswerList.countDocuments({
      paper_code,
      email_id,
      exam_mode_id,
      test_series_id,
      answer_status: { $in: [2, 3] },
    });

    const marked_count = await AnswerList.countDocuments({
      paper_code,
      email_id,
      exam_mode_id,
      test_series_id,
      answer_status: 3,
    });

    const marked_answered_count = await AnswerList.countDocuments({
      paper_code,
      email_id,
      exam_mode_id,
      test_series_id,
      answer_status: 4,
    });

    const total_answered = await AnswerList.countDocuments({
      paper_code,
      email_id,
      exam_mode_id,
      test_series_id,
    });

    const paper_count = await PaperCodeMasterTable.findOne({
      paper_code,
      exam_mode_id,
    });

    const questions = paper_count ? paper_count.questions : 0;
    const not_visited = questions - total_answered;

    const subject_sql = await SubjectMasterTable.findOne({ id: nextSubjectId }).select(
      "subject_name"
    );

    const subjectname = subject_sql ? subject_sql.subject_name : "";

    const answered_check = await AnswerList.findOne({
      paper_code,
      email_id,
      exam_mode_id,
      test_series_id,
      question_no: CurrentPaperId,
    });

    const choosed_answer = answered_check ? answered_check.answer : "";

    const answere_status_check = await AnswerList.findOne({
      paper_code,
      email_id,
      exam_mode_id,
      test_series_id,
      question_no: CurrentPaperId,
    });

    const answer_status_new = answere_status_check
      ? answere_status_check.answer_status
      : "2";

    const response = {
      sub_id: nextSubjectId,
      answer_status: mappedAnswerStatus,
      answer_status_new,
      answered_count,
      notanswered_count,
      marked_count,
      marked_answered_count,
      not_visited,
      paper_ids: CurrentPaperId,
      status: 1,
      subjectname,
      choosed_answer,
    };

    res.json(response);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Something went wrong" });
  }
};




exports.save_nextsection = async (req, res) => {
  try {
    const {
      paper_code,

      option,
      answer_status,
      email_id,
      SingleTm,
      rTem,
      test_series_id,

      section,
      CurrentPaperId,
      subject,
      SaveType,
    } = req.body;

    

    const paper_id = parseInt(req.body.paper_id);
    const exam_mode_id = parseInt(req.body.exam_mode_id);

    // 

    // Handle answer_status mapping
    let mappedAnswerStatus;
    if (answer_status === "1" && option !== "") {
      mappedAnswerStatus = 1;
    } else if (answer_status === "1" && option === "") {
      mappedAnswerStatus = 2;
    } else if (answer_status === "4" && option === "") {
      mappedAnswerStatus = 3;
    } else if (answer_status === "4" && option !== "") {
      mappedAnswerStatus = 4;
    } else if (answer_status === "5" && option === "") {
      mappedAnswerStatus = 2;
    } else if (answer_status === "5" && option !== "") {
      mappedAnswerStatus = 1;
    } else if (answer_status === "2") {
      mappedAnswerStatus = 2;
    }

    // 

    const ts = new Date().toISOString();

    const table =
      exam_mode_id === 5
        ? "previous_test_table_cgltier2"
        : "full_test_table_cgltier2";

    const corrData = await mongoose
      .model(table)
      .findOne({ paper_code, paper_id })
      .select("correct_answer");

    // 

    const correct_answer = corrData.correct_answer;

    const answerListModelSectionData = {
      email_id,
      paper_code,
      question_no: paper_id,
      exam_mode_id,
      test_series_id,
      section,
      subject_id: subject,
      answer: option,
      correct_answer,
      answer_status: mappedAnswerStatus,
      answer_time: SingleTm,
      time: ts,
    };

    if (SaveType === "nxt") {
      await AnswerListCgltier2.updateOne(
        {
          email_id,
          paper_code,
          question_no: paper_id,
          exam_mode_id,
          test_series_id,
        },
        answerListModelSectionData,
        { upsert: true }
      );
    } else {
      await AnswerListCgltier2.updateOne(
        {
          email_id,
          paper_code,
          question_no: paper_id,
          exam_mode_id,
          test_series_id,
        },
        {
          ...answerListModelSectionData,
          correct_answer,
        },
        { upsert: true }
      );
    }

    const existingPaperStatus = await PaperStatusTableCgltier2.findOne({
      email_id,
      paper_code,
      exam_mode_id,
      test_series_id,
      section,
    });

    let paperStatusTableData;

    if (existingPaperStatus) {
      // If entry exists, update it
      paperStatusTableData = {
        email_id,
        paper_code,
        exam_mode_id,
        test_series_id,
        section,
        // status: 0, // Assuming 0 means ongoing
        remaining_time: rTem,
        // pause_question: paper_id, // This can be the current question user is on
        ts: ts, // Current timestamp
      };

      if (existingPaperStatus.status !== 1) {
        paperStatusTableData.status = 0;
        paperStatusTableData.pause_question = paper_id;
      }
      await PaperStatusTableCgltier2.updateOne(
        {
          email_id,
          paper_code,
          exam_mode_id,
          test_series_id,
          section,
        },
        paperStatusTableData
      );
    } else {
      // If no entry exists, create a new one
      const lastIdObj = await PaperStatusTableCgltier2.findOne().sort({
        id: -1,
      });
      const newId = lastIdObj ? lastIdObj.id + 1 : 1;

      paperStatusTableData = {
        id: newId,
        email_id,
        paper_code,
        exam_mode_id,
        test_series_id,
        section,
        status: 0, // Ongoing status
        remaining_time: rTem,
        pause_question: paper_id,
        ts: ts, // Set current timestamp
      };

      await PaperStatusTableCgltier2.create(paperStatusTableData);
    }

    const s_data_count = await mongoose.model(table).countDocuments({
      paper_code,
    });

    // 

    let s_data;

    if (paper_id === s_data_count) {
      s_data = await mongoose
        .model(table)
        .findOne({ paper_code, paper_id })
        .select("subject_id");
    } else {
      s_data = await mongoose
        .model(table)
        .findOne({ paper_code, paper_id: CurrentPaperId })
        .select("subject_id")
        .lean();
    }

    
    // 

    const sub_id = s_data.subject_id;
    // 

    const answered_count = await AnswerListCgltier2.countDocuments({
      paper_code,
      section,
      email_id,
      exam_mode_id,
      test_series_id,
      answer_status: { $in: [1, 4] },
    });

    const notanswered_count = await AnswerListCgltier2.countDocuments({
      paper_code,
      section,
      email_id,
      exam_mode_id,
      test_series_id,
      answer_status: { $in: [2, 3] },
    });

    const marked_count = await AnswerListCgltier2.countDocuments({
      paper_code,
      section,
      email_id,
      exam_mode_id,
      test_series_id,
      answer_status: 3,
    });

    const marked_answered_count = await AnswerListCgltier2.countDocuments({
      paper_code,
      section,
      email_id,
      exam_mode_id,
      test_series_id,
      answer_status: 4,
    });

    const total_answered = await AnswerListCgltier2.countDocuments({
      paper_code,
      section,
      email_id,
      exam_mode_id,
      test_series_id,
    });

    const paper_count = await PaperCodeMasterTableCgltier2.findOne({
      paper_code,
      section,
      exam_mode_id,
    });

    const questions = paper_count.questions;

    const not_visited = questions - total_answered;

    // 

    const subject_sql = await SubjectMasterTable.findOne({ id: sub_id }).select(
      "subject_name"
    );

    // 
    const subjectname = subject_sql.subject_name;

    const answered_check = await AnswerListCgltier2.findOne({
      paper_code,
      section,
      email_id,
      exam_mode_id,
      test_series_id,
      question_no: CurrentPaperId,
      answer_status: { $in: [1, 4] },
    });

    const choosed_answer = answered_check ? answered_check.answer : "";

    const answere_status_check = await AnswerListCgltier2.findOne({
      paper_code,
      section,
      email_id,
      exam_mode_id,
      test_series_id,
      question_no: CurrentPaperId,
    });

    const answer_status_new = answere_status_check
      ? answere_status_check.answer_status
      : "2";

    const response = {
      sub_id,
      answer_status: mappedAnswerStatus,
      answer_status_new,
      answered_count,
      notanswered_count,
      marked_count,
      marked_answered_count,
      not_visited,
      paper_ids: paper_id,
      status: 1,
      subjectname,
      choosed_answer,
    };

    res.json(response);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Something went wrong" });
  }
};

exports.answerDetails = async (req, res) => {
  try {
    const { paper_code, email_id, exam_mode_id, test_series_id } = req.body;

    let table;
    let tier = 1;

    // Try to find paper code details in the first table
    let paper_details = await PaperCodeMasterTable.find({ paper_code });

    // If not found, check in the second table
    if (!paper_details.length === 0) {
      paper_details = await PaperCodeMasterTableCgltier2.find({ paper_code });

      if (!paper_details.length === 0) {
        return res
          .status(200)
          .json({ status: "Fail", message: "Invalid Paper Code", match: [] });
      }
      tier = 2;
      // 
      table = getTableForExamMode(paper_details[0].exam_mode_id, true);
    } else {
      // 
      table = getTableForExamMode(paper_details[0].exam_mode_id, false);
    }

    if (!table) {
      return res.status(200).json({
        status: "Fail",
        error: "Invalid exam mode ID",
        message: "Invalid exam mode ID",
      });
    }

    // 

    // 

    // let table;
    // if (exam_mode_id == 1) {
    //   table = "full_test_table";
    // } else if (exam_mode_id == 2) {
    //   table = "subject_test_table";
    // } else if (exam_mode_id == 3) {
    //   table = "chapter_test_table";
    // } else {
    //   table = "previous_test_table";
    // }

    const sb_query = await mongoose
      .model(table)
      .aggregate([
        { $match: { paper_code } },
        { $group: { _id: "$subject_id" } },
        { $sort: { _id: 1 } },
      ]);

    const response = [];

    for (const sb of sb_query) {
      const sub_id = sb._id;

      const sbname_query = await SubjectMasterTable.findOne({
        id: sub_id,
      }).select("subject_name");

      const subject_name = sbname_query.subject_name;

      const answered_count = await AnswerList.countDocuments({
        paper_code,
        subject_id: sub_id,
        email_id,
        exam_mode_id,
        test_series_id,
        answer_status: { $in: [1, 4] },
      });

      const notanswered_count = await AnswerList.countDocuments({
        paper_code,
        subject_id: sub_id,
        email_id,
        exam_mode_id,
        test_series_id,
        answer_status: { $in: [2, 3] },
      });

      const marked_answered_count = await AnswerList.countDocuments({
        paper_code,
        subject_id: sub_id,
        email_id,
        exam_mode_id,
        test_series_id,
        answer_status: 4,
      });

      const questions = await mongoose
        .model(table)
        .countDocuments({ paper_code, subject_id: sub_id });

      
      
      

      const stq = answered_count + notanswered_count;

      const not_visited = questions - stq;

      response.push({
        subject_name,
        answered: answered_count,
        notanswered_count,
        marked_answered_count,
        not_visited,
        questions,
        tier,
      });
    }

    res.json(response);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Something went wrong" });
  }
};

function getTableForExamMode(exam_mode_id, isTier2) {
  if (isTier2) {
    switch (exam_mode_id) {
      case 1:
        return "full_test_table_cgltier2";
      case 2:
        return "subject_test_table";
      case 3:
        return "chapter_test_table";
      case 4:
        return "previous_test_table_cgltier2";
      default:
        return "";
    }
  } else {
    switch (exam_mode_id) {
      case 1:
        return "full_test_table";
      case 2:
        return "subject_test_table";
      case 3:
        return "chapter_test_table";
      case 4:
        return "previous_test_table";
      default:
        return "";
    }
  }
}

exports.answerDetailsSection = async (req, res) => {
  try {
    // 
    const { paper_code, email_id } = req.body;
    const exam_mode_id = parseInt(req.body.exam_mode_id);
    const test_series_id = parseInt(req.body.test_series_id);

    let table;
    if (exam_mode_id === 5) {
      table = "previous_test_table_cgltier2";
    } else {
      table = "full_test_table_cgltier2";
    }

    const sb_query = await mongoose
      .model(table)
      .aggregate([
        { $match: { paper_code } },
        { $group: { _id: "$section" } },
        { $sort: { _id: 1 } },
      ]);

    // 

    const response = [];

    for (const sb of sb_query) {
      const section_id = sb._id;
      const section = "Section " + section_id;

      const answered_count = await AnswerListCgltier2.countDocuments({
        paper_code,
        section: section_id,
        email_id,
        exam_mode_id,
        test_series_id,
        answer_status: { $in: [1, 4] },
      });

      const notanswered_count = await AnswerListCgltier2.countDocuments({
        paper_code,
        section: section_id,
        email_id,
        exam_mode_id,
        test_series_id,
        answer_status: { $in: [2, 3] },
      });

      const marked_answered_count = await AnswerListCgltier2.countDocuments({
        paper_code,
        section: section_id,
        email_id,
        exam_mode_id,
        test_series_id,
        answer_status: 4,
      });

      const questions = await mongoose
        .model(table)
        .countDocuments({ paper_code, section: section_id });

      

      const stq = answered_count + notanswered_count;

      const not_visited = questions - stq;

      response.push({
        subject_name: section,
        answered: answered_count,
        notanswered_count,
        marked_answered_count,
        not_visited,
        questions,
      });
    }

    // 

    res.json(response);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Something went wrong" });
  }
};

exports.save_single_time = async (req, res) => {
  try {
    date_default_timezone_set("asia/kolkata");
    const ts = new Date().toISOString();

    const data = await AnswerList.findOneAndUpdate(
      {
        email_id: req.body.email_id,
        paper_code: req.body.paper_code,
        question_no: req.body.paper_id,
      },
      {
        exam_mode_id: 1,
        test_series_id: 1,
        email_id: req.body.email_id,
        paper_code: req.body.paper_code,
        question_no: req.body.paper_id,
        answer_time: req.body.tTem,
        time: ts,
      },
      {
        upsert: true,
        new: true,
      }
    );

    res.json(data);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Something went wrong" });
  }
};

exports.clearResponse = async (req, res) => {
  try {
    // date_default_timezone_set("asia/kolkata");
    const ts = new Date().toISOString();

    const data = await AnswerList.updateOne(
      {
        email_id: req.body.email_id,
        paper_code: req.body.paper_code,
        question_no: req.body.paper_id,
        exam_mode_id: req.body.exam_mode_id,
        test_series_id: req.body.test_series_id,
      },
      {
        answer: "",
        answer_status: "2",
        time: ts,
      }
    );

    res.json(data);
    // 
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Something went wrong" });
  }
};

exports.testSeriesName = async (req, res) => {
  try {
    const testSeriesId = req.query.test_series_id || "";

    // Fetch data from MongoDB based on the test_series_id
    const data = await TestSeriesName.findOne({ id: testSeriesId });

    const testSeriesName = data ? data.test_series_name : "";

    const match = { test_series_name: testSeriesName };

    res.json(match);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Internal Server Error" });
  }
};

exports.LiveTestResult = async (req, res) => {
  try {
    date_default_timezone_set("asia/kolkata");
    const current_date = new Date().toISOString().slice(0, 10);
    const currentTime = new Date().toLocaleTimeString("en-US", {
      hour12: false,
    });

    const data = await PaperStatusTable.findOne({
      email_id: req.body.email_id,
      paper_code: req.body.paper_code,
      test_series_id: req.body.test_series_id,
      exam_mode_id: req.body.exam_mode_id,
    });

    let paper_details_ar = {};
    if (data) {
      const paper_details = await PaperCodeMasterTable.findOne({
        paper_code: req.body.paper_code,
        exam_mode_id: req.body.exam_mode_id,
      });
      if (paper_details) {
        const start_date = paper_details.end_date;
        const end_time = paper_details.end_time;
        const test_title = paper_details.test_title;

        const expired_time = new Date(end_time).toLocaleTimeString("en-US", {
          hour12: true,
        });
        const expired_date = new Date(start_date).toLocaleDateString("en-US", {
          year: "numeric",
          month: "long",
          day: "numeric",
        });

        paper_details_ar = {
          test_title: test_title,
          expired_date: expired_date,
          expired_time: expired_time,
        };
      }
    }

    const upcoming_tests = await PaperCodeMasterTable.find({
      test_type: "live",
      start_date: { $gte: current_date },
    });

    let upcoming_ar = [];
    for (const upcoming_row of upcoming_tests) {
      const paper_code = upcoming_row.paper_code;
      const exam_mode_id = upcoming_row.exam_mode_id;
      const start_date = upcoming_row.start_date;
      const start_time = upcoming_row.start_time;
      const end_date = upcoming_row.end_date;
      const end_time = upcoming_row.end_time;
      const questions = upcoming_row.questions;
      const time = upcoming_row.time;
      const marks = upcoming_row.marks;
      const test_title = upcoming_row.test_title;

      const test_start_time = new Date(start_time).toLocaleTimeString("en-US", {
        hour12: true,
      });
      const test_start_date = new Date(start_date).toLocaleDateString("en-US", {
        year: "numeric",
        month: "long",
        day: "numeric",
      });

      const check_user = await RegisteredUser.findOne({
        email_id: req.body.email_id,
        paper_code: paper_code,
      });
      const registered_user = check_user ? "1" : "0";

      const check_student = await StudentRegister.findOne({
        email_id: req.body.email_id,
      });
      const registered_std = check_student ? "1" : "0";

      const test_series_data = await TestSeriesPackageTable.findOne({
        exam_mode_id: exam_mode_id,
        paper_code: paper_code,
      });
      const test_series_id = test_series_data
        ? test_series_data.test_series_id
        : "";

      if (start_date === current_date) {
        if (start_time > currentTime) {
          upcoming_ar.push({
            paper_code: paper_code,
            start_date: test_start_date,
            start_time: test_start_time,
            test_title: test_title,
            registered_std: registered_std,
            registered_user: registered_user,
            test_series_id: test_series_id,
            exam_mode_id: exam_mode_id,
          });
        }
      } else {
        upcoming_ar.push({
          paper_code: paper_code,
          start_date: test_start_date,
          start_time: test_start_time,
          test_title: test_title,
          registered_std: registered_std,
          registered_user: registered_user,
          test_series_id: test_series_id,
          exam_mode_id: exam_mode_id,
        });
      }
    }

    const match = { liveResult: paper_details_ar, upcomingTest: upcoming_ar };

    res.json(match);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Something went wrong" });
  }
};
