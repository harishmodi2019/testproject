const mongoose = require("mongoose");
const { AnswerList } = require("../models/AnswerList");
const { AnswerListCgltier2 } = require("../models/AnswerListCgltier2");
const { PaperCodeMasterTable } = require("../models/PaperCodeMasterTable");
const {
  PaperCodeMasterTableCgltier2,
} = require("../models/PaperCodeMasterTableCgltier2");
const { PaperStatusTable } = require("../models/PaperStatusTable");
const {
  PaperStatusTableCgltier2,
} = require("../models/PaperStatusTableCgltier2");
const { SubjectMasterTable } = require("../models/SubjectMasterTable");
const { TestSeriesName } = require("../models/TestSeriesName");

const { TestSeriesPackageTable } = require("../models/TestSeriesPackageTable");

// Utility function to convert seconds to hours, minutes, and seconds
function convertSecondsToHMS(ss) {
  const s = ss % 60;
  const m = Math.floor((ss % 3600) / 60);
  const h = Math.floor(ss / 3600);
  return { h, m, s };
}

// exports.paperCodeDetails = async (req, res) => {
//   try {
//     const { email_id, paper_code } = req.body;
//     

//         const paper_details = await PaperCodeMasterTable.findOne({ paper_code });
//         const subject_id = paper_details.subject_id;
//         const questions = paper_details.questions;
//         const time = paper_details.time;
//         const title = paper_details.test_title;
//         const test_type = paper_details.test_type;

//         

//         const subject_data = await SubjectMasterTable.findOne({ id: subject_id });
//         const subject_name = subject_data.subject_name;

//         const user = await PaperStatusTable.findOne({ email_id, paper_code });
//         
//         let ss = 0;

//         if (!user) {
//           ss = time * 60;
//           const { h, m, s } = convertSecondsToHMS(ss);
//           const resp = {
//             paper_code,
//             title,
//             subject_id,
//             questions,
//             hrs: h,
//             mins: m,
//             secs: s,
//             subject_name,
//             answered_count: 0,
//             notanswered_count : 0,
//             marked_count : 0,
//             marked_answered_count: 0,
//             not_visited : questions,
//             test_type,
//           }
//           

//           return res.status(200).json(resp);
//         }

//           const timesplit = user.remaining_time.split(':');
//           ss = timesplit[0] * 3600 + timesplit[1] * 60 + timesplit[2];
//           const { h, m, s } = convertSecondsToHMS(ss);

//         

//         const answered_count = await AnswerList.countDocuments({
//           paper_code,
//           email_id,
//           answer_status: { $in: [1, 4] },
//         });

//         const notanswered_count = await AnswerList.countDocuments({
//           paper_code,
//           email_id,
//           answer_status: { $in: [2, 3] },
//         });

//         const marked_count = await AnswerList.countDocuments({
//           paper_code,
//           email_id,
//           answer_status: 3,
//         });

//         const marked_answered_count = await AnswerList.countDocuments({
//           paper_code,
//           email_id,
//           answer_status: 4,
//         });

//         const total_answered = await AnswerList.countDocuments({
//           paper_code,
//           email_id,
//         });

//         const not_visited = questions - total_answered;

//         const resp = {
//           paper_code,
//           title,
//           subject_id,
//           questions,
//           hrs: h,
//           mins: m,
//           secs: s,
//           subject_name,
//           answered_count,
//           notanswered_count,
//           marked_count,
//           marked_answered_count,
//           not_visited,
//           test_type,
//         };
//         

//         res.status(200).json(resp);
//       } catch (error) {
//         console.error(error);
//         res.status(500).json({ error: 'Something went wrong' });
//       }
// }

exports.paperCodeDetails = async (req, res) => {
  try {
    const { email_id, paper_code } = req.body;

    // Validate email_id and paper_code
    if (!email_id || !paper_code) {
      return res
        .status(400)
        .json({ error: "Email ID and Paper Code are required" });
    }

    // 

    let table;
    let tier = 1;

    // Try to find paper code details in the first table
    let paper_details = await PaperCodeMasterTable.findOne({ paper_code });

    // If not found, check in the second table
    if (!paper_details) {
      paper_details = await PaperCodeMasterTableCgltier2.findOne({
        paper_code,
      });

      if (!paper_details) {
        return res
          .status(200)
          .json({ status: "Fail", message: "Invalid Paper Code", match: [] });
      }
      tier = 2;
      
      table = getTableForExamMode(paper_details.exam_mode_id, true);
    } else {
      
      table = getTableForExamMode(paper_details.exam_mode_id, false);
    }

    if (!table) {
      return res.status(200).json({
        status: "Fail",
        error: "Invalid exam mode ID",
        message: "Invalid exam mode ID",
      });
    }

    // Fetch paper details
    // const paper_details = await PaperCodeMasterTable.find({ paper_code });
    // if (paper_details.length === 0) {
    //   return res.status(404).json({ status: "Fail", message: 'Paper not found' });
    // }

    // let table;
    // 

    // switch (parseInt(paper_details[0].exam_mode_id)) {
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

    // Fetch data from the specified table
    const firstQuestionData = await mongoose
      .model(table)
      .findOne({ paper_code, paper_id: 1 });

    // 

    // const { questions, time, test_title: title, test_type } = tier ? { questions: paper_details.total_questions, time: paper_details.total_time, test_title: paper_details.test_title, test_type: paper_details.test_type } : paper_details;
    const { questions, time, test_title: title, test_type } =
      tier === 2
        ? {
            questions: paper_details.total_questions,
            time: paper_details.total_time,
            test_title: paper_details.test_title,
            test_type: paper_details.test_type,
          }
        : {
            questions: paper_details.questions,
            time: paper_details.time,
            test_title: paper_details.test_title,
            test_type: paper_details.test_type,
          };

    // 

    // Fetch user details
    const user = await PaperStatusTable.findOne({
      email_id,
      paper_code,
    }).lean();
    
    let ss = 0;

    let lastAnsweredData;
    if (user) {
      // lastAnsweredData = await AnswerList.findOne({
      //   email_id: email_id,
      //   paper_code: paper_code,
      //   question_no:
      //     user.pause_question - 1 > 0
      //       ? user.pause_question - 1
      //       : user.pause_question,

      // });

      lastAnsweredData = await AnswerList.findOne({
        email_id: email_id,
        paper_code: paper_code,
      })
        .sort({ _id: -1 })
        .lean();
      // console.log(
      //   "USER.PAUSE_QUESTION",
      //   user.pause_question,
      //   paper_code,
      //   email_id
      // );
    }

    // 

    let subject_id = user
      ? lastAnsweredData.subject_id
      : firstQuestionData.subject_id;
    let pid = user ? user.pause_question : 1;

    // Fetch subject details
    const subject_data = await SubjectMasterTable.findOne({
      id: subject_id,
    }).lean();
    // 
    if (!subject_data) {
      return res.status(404).json({ error: "Subject not found" });
    }

    const { subject_name } = subject_data;

    // If user does not exist, initialize the test time
    if (!user) {
      ss = time * 60;
      const { h, m, s } = convertSecondsToHMS(ss);
      const resp = {
        pid,
        paper_code,
        title,
        subject_id,
        questions,
        hrs: h,
        mins: m,
        secs: s,
        subject_name,
        answered_count: 0,
        notanswered_count: 0,
        marked_count: 0,
        marked_answered_count: 0,
        not_visited: questions,
        test_type,
      };
      // 

      return res.status(200).json(resp);
    }

    // Calculate remaining time
    // 
    const timesplit = user.remaining_time.split(":");
    // 
    ss =
      parseInt(timesplit[0]) * 3600 +
      parseInt(timesplit[1]) * 60 +
      parseInt(timesplit[2]);
    const { h, m, s } = convertSecondsToHMS(ss);
    

    // // Fetch counts using aggregation
    // const aggregationResult = await AnswerList.aggregate([
    //   { $match: { paper_code, email_id } },
    //   {
    //     $group: {
    //       _id: null,
    //       answered_count: { $sum: { $cond: [{ $in: ["$answer_status", [1, 4]] }, 1, 0] } },
    //       notanswered_count: { $sum: { $cond: [{ $in: ["$answer_status", [2, 3]] }, 1, 0] } },
    //       marked_count: { $sum: { $cond: [{ $eq: ["$answer_status", 3] }, 1, 0] } },
    //       marked_answered_count: { $sum: { $cond: [{ $eq: ["$answer_status", 4] }, 1, 0] } },
    //       total_answered: { $sum: 1 }
    //     }
    //   }
    // ]);
    // console.log("aggregationResult", aggregationResult)

    // const counts = aggregationResult.length > 0 ? aggregationResult[0] : {
    //   answered_count: 0,
    //   notanswered_count: 0,
    //   marked_count: 0,
    //   marked_answered_count: 0,
    //   total_answered: 0
    // };

    // const not_visited = questions - counts.total_answered;

    const answeredQuestions = await AnswerList.find({
      paper_code,
      email_id,
    });

    let answered_count = 0;
    let notanswered_count = 0;
    let marked_count = 0;
    let marked_answered_count = 0;
    let total_answered = answeredQuestions ? answeredQuestions.length : 0;

    answeredQuestions.forEach((question) => {
      if ([1, 4].includes(question.answer_status)) {
        answered_count++;
      }
      if ([2, 3].includes(question.answer_status)) {
        notanswered_count++;
      }
      if (question.answer_status === 3) {
        marked_count++;
      }
      if (question.answer_status === 4) {
        marked_answered_count++;
      }
    });

    const not_visited = questions - total_answered;

    // 

    const resp = {
      pid: user.pause_question,
      paper_code,
      title,
      subject_id,
      subject_name,
      questions,
      hrs: h,
      mins: m,
      secs: s,
      answered_count: answered_count,
      notanswered_count: notanswered_count,
      marked_count: marked_count,
      marked_answered_count: marked_answered_count,
      not_visited,
      // answered_count: counts.answered_count,
      // notanswered_count: counts.notanswered_count,
      // marked_count: counts.marked_count,
      // marked_answered_count: counts.marked_answered_count,
      // not_visited,
      test_type,
      // tier,
    };
    // 

    res.status(200).json(resp);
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

// exports.paperCodeDetails = async (req, res) => {
//   try {
//     const { email_id, paper_code } = req.body;

//     // Validate email_id and paper_code
//     if (!email_id || !paper_code) {
//       return res.status(400).json({ error: 'Email ID and Paper Code are required' });
//     }

//     

//     // Fetch paper details
//     const paper_details = await PaperCodeMasterTable.findOne({ paper_code }).lean();
//     if (!paper_details) {
//       return res.status(404).json({ error: 'Paper not found' });
//     }

//     const { subject_id, questions, time, test_title: title, test_type } = paper_details;
//     // 

//     // Fetch subject details
//     const subject_data = await SubjectMasterTable.findOne({ id: subject_id }).lean();
//     
//     if (!subject_data) {
//       return res.status(404).json({ error: 'Subject not found' });
//     }

//     const { subject_name } = subject_data;

//     // Fetch user details
//     const user = await PaperStatusTable.findOne({ email_id, paper_code }).lean();
//     
//     let ss = 0;

//     // If user does not exist, initialize the test time
//     if (!user) {
//       ss = time * 60;
//       const { h, m, s } = convertSecondsToHMS(ss);
//       const resp = {
//         paper_code,
//         title,
//         subject_id,
//         questions,
//         hrs: h,
//         mins: m,
//         secs: s,
//         subject_name,
//         answered_count: 0,
//         notanswered_count: 0,
//         marked_count: 0,
//         marked_answered_count: 0,
//         not_visited: questions,
//         test_type,
//       };
//       

//       return res.status(200).json(resp);
//     }

//     // Calculate remaining time
//     
//     const timesplit = user.remaining_time.split(':');
//     
//     ss = parseInt(timesplit[0]) * 3600 + parseInt(timesplit[1]) * 60 + parseInt(timesplit[2]);
//     const { h, m, s } = convertSecondsToHMS(ss);
//     

//     // // Fetch counts using aggregation
//     // const aggregationResult = await AnswerList.aggregate([
//     //   { $match: { paper_code, email_id } },
//     //   {
//     //     $group: {
//     //       _id: null,
//     //       answered_count: { $sum: { $cond: [{ $in: ["$answer_status", [1, 4]] }, 1, 0] } },
//     //       notanswered_count: { $sum: { $cond: [{ $in: ["$answer_status", [2, 3]] }, 1, 0] } },
//     //       marked_count: { $sum: { $cond: [{ $eq: ["$answer_status", 3] }, 1, 0] } },
//     //       marked_answered_count: { $sum: { $cond: [{ $eq: ["$answer_status", 4] }, 1, 0] } },
//     //       total_answered: { $sum: 1 }
//     //     }
//     //   }
//     // ]);
//     // console.log("aggregationResult", aggregationResult)

//     // const counts = aggregationResult.length > 0 ? aggregationResult[0] : {
//     //   answered_count: 0,
//     //   notanswered_count: 0,
//     //   marked_count: 0,
//     //   marked_answered_count: 0,
//     //   total_answered: 0
//     // };

//     // const not_visited = questions - counts.total_answered;

//     const answeredQuestions = await AnswerList.find({
//        paper_code, email_id
//     })

//     let answered_count = 0;
//     let notanswered_count = 0;
//     let marked_count = 0;
//     let marked_answered_count = 0;
//     let total_answered = answeredQuestions? answeredQuestions.length: 0;

//     answeredQuestions.forEach((question) => {
//       if ([1, 4].includes(question.answer_status)) {
//         answered_count++;
//       }
//       if ([2, 3].includes(question.answer_status)) {
//         notanswered_count++;
//       }
//       if (question.answer_status === 3) {
//         marked_count++;
//       }
//       if (question.answer_status === 4) {
//         marked_answered_count++;
//       }
//     });

//     const not_visited = questions - total_answered;

//     

//     const resp = {
//       paper_code,
//       title,
//       subject_id,
//       questions,
//       hrs: h,
//       mins: m,
//       secs: s,
//       subject_name,
//       answered_count: answered_count,
//       notanswered_count: notanswered_count,
//       marked_count: marked_count,
//       marked_answered_count: marked_answered_count,
//       not_visited,
//       // answered_count: counts.answered_count,
//       // notanswered_count: counts.notanswered_count,
//       // marked_count: counts.marked_count,
//       // marked_answered_count: counts.marked_answered_count,
//       // not_visited,
//       test_type,
//     };
//     // 

//     res.status(200).json(resp);
//   } catch (error) {
//     console.error(error);
//     res.status(500).json({ error: 'Something went wrong' });
//   }
// };

exports.paperCodeDetailsSection = async (req, res) => {
  // 
  try {
    let section;
    if (req.body.section) {
      section = req.body.section;
    } else {
      const paper_code_details = await PaperCodeMasterTableCgltier2.findOne({
        paper_code: req.body.paper_code,
      });

      // 
      const exam_mode_id = paper_code_details.exam_mode_id;

      let table;
      if (exam_mode_id === 1) {
        table = "full_test_table_cgltier2";
      } else {
        table = "previous_test_table_cgltier2";
      }

      

      const paper_details_section = await mongoose.model(table).findOne({
        paper_code: req.body.paper_code,
        paper_id: req.body.paper_id,
      });
      section = paper_details_section.section.trim();
      
    }

    const paper_details = await PaperCodeMasterTableCgltier2.findOne({
      paper_code: req.body.paper_code,
      section,
    });
    // 
    const paper_code = paper_details.paper_code;
    const questions = paper_details.questions;
    const time = paper_details.time;
    const title = paper_details.test_title;
    const test_type = paper_details.test_type;

    // 
    // 
    // 
    // 

    let ss = 0;
    if (req.body.section) {
      ss = time * 60;
      // 
    } else {
      const paper_remain_time = await PaperStatusTableCgltier2.findOne({
        paper_code: req.body.paper_code,
        email_id: req.body.email_id,
        section,
      });
      // 

      if (paper_remain_time !== null) {
        const timesp = paper_remain_time.remaining_time;
        const timesplit = timesp.split(":");
        const hoursInSeconds = parseInt(timesplit[0], 10) * 3600;
        const minutesInSeconds = parseInt(timesplit[1], 10) * 60;
        const seconds = parseInt(timesplit[2], 10);
        ss = hoursInSeconds + minutesInSeconds + seconds;
        // ss = timesplit[0] * 3600 + timesplit[1] * 60 + timesplit[2];
      } else {
        ss = time * 60;
      }
    }

    const s = ss % 60;
    const m = Math.floor((ss % 3600) / 60);
    const h = Math.floor((ss % 86400) / 3600);

    const answered_count = await AnswerListCgltier2.countDocuments({
      paper_code,
      section,
      email_id: req.body.email_id,
      answer_status: { $in: [1, 4] },
    });

    const notanswered_count = await AnswerListCgltier2.countDocuments({
      paper_code,
      section,
      email_id: req.body.email_id,
      answer_status: { $in: [2, 3] },
    });

    const marked_count = await AnswerListCgltier2.countDocuments({
      paper_code,
      section,
      email_id: req.body.email_id,
      answer_status: 3,
    });

    const marked_answered_count = await AnswerListCgltier2.countDocuments({
      paper_code,
      section,
      email_id: req.body.email_id,
      answer_status: 4,
    });

    const total_answered = await AnswerListCgltier2.countDocuments({
      paper_code,
      section,
      email_id: req.body.email_id,
    });

    const not_visited = questions - total_answered;

    // 

    const post_tier_id_result = await TestSeriesPackageTable.aggregate([
      {
        $match: {
          paper_code: paper_code, // Step 1: Match the paper_code from user input
        },
      },
      {
        $lookup: {
          from: "test_series_name", // Step 2: Join with test_series_name collection
          localField: "test_series_id", // Match test_series_package_table.test_series_id
          foreignField: "id", // With test_series_name.id
          as: "test_series_name_data", // Store the joined result as test_series_name_data
        },
      },
      {
        $unwind: "$test_series_name_data", // Step 3: Unwind the array to access the test_series_name data
      },
      {
        $project: {
          // Include test_series_id from test_series_package_table
          post_tier_id: "$test_series_name_data.post_tier_id", // Include post_tier_id from test_series_name
          // Optionally, include any other fields you need from either collection
        },
      },
    ]).exec();

    // 

    // {
    //   $lookup: {
    //     from: "test_series_package_table",
    //     localField: "id",
    //     foreignField: "test_series_id",
    //     as: "test_series",
    //   },
    // },
    // {
    //   $unwind: "$test_series",
    // },
    // {
    //   $project: {
    //     post_tier_id: "$post_tier_id",
    //   },
    // },
    // ]).exec();

    // 

    const post_tier_id = post_tier_id_result[0].post_tier_id;

    const resp = {
      section,
      paper_code,
      title,
      questions,
      hrs: h,
      mins: m,
      secs: s,
      section_name: section,
      answered_count,
      notanswered_count,
      marked_count,
      marked_answered_count,
      not_visited,
      test_type,
      post_tier_id,
    };
    // 
    res.status(201).json(resp);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Something went wrong" });
  }
};
