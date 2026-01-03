const { AnswerList } = require("../models/AnswerList");
const { mongoose } = require("mongoose");
const { SubjectMasterTable } = require("../models/SubjectMasterTable");
const { AnswerListCgltier2 } = require("../models/AnswerListCgltier2");
const {
  PaperCodeMasterTableCgltier2,
} = require("../models/PaperCodeMasterTableCgltier2");
const { PaperCodeMasterTable } = require("../models/PaperCodeMasterTable");
const { CategoryCutoffTable } = require("../models/CategoryCutoffTable");
const { PaperStatusTable } = require("../models/PaperStatusTable");
const {
  PaperStatusTableCgltier2,
} = require("../models/PaperStatusTableCgltier2");
const { RankingTable } = require("../models/RankingTable");
const { StudentRegister } = require("../models/student-register");
const moment = require("moment");
const { PerformanceRating } = require("../models/PerformanceRating");

exports.attempted = async (req, res) => {
  

  const finishedMock = await PaperStatusTable.findOne({
    paper_code: req.body.paper_code,
    email_id: req.body.email_id,
  });

  if (!finishedMock || finishedMock.status !== 1) {
    return res.status(200).json({
      status: "Success",
      message: "The paper code is not submitted or invalid.",
    });
  }

  try {
    let table;
    if (req.body.exam_mode_id == 1) {
      table = "full_test_table";
    } else if (req.body.exam_mode_id == 2) {
      table = "subject_test_table";
    } else if (req.body.exam_mode_id == 3) {
      table = "chapter_test_table";
    } else {
      table = "previous_test_table";
    }

    
    // CHECKING THE AVERAGE AND MEDIAN
    const collection = await RankingTable.find({
      paper_code: req.body.paper_code,
      exam_mode_id: parseInt(req.body.exam_mode_id),
      test_series_id: parseInt(req.body.test_series_id),
    }).sort({ total_marks: -1 });

    // 

    let totalMarksSum = 0;
    const totalMarksArray = collection.map((doc) => doc.total_marks);
    // 

    totalMarksArray.forEach((mark) => {
      totalMarksSum += mark;
    });

    // const averageMarks = totalMarksSum / collection.length;
    const averageMarks = parseFloat(
      (totalMarksSum / collection.length).toFixed(2)
    );

    let medianTotalMarks = 0;
    const mid = Math.floor(totalMarksArray.length / 2);

    if (totalMarksArray.length % 2 === 0) {
      medianTotalMarks = (totalMarksArray[mid - 1] + totalMarksArray[mid]) / 2;
    } else {
      medianTotalMarks = totalMarksArray[mid];
    }

    // 
    // 

    // MOCK TEST DATA
    const total_std = collection.length;

    const m_queryTable = await mongoose
      .model(table)
      .find({ paper_code: req.body.paper_code })
      .select({
        marks: 1,
        minus_marking: 1,
        id: 1,
        paper_id: 1,
        question_id: 1,
        subject_id: 1,
      })
      .sort({ paper_id: 1 });

    // 

    // MOCK TEST DATA: postive_marks, negative_marks
    const postive_marks = m_queryTable[0].marks;
    const negative_marks = m_queryTable[0].minus_marking;

    const subject_question = {};

    // MOCK TEST DATA: TOTAL QUESTIONS, PAPER CODE, SUBJECT ID , QUESTION ID
    for (const sb_count of m_queryTable) {
      if (!subject_question[sb_count.subject_id]) {
        subject_question[sb_count.subject_id] = [];
      }
      subject_question[sb_count.subject_id].push(sb_count);
    }
    // 

    const sub_query = await PaperCodeMasterTable.find({
      paper_code: req.body.paper_code,
      exam_mode_id: parseInt(req.body.exam_mode_id),
    });

    // MOCK TEST DATA: total marks, total questions, time, No. of subjects
    const total_marks = sub_query[0].marks;
    // console.log("total_marks",total_marks)
    const total_ques = sub_query[0].questions;
    const time = sub_query[0].time;

    const total_subjects = {};
    const subjects_table = await SubjectMasterTable.find({}).select({
      id: 1,
      subject_name: 1,
      _id: -1,
    });

    // MOCK TEST DATA: EXTRACTING SUBJECT NAME FROM SUBJECT ID
    for (const sb of sub_query) {
      if (!total_subjects[sb.subject_id]) {
        total_subjects[sb.subject_id] = "";
      }
      const subject = subjects_table.find((s) => s.id === sb.subject_id); // Find subject object corresponding to subject_id
      // 

      if (subject) {
        total_subjects[sb.subject_id] = subject.subject_name; // Assign subject_name to the property for that subject_id
      }
    }
    const total_subject_count = Object.keys(total_subjects).length; // Count the total number of unique subjects

    // 
    // 

    function formatTime(totalSeconds) {
      const hours = Math.floor(totalSeconds / 3600);
      const minutes = Math.floor((totalSeconds % 3600) / 60);
      const seconds = totalSeconds % 60;

      const formattedTime = `${hours
        .toString()
        .padStart(2, "0")}:${minutes
        .toString()
        .padStart(2, "0")}:${seconds.toString().padStart(2, "0")}`;

      return formattedTime;
    }

    function timeStringToSeconds(timeString) {
      const timeParts = timeString.split(":");
      let totalSeconds = 0;
      totalSeconds += parseInt(timeParts[0]) * 3600;
      totalSeconds += parseInt(timeParts[1]) * 60;
      totalSeconds += parseInt(timeParts[2]);
      return totalSeconds;
    }

    function adjustTime(totalTimeInSeconds, time) {
      
      if (totalTimeInSeconds > time * 60) {
        const remainderSeconds = totalTimeInSeconds % 3600;
        if (remainderSeconds >= 0 && remainderSeconds < 60) {
          totalTimeInSeconds -= remainderSeconds;
        }
      }
      return formatTime(totalTimeInSeconds);
    }

    async function calculateUserData(
      email_id,
      paper_code,
      exam_mode_id,
      test_series_id,
      collection
    ) {
      // //USER DATA (SCORE)
      const data = collection.find((item) => item.email_id == email_id);
      // 
      if (!data) {
        return;
      }

      const obtain_marks = data.total_marks;
      // const total_time_taken = data.total_time_taken;

      // CALCULATING USER RANK
      const data_rank_c = collection.filter(
        (item) =>
          item.paper_code === paper_code &&
          item.exam_mode_id === parseInt(exam_mode_id) &&
          item.test_series_id === parseInt(test_series_id) &&
          // item.total_marks > rank_rmark
          item.total_marks > obtain_marks
      );

      const data_rank = data_rank_c.length + 1;

      // 

      const user_seen_list = await AnswerList.find({
        email_id: email_id,
        paper_code: paper_code,
        exam_mode_id: exam_mode_id,
        test_series_id: test_series_id,
        // answer_status: { $in: [1, 4] },
      }).sort({ question_no: 1 });

      const answer_query = user_seen_list.filter((answer) =>
        [1, 4].includes(answer.answer_status)
      );

      const you_total_attempted = answer_query.length;

      const corr = [];
      const wrong = [];
      const corr_sb_wise = {};
      const wrong_sb_wise = {};
      const seen_but_unattempted_sb_wise = {};

      user_seen_list.forEach((row) => {
        // console.log("FOR EACH")
        const ques_no = row.question_no;
        const subject_id = row.subject_id;
        const choose_answer = row.answer;
        const correct_answer = row.correct_answer;
        // console.log("choose_answer", choose_answer)
        // console.log("correct_answer", correct_answer)

        if (choose_answer !== "") {
          if (correct_answer === choose_answer) {
            // corr.push(correct_answer);
            corr.push(row);

            if (!corr_sb_wise[subject_id]) {
              corr_sb_wise[subject_id] = [];
            }
            corr_sb_wise[subject_id].push(row);
          } else {
            // wrong.push(choose_answer);
            wrong.push(row);
            // 
            if (!wrong_sb_wise[subject_id]) {
              wrong_sb_wise[subject_id] = [];
            }
            wrong_sb_wise[subject_id].push(row);
          }
        } else {
          // 
          if (!seen_but_unattempted_sb_wise[subject_id]) {
            seen_but_unattempted_sb_wise[subject_id] = [];
          }
          seen_but_unattempted_sb_wise[subject_id].push(row);
        }
      });

      const you_total_correct = corr.length;

      const you_total_wrong = wrong.length;

      const rank = data_rank;

      const accuracy =
        you_total_attempted === 0
          ? 0
          // : ((you_total_correct * 100) / you_total_attempted).toFixed(2);
          : Math.max(((you_total_correct * 100) / you_total_attempted).toFixed(2), 0);

      const percentile = (((total_std - rank) / total_std) * 100).toFixed(2);

      const resp2 = [];

      let total_time_taken_adding_sb_time = 0;

      for (const sb of sub_query) {
        // 
        const subject_id2 = sb.subject_id;
        // 
        // 

        // SUBJECT TOTAL QUESTION (SUBJECT)
        const sb_total_ques2 = subject_question[subject_id2].length;
        

        // SUBJECT TOTAL MARKS (SUBJECT)
        const sb_total_marks2 =
          subject_question[subject_id2].length * postive_marks;
        // 

        // CORRECT ATTEMPTED (SUBJECT WISE)
        // console.log("corr_sb_wise", corr_sb_wise)
        const corr_sb_attempted = corr_sb_wise[subject_id2]
          ? corr_sb_wise[subject_id2].length
          : 0;
        // 

        // WRONG ATTEMPTED (SUBJECT WISE)
        const wrong_sb_attempted = wrong_sb_wise[subject_id2]
          ? wrong_sb_wise[subject_id2].length
          : 0;

        // USER TOTAL ATTEMPTED (SUBJECT)
        // const sb_attemted2 =
        //   corr_sb_wise[subject_id2].length + wrong_sb_wise[subject_id2].length;

        const sb_attemted2 = corr_sb_attempted + wrong_sb_attempted;

        // 

        // USER POSITIVE MARK
        // const pos_marks2 = corr_sb_wise[subject_id2].length * postive_marks;
        const pos_marks2 = corr_sb_attempted * postive_marks;
        // 

        // USER NEGATIVE MARK
        // const neg_marks2 = wrong_sb_wise[subject_id2].length * negative_marks;
        const neg_marks2 = wrong_sb_attempted * negative_marks;

        // USER SCORE (SUBJECT)
        const t_sb_marks2 = pos_marks2 - neg_marks2;
        // 

        // USER SUBJECT ACCURACY
        // const sb_correct_ans2 = corr_sb_wise[subject_id2].length;
        const sb_correct_ans2 = corr_sb_attempted;
        const sb_accuracy2 =
          sb_attemted2 === 0
            ? 0
            // : ((sb_correct_ans2 / sb_attemted2) * 100).toFixed(2);
            : +((sb_correct_ans2 / sb_attemted2) * 100).toFixed(2);
        // console.log("sb_accuracy2",sb_accuracy2)

        // CALCULATING USER TOTAL TIME FOR CORRECT QUESTION SUBJECT-WISE
        const corr_ans_time = corr_sb_wise[subject_id2]
          ? corr_sb_wise[subject_id2].map(
              (sbt_query2) => sbt_query2.answer_time
            )
          : [];

        // CALCULATING USER TOTAL TIME FOR WRONG QUESTION SUBJECT-WISE
        const wrong_ans_time = wrong_sb_wise[subject_id2]
          ? wrong_sb_wise[subject_id2].map(
              (sbt_query2) => sbt_query2.answer_time
            )
          : [];

        // console.log("corr_ans_time, wrong_ans_time", corr_ans_time, wrong_ans_time)

        // CALCULATING USER TOTAL TIME FOR SEEN BUT UNATTEMPTED QUESTION SUBJECT-WISE
        // const seen_unattempted_ans_time = seen_but_unattempted_sb_wise[
        //   subject_id2
        // ].map((sbt_query2) => sbt_query2.answer_time);

        const seen_unattempted_ans_time = seen_but_unattempted_sb_wise[
          subject_id2
        ]
          ? seen_but_unattempted_sb_wise[subject_id2].map(
              (sbt_query2) => sbt_query2.answer_time
            )
          : [];

        // CALCULATING USER TOTAL TIME SUBJECT-WISE
        const ans_time2 = [
          ...corr_ans_time,
          ...wrong_ans_time,
          ...seen_unattempted_ans_time,
        ];

        

        // CONVERTING THE TOTAL TIME IN HOUR, MINUTE, AND SECONDS
        let totalSeconds = 0;

        ans_time2.forEach((element) => {
          const [hours, minutes, seconds] = element.split(":").map(Number);
          totalSeconds += hours * 3600 + minutes * 60 + seconds;
        });

        total_time_taken_adding_sb_time += totalSeconds;
        // console.log(
        //   "total_time_taken_adding_sb_time",
        //   total_time_taken_adding_sb_time
        // );

        const sb_time2 = formatTime(totalSeconds);

        // USER SCORE PERCENTAGE
        const score_percentage2 =
          t_sb_marks2 === 0
            ? 0
            : ((t_sb_marks2 / sb_total_marks2) * 100).toFixed(2);
        // 

        // USER ATTEMPTED PERCENTAGE
        const attempted_percentage2 = (
          (sb_attemted2 / sb_total_ques2) *
          100
        ).toFixed(2);

        //USER CORRECT ATTEMPTED PERCENTAGE
        const correct__percentage2 = (
          (corr_sb_attempted / sb_total_ques2) *
          100
        ).toFixed(2);

        //USER WRONG ATTEMPTED PERCENTAGE
        const wrong__percentage2 = (
          (wrong_sb_attempted / sb_total_ques2) *
          100
        ).toFixed(2);
        // 

        // USER TIME PERCENTAGE
        // 
        const time_percentage2 = ((totalSeconds / (time * 60)) * 100).toFixed(
          2
        );
        // const time_percentage2 = ((totalSeconds / (time * 100)) * 100).toFixed(
        //   2
        // );
        // 

        resp2.push({
          subject_id: subject_id2,
          SubjectName: total_subjects[subject_id2],
          SubScore: t_sb_marks2,
          SubTotalMarks: sb_total_marks2,
          SubAttempted: sb_attemted2,
          SubjectCorrectAttempted: corr_sb_attempted,
          SubjectCorrectAttemptedPerc: correct__percentage2,
          SubjectWrongAttempted: wrong_sb_attempted,
          SubjectWrongAttemptedPerc: wrong__percentage2,
          SubTotalQuestion: sb_total_ques2,
          SubAccuracy: sb_accuracy2,
          SubTakingTime: sb_time2,
          SubTotalTime: time,
          score_percentage: score_percentage2,
          attempted_percentage: attempted_percentage2,
          time_percentage: time_percentage2,
        });
      }

      // console.log("total_time_taken_adding_sb_time", total_time_taken_adding_sb_time)

      const total_time_taken = adjustTime(
        total_time_taken_adding_sb_time,
        time
      );

      // 

      const correct_perc2 = ((you_total_correct / total_ques) * 100).toFixed(2);

      const wrong_perc2 = ((you_total_wrong / total_ques) * 100).toFixed(2);

      const time_perc2 = (
        (timeStringToSeconds(total_time_taken) / (time * 60)) *
        100
      ).toFixed(2);

      const score_perc2 = ((obtain_marks / total_marks) * 100).toFixed(2);

      return {
        resp2: resp2,
        obtain_marks: obtain_marks,
        score_perc2,
        total_time_taken: total_time_taken,
        time_perc2,
        you_total_correct: you_total_correct,
        correct_perc2,
        you_total_wrong: you_total_wrong,
        wrong_perc2,
        accuracy: accuracy,
        percentile: percentile,
        you_total_attempted: you_total_attempted,
        rank: rank,
      };
    }

    // 

    // // //USER DATA (SCORE)
    // const data = collection.find((item) => item.email_id === req.body.email_id);

    // const obtain_marks = data.total_marks;
    // const total_time_taken = data.total_time_taken;

    // // CALCULATING USER RANK
    // const data_rank_c = collection.filter(
    //   (item) =>
    //     item.paper_code === req.body.paper_code &&
    //     item.exam_mode_id === parseInt(req.body.exam_mode_id) &&
    //     item.test_series_id === parseInt(req.body.test_series_id) &&
    //     // item.total_marks > rank_rmark
    //     item.total_marks > obtain_marks
    // );

    // const data_rank = data_rank_c.length + 1;

    // // 

    // const user_seen_list = await AnswerList.find({
    //   email_id: req.body.email_id,
    //   paper_code: req.body.paper_code,
    //   exam_mode_id: req.body.exam_mode_id,
    //   test_series_id: req.body.test_series_id,
    //   // answer_status: { $in: [1, 4] },
    // }).sort({ question_no: 1 });

    // const answer_query = user_seen_list.filter((answer) =>
    //   [1, 4].includes(answer.answer_status)
    // );

    // const you_total_attempted = answer_query.length;

    // const corr = [];
    // const wrong = [];
    // const corr_sb_wise = {};
    // const wrong_sb_wise = {};
    // const seen_but_unattempted_sb_wise = {};

    // user_seen_list.forEach((row) => {
    //   // console.log("FOR EACH")
    //   const ques_no = row.question_no;
    //   const subject_id = row.subject_id;
    //   const choose_answer = row.answer;
    //   const correct_answer = row.correct_answer;
    //   // console.log("choose_answer", choose_answer)
    //   // console.log("correct_answer", correct_answer)

    //   if (choose_answer !== "") {
    //     if (correct_answer === choose_answer) {
    //       // corr.push(correct_answer);
    //       corr.push(row);

    //       if (!corr_sb_wise[subject_id]) {
    //         corr_sb_wise[subject_id] = [];
    //       }
    //       corr_sb_wise[subject_id].push(row);
    //     } else {
    //       // wrong.push(choose_answer);
    //       wrong.push(row);
    //       // 
    //       if (!wrong_sb_wise[subject_id]) {
    //         wrong_sb_wise[subject_id] = [];
    //       }
    //       wrong_sb_wise[subject_id].push(row);
    //     }
    //   } else {
    //     // 
    //     if (!seen_but_unattempted_sb_wise[subject_id]) {
    //       seen_but_unattempted_sb_wise[subject_id] = [];
    //     }
    //     seen_but_unattempted_sb_wise[subject_id].push(row);
    //   }
    // });

    // const you_total_correct = corr.length;

    // const you_total_wrong = wrong.length;

    // const rank = data_rank;

    // const accuracy =
    //   you_total_attempted === 0
    //     ? 0
    //     : ((you_total_correct * 100) / you_total_attempted).toFixed(2);

    // const percentile = (((total_std - rank) / total_std) * 100).toFixed(2);

    // const resp3 = [];

    // for (const sb of sub_query) {
    //   const subject_id2 = sb.subject_id;
    //   // 

    //   // SUBJECT TOTAL QUESTION (SUBJECT)
    //   const sb_total_ques2 = subject_question[subject_id2].length;
    //   // console.log("sb_total_ques2",sb_total_ques2)

    //   // SUBJECT TOTAL MARKS (SUBJECT)
    //   const sb_total_marks2 =
    //     subject_question[subject_id2].length * postive_marks;
    //   // 

    //   // USER TOTAL ATTEMPTED (SUBJECT)
    //   const sb_attemted2 =
    //     corr_sb_wise[subject_id2].length + wrong_sb_wise[subject_id2].length;
    //   // 

    //   // USER POSITIVE MARK
    //   const pos_marks2 = corr_sb_wise[subject_id2].length * postive_marks;

    //   // USER NEGATIVE MARK
    //   const neg_marks2 = wrong_sb_wise[subject_id2].length * negative_marks;

    //   // USER SCORE (SUBJECT)
    //   const t_sb_marks2 = pos_marks2 - neg_marks2;
    //   

    //   // USER SUBJECT ACCURACY
    //   const sb_correct_ans2 = corr_sb_wise[subject_id2].length;
    //   const sb_accuracy2 =
    //     sb_attemted2 === 0
    //       ? 0
    //       : ((sb_correct_ans2 / sb_attemted2) * 100).toFixed(2);
    //   // console.log("sb_accuracy2",sb_accuracy2)

    //   // CALCULATING USER TOTAL TIME FOR CORRECT QUESTION SUBJECT-WISE
    //   const corr_ans_time = corr_sb_wise[subject_id2].map(
    //     (sbt_query2) => sbt_query2.answer_time
    //   );

    //   // CALCULATING USER TOTAL TIME FOR WRONG QUESTION SUBJECT-WISE
    //   const wrong_ans_time = wrong_sb_wise[subject_id2].map(
    //     (sbt_query2) => sbt_query2.answer_time
    //   );

    //   // CALCULATING USER TOTAL TIME FOR SEEN BUT UNATTEMPTED QUESTION SUBJECT-WISE
    //   const seen_unattempted_ans_time = seen_but_unattempted_sb_wise[
    //     subject_id2
    //   ].map((sbt_query2) => sbt_query2.answer_time);

    //   // CALCULATING USER TOTAL TIME SUBJECT-WISE
    //   const ans_time2 = [
    //     ...corr_ans_time,
    //     ...wrong_ans_time,
    //     ...seen_unattempted_ans_time,
    //   ];

    //   // CONVERTING THE TOTAL TIME IN HOUR, MINUTE, AND SECONDS
    //   let totalSeconds = 0;

    //   ans_time2.forEach((element) => {
    //     const [hours, minutes, seconds] = element.split(":").map(Number);
    //     totalSeconds += hours * 3600 + minutes * 60 + seconds;
    //   });

    //   const hours = Math.floor(totalSeconds / 3600);
    //   const minutes = Math.floor((totalSeconds % 3600) / 60);
    //   const seconds = totalSeconds % 60;

    //   const sb_time2 = `${hours.toString().padStart(2, "0")}:${minutes
    //     .toString()
    //     .padStart(2, "0")}:${seconds.toString().padStart(2, "0")}`;
    //   // 
    //   

    //   // USER SCORE PERCENTAGE
    //   const score_percentage2 =
    //     t_sb_marks2 === 0
    //       ? 0
    //       : ((t_sb_marks2 / sb_total_marks2) * 100).toFixed(2);
    //   

    //   // USER ATTEMPTED PERCENTAGE
    //   const attempted_percentage2 = (
    //     (sb_attemted2 / sb_total_ques2) *
    //     100
    //   ).toFixed(2);
    //   

    //   // USER TIME PERCENTAGE
    //   const time_percentage2 = ((totalSeconds / (time * 100)) * 100).toFixed(2);
    //   

    //   

    //   resp3.push({
    //     subject_id: subject_id2,
    //     SubjectName: total_subjects[subject_id2],
    //     SubScore: t_sb_marks2,
    //     SubTotalMarks: sb_total_marks2,
    //     SubAttempted: sb_attemted2,
    //     SubTotalQuestion: sb_total_ques2,
    //     SubAccuracy: sb_accuracy2,
    //     SubTakingTime: sb_time2,
    //     SubTotalTime: time,
    //     score_percentage: score_percentage2,
    //     attempted_percentage: attempted_percentage2,
    //     time_percentage: time_percentage2,
    //   });
    // }

    // Logic to calculate user data
    const userData = await calculateUserData(
      req.body.email_id,
      req.body.paper_code,
      req.body.exam_mode_id,
      req.body.test_series_id,
      collection
    );

    // 
    if (!userData) {
      return res.status(404).json({
        status: "fail",
        message: "You haven't attempted this test yet.",
      });
    }

    const resp = userData.resp2;
    const you_total_attempted = userData.you_total_attempted;
    const obtain_marks = userData.obtain_marks;
    // const your_score_perc2 = ((obtain_marks / total_marks) * 100).toFixed(2);
    const your_score_perc2 = userData.score_perc2;
    const you_total_correct = userData.you_total_correct;
    // const your_correct_perc2 = ((you_total_correct / total_ques) * 100).toFixed(2);
    const your_correct_perc2 = userData.correct_perc2;
    const you_total_wrong = userData.you_total_wrong;
    // const your_wrong_perc2 = ((you_total_wrong / total_ques) * 100).toFixed(2);
    const your_wrong_perc2 = userData.wrong_perc2;
    const total_time_taken = userData.total_time_taken;
    // const your_time_perc2 = (( timeStringToSeconds(total_time_taken)/ (time * 60)) * 100).toFixed(2);
    const your_time_perc2 = userData.time_perc2;
    const accuracy = userData.accuracy;
    const percentile = userData.percentile;
    const rank = userData.rank;

    // TOPPERS DATA

    const topper_query = collection[0];
    const topper_email = topper_query.email_id;
    const topper_total_marks = topper_query.total_marks;
    const topper_total_time_taken = topper_query.total_time_taken;
    // console.log("obtain_marks2, total_time_taken2", obtain_marks2, total_time_taken2)

    const topperData = await calculateUserData(
      topper_email,
      req.body.paper_code,
      req.body.exam_mode_id,
      req.body.test_series_id,
      collection
    );
    // 

    // 

    const tp_subject = topperData.resp2;
    const tp_total_attempted2 = topperData.you_total_attempted;
    const tp_obtain_marks2 = topperData.obtain_marks;
    const topper_score_perc2 = topperData.score_perc2;
    const tp_total_correct2 = topperData.you_total_correct;
    const topper_correct_perc2 = topperData.correct_perc2;
    const tp_wrong_question2 = topperData.you_total_wrong;
    const topper_wrong_perc2 = topperData.wrong_perc2;
    const tp_total_time_taken2 = topperData.total_time_taken;
    const topper_time_perc2 = topperData.time_perc2;
    const tp_accuracy2 = topperData.accuracy;
    const tp_percentile2 = topperData.percentile;
    const tp_rank2 = topperData.rank;

    // 

    const compare = [
      {
        TotalScore: total_marks, // mock test total marks
        TotalTime: time,
        // YourTime: time,

        YourScore: obtain_marks,
        your_score_perc: your_score_perc2,
        YourCorrect: you_total_correct,
        your_correct_perc: your_correct_perc2,
        YourWrong: you_total_wrong,
        your_wrong_perc: your_wrong_perc2,
        // AvgTotalTimeTaken: total_time_taken,
        YourTime: total_time_taken,
        your_time_perc: your_time_perc2,
        YourAccuracy: accuracy,

        TopperScore: tp_obtain_marks2,
        topper_score_perc: topper_score_perc2,
        TopperCorrect: tp_total_correct2,
        topper_correct_perc: topper_correct_perc2,
        TopperWrong: tp_wrong_question2,
        topper_wrong_perc: topper_wrong_perc2,
        TopperTime: tp_total_time_taken2,
        topper_time_perc: topper_time_perc2,
        TopperAccuracy: tp_accuracy2,

        topperSubjects: tp_subject,
      },
    ];

    const transformedData = {
      overall: {
        user: {
          score: obtain_marks,
          total_marks: total_marks,
          accuracy: accuracy,
          correct: you_total_correct,
          total_questions: total_ques,
          wrong: you_total_wrong,
          time_taken: total_time_taken,
          total_time: time,
          score_percentage: your_score_perc2,
          correct_percentage: your_correct_perc2,
          wrong_percentage: your_wrong_perc2,
          time_percentage: your_time_perc2,
        },
        topper: {
          score: tp_obtain_marks2,
          total_marks: total_marks,
          accuracy: tp_accuracy2,
          correct: tp_total_correct2,
          total_questions: total_ques,
          wrong: tp_wrong_question2,
          time_taken: tp_total_time_taken2,
          total_time: time,
          score_percentage: topper_score_perc2,
          correct_percentage: topper_correct_perc2,
          wrong_percentage: topper_wrong_perc2,
          time_percentage: topper_time_perc2,
        },
      },
      subjects: resp.map((subject) => ({
        SubjectName: subject.SubjectName,
        user: {
          score: subject.SubScore,
          total_marks: subject.SubTotalMarks,
          accuracy: subject.SubAccuracy,
          correct: subject.SubjectCorrectAttempted,
          total_questions: subject.SubTotalQuestion,
          wrong: subject.SubjectWrongAttempted,
          time_taken: subject.SubTakingTime,
          total_time: subject.SubTotalTime,
          score_percentage: subject.score_percentage,
          correct_percentage: subject.SubjectCorrectAttemptedPerc,
          wrong_percentage: subject.SubjectWrongAttemptedPerc,
          time_percentage: subject.time_percentage,
        },
        topper: topperData.resp2.find(
          (tpSub) => tpSub.SubjectName === subject.SubjectName
        )
          ? {
              score: topperData.resp2.find(
                (tpSub) => tpSub.SubjectName === subject.SubjectName
              ).SubScore,
              total_marks: topperData.resp2.find(
                (tpSub) => tpSub.SubjectName === subject.SubjectName
              ).SubTotalMarks,
              accuracy: topperData.resp2.find(
                (tpSub) => tpSub.SubjectName === subject.SubjectName
              ).SubAccuracy,
              correct: topperData.resp2.find(
                (tpSub) => tpSub.SubjectName === subject.SubjectName
              ).SubjectCorrectAttempted,
              total_questions: topperData.resp2.find(
                (tpSub) => tpSub.SubjectName === subject.SubjectName
              ).SubTotalQuestion,
              wrong: topperData.resp2.find(
                (tpSub) => tpSub.SubjectName === subject.SubjectName
              ).SubjectWrongAttempted,
              time_taken: topperData.resp2.find(
                (tpSub) => tpSub.SubjectName === subject.SubjectName
              ).SubTakingTime,
              total_time: topperData.resp2.find(
                (tpSub) => tpSub.SubjectName === subject.SubjectName
              ).SubTotalTime,
              score_percentage: topperData.resp2.find(
                (tpSub) => tpSub.SubjectName === subject.SubjectName
              ).score_percentage,
              correct_percentage: topperData.resp2.find(
                (tpSub) => tpSub.SubjectName === subject.SubjectName
              ).SubjectCorrectAttemptedPerc,
              wrong_percentage: topperData.resp2.find(
                (tpSub) => tpSub.SubjectName === subject.SubjectName
              ).SubjectWrongAttemptedPerc,
              time_percentage: topperData.resp2.find(
                (tpSub) => tpSub.SubjectName === subject.SubjectName
              ).time_percentage,
            }
          : {},
      })),
    };

    // 

    // const tp_answer_query = await AnswerList.find({
    //   email_id: topper_email,
    //   paper_code: req.body.paper_code,
    //   exam_mode_id: req.body.exam_mode_id,
    //   test_series_id: req.body.test_series_id,
    //   answer_status: { $in: [1, 4] },
    // });

    // const tp_total_attempted = tp_answer_query.length;
    // const tp_corr = [];
    // const wrong_ques = [];
    // tp_answer_query.forEach((tp_row) => {
    //   const tp_ques_no = tp_row.question_no;
    //   const tp_choose_answer = tp_row.answer;
    //   const tp_correct_answer = tp_row.correct_answer;
    //   if (tp_correct_answer === tp_choose_answer) {
    //     tp_corr.push(tp_choose_answer);
    //   } else {
    //     wrong_ques.push(tp_choose_answer);
    //   }
    // });

    // const tp_total_correct = tp_corr.length;
    // const tp_accuracy =
    //   tp_total_attempted === 0
    //     ? 0
    //     : ((tp_total_correct * 100) / tp_total_attempted).toFixed(2);
    // const tp_wrong_question = wrong_ques.length;

    // const tp_query = await RankingTable.findOne({
    //   email_id: topper_email,
    //   paper_code: req.body.paper_code,
    // });

    // const tp_obtain_marks = tp_query.total_marks;
    // const tp_total_time_taken = tp_query.total_time_taken;

    // const your_score_perc = ((obtain_marks / total_marks) * 100).toFixed(2);
    // const your_correct_perc = ((you_total_correct / total_ques) * 100).toFixed(
    //   2
    // );
    // const your_wrong_perc = ((you_total_wrong / total_ques) * 100).toFixed(2);

    // const tmp_time = total_time_taken.split(":");
    // let y_total = 0;
    // y_total += parseInt(tmp_time[0]) * 3600;
    // y_total += parseInt(tmp_time[1]) * 60;
    // y_total += parseInt(tmp_time[2]);
    // const your_time_perc = ((y_total / (time * 60)) * 100).toFixed(2);

    // const topper_score_perc = ((tp_obtain_marks / total_marks) * 100).toFixed(
    //   2
    // );
    // const topper_correct_perc = ((tp_total_correct / total_ques) * 100).toFixed(
    //   2
    // );
    // const topper_wrong_perc = ((tp_wrong_question / total_ques) * 100).toFixed(
    //   2
    // );

    // const tp_tmp = tp_total_time_taken.split(":");
    // let tp_total = 0;
    // tp_total += parseInt(tp_tmp[0]) * 3600;
    // tp_total += parseInt(tp_tmp[1]) * 60;
    // tp_total += parseInt(tp_tmp[2]);
    // const topper_time_perc = ((tp_total / (time * 60)) * 100).toFixed(2);

    // const compare = [
    //   {
    //     YourScore: obtain_marks,
    //     TotalScore: total_marks,
    //     YourAccuracy: accuracy,
    //     YourCorrect: you_total_correct,
    //     YourWrong: you_total_wrong,
    //     YourTime: time,
    //     TopperScore: tp_obtain_marks,
    //     TopperAccuracy: tp_accuracy,
    //     TopperCorrect: tp_total_correct,
    //     TopperWrong: tp_wrong_question,
    //     TopperTime: tp_total_time_taken,
    //     AvgTotalTimeTaken: total_time_taken,
    //     your_score_perc: your_score_perc,
    //     your_correct_perc: your_correct_perc,
    //     your_wrong_perc: your_wrong_perc,
    //     topper_score_perc: topper_score_perc,
    //     topper_correct_perc: topper_correct_perc,
    //     topper_wrong_perc: topper_wrong_perc,
    //     your_time_perc: your_time_perc,
    //     topper_time_perc: topper_time_perc,
    //   },
    // ];

    const top_rnk = collection.slice(0, 10);
    const top_ranker = [];
    for (const t_rnk of top_rnk) {
      const tr_email = t_rnk.email_id;
      const tr_marks = t_rnk.total_marks;

      // 
      // 

      const name_query = await StudentRegister.findOne({ email_id: tr_email });
      // 
      const full_name = name_query
        ? name_query.full_name
        : tr_email.split("@")[0].replace(/[0-9]/g, "");

      top_ranker.push({
        Name: full_name,
        RankerMarks: tr_marks,
      });
    }

    const graph_average_marks = total_marks / 10;
    const ar = [];
    const gdata = [];

    for (let i = 0; i < total_marks; i += graph_average_marks) {
      const k = i + graph_average_marks;

      const graph_sql = collection.filter(
        (item) => item.total_marks >= i && item.total_marks < k
      );

      const graph_student_count = graph_sql.length;

      ar.push(`${i}-${k}`);
      gdata.push(graph_student_count);
    }

    const graph = [
      {
        label: ar,
        data: gdata,
      },
    ];

    let cutoff_data = await CategoryCutoffTable.findOne({
      paper_code: req.body.paper_code,
      exam_mode_id: req.body.exam_mode_id,
    });

    if (!cutoff_data) {
      cutoff_data = {
        ur: "",
        ews: "",
        obc: "",
        sc: "",
        st: "",
        oh: "",
        hh: "",
        vh: "",
        Others_PWD: "",
        esm: "",
        cutoff_status: 0,
      };
    } else {
      cutoff_data = {
        ur: cutoff_data.ur,
        ews: cutoff_data.ews,
        obc: cutoff_data.obc,
        sc: cutoff_data.sc,
        st: cutoff_data.st,
        oh: cutoff_data.oh,
        hh: cutoff_data.hh,
        vh: cutoff_data.vh,
        Others_PWD: cutoff_data.Others_PWD,
        esm: cutoff_data.esm,
        cutoff_status: 1,
      };
    }

    const y_total_attempted = (
      (you_total_attempted / total_ques) *
      100
    ).toFixed(2);

    let ratingData = await PerformanceRating.findOne({
      email_id: req.body.email_id,
      paper_code: req.body.paper_code,
      exam_mode_id: parseInt(req.body.exam_mode_id),
      test_series_id: parseInt(req.body.test_series_id),
    }).select({ rating: 1 });

    // 

    const match = [
      {
        Rank: rank,
        TotalStudent: total_std,
        Score: obtain_marks,
        TotalMarks: total_marks,
        Attempted: you_total_attempted,
        TotalQuestions: total_ques,
        Accuracy: accuracy,
        Percentile: percentile,
        Totaltime: time,
        TotalTimeTaken: total_time_taken,
        Subjects: resp,
        compare: compare,
        transformedData,
        TopRanker: top_ranker,
        graph: graph,
        your_score_perc: your_score_perc2,
        y_total_attempted: y_total_attempted,
        your_time_perc: your_time_perc2,
        ur: cutoff_data.ur,
        ews: cutoff_data.ews,
        obc: cutoff_data.obc,
        sc: cutoff_data.sc,
        st: cutoff_data.st,
        oh: cutoff_data.oh,
        hh: cutoff_data.hh,
        vh: cutoff_data.vh,
        Others_PWD: cutoff_data.Others_PWD,
        esm: cutoff_data.esm,
        cutoff_status: cutoff_data.cutoff_status,
        averageMarks,
        medianTotalMarks,
        ratingData,
      },
    ];

    res.status(200).json(match);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Internal Server Error" });
  }
};

// exports.attempted = async (req, res) => {
//   try {
//     let table;
//     if (req.body.exam_mode_id == 1) {
//       table = "full_test_table";
//     } else if (req.body.exam_mode_id == 2) {
//       table = "subject_test_table";
//     } else if (req.body.exam_mode_id == 3) {
//       table = "chapter_test_table";
//     } else {
//       table = "previous_test_table";
//     }

//     // CHECKING THE AVERAGE AND MEDIAN
//     const collection = await RankingTable.find({
//       paper_code: req.body.paper_code,
//       exam_mode_id: parseInt(req.body.exam_mode_id),
//       test_series_id: parseInt(req.body.test_series_id),
//     }).sort({ total_marks: -1 });

//     // 

//     let totalMarksSum = 0;
//     const totalMarksArray = collection.map((doc) => doc.total_marks);
//     // 

//     totalMarksArray.forEach((mark) => {
//       totalMarksSum += mark;
//     });

//     const averageMarks = totalMarksSum / collection.length;

//     let medianTotalMarks;
//     const mid = Math.floor(totalMarksArray.length / 2);

//     if (totalMarksArray.length % 2 === 0) {
//       medianTotalMarks = (totalMarksArray[mid - 1] + totalMarksArray[mid]) / 2;
//     } else {
//       medianTotalMarks = totalMarksArray[mid];
//     }

//     
//     

//     // MOCK TEST DATA
//     const total_std = collection.length;

//     const m_queryTable = await mongoose
//       .model(table)
//       .find({ paper_code: req.body.paper_code })
//       .select({
//         marks: 1,
//         minus_marking: 1,
//         id: 1,
//         paper_id: 1,
//         question_id: 1,
//         subject_id: 1,
//       })
//       .sort({ paper_id: 1 });

//     

//     // MOCK TEST DATA: postive_marks, negative_marks
//     const postive_marks = m_queryTable[0].marks;
//     const negative_marks = m_queryTable[0].minus_marking;

//     const subject_question = {};

//     // MOCK TEST DATA: TOTAL QUESTIONS, PAPER CODE, SUBJECT ID , QUESTION ID
//     for (const sb_count of m_queryTable) {
//       if (!subject_question[sb_count.subject_id]) {
//         subject_question[sb_count.subject_id] = [];
//       }
//       subject_question[sb_count.subject_id].push(sb_count);
//     }
//     // 

//     const sub_query = await PaperCodeMasterTable.find({
//       paper_code: req.body.paper_code,
//       exam_mode_id: parseInt(req.body.exam_mode_id),
//     });

//     // MOCK TEST DATA: total marks, total questions, time, No. of subjects
//     const total_marks = sub_query[0].marks;
//     const total_ques = sub_query[0].questions;
//     const time = sub_query[0].time;

//     const total_subjects = {};
//     const subjects_table = await SubjectMasterTable.find({}).select({
//       id: 1,
//       subject_name: 1,
//       _id: -1,
//     });

//     // MOCK TEST DATA: EXTRACTING SUBJECT NAME FROM SUBJECT ID
//     for (const sb of sub_query) {
//       if (!total_subjects[sb.subject_id]) {
//         total_subjects[sb.subject_id] = "";
//       }
//       const subject = subjects_table.find((s) => s.id === sb.subject_id); // Find subject object corresponding to subject_id
//       
//       if (subject) {
//         total_subjects[sb.subject_id] = subject.subject_name; // Assign subject_name to the property for that subject_id
//       }
//     }
//     const total_subject_count = Object.keys(total_subjects).length; // Count the total number of unique subjects

//     
//     

//     // //USER DATA (SCORE)
//     const data = collection.find((item) => item.email_id === req.body.email_id);

//     const obtain_marks = data.total_marks;
//     const total_time_taken = data.total_time_taken;

//     // CALCULATING USER RANK
//     const data_rank_c = collection.filter(
//       (item) =>
//         item.paper_code === req.body.paper_code &&
//         item.exam_mode_id === parseInt(req.body.exam_mode_id) &&
//         item.test_series_id === parseInt(req.body.test_series_id) &&
//         // item.total_marks > rank_rmark
//         item.total_marks > obtain_marks
//     );

//     const data_rank = data_rank_c.length + 1;

//     // 

//     const user_seen_list = await AnswerList.find({
//       email_id: req.body.email_id,
//       paper_code: req.body.paper_code,
//       exam_mode_id: req.body.exam_mode_id,
//       test_series_id: req.body.test_series_id,
//       // answer_status: { $in: [1, 4] },
//     }).sort({ question_no: 1 });

//     const answer_query = user_seen_list.filter((answer) =>
//       [1, 4].includes(answer.answer_status)
//     );

//     const you_total_attempted = answer_query.length;

//     const corr = [];
//     const wrong = [];
//     const corr_sb_wise = {};
//     const wrong_sb_wise = {};
//     const seen_but_unattempted_sb_wise = {};

//     user_seen_list.forEach((row) => {
//       // console.log("FOR EACH")
//       const ques_no = row.question_no;
//       const subject_id = row.subject_id;
//       const choose_answer = row.answer;
//       const correct_answer = row.correct_answer;
//       // console.log("choose_answer", choose_answer)
//       // console.log("correct_answer", correct_answer)

//       if (choose_answer !== "") {
//         if (correct_answer === choose_answer) {
//           // corr.push(correct_answer);
//           corr.push(row);

//           if (!corr_sb_wise[subject_id]) {
//             corr_sb_wise[subject_id] = [];
//           }
//           corr_sb_wise[subject_id].push(row);
//         } else {
//           // wrong.push(choose_answer);
//           wrong.push(row);
//           // 
//           if (!wrong_sb_wise[subject_id]) {
//             wrong_sb_wise[subject_id] = [];
//           }
//           wrong_sb_wise[subject_id].push(row);
//         }
//       } else {
//         // 
//         if (!seen_but_unattempted_sb_wise[subject_id]) {
//           seen_but_unattempted_sb_wise[subject_id] = [];
//         }
//         seen_but_unattempted_sb_wise[subject_id].push(row);
//       }
//     });

//     const you_total_correct = corr.length;

//     const you_total_wrong = wrong.length;

//     const rank = data_rank;

//     const accuracy =
//       you_total_attempted === 0
//         ? 0
//         : ((you_total_correct * 100) / you_total_attempted).toFixed(2);

//     const percentile = (((total_std - rank) / total_std) * 100).toFixed(2);

//     const resp = [];

//     for (const sb of sub_query) {
//       const subject_id2 = sb.subject_id;
//       // 

//       // SUBJECT TOTAL QUESTION (SUBJECT)
//       const sb_total_ques2 = subject_question[subject_id2].length;
//       // console.log("sb_total_ques2",sb_total_ques2)

//       // SUBJECT TOTAL MARKS (SUBJECT)
//       const sb_total_marks2 =
//         subject_question[subject_id2].length * postive_marks;
//       // 

//       // USER TOTAL ATTEMPTED (SUBJECT)
//       const sb_attemted2 =
//         corr_sb_wise[subject_id2].length + wrong_sb_wise[subject_id2].length;
//       // 

//       // USER POSITIVE MARK
//       const pos_marks2 = corr_sb_wise[subject_id2].length * postive_marks;

//       // USER NEGATIVE MARK
//       const neg_marks2 = wrong_sb_wise[subject_id2].length * negative_marks;

//       // USER SCORE (SUBJECT)
//       const t_sb_marks2 = pos_marks2 - neg_marks2;
//       

//       // USER SUBJECT ACCURACY
//       const sb_correct_ans2 = corr_sb_wise[subject_id2].length;
//       const sb_accuracy2 =
//         sb_attemted2 === 0
//           ? 0
//           : ((sb_correct_ans2 / sb_attemted2) * 100).toFixed(2);
//       // console.log("sb_accuracy2",sb_accuracy2)

//       // CALCULATING USER TOTAL TIME FOR CORRECT QUESTION SUBJECT-WISE
//       const corr_ans_time = corr_sb_wise[subject_id2].map(
//         (sbt_query2) => sbt_query2.answer_time
//       );

//       // CALCULATING USER TOTAL TIME FOR WRONG QUESTION SUBJECT-WISE
//       const wrong_ans_time = wrong_sb_wise[subject_id2].map(
//         (sbt_query2) => sbt_query2.answer_time
//       );

//       // CALCULATING USER TOTAL TIME FOR SEEN BUT UNATTEMPTED QUESTION SUBJECT-WISE
//       const seen_unattempted_ans_time = seen_but_unattempted_sb_wise[
//         subject_id2
//       ].map((sbt_query2) => sbt_query2.answer_time);

//       // CALCULATING USER TOTAL TIME SUBJECT-WISE
//       const ans_time2 = [
//         ...corr_ans_time,
//         ...wrong_ans_time,
//         ...seen_unattempted_ans_time,
//       ];

//       // CONVERTING THE TOTAL TIME IN HOUR, MINUTE, AND SECONDS
//       let totalSeconds = 0;

//       ans_time2.forEach((element) => {
//         const [hours, minutes, seconds] = element.split(":").map(Number);
//         totalSeconds += hours * 3600 + minutes * 60 + seconds;
//       });

//       const hours = Math.floor(totalSeconds / 3600);
//       const minutes = Math.floor((totalSeconds % 3600) / 60);
//       const seconds = totalSeconds % 60;

//       const sb_time2 = `${hours.toString().padStart(2, "0")}:${minutes
//         .toString()
//         .padStart(2, "0")}:${seconds.toString().padStart(2, "0")}`;
//       // 
//       

//       // USER SCORE PERCENTAGE
//       const score_percentage2 =
//         t_sb_marks2 === 0
//           ? 0
//           : ((t_sb_marks2 / sb_total_marks2) * 100).toFixed(2);
//       

//       // USER ATTEMPTED PERCENTAGE
//       const attempted_percentage2 = (
//         (sb_attemted2 / sb_total_ques2) *
//         100
//       ).toFixed(2);
//       

//       // USER TIME PERCENTAGE
//       const time_percentage2 = ((totalSeconds / (time * 100)) * 100).toFixed(2);
//       

//       

//       resp.push({
//         subject_id: subject_id2,
//         SubjectName: total_subjects[subject_id2],
//         SubScore: t_sb_marks2,
//         SubTotalMarks: sb_total_marks2,
//         SubAttempted: sb_attemted2,
//         SubTotalQuestion: sb_total_ques2,
//         SubAccuracy: sb_accuracy2,
//         SubTakingTime: sb_time2,
//         SubTotalTime: time,
//         score_percentage: score_percentage2,
//         attempted_percentage: attempted_percentage2,
//         time_percentage: time_percentage2,
//       });

//     }

//     // TOPPERS DATA

//     const topper_query = collection[0];
//     const topper_email = topper_query.email_id;
//     const topper_total_marks = topper_query.total_marks;
//     const topper_total_time_taken = topper_query.total_time_taken;
//     // console.log("obtain_marks2, total_time_taken2", obtain_marks2, total_time_taken2)

//     const tp_answer_query = await AnswerList.find({
//       email_id: topper_email,
//       paper_code: req.body.paper_code,
//       exam_mode_id: req.body.exam_mode_id,
//       test_series_id: req.body.test_series_id,
//       answer_status: { $in: [1, 4] },
//     });

//     const tp_total_attempted = tp_answer_query.length;
//     const tp_corr = [];
//     const wrong_ques = [];
//     tp_answer_query.forEach((tp_row) => {
//       const tp_ques_no = tp_row.question_no;
//       const tp_choose_answer = tp_row.answer;
//       const tp_correct_answer = tp_row.correct_answer;
//       if (tp_correct_answer === tp_choose_answer) {
//         tp_corr.push(tp_choose_answer);
//       } else {
//         wrong_ques.push(tp_choose_answer);
//       }
//     });

//     const tp_total_correct = tp_corr.length;
//     const tp_accuracy =
//       tp_total_attempted === 0
//         ? 0
//         : ((tp_total_correct * 100) / tp_total_attempted).toFixed(2);
//     const tp_wrong_question = wrong_ques.length;

//     const tp_query = await RankingTable.findOne({
//       email_id: topper_email,
//       paper_code: req.body.paper_code,
//     });

//     const tp_obtain_marks = tp_query.total_marks;
//     const tp_total_time_taken = tp_query.total_time_taken;

//     const your_score_perc = ((obtain_marks / total_marks) * 100).toFixed(2);
//     const your_correct_perc = ((you_total_correct / total_ques) * 100).toFixed(
//       2
//     );
//     const your_wrong_perc = ((you_total_wrong / total_ques) * 100).toFixed(2);

//     const tmp_time = total_time_taken.split(":");
//     let y_total = 0;
//     y_total += parseInt(tmp_time[0]) * 3600;
//     y_total += parseInt(tmp_time[1]) * 60;
//     y_total += parseInt(tmp_time[2]);
//     const your_time_perc = ((y_total / (time * 60)) * 100).toFixed(2);

//     const topper_score_perc = ((tp_obtain_marks / total_marks) * 100).toFixed(
//       2
//     );
//     const topper_correct_perc = ((tp_total_correct / total_ques) * 100).toFixed(
//       2
//     );
//     const topper_wrong_perc = ((tp_wrong_question / total_ques) * 100).toFixed(
//       2
//     );

//     const tp_tmp = tp_total_time_taken.split(":");
//     let tp_total = 0;
//     tp_total += parseInt(tp_tmp[0]) * 3600;
//     tp_total += parseInt(tp_tmp[1]) * 60;
//     tp_total += parseInt(tp_tmp[2]);
//     const topper_time_perc = ((tp_total / (time * 60)) * 100).toFixed(2);

//     const compare = [
//       {
//         YourScore: obtain_marks,
//         TotalScore: total_marks,
//         YourAccuracy: accuracy,
//         YourCorrect: you_total_correct,
//         YourWrong: you_total_wrong,
//         YourTime: time,
//         TopperScore: tp_obtain_marks,
//         TopperAccuracy: tp_accuracy,
//         TopperCorrect: tp_total_correct,
//         TopperWrong: tp_wrong_question,
//         TopperTime: tp_total_time_taken,
//         AvgTotalTimeTaken: total_time_taken,
//         your_score_perc: your_score_perc,
//         your_correct_perc: your_correct_perc,
//         your_wrong_perc: your_wrong_perc,
//         topper_score_perc: topper_score_perc,
//         topper_correct_perc: topper_correct_perc,
//         topper_wrong_perc: topper_wrong_perc,
//         your_time_perc: your_time_perc,
//         topper_time_perc: topper_time_perc,
//       },
//     ];

//     const top_rnk = collection.slice(0, 10);
//     const top_ranker = [];
//     for (const t_rnk of top_rnk) {
//       const tr_email = t_rnk.email_id;
//       const tr_marks = t_rnk.total_marks;

//       const name_query = await StudentRegister.findOne({ email_id: tr_email });
//       const full_name = name_query
//         ? name_query.full_name
//         : tr_email.split("@")[0].replace(/[0-9]/g, "");

//       top_ranker.push({
//         Name: full_name,
//         RankerMarks: tr_marks,
//       });
//     }

//     const graph_average_marks = total_marks / 10;
//     const ar = [];
//     const gdata = [];

//     for (let i = 0; i < total_marks; i += graph_average_marks) {
//       const k = i + graph_average_marks;

//       const graph_sql = collection.filter(
//         (item) => item.total_marks >= i && item.total_marks < k
//       );

//       const graph_student_count = graph_sql.length;

//       ar.push(`${i}-${k}`);
//       gdata.push(graph_student_count);
//     }

//     const graph = [
//       {
//         label: ar,
//         data: gdata,
//       },
//     ];

//     let cutoff_data = await CategoryCutoffTable.findOne({
//       paper_code: req.body.paper_code,
//       exam_mode_id: req.body.exam_mode_id,
//     });

//     if (!cutoff_data) {
//       cutoff_data = {
//         ur: "",
//         ews: "",
//         obc: "",
//         sc: "",
//         st: "",
//         oh: "",
//         hh: "",
//         vh: "",
//         Others_PWD: "",
//         esm: "",
//         cutoff_status: 0,
//       };
//     } else {
//       cutoff_data = {
//         ur: cutoff_data.ur,
//         ews: cutoff_data.ews,
//         obc: cutoff_data.obc,
//         sc: cutoff_data.sc,
//         st: cutoff_data.st,
//         oh: cutoff_data.oh,
//         hh: cutoff_data.hh,
//         vh: cutoff_data.vh,
//         Others_PWD: cutoff_data.Others_PWD,
//         esm: cutoff_data.esm,
//         cutoff_status: 1,
//       };
//     }

//     const y_total_attempted = (
//       (you_total_attempted / total_ques) *
//       100
//     ).toFixed(2);

//     const match = [
//       {
//         Rank: rank,
//         TotalStudent: total_std,
//         Score: obtain_marks,
//         TotalMarks: total_marks,
//         Attempted: you_total_attempted,
//         TotalQuestions: total_ques,
//         Accuracy: accuracy,
//         Percentile: percentile,
//         Totaltime: time,
//         TotalTimeTaken: total_time_taken,
//         Subjects: resp,
//         compare: compare,
//         TopRanker: top_ranker,
//         graph: graph,
//         your_score_perc: your_score_perc,
//         y_total_attempted: y_total_attempted,
//         your_time_perc: your_time_perc,
//         ur: cutoff_data.ur,
//         ews: cutoff_data.ews,
//         obc: cutoff_data.obc,
//         sc: cutoff_data.sc,
//         st: cutoff_data.st,
//         oh: cutoff_data.oh,
//         hh: cutoff_data.hh,
//         vh: cutoff_data.vh,
//         Others_PWD: cutoff_data.Others_PWD,
//         esm: cutoff_data.esm,
//         cutoff_status: cutoff_data.cutoff_status,
//         averageMarks,
//         medianTotalMarks,
//       },
//     ];

//     res.json(match);
//   } catch (error) {
//     console.error(error);
//     res.status(500).json({ error: "Internal Server Error" });
//   }
// };

// exports.attempted = async (req, res) => {

//   //   async function runBenchmark() {
//   //     const iterations = 100; // Number of iterations to run
//   //     const startTime1 = process.hrtime.bigint();
//   //     for (let i = 0; i < iterations; i++) {
//   //         await operation1();
//   //     }
//   //     const endTime1 = process.hrtime.bigint();
//   //     const elapsed1 = Number(endTime1 - startTime1) / 1e6; // Convert nanoseconds to milliseconds

//   //     const startTime2 = process.hrtime.bigint();
//   //     for (let i = 0; i < iterations; i++) {
//   //         await operation2();
//   //     }
//   //     const endTime2 = process.hrtime.bigint();
//   //     const elapsed2 = Number(endTime2 - startTime2) / 1e6; // Convert nanoseconds to milliseconds

//   //     
//   //     
//   // }

//   // async function operation1() {
//   //     const collection = await RankingTable.aggregate([
//   //         {
//   //             $match: {
//   //                 paper_code: 'some_paper_code',
//   //                 exam_mode_id: 1,
//   //                 test_series_id: 1,
//   //             },
//   //         },
//   //         {
//   //             $group: {
//   //                 _id: '$email_id',
//   //                 total_marks: { $max: '$total_marks' },
//   //             },
//   //         },
//   //         {
//   //             $sort: { total_marks: -1 },
//   //         },
//   //     ]);
//   //     return collection;
//   // }

//   // async function operation2() {
//   //     const collection2 = await RankingTable.find({
//   //         paper_code: 'some_paper_code',
//   //         exam_mode_id: 1,
//   //         test_series_id: 1,
//   //     }).select({ email_id: 1, total_marks: 1 }).sort({ total_marks: -1 });

//   //     // Calculate the average total_marks
//   //     let totalMarksSum = 0;
//   //     collection2.forEach(doc => {
//   //       totalMarksSum += doc.total_marks;
//   //     });
//   //     const averageTotalMarks = totalMarksSum / collection2.length;
//   //     return collection2;
//   // }

//       try {

//         // runBenchmark();

//           let table;
//           if (req.body.exam_mode_id == 1) {
//             table = 'full_test_table';
//           } else if (req.body.exam_mode_id == 2) {
//             table = 'subject_test_table';
//           } else if (req.body.exam_mode_id == 3) {
//             table = 'chapter_test_table';
//           } else {
//             table = 'previous_test_table';
//           }

//           // const collection = await RankingTable.aggregate([
//           //   {
//           //     $match: {
//           //       paper_code: req.body.paper_code,
//           //       exam_mode_id: parseInt(req.body.exam_mode_id),
//           //       test_series_id: parseInt(req.body.test_series_id),
//           //     },
//           //   },
//           //   {
//           //     $group: {
//           //       _id: '$email_id',
//           //       total_marks: { $max: '$total_marks' },
//           //     },
//           //   },
//           //   {
//           //     $sort: { total_marks: -1 },
//           //   },
//           // ])

//           const collection = await RankingTable.find({
//             paper_code: req.body.paper_code,
//             exam_mode_id: parseInt(req.body.exam_mode_id),
//             test_series_id: parseInt(req.body.test_series_id),
//           }).sort({total_marks: -1})

//           // let totalMarksSum = 0;
//           // collection.forEach(doc => {
//           //   totalMarksSum += doc.total_marks;
//           // });
//           // const averageMarks = totalMarksSum / collection.length;

//           // 

//           
//             let totalMarksSum = 0;
//             const totalMarksArray = collection.map(doc => doc.total_marks);

//             
//             totalMarksArray.forEach(mark => {
//                 totalMarksSum += mark;
//             });

//             const averageMarks = totalMarksSum / collection.length;

//             let medianTotalMarks;
//             const mid = Math.floor(totalMarksArray.length / 2);

//             if (totalMarksArray.length % 2 === 0) {
//                 medianTotalMarks = (totalMarksArray[mid - 1] + totalMarksArray[mid]) / 2;
//             } else {
//                 medianTotalMarks = totalMarksArray[mid];
//             }

//             
//             

//           // 
//           // console.log("line no 46 attemptecontroller" + collection)

//          const data = collection.find((item) => item.email_id === req.body.email_id);

//         //  console.log("CHECKING RANK", data)

//           const rank_mark = await RankingTable.findOne({
//             paper_code: req.body.paper_code,
//             email_id: req.body.email_id,
//             exam_mode_id: parseInt(req.body.exam_mode_id),
//             test_series_id: parseInt(req.body.test_series_id),
//           }).sort({ total_marks: -1 });

//           // console.log("RANK_MARK", rank_mark)

//           const rank_rmark = rank_mark.total_marks;

//           // 
//           // 
//           // 
//           // 

//           const data_rank_c = await RankingTable.aggregate([
//             {
//               $match: {
//                 paper_code: req.body.paper_code,
//                 exam_mode_id: parseInt(req.body.exam_mode_id),
//                 test_series_id: parseInt(req.body.test_series_id),
//                 total_marks: { $gt: rank_rmark },
//                 // total_marks: { $gt: rank_rmark },
//               },
//             },
//             {
//               $group: {
//                 _id: '$email_id',
//               },
//             },
//           ]);

//           const data_rank = data_rank_c.length + 1;

//           // console.log("DATA_RANK", data_rank)
//           // console.log("DATA_RANK_C", data_rank_c)

//           const total_std = collection.length;

//           // console.log("collection.length" + collection.length)

//           const topper_query = collection[0];
//           const topper_email = collection[0].email_id;

//           // console.log("topper_email" + topper_email)

//           // const total_attempted_std = await AnswerList.distinct('email_id');

//           // console.log("total_attempted_std length" + total_attempted_std.length)

//           const m_query = await RankingTable.findOne({
//             email_id: req.body.email_id,
//             paper_code: req.body.paper_code,
//             exam_mode_id: req.body.exam_mode_id,
//             test_series_id: req.body.test_series_id,
//           });

//           // 

//           const obtain_marks = m_query.total_marks;
//           const total_time_taken = m_query.total_time_taken;

//           // 
//           // 

//           const marks_query = await PaperCodeMasterTable.findOne({
//             paper_code: req.body.paper_code,
//             exam_mode_id: req.body.exam_mode_id,
//           });

//           const total_marks = marks_query.marks;
//           const total_ques = marks_query.questions;
//           const time = marks_query.time;

//           // 

//           const you_total_attempted1 = await AnswerList.aggregate([
//             {
//               $match: {
//                 email_id: req.body.email_id,
//                 paper_code: req.body.paper_code,
//                 exam_mode_id: parseInt(req.body.exam_mode_id),
//                 test_series_id: parseInt(req.body.test_series_id),
//                 answer_status: { $in: [1, 4] },
//               },
//             },
//             {
//               $group: {
//                 _id: '$question_no',
//               },
//             },
//           ]);

//           const count_attempted = you_total_attempted1.length;
//           // 

//           const you_total_attempted = count_attempted;

//           const answer_query = await AnswerList.find({
//             email_id: req.body.email_id,
//             paper_code: req.body.paper_code,
//             exam_mode_id: req.body.exam_mode_id,
//             test_series_id: req.body.test_series_id,
//             answer_status: { $in: [1, 4] },
//           });

//           const corr = [];
//           const wrong = [];

//           answer_query.forEach((row) => {
//             // console.log("FOR EACH")
//             const ques_no = row.question_no;
//             const choose_answer = row.answer;
//             const correct_answer = row.correct_answer;
//             if (correct_answer === choose_answer) {
//               corr.push(correct_answer);
//               // 
//               // 
//             } else {
//               // console.log('if correct_answer != choose_answer')
//               wrong.push(choose_answer);
//               // 
//             }
//           });

//           // 
//           // 

//           const you_total_correct = corr.length;
//           // 

//           const you_total_wrong = wrong.length;
//           // 

//           // const rank = 0
//           const rank = data_rank;

//           const accuracy = you_total_attempted === 0 ? 0 : ((you_total_correct * 100) / you_total_attempted).toFixed(2);
//           // 
//           const percentile = (((total_std - rank) / total_std) * 100).toFixed(2);
//           // 

//           const m_queryTable = await mongoose.model(table).findOne({ paper_code: req.body.paper_code });

//           // 

//           const postive_marks = m_queryTable.marks;
//           const negative_marks = m_queryTable.minus_marking;

//           // const sub_query = await PaperCodeMasterTable.aggregate([
//           //   {
//           //     $match: {
//           //       paper_code: req.body.paper_code,
//           //       exam_mode_id: parseInt(req.body.exam_mode_id),
//           //     },
//           //   },
//           //   {
//           //     $group: {
//           //       _id: '$subject_id',
//           //       questions: { $sum: '$questions' },
//           //       marks: { $sum: '$marks' },
//           //     },
//           //   },
//           // ]);

//           const sub_query = await PaperCodeMasterTable.find({
//             paper_code: req.body.paper_code,
//             exam_mode_id: parseInt(req.body.exam_mode_id),
//           })

//           // 

//           const total_subject = sub_query.length;
//           // const total_time = sub_query.length;
//           const total_time = m_queryTable.time;

//           const resp = [];

//           // console.log('sub_query' + sub_query)

//           for (const sb of sub_query) {
//             // const subject_id = sb._id;
//             const subject_id = sb.subject_id;
//             const questions = sb.questions;
//             const total_mrk = sb.marks;

//             // 
//             // 
//             // 

//             // const sb_query = await AnswerList.aggregate([
//             //   {
//             //     $match: {
//             //       email_id: req.body.email_id,
//             //       paper_code: req.body.paper_code,
//             //       // exam_mode_id: req.body.exam_mode_id,
//             //       // test_series_id: req.body.test_series_id,
//             //       exam_mode_id: parseInt(req.body.exam_mode_id),
//             //       test_series_id: parseInt(req.body.test_series_id),
//             //       subject_id: subject_id,
//             //       answer_status: { $in: [1, 4] },
//             //     },
//             //   },
//             //   {
//             //     $group: {
//             //       _id: '$question_no',
//             //     },
//             //   },
//             // ]);

//             const sb_query = await AnswerList.aggregate([
//               {
//                 $match: {
//                   email_id: req.body.email_id,
//                   paper_code: req.body.paper_code,
//                   exam_mode_id: parseInt(req.body.exam_mode_id),
//                   test_series_id: parseInt(req.body.test_series_id),
//                   subject_id: subject_id,
//                   answer_status: { $in: [1, 4] },
//                 },
//               },
//               {
//                 $group: {
//                   _id: '$question_no',
//                   answer: { $first: '$answer' }, // Include answer field in the output
//                   correct_answer: { $first: '$correct_answer' }, // Include correct_answer field in the output
//                 },
//               },
//             ]);

//             // 

//             const sb_corr_ans = [];
//             const n_marks = [];
//             const atmp = [];

//             sb_query.forEach((sb_ans_query) => {
//               // const ch_ans = sb_ans_query._id;
//               const ch_ans = sb_ans_query.answer;
//               // 
//               // console.log("sb_ans_query", sb_ans_query)

//               const corr_ans = sb_ans_query.correct_answer;
//               atmp.push(sb_ans_query._id);
//               // console.log("atmp sb_ans_query._id data", atmp)
//               if (ch_ans === corr_ans) {
//                 sb_corr_ans.push(ch_ans);
//                 // console.log("sb_corr_ans if ch_ans === corr_ans", sb_corr_ans)
//               } else {
//                 n_marks.push(ch_ans);
//                 // console.log("n_marks else ch_ans != corr_ans", n_marks)
//               }
//             });

//             const pos_marks = sb_corr_ans.length * postive_marks;
//             const neg_marks = n_marks.length * negative_marks;
//             const t_sb_marks = pos_marks - neg_marks;

//             const counn_subject_query = await mongoose.model(table).countDocuments({
//               paper_code: req.body.paper_code,
//               subject_id: subject_id,
//             });

//             // 

//             const sb_total_marks = counn_subject_query * postive_marks;
//             const sb_attemted = atmp.length;
//             const sb_total_ques = counn_subject_query;
//             const sb_correct_ans = sb_corr_ans.length;

//             const sb_accuracy = sb_attemted === 0 ? 0 : ((sb_correct_ans / sb_attemted) * 100).toFixed(2);

//             const sbj_time_query = await AnswerList.find({
//               email_id: req.body.email_id,
//               paper_code: req.body.paper_code,
//               // exam_mode_id: req.body.exam_mode_id,
//               // test_series_id: req.body.test_series_id,
//               exam_mode_id: parseInt(req.body.exam_mode_id),
//               test_series_id: parseInt(req.body.test_series_id),
//               subject_id: subject_id,
//             });

//             // 
//             // console.log("sbj_time_query", sbj_time_query)

//             const ans_time = sbj_time_query.map((sbt_query) => sbt_query.answer_time);

//             // 

//             let total = 0;
//             ans_time.forEach((element) => {
//               const temp = element.split(':');
//               total += parseInt(temp[0]) * 3600;
//               total += parseInt(temp[1]) * 60;
//               total += parseInt(temp[2]);
//             });

//             // 

//             // const sb_time = `${(total / 3600).toFixed(0)}:${((total / 60) % 60).toFixed(0)}:${(total % 60).toFixed(0)}`;

//             // const hours = Math.floor(total / 3600); // Calculate hours
//             // const minutes = Math.floor((total % 3600) / 60); // Calculate remaining minutes
//             // const seconds = Math.floor(total % 60); // Calculate remaining seconds

//             const hours = ('0' + Math.floor(total / 3600)).slice(-2); // Calculate hours
//             const minutes = ('0' + Math.floor((total % 3600) / 60)).slice(-2); // Calculate remaining minutes
//             const seconds = ('0' + Math.floor(total % 60)).slice(-2); // Calculate remaining seconds

//             const sb_time = `${hours}:${minutes}:${seconds}`; // Construct the formatted time string

//             // 

//             const score_percentage = t_sb_marks === 0 ? 0 : ((t_sb_marks / sb_total_marks) * 100).toFixed(2);
//             const attempted_percentage = ((sb_attemted / sb_total_ques) * 100).toFixed(2);
//             const time_percentage = ((total / (time * 100)) * 100).toFixed(2);

//             const subjectName = await SubjectMasterTable.findOne({id: subject_id}).select({_id: 0, subject_name: 1 });

//             // 

//             resp.push({
//               subject_id: subject_id,
//               SubjectName: subjectName.subject_name,
//               SubScore: t_sb_marks,
//               SubTotalMarks: sb_total_marks,
//               SubAttempted: sb_attemted,
//               SubTotalQuestion: sb_total_ques,
//               SubAccuracy: sb_accuracy,
//               SubTakingTime: sb_time,
//               SubTotalTime: 60,
//               score_percentage: score_percentage,
//               attempted_percentage: attempted_percentage,
//               time_percentage: time_percentage,
//             });
//           }

//           const tp_answer_query = await AnswerList.find({
//             email_id: topper_email,
//             paper_code: req.body.paper_code,
//             exam_mode_id: req.body.exam_mode_id,
//             test_series_id: req.body.test_series_id,
//             answer_status: { $in: [1, 4] },
//           });

//           const tp_total_attempted = tp_answer_query.length;
//           const tp_corr = [];
//           const wrong_ques = [];
//           tp_answer_query.forEach((tp_row) => {
//             const tp_ques_no = tp_row.question_no;
//             const tp_choose_answer = tp_row.answer;
//             const tp_correct_answer = tp_row.correct_answer;
//             if (tp_correct_answer === tp_choose_answer) {
//               tp_corr.push(tp_choose_answer);
//             } else {
//               wrong_ques.push(tp_choose_answer);
//             }
//           });

//           const tp_total_correct = tp_corr.length;
//           const tp_accuracy = tp_total_attempted === 0 ? 0 : ((tp_total_correct * 100) / tp_total_attempted).toFixed(2);
//           const tp_wrong_question = wrong_ques.length;

//           const tp_query = await RankingTable.findOne({
//             email_id: topper_email,
//             paper_code: req.body.paper_code,
//           });

//           // console.log("tp_query" + tp_query)

//           const tp_obtain_marks = tp_query.total_marks;
//           const tp_total_time_taken = tp_query.total_time_taken;

//           const your_score_perc = (((obtain_marks / total_marks) * 100).toFixed(2));
//           const your_correct_perc = (((you_total_correct / total_ques) * 100).toFixed(2));
//           const your_wrong_perc = (((you_total_wrong / total_ques) * 100).toFixed(2));

//           const tmp_time = total_time_taken.split(':');
//           let y_total = 0;
//           y_total += parseInt(tmp_time[0]) * 3600;
//           y_total += parseInt(tmp_time[1]) * 60;
//           y_total += parseInt(tmp_time[2]);
//           const your_time_perc = (((y_total / (time * 60)) * 100).toFixed(2));

//           const topper_score_perc = (((tp_obtain_marks / total_marks) * 100).toFixed(2));
//           const topper_correct_perc = (((tp_total_correct / total_ques) * 100).toFixed(2));
//           const topper_wrong_perc = (((tp_wrong_question / total_ques) * 100).toFixed(2));

//           const tp_tmp = tp_total_time_taken.split(':');
//           let tp_total = 0;
//           tp_total += parseInt(tp_tmp[0]) * 3600;
//           tp_total += parseInt(tp_tmp[1]) * 60;
//           tp_total += parseInt(tp_tmp[2]);
//           const topper_time_perc = (((tp_total / (time * 60)) * 100).toFixed(2));

//           const compare = [{
//             YourScore: obtain_marks,
//             TotalScore: total_marks,
//             YourAccuracy: accuracy,
//             YourCorrect: you_total_correct,
//             YourWrong: you_total_wrong,
//             YourTime: time,
//             TopperScore: tp_obtain_marks,
//             TopperAccuracy: tp_accuracy,
//             TopperCorrect: tp_total_correct,
//             TopperWrong: tp_wrong_question,
//             TopperTime: tp_total_time_taken,
//             AvgTotalTimeTaken: total_time_taken,
//             your_score_perc: your_score_perc,
//             your_correct_perc: your_correct_perc,
//             your_wrong_perc: your_wrong_perc,
//             topper_score_perc: topper_score_perc,
//             topper_correct_perc: topper_correct_perc,
//             topper_wrong_perc: topper_wrong_perc,
//             your_time_perc: your_time_perc,
//             topper_time_perc: topper_time_perc,
//           }];

//           const top_rnk = collection.slice(0, 10);
//           const top_ranker = [];
//           for (const t_rnk of top_rnk) {
//             const tr_email = t_rnk.email_id;
//             const tr_marks = t_rnk.total_marks;

//             const name_query = await StudentRegister.findOne({ email_id: tr_email });
//             const full_name = name_query ? name_query.full_name : tr_email.split('@')[0].replace(/[0-9]/g, '');

//             top_ranker.push({
//               Name: full_name,
//               RankerMarks: tr_marks,
//             });
//           }

//           const graph_average_marks = total_marks / 10;
//           const ar = [];
//           const gdata = [];

//           for (let i = 0; i < total_marks; i += graph_average_marks) {
//             const k = i + graph_average_marks;

//             const graph_sql = collection.filter((item) => item.total_marks >= i && item.total_marks < k);

//             const graph_student_count = graph_sql.length;

//             ar.push(`${i}-${k}`);
//             gdata.push(graph_student_count);
//           }

//           const graph = [{
//             label: ar,
//             data: gdata,
//           }];

//           let cutoff_data = await CategoryCutoffTable.findOne({
//             paper_code: req.body.paper_code,
//             exam_mode_id: req.body.exam_mode_id,
//           });

//           if (!cutoff_data) {
//             cutoff_data = {
//               ur: '',
//               ews: '',
//               obc: '',
//               sc: '',
//               st: '',
//               oh: '',
//               hh: '',
//               vh: '',
//               Others_PWD: '',
//               esm: '',
//               cutoff_status: 0,
//             };
//           } else {
//             cutoff_data = {
//               ur: cutoff_data.ur,
//               ews: cutoff_data.ews,
//               obc: cutoff_data.obc,
//               sc: cutoff_data.sc,
//               st: cutoff_data.st,
//               oh: cutoff_data.oh,
//               hh: cutoff_data.hh,
//               vh: cutoff_data.vh,
//               Others_PWD: cutoff_data.Others_PWD,
//               esm: cutoff_data.esm,
//               cutoff_status: 1,
//             };
//           }

//           const y_total_attempted = (((you_total_attempted / total_ques) * 100).toFixed(2));

//           const match = [{
//             Rank: rank,
//             TotalStudent: total_std,
//             Score: obtain_marks,
//             TotalMarks: total_marks,
//             Attempted: you_total_attempted,
//             TotalQuestions: total_ques,
//             Accuracy: accuracy,
//             Percentile: percentile,
//             Totaltime: time,
//             TotalTimeTaken: total_time_taken,
//             Subjects: resp,
//             compare: compare,
//             TopRanker: top_ranker,
//             graph: graph,
//             your_score_perc: your_score_perc,
//             y_total_attempted: y_total_attempted,
//             your_time_perc: your_time_perc,
//             ur: cutoff_data.ur,
//             ews: cutoff_data.ews,
//             obc: cutoff_data.obc,
//             sc: cutoff_data.sc,
//             st: cutoff_data.st,
//             oh: cutoff_data.oh,
//             hh: cutoff_data.hh,
//             vh: cutoff_data.vh,
//             Others_PWD: cutoff_data.Others_PWD,
//             esm: cutoff_data.esm,
//             cutoff_status: cutoff_data.cutoff_status,
//             averageMarks,
//             medianTotalMarks,
//           }];

//           res.json(match);
//         } catch (error) {
//           console.error(error);
//           res.status(500).json({ error: 'Internal Server Error' });
//         }
//   }

exports.attemptedSection = async (req, res) => {
  // 
  try {
    const examModeId = parseInt(req.body.exam_mode_id);
    const testSeriesId = parseInt(req.body.test_series_id);
    let table;

    if (examModeId === 5) {
      table = "previous_test_table_cgltier2";
    } else {
      table = "full_test_table_cgltier2";
    }

    const collection = await RankingTable.aggregate([
      {
        $match: {
          paper_code: req.body.paper_code,
          exam_mode_id: examModeId,
          test_series_id: testSeriesId,
        },
      },
      {
        $group: {
          _id: "$email_id",
          total_marks: { $max: "$total_marks" },
        },
      },
      {
        $sort: { total_marks: -1 },
      },
    ]);

    // 

    const data = collection.find((item) => item._id === req.body.email_id);
    // 

    const rank_mark = await RankingTable.findOne({
      paper_code: req.body.paper_code,
      email_id: req.body.email_id,
      exam_mode_id: examModeId,
      test_series_id: testSeriesId,
    }).sort({ total_marks: -1 });

    // 

    const rank_rmark = rank_mark ? rank_mark.total_marks : 0;
    // 

    const data_rank_c = await RankingTable.aggregate([
      {
        $match: {
          paper_code: req.body.paper_code,
          exam_mode_id: examModeId,
          test_series_id: testSeriesId,
          total_marks: { $gt: rank_rmark },
        },
      },
      {
        $group: {
          _id: "$email_id",
        },
      },
    ]);

    // 

    const data_rank = data_rank_c.length + 1;

    const total_std = collection.length;

    const topper_query = collection[0];
    // 
    const topper_email = topper_query._id;

    const total_attempted_std = await AnswerListCgltier2.distinct("email_id");
    // 

    const m_query = await RankingTable.findOne({
      email_id: req.body.email_id,
      paper_code: req.body.paper_code,
      exam_mode_id: examModeId,
      test_series_id: testSeriesId,
    });

    // 

    // 

    const obtain_marks = m_query.total_marks;
    const total_time_taken = m_query.total_time_taken;

    const marks_query = await PaperCodeMasterTableCgltier2.findOne({
      paper_code: req.body.paper_code,
      exam_mode_id: examModeId,
    });

    // 

    // const total_marks = marks_query.marks;
    // const total_ques = marks_query.questions;
    const time = marks_query.time;

    const total_marks = marks_query.total_marks;
    const total_ques = marks_query.total_questions;
    const total_time = marks_query.total_time;
    // 
    // 

    const you_total_attempted1 = await AnswerListCgltier2.aggregate([
      {
        $match: {
          email_id: req.body.email_id,
          paper_code: req.body.paper_code,
          exam_mode_id: examModeId,
          test_series_id: testSeriesId,
          answer_status: { $in: [1, 4] },
        },
      },
      {
        $group: {
          _id: "$question_no",
        },
      },
    ]);

    // 

    const count_attempted = you_total_attempted1
      ? you_total_attempted1.length
      : 0;

    const you_total_attempted = count_attempted;

    const answer_query = await AnswerListCgltier2.find({
      email_id: req.body.email_id,
      paper_code: req.body.paper_code,
      exam_mode_id: examModeId,
      test_series_id: testSeriesId,
      answer_status: { $in: [1, 4] },
    });

    // 

    let corr = [];
    let wrong = [];

    if (answer_query && answer_query.length > 0) {
      // Process data if available
      answer_query.forEach((row) => {
        const choose_answer = row.answer;
        const correct_answer = row.correct_answer;
        if (correct_answer === choose_answer) {
          corr.push(correct_answer);
        } else {
          wrong.push(choose_answer);
        }
      });
    } else {
      // If no data is available, set corr and wrong to empty arrays or default values
      corr = [];
      wrong = [];
    }

    const you_total_correct = corr ? corr.length : 0;
    const you_total_wrong = wrong ? wrong.length : 0;

    // 
    // 

    const accuracy =
      you_total_attempted === 0
        ? 0
        : ((you_total_correct * 100) / you_total_attempted).toFixed(2);

    const percentile = (((total_std - data_rank) / total_std) * 100).toFixed(2);

    // 

    const m_queryTable = await mongoose
      .model(table)
      .findOne({ paper_code: req.body.paper_code });

    // 

    const postive_marks = m_queryTable.marks;
    const negative_marks = m_queryTable.minus_marking;

    const sub_query = await PaperCodeMasterTableCgltier2.aggregate([
      {
        $match: {
          paper_code: req.body.paper_code,
          exam_mode_id: examModeId,
        },
      },
      {
        $group: {
          // _id: "$subject_id",
          _id: "$section",
          questions: { $sum: "$questions" },
          marks: { $sum: "$marks" },
          time: { $sum: "$time" },
        },
      },
      {
        $sort: {
          _id: 1,
        },
      },
    ]);

    // 

    // const total_subject = sub_query.length;
    // const total_time = sub_query.length;

    let resp = [];

    for (let sb of sub_query) {
      // const subject_id = parseInt(sb._id);
      // const subject_id = sb._id;
      const section = sb._id;
      const questions = sb.questions;
      const total_mrk = sb.marks;
      const sb_total_time = sb.time;

      // 

      const sb_query = await AnswerListCgltier2.aggregate([
        {
          $match: {
            email_id: req.body.email_id,
            paper_code: req.body.paper_code,
            exam_mode_id: examModeId,
            test_series_id: testSeriesId,
            // subject_id: subject_id,
            section: section,
            answer_status: { $in: [1, 4] },
          },
        },
        {
          $group: {
            _id: "$question_no",
            answer: { $first: "$answer" },
            correct_answer: { $first: "$correct_answer" },
          },
        },
      ]);

      // 

      let sb_corr_ans = [];
      let n_marks = [];
      let atmp = [];

      if (sb_query && sb_query.length > 0) {
        sb_query.forEach((sb_ans_query) => {
          const ch_ans = sb_ans_query.answer;
          // const ch_ans = sb_ans_query._id;
          const corr_ans = sb_ans_query.correct_answer;
          atmp.push(sb_ans_query._id);
          // 
          if (ch_ans === corr_ans) {
            sb_corr_ans.push(ch_ans);
          } else {
            n_marks.push(ch_ans);
          }
        });
      } else {
        sb_corr_ans = [];
        n_marks = [];
        atmp = [];
      }

      // const pos_marks = sb_corr_ans.length * postive_marks;
      // // 

      // const neg_marks = n_marks.length * negative_marks;
      // // 
      // const t_sb_marks = pos_marks - neg_marks;
      const pos_marks =
        (sb_corr_ans.length > 0 ? sb_corr_ans.length : 0) * postive_marks;
      const neg_marks =
        (n_marks.length > 0 ? n_marks.length : 0) * negative_marks;
      const t_sb_marks = pos_marks - neg_marks;

      // 

      // const counn_subject_query = await mongoose.model(table).countDocuments({
      //   paper_code: req.body.paper_code,
      //   subject_id: subject_id,
      // });

      // const sb_total_marks = counn_subject_query * postive_marks;
      const sb_total_marks = total_mrk;
      const sb_attemted = atmp.length || 0;
      // const sb_total_ques = counn_subject_query;
      const sb_total_ques = sb.questions;

      const sb_correct_ans = sb_corr_ans.length > 0 ? sb_corr_ans.length : 0;

      const sb_accuracy =
        sb_attemted === 0
          ? 0
          : ((sb_correct_ans / sb_attemted) * 100).toFixed(2);

      const sbj_time_query = await AnswerListCgltier2.find({
        email_id: req.body.email_id,
        paper_code: req.body.paper_code,
        exam_mode_id: examModeId,
        test_series_id: testSeriesId,
        // subject_id: subject_id,
        section: section,
      });

      // 

      const sectionTimeTotals = {};

      if (sbj_time_query && sbj_time_query.length > 0) {
        sbj_time_query.forEach((sbt_query) => {
          const { section, answer_time } = sbt_query;

          // 
          // 

          const timeParts = answer_time.split(":");
          const hours = parseInt(timeParts[0]);
          const minutes = parseInt(timeParts[1]);
          const seconds = parseInt(timeParts[2]);

          if (!sectionTimeTotals[section]) {
            sectionTimeTotals[section] = { hours: 0, minutes: 0, seconds: 0 };
          }

          sectionTimeTotals[section].hours += hours;
          sectionTimeTotals[section].minutes += minutes;
          sectionTimeTotals[section].seconds += seconds;
        });
      } else {
        sectionTimeTotals[section] = { hours: 0, minutes: 0, seconds: 0 };
      }
      // 
      const sectionTimeFormatted = {};

      Object.keys(sectionTimeTotals).forEach((section) => {
        let { hours, minutes, seconds } = sectionTimeTotals[section];
        minutes += Math.floor(seconds / 60);
        seconds = seconds % 60;

        hours += Math.floor(minutes / 60);
        minutes = minutes % 60;

        const sb_time = (sectionTimeFormatted[
          section
        ] = `${hours.toString().padStart(2, "0")}:${minutes
          .toString()
          .padStart(2, "0")}:${seconds.toString().padStart(2, "0")}`);

        // const ans_time = sbj_time_query.map((sbt_query) => sbt_query.answer_time);

        // let total = 0;
        // ans_time.forEach((element) => {
        //   const temp = element.split(":");
        //   total += parseInt(temp[0]) * 3600;
        //   total += parseInt(temp[1]) * 60;
        //   total += parseInt(temp[2]);
        // });

        // const sb_time = `${(total / 3600).toFixed(2)}:${(
        //   (total / 60) %
        //   60
        // ).toFixed(2)}:${(total % 60).toFixed(2)}`;

        const score_percentage =
          t_sb_marks === 0
            ? 0
            : ((t_sb_marks / sb_total_marks) * 100).toFixed(2);
        const attempted_percentage = (
          (sb_attemted / sb_total_ques) *
          100
        ).toFixed(2);

        // const time_percentage = ((total / (time * 100)) * 100).toFixed(2);

        resp.push({
          // subject_id: subject_id,
          subejct_id: section,
          SubjectName: section,
          // SubjectName: subject_name,
          SubScore: t_sb_marks,
          SubTotalMarks: sb_total_marks,
          SubAttempted: sb_attemted,
          SubTotalQuestion: sb_total_ques,
          SubAccuracy: sb_accuracy,
          SubTakingTime: sb_time,
          SubTotalTime: sb_total_time,
          score_percentage: score_percentage,
          attempted_percentage: attempted_percentage,
          // time_percentage: time_percentage,
        });
      });
    }

    const tp_answer_query = await AnswerListCgltier2.find({
      email_id: topper_email,
      paper_code: req.body.paper_code,
      exam_mode_id: req.body.exam_mode_id,
      test_series_id: req.body.test_series_id,
      answer_status: { $in: [1, 4] },
    });

    const tp_total_attempted = tp_answer_query.length;
    const tp_corr = [];
    const wrong_ques = [];
    tp_answer_query.forEach((tp_row) => {
      const tp_ques_no = tp_row.question_no;
      const tp_choose_answer = tp_row.answer;
      const tp_correct_answer = tp_row.correct_answer;
      if (tp_correct_answer === tp_choose_answer) {
        tp_corr.push(tp_choose_answer);
      } else {
        wrong_ques.push(tp_choose_answer);
      }
    });

    const tp_total_correct = tp_corr.length;
    const tp_accuracy =
      tp_total_attempted === 0
        ? 0
        : ((tp_total_correct * 100) / tp_total_attempted).toFixed(2);
    const tp_wrong_question = wrong_ques.length;

    const tp_query = await RankingTable.findOne({
      email_id: topper_email,
      paper_code: req.body.paper_code,
    });

    // 

    const tp_obtain_marks = tp_query.total_marks;
    const tp_total_time_taken = tp_query.total_time_taken;

    const your_score_perc = ((obtain_marks / total_marks) * 100).toFixed(2);
    const your_correct_perc = ((you_total_correct / total_ques) * 100).toFixed(
      2
    );
    const your_wrong_perc = ((you_total_wrong / total_ques) * 100).toFixed(2);

    const tmp_time = total_time_taken.split(":");

    // 
    let y_total = 0;
    y_total += parseInt(tmp_time[0]) * 3600;
    y_total += parseInt(tmp_time[1]) * 60;
    y_total += parseInt(tmp_time[2]);
    const your_time_perc = ((y_total / (time * 60)) * 100).toFixed(2);

    const topper_score_perc = ((tp_obtain_marks / total_marks) * 100).toFixed(
      2
    );
    const topper_correct_perc = ((tp_total_correct / total_ques) * 100).toFixed(
      2
    );
    const topper_wrong_perc = ((tp_wrong_question / total_ques) * 100).toFixed(
      2
    );

    const tp_tmp = tp_total_time_taken.split(":");
    let tp_total = 0;
    tp_total += parseInt(tp_tmp[0]) * 3600;
    tp_total += parseInt(tp_tmp[1]) * 60;
    tp_total += parseInt(tp_tmp[2]);
    const topper_time_perc = ((tp_total / (time * 60)) * 100).toFixed(2);

    const compare = [
      {
        YourScore: obtain_marks,
        TotalScore: total_marks,
        YourAccuracy: accuracy,
        YourCorrect: you_total_correct,
        YourWrong: you_total_wrong,
        // YourTime: time,
        YourTime: total_time_taken,
        TopperScore: tp_obtain_marks,
        TopperAccuracy: tp_accuracy,
        TopperCorrect: tp_total_correct,
        TopperWrong: tp_wrong_question,
        TopperTime: tp_total_time_taken,
        AvgTotalTimeTaken: total_time_taken,
        your_score_perc: your_score_perc,
        your_correct_perc: your_correct_perc,
        your_wrong_perc: your_wrong_perc,
        topper_score_perc: topper_score_perc,
        topper_correct_perc: topper_correct_perc,
        topper_wrong_perc: topper_wrong_perc,
        your_time_perc: your_time_perc,
        topper_time_perc: topper_time_perc,
      },
    ];

    // 

    const top_rnk = collection.slice(0, 10);
    // const top_ranker = [];
    // for (const t_rnk of top_rnk) {
    //   const tr_email = t_rnk._id;
    //   const tr_marks = t_rnk.total_marks;

    //   const name_query = await StudentRegister.findOne({ email_id: tr_email });
    //   const full_name = name_query
    //     ? name_query.full_name
    //     : tr_email.split("@")[0].replace(/[0-9]/g, "");

    //   top_ranker.push({
    //     Name: full_name,
    //     RankerMarks: tr_marks,
    //   });
    const top_ranker = await Promise.all(
      top_rnk.map(async (t_rnk) => {
        const tr_email = t_rnk._id;
        const tr_marks = t_rnk.total_marks;

        const name_query = await StudentRegister.findOne({
          email_id: tr_email,
        });
        const full_name = name_query
          ? name_query.full_name
          : tr_email.split("@")[0].replace(/[0-9]/g, "");

        return {
          Name: full_name,
          RankerMarks: tr_marks,
        };
      })
    );

    const graph_average_marks = total_marks / 10;
    const ar = [];
    const gdata = [];

    for (let i = 0; i < total_marks; i += graph_average_marks) {
      const k = i + graph_average_marks;

      // 

      const graph_sql = collection.filter(
        (item) => item.total_marks >= i && item.total_marks < k
      );

      const graph_student_count = graph_sql.length;

      ar.push(`${i}-${k}`);
      gdata.push(graph_student_count);
    }

    const graph = [
      {
        label: ar,
        data: gdata,
      },
    ];

    let cutoff_data = await CategoryCutoffTable.findOne({
      paper_code: req.body.paper_code,
      exam_mode_id: req.body.exam_mode_id,
    });

    // 

    if (!cutoff_data) {
      cutoff_data = {
        ur: "",
        ews: "",
        obc: "",
        sc: "",
        st: "",
        oh: "",
        hh: "",
        vh: "",
        Others_PWD: "",
        esm: "",
        cutoff_status: 0,
      };
    } else {
      cutoff_data = {
        ur: cutoff_data.ur,
        ews: cutoff_data.ews,
        obc: cutoff_data.obc,
        sc: cutoff_data.sc,
        st: cutoff_data.st,
        oh: cutoff_data.oh,
        hh: cutoff_data.hh,
        vh: cutoff_data.vh,
        Others_PWD: cutoff_data.Others_PWD,
        esm: cutoff_data.esm,
        cutoff_status: 1,
      };
    }

    const y_total_attempted = (
      (you_total_attempted / total_ques) *
      100
    ).toFixed(2);

    const match = [
      {
        // Rank: rank,
        Rank: data_rank,
        TotalStudent: total_std,
        Score: obtain_marks,
        TotalMarks: total_marks,
        Attempted: you_total_attempted,
        TotalQuestions: total_ques,
        Accuracy: accuracy,
        Percentile: percentile,
        // Totaltime: time,
        Totaltime: total_time,
        TotalTimeTaken: total_time_taken,
        Subjects: resp,
        compare: compare,
        TopRanker: top_ranker,
        graph: graph,
        your_score_perc: your_score_perc,
        y_total_attempted: y_total_attempted,
        your_time_perc: your_time_perc,
        ur: cutoff_data.ur,
        ews: cutoff_data.ews,
        obc: cutoff_data.obc,
        sc: cutoff_data.sc,
        st: cutoff_data.st,
        oh: cutoff_data.oh,
        hh: cutoff_data.hh,
        vh: cutoff_data.vh,
        Others_PWD: cutoff_data.Others_PWD,
        esm: cutoff_data.esm,
        cutoff_status: cutoff_data.cutoff_status,
      },
    ];

    // 

    res.json(match);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Internal Server Error" });
  }
};

exports.attemptedMtsSection = async (req, res) => {
  try {
    let table = "full_test_table_cgltier2";

    const collection = await RankingTable.aggregate([
      {
        $match: {
          paper_code: req.body.paper_code,
          exam_mode_id: req.body.exam_mode_id,
          test_series_id: req.body.test_series_id,
        },
      },
      {
        $group: {
          _id: "$email_id",
          total_marks: { $max: "$total_marks" },
        },
      },
      {
        $sort: { total_marks: -1 },
      },
    ]);

    const data = collection.find((item) => item._id === req.body.email_id);

    const rank_mark = await RankingTable.findOne({
      paper_code: req.body.paper_code,
      email_id: req.body.email_id,
      exam_mode_id: req.body.exam_mode_id,
      test_series_id: req.body.test_series_id,
    }).sort({ total_marks: -1 });

    const rank_rmark = rank_mark.total_marks;

    const data_rank_c = await RankingTable.aggregate([
      {
        $match: {
          paper_code: req.body.paper_code,
          exam_mode_id: req.body.exam_mode_id,
          test_series_id: req.body.test_series_id,
          total_marks: { $gt: rank_rmark },
        },
      },
      {
        $group: {
          _id: "$email_id",
        },
      },
    ]);

    const data_rank = data_rank_c.length + 1;

    const total_std = collection.length;

    const topper_query = collection[0];
    const topper_email = topper_query._id;

    const total_attempted_std = await AnswerListCgltier2.distinct("email_id");

    const m_query = await RankingTable.findOne({
      email_id: req.body.email_id,
      paper_code: req.body.paper_code,
      exam_mode_id: req.body.exam_mode_id,
      test_series_id: req.body.test_series_id,
    });

    const obtain_marks = m_query.total_marks;
    const total_time_taken = m_query.total_time_taken;

    const marks_query = await PaperCodeMasterTableCgltier2.findOne({
      paper_code: req.body.paper_code,
      exam_mode_id: req.body.exam_mode_id,
    });

    const total_marks = marks_query.marks;
    const total_ques = marks_query.questions;
    const time = marks_query.time;

    const you_total_attempted1 = await AnswerListCgltier2.aggregate([
      {
        $match: {
          email_id: req.body.email_id,
          paper_code: req.body.paper_code,
          exam_mode_id: req.body.exam_mode_id,
          test_series_id: req.body.test_series_id,
          answer_status: { $in: [1, 4] },
        },
      },
      {
        $group: {
          _id: "$question_no",
        },
      },
    ]);

    const count_attempted = you_total_attempted1.length;
    const you_total_attempted = count_attempted;

    const answer_query = await AnswerListCgltier2.find({
      email_id: req.body.email_id,
      paper_code: req.body.paper_code,
      exam_mode_id: req.body.exam_mode_id,
      test_series_id: req.body.test_series_id,
      answer_status: { $in: [1, 4] },
    });

    const corr = [];
    const wrong = [];
    answer_query.forEach((row) => {
      const ques_no = row.question_no;
      const choose_answer = row.answer;
      const correct_answer = row.correct_answer;
      if (correct_answer === choose_answer) {
        corr.push(correct_answer);
      } else {
        wrong.push(choose_answer);
      }
    });

    const you_total_correct = corr.length;
    const you_total_wrong = wrong.length;

    const accuracy =
      you_total_attempted === 0
        ? 0
        : ((you_total_correct * 100) / you_total_attempted).toFixed(2);

    const percentile = (((total_std - rank) / total_std) * 100).toFixed(2);

    const m_queryTable = await mongoose
      .model(table)
      .findOne({ paper_code: req.body.paper_code });

    const postive_marks = m_queryTable.marks;
    const negative_marks = m_queryTable.minus_marking;

    const sub_query = await PaperCodeMasterTableCgltier2.aggregate([
      {
        $match: {
          paper_code: req.body.paper_code,
          exam_mode_id: req.body.exam_mode_id,
        },
      },
      {
        $group: {
          _id: "$subject_id",
          questions: { $sum: "$questions" },
          marks: { $sum: "$marks" },
        },
      },
    ]);

    const total_subject = sub_query.length;
    const total_time = sub_query.length;

    const resp = [];

    for (const sb of sub_query) {
      const subject_id = sb._id;
      const questions = sb.questions;
      const total_mrk = sb.marks;

      const sb_query = await AnswerListCgltier2.aggregate([
        {
          $match: {
            email_id: req.body.email_id,
            paper_code: req.body.paper_code,
            exam_mode_id: req.body.exam_mode_id,
            test_series_id: req.body.test_series_id,
            subject_id: subject_id,
            answer_status: { $in: [1, 4] },
          },
        },
        {
          $group: {
            _id: "$question_no",
          },
        },
      ]);

      const sb_corr_ans = [];
      const n_marks = [];
      const atmp = [];

      sb_query.forEach((sb_ans_query) => {
        const ch_ans = sb_ans_query._id;
        const corr_ans = sb_ans_query.correct_answer;
        atmp.push(sb_ans_query._id);
        if (ch_ans === corr_ans) {
          sb_corr_ans.push(ch_ans);
        } else {
          n_marks.push(ch_ans);
        }
      });

      const pos_marks = sb_corr_ans.length * postive_marks;
      const neg_marks = n_marks.length * negative_marks;
      const t_sb_marks = pos_marks - neg_marks;

      const counn_subject_query = await mongoose.model(table).countDocuments({
        paper_code: req.body.paper_code,
        subject_id: subject_id,
      });

      const sb_total_marks = counn_subject_query * postive_marks;
      const sb_attemted = atmp.length;
      const sb_total_ques = counn_subject_query;
      const sb_correct_ans = sb_corr_ans.length;

      const sb_accuracy =
        sb_attemted === 0
          ? 0
          : ((sb_correct_ans / sb_attemted) * 100).toFixed(2);

      const sbj_time_query = await AnswerListCgltier2.find({
        email_id: req.body.email_id,
        paper_code: req.body.paper_code,
        exam_mode_id: req.body.exam_mode_id,
        test_series_id: req.body.test_series_id,
        subject_id: subject_id,
      });

      const ans_time = sbj_time_query.map((sbt_query) => sbt_query.answer_time);

      let total = 0;
      ans_time.forEach((element) => {
        const temp = element.split(":");
        total += parseInt(temp[0]) * 3600;
        total += parseInt(temp[1]) * 60;
        total += parseInt(temp[2]);
      });

      const sb_time = `${(total / 3600).toFixed(2)}:${(
        (total / 60) %
        60
      ).toFixed(2)}:${(total % 60).toFixed(2)}`;

      const score_percentage =
        t_sb_marks === 0 ? 0 : ((t_sb_marks / sb_total_marks) * 100).toFixed(2);
      const attempted_percentage = (
        (sb_attemted / sb_total_ques) *
        100
      ).toFixed(2);
      const time_percentage = ((total / (time * 100)) * 100).toFixed(2);

      resp.push({
        subject_id: subject_id,
        SubjectName: subject_name,
        SubScore: t_sb_marks,
        SubTotalMarks: sb_total_marks,
        SubAttempted: sb_attemted,
        SubTotalQuestion: sb_total_ques,
        SubAccuracy: sb_accuracy,
        SubTakingTime: sb_time,
        SubTotalTime: sb_total_time,
        score_percentage: score_percentage,
        attempted_percentage: attempted_percentage,
        time_percentage: time_percentage,
      });
    }

    const tp_answer_query = await AnswerListCgltier2.find({
      email_id: topper_email,
      paper_code: req.body.paper_code,
      exam_mode_id: req.body.exam_mode_id,
      test_series_id: req.body.test_series_id,
      answer_status: { $in: [1, 4] },
    });

    const tp_total_attempted = tp_answer_query.length;
    const tp_corr = [];
    const wrong_ques = [];
    tp_answer_query.forEach((tp_row) => {
      const tp_ques_no = tp_row.question_no;
      const tp_choose_answer = tp_row.answer;
      const tp_correct_answer = tp_row.correct_answer;
      if (tp_correct_answer === tp_choose_answer) {
        tp_corr.push(tp_choose_answer);
      } else {
        wrong_ques.push(tp_choose_answer);
      }
    });

    const tp_total_correct = tp_corr.length;
    const tp_accuracy =
      tp_total_attempted === 0
        ? 0
        : ((tp_total_correct * 100) / tp_total_attempted).toFixed(2);
    const tp_wrong_question = wrong_ques.length;

    const tp_query = await RankingTable.findOne({
      email_id: topper_email,
      paper_code: req.body.paper_code,
    });

    const tp_obtain_marks = tp_query.total_marks;
    const tp_total_time_taken = tp_query.total_time_taken;

    const your_score_perc = ((obtain_marks / total_marks) * 100).toFixed(2);
    const your_correct_perc = ((you_total_correct / total_ques) * 100).toFixed(
      2
    );
    const your_wrong_perc = ((you_total_wrong / total_ques) * 100).toFixed(2);

    const tmp_time = total_time_taken.split(":");
    let y_total = 0;
    y_total += parseInt(tmp_time[0]) * 3600;
    y_total += parseInt(tmp_time[1]) * 60;
    y_total += parseInt(tmp_time[2]);
    const your_time_perc = ((y_total / (time * 60)) * 100).toFixed(2);

    const topper_score_perc = ((tp_obtain_marks / total_marks) * 100).toFixed(
      2
    );
    const topper_correct_perc = ((tp_total_correct / total_ques) * 100).toFixed(
      2
    );
    const topper_wrong_perc = ((tp_wrong_question / total_ques) * 100).toFixed(
      2
    );

    const tp_tmp = tp_total_time_taken.split(":");
    let tp_total = 0;
    tp_total += parseInt(tp_tmp[0]) * 3600;
    tp_total += parseInt(tp_tmp[1]) * 60;
    tp_total += parseInt(tp_tmp[2]);
    const topper_time_perc = ((tp_total / (time * 60)) * 100).toFixed(2);

    const compare = [
      {
        YourScore: obtain_marks,
        TotalScore: total_marks,
        YourAccuracy: accuracy,
        YourCorrect: you_total_correct,
        YourWrong: you_total_wrong,
        YourTime: time,
        TopperScore: tp_obtain_marks,
        TopperAccuracy: tp_accuracy,
        TopperCorrect: tp_total_correct,
        TopperWrong: tp_wrong_question,
        TopperTime: tp_total_time_taken,
        AvgTotalTimeTaken: total_time_taken,
        your_score_perc: your_score_perc,
        your_correct_perc: your_correct_perc,
        your_wrong_perc: your_wrong_perc,
        topper_score_perc: topper_score_perc,
        topper_correct_perc: topper_correct_perc,
        topper_wrong_perc: topper_wrong_perc,
        your_time_perc: your_time_perc,
        topper_time_perc: topper_time_perc,
      },
    ];

    const top_rnk = collection.slice(0, 10);
    const top_ranker = [];
    for (const t_rnk of top_rnk) {
      const tr_email = t_rnk._id;
      const tr_marks = t_rnk.total_marks;

      const name_query = await StudentRegister.findOne({ email_id: tr_email });
      const full_name = name_query
        ? name_query.full_name
        : tr_email.split("@")[0].replace(/[0-9]/g, "");

      top_ranker.push({
        Name: full_name,
        RankerMarks: tr_marks,
      });
    }

    const graph_average_marks = total_marks / 10;
    const ar = [];
    const gdata = [];

    for (let i = 0; i < total_marks; i += graph_average_marks) {
      const k = i + graph_average_marks;

      const graph_sql = collection.filter(
        (item) => item.total_marks >= i && item.total_marks < k
      );

      const graph_student_count = graph_sql.length;

      ar.push(`${i}-${k}`);
      gdata.push(graph_student_count);
    }

    const graph = [
      {
        label: ar,
        data: gdata,
      },
    ];

    let cutoff_data = await CategoryCutoffTable.findOne({
      paper_code: req.body.paper_code,
      exam_mode_id: req.body.exam_mode_id,
    });

    if (!cutoff_data) {
      cutoff_data = {
        ur: "",
        ews: "",
        obc: "",
        sc: "",
        st: "",
        oh: "",
        hh: "",
        vh: "",
        Others_PWD: "",
        esm: "",
        cutoff_status: 0,
      };
    } else {
      cutoff_data = {
        ur: cutoff_data.ur,
        ews: cutoff_data.ews,
        obc: cutoff_data.obc,
        sc: cutoff_data.sc,
        st: cutoff_data.st,
        oh: cutoff_data.oh,
        hh: cutoff_data.hh,
        vh: cutoff_data.vh,
        Others_PWD: cutoff_data.Others_PWD,
        esm: cutoff_data.esm,
        cutoff_status: 1,
      };
    }

    const y_total_attempted = (
      (you_total_attempted / total_ques) *
      100
    ).toFixed(2);

    const match = [
      {
        Rank: rank,
        TotalStudent: total_std,
        Score: obtain_marks,
        TotalMarks: total_marks,
        Attempted: you_total_attempted,
        TotalQuestions: total_ques,
        Accuracy: accuracy,
        Percentile: percentile,
        Totaltime: time,
        TotalTimeTaken: total_time_taken,
        Subjects: resp,
        compare: compare,
        TopRanker: top_ranker,
        graph: graph,
        your_score_perc: your_score_perc,
        y_total_attempted: y_total_attempted,
        your_time_perc: your_time_perc,
        ur: cutoff_data.ur,
        ews: cutoff_data.ews,
        obc: cutoff_data.obc,
        sc: cutoff_data.sc,
        st: cutoff_data.st,
        oh: cutoff_data.oh,
        hh: cutoff_data.hh,
        vh: cutoff_data.vh,
        Others_PWD: cutoff_data.Others_PWD,
        esm: cutoff_data.esm,
        cutoff_status: cutoff_data.cutoff_status,
      },
    ];

    res.json(match);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Internal Server Error" });
  }
};

exports.attemptedtesting = async (req, res) => {
  try {
    let table;
    if (req.body.exam_mode_id === 1) {
      table = "full_test_table";
    } else if (req.body.exam_mode_id === 2) {
      table = "subject_test_table";
    } else if (req.body.exam_mode_id === 3) {
      table = "chapter_test_table";
    } else {
      table = "previous_test_table";
    }

    const collection = await RankingTable.aggregate([
      {
        $match: {
          paper_code: req.body.paper_code,
          exam_mode_id: req.body.exam_mode_id,
          test_series_id: req.body.test_series_id,
        },
      },
      {
        $group: {
          _id: "$email_id",
          total_marks: { $max: "$total_marks" },
        },
      },
      {
        $sort: { total_marks: -1 },
      },
    ]);

    const data = collection.find((item) => item._id === req.body.email_id);

    const rank_mark = await RankingTable.findOne({
      paper_code: req.body.paper_code,
      email_id: req.body.email_id,
      exam_mode_id: req.body.exam_mode_id,
      test_series_id: req.body.test_series_id,
    }).sort({ total_marks: -1 });

    const rank_rmark = rank_mark.total_marks;

    const data_rank_c = await RankingTable.aggregate([
      {
        $match: {
          paper_code: req.body.paper_code,
          exam_mode_id: req.body.exam_mode_id,
          test_series_id: req.body.test_series_id,
          total_marks: { $gt: rank_rmark },
        },
      },
      {
        $group: {
          _id: "$email_id",
        },
      },
    ]);

    const data_rank = data_rank_c.length + 1;

    const total_std = collection.length;

    const topper_query = collection[0];
    const topper_email = topper_query._id;

    const total_attempted_std = await AnswerList.distinct("email_id");

    const m_query = await RankingTable.findOne({
      email_id: req.body.email_id,
      paper_code: req.body.paper_code,
      exam_mode_id: req.body.exam_mode_id,
      test_series_id: req.body.test_series_id,
    });

    const obtain_marks = m_query.total_marks;
    const total_time_taken = m_query.total_time_taken;

    const marks_query = await PaperCodeMasterTable.findOne({
      paper_code: req.body.paper_code,
      exam_mode_id: req.body.exam_mode_id,
    });

    const total_marks = marks_query.marks;
    const total_ques = marks_query.questions;
    const time = marks_query.time;

    const you_total_attempted1 = await AnswerList.aggregate([
      {
        $match: {
          email_id: req.body.email_id,
          paper_code: req.body.paper_code,
          exam_mode_id: req.body.exam_mode_id,
          test_series_id: req.body.test_series_id,
          answer_status: { $in: [1, 4] },
        },
      },
      {
        $group: {
          _id: "$question_no",
        },
      },
    ]);

    const count_attempted = you_total_attempted1.length;
    const you_total_attempted = count_attempted;

    const answer_query = await AnswerList.find({
      email_id: req.body.email_id,
      paper_code: req.body.paper_code,
      exam_mode_id: req.body.exam_mode_id,
      test_series_id: req.body.test_series_id,
      answer_status: { $in: [1, 4] },
    });

    const corr = [];
    const wrong = [];
    answer_query.forEach((row) => {
      const ques_no = row.question_no;
      const choose_answer = row.answer;
      const correct_answer = row.correct_answer;
      if (correct_answer === choose_answer) {
        corr.push(correct_answer);
      } else {
        wrong.push(choose_answer);
      }
    });

    const you_total_correct = corr.length;
    const you_total_wrong = wrong.length;

    const accuracy =
      you_total_attempted === 0
        ? 0
        : ((you_total_correct * 100) / you_total_attempted).toFixed(2);

    const percentile = (((total_std - rank) / total_std) * 100).toFixed(2);

    const m_queryTable = await mongoose
      .model(table)
      .findOne({ paper_code: req.body.paper_code });

    const postive_marks = m_queryTable.marks;
    const negative_marks = m_queryTable.minus_marking;

    const sub_query = await PaperCodeMasterTable.aggregate([
      {
        $match: {
          paper_code: req.body.paper_code,
          exam_mode_id: req.body.exam_mode_id,
        },
      },
      {
        $group: {
          _id: "$subject_id",
          questions: { $sum: "$questions" },
          marks: { $sum: "$marks" },
        },
      },
    ]);

    const total_subject = sub_query.length;
    const total_time = sub_query.length;

    const resp = [];

    for (const sb of sub_query) {
      const subject_id = sb._id;
      const questions = sb.questions;
      const total_mrk = sb.marks;

      const sb_query = await AnswerList.aggregate([
        {
          $match: {
            email_id: req.body.email_id,
            paper_code: req.body.paper_code,
            exam_mode_id: req.body.exam_mode_id,
            test_series_id: req.body.test_series_id,
            subject_id: subject_id,
            answer_status: { $in: [1, 4] },
          },
        },
        {
          $group: {
            _id: "$question_no",
          },
        },
      ]);

      const sb_corr_ans = [];
      const n_marks = [];
      const atmp = [];

      sb_query.forEach((sb_ans_query) => {
        const ch_ans = sb_ans_query._id;
        const corr_ans = sb_ans_query.correct_answer;
        atmp.push(sb_ans_query._id);
        if (ch_ans === corr_ans) {
          sb_corr_ans.push(ch_ans);
        } else {
          n_marks.push(ch_ans);
        }
      });

      const pos_marks = sb_corr_ans.length * postive_marks;
      const neg_marks = n_marks.length * negative_marks;
      const t_sb_marks = pos_marks - neg_marks;

      const counn_subject_query = await mongoose.model(table).countDocuments({
        paper_code: req.body.paper_code,
        subject_id: subject_id,
      });

      const sb_total_marks = counn_subject_query * postive_marks;
      const sb_attemted = atmp.length;
      const sb_total_ques = counn_subject_query;
      const sb_correct_ans = sb_corr_ans.length;

      const sb_accuracy =
        sb_attemted === 0
          ? 0
          : ((sb_correct_ans / sb_attemted) * 100).toFixed(2);

      const sbj_time_query = await AnswerList.find({
        email_id: req.body.email_id,
        paper_code: req.body.paper_code,
        exam_mode_id: req.body.exam_mode_id,
        test_series_id: req.body.test_series_id,
        subject_id: subject_id,
      });

      const ans_time = sbj_time_query.map((sbt_query) => sbt_query.answer_time);

      let total = 0;
      ans_time.forEach((element) => {
        const temp = element.split(":");
        total += parseInt(temp[0]) * 3600;
        total += parseInt(temp[1]) * 60;
        total += parseInt(temp[2]);
      });

      const sb_time = `${(total / 3600).toFixed(2)}:${(
        (total / 60) %
        60
      ).toFixed(2)}:${(total % 60).toFixed(2)}`;

      const score_percentage =
        t_sb_marks === 0 ? 0 : ((t_sb_marks / sb_total_marks) * 100).toFixed(2);
      const attempted_percentage = (
        (sb_attemted / sb_total_ques) *
        100
      ).toFixed(2);
      const time_percentage = ((total / (time * 100)) * 100).toFixed(2);

      resp.push({
        subject_id: subject_id,
        SubjectName: subject_name,
        SubScore: t_sb_marks,
        SubTotalMarks: sb_total_marks,
        SubAttempted: sb_attemted,
        SubTotalQuestion: sb_total_ques,
        SubAccuracy: sb_accuracy,
        SubTakingTime: sb_time,
        SubTotalTime: sb_total_time,
        score_percentage: score_percentage,
        attempted_percentage: attempted_percentage,
        time_percentage: time_percentage,
      });
    }

    const tp_answer_query = await AnswerList.find({
      email_id: topper_email,
      paper_code: req.body.paper_code,
      exam_mode_id: req.body.exam_mode_id,
      test_series_id: req.body.test_series_id,
      answer_status: { $in: [1, 4] },
    });

    const tp_total_attempted = tp_answer_query.length;
    const tp_corr = [];
    const wrong_ques = [];
    tp_answer_query.forEach((tp_row) => {
      const tp_ques_no = tp_row.question_no;
      const tp_choose_answer = tp_row.answer;
      const tp_correct_answer = tp_row.correct_answer;
      if (tp_correct_answer === tp_choose_answer) {
        tp_corr.push(tp_choose_answer);
      } else {
        wrong_ques.push(tp_choose_answer);
      }
    });

    const tp_total_correct = tp_corr.length;
    const tp_accuracy =
      tp_total_attempted === 0
        ? 0
        : ((tp_total_correct * 100) / tp_total_attempted).toFixed(2);
    const tp_wrong_question = wrong_ques.length;

    const tp_query = await RankingTable.findOne({
      email_id: topper_email,
      paper_code: req.body.paper_code,
    });

    const tp_obtain_marks = tp_query.total_marks;
    const tp_total_time_taken = tp_query.total_time_taken;

    const your_score_perc = ((obtain_marks / total_marks) * 100).toFixed(2);
    const your_correct_perc = ((you_total_correct / total_ques) * 100).toFixed(
      2
    );
    const your_wrong_perc = ((you_total_wrong / total_ques) * 100).toFixed(2);

    const tmp_time = total_time_taken.split(":");
    let y_total = 0;
    y_total += parseInt(tmp_time[0]) * 3600;
    y_total += parseInt(tmp_time[1]) * 60;
    y_total += parseInt(tmp_time[2]);
    const your_time_perc = ((y_total / (time * 60)) * 100).toFixed(2);

    const topper_score_perc = ((tp_obtain_marks / total_marks) * 100).toFixed(
      2
    );
    const topper_correct_perc = ((tp_total_correct / total_ques) * 100).toFixed(
      2
    );
    const topper_wrong_perc = ((tp_wrong_question / total_ques) * 100).toFixed(
      2
    );

    const tp_tmp = tp_total_time_taken.split(":");
    let tp_total = 0;
    tp_total += parseInt(tp_tmp[0]) * 3600;
    tp_total += parseInt(tp_tmp[1]) * 60;
    tp_total += parseInt(tp_tmp[2]);
    const topper_time_perc = ((tp_total / (time * 60)) * 100).toFixed(2);

    const compare = [
      {
        YourScore: obtain_marks,
        TotalScore: total_marks,
        YourAccuracy: accuracy,
        YourCorrect: you_total_correct,
        YourWrong: you_total_wrong,
        YourTime: time,
        TopperScore: tp_obtain_marks,
        TopperAccuracy: tp_accuracy,
        TopperCorrect: tp_total_correct,
        TopperWrong: tp_wrong_question,
        TopperTime: tp_total_time_taken,
        AvgTotalTimeTaken: total_time_taken,
        your_score_perc: your_score_perc,
        your_correct_perc: your_correct_perc,
        your_wrong_perc: your_wrong_perc,
        topper_score_perc: topper_score_perc,
        topper_correct_perc: topper_correct_perc,
        topper_wrong_perc: topper_wrong_perc,
        your_time_perc: your_time_perc,
        topper_time_perc: topper_time_perc,
      },
    ];

    const top_rnk = collection.slice(0, 10);
    const top_ranker = [];
    for (const t_rnk of top_rnk) {
      const tr_email = t_rnk._id;
      const tr_marks = t_rnk.total_marks;

      const name_query = await StudentRegister.findOne({ email_id: tr_email });
      const full_name = name_query
        ? name_query.full_name
        : tr_email.split("@")[0].replace(/[0-9]/g, "");

      top_ranker.push({
        Name: full_name,
        RankerMarks: tr_marks,
      });
    }

    const graph_average_marks = total_marks / 10;
    const ar = [];
    const gdata = [];

    for (let i = 0; i < total_marks; i += graph_average_marks) {
      const k = i + graph_average_marks;

      const graph_sql = collection.filter(
        (item) => item.total_marks >= i && item.total_marks < k
      );

      const graph_student_count = graph_sql.length;

      ar.push(`${i}-${k}`);
      gdata.push(graph_student_count);
    }

    const graph = [
      {
        label: ar,
        data: gdata,
      },
    ];

    let cutoff_data = await CategoryCutoffTable.findOne({
      paper_code: req.body.paper_code,
      exam_mode_id: req.body.exam_mode_id,
    });

    if (!cutoff_data) {
      cutoff_data = {
        ur: "",
        ews: "",
        obc: "",
        sc: "",
        st: "",
        oh: "",
        hh: "",
        vh: "",
        Others_PWD: "",
        esm: "",
        cutoff_status: 0,
      };
    } else {
      cutoff_data = {
        ur: cutoff_data.ur,
        ews: cutoff_data.ews,
        obc: cutoff_data.obc,
        sc: cutoff_data.sc,
        st: cutoff_data.st,
        oh: cutoff_data.oh,
        hh: cutoff_data.hh,
        vh: cutoff_data.vh,
        Others_PWD: cutoff_data.Others_PWD,
        esm: cutoff_data.esm,
        cutoff_status: 1,
      };
    }

    const y_total_attempted = (
      (you_total_attempted / total_ques) *
      100
    ).toFixed(2);

    const match = [
      {
        Rank: rank,
        TotalStudent: total_std,
        Score: obtain_marks,
        TotalMarks: total_marks,
        Attempted: you_total_attempted,
        TotalQuestions: total_ques,
        Accuracy: accuracy,
        Percentile: percentile,
        Totaltime: time,
        TotalTimeTaken: total_time_taken,
        Subjects: resp,
        compare: compare,
        TopRanker: top_ranker,
        graph: graph,
        your_score_perc: your_score_perc,
        y_total_attempted: y_total_attempted,
        your_time_perc: your_time_perc,
        ur: cutoff_data.ur,
        ews: cutoff_data.ews,
        obc: cutoff_data.obc,
        sc: cutoff_data.sc,
        st: cutoff_data.st,
        oh: cutoff_data.oh,
        hh: cutoff_data.hh,
        vh: cutoff_data.vh,
        Others_PWD: cutoff_data.Others_PWD,
        esm: cutoff_data.esm,
        cutoff_status: cutoff_data.cutoff_status,
      },
    ];

    res.json(match);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Internal Server Error" });
  }
};

exports.updateAns = async (req, res) => {
  try {
    // Find the data to update (for exam_mode_id = 4 and correct_answer is empty)
    const dataToUpdate = await AnswerList.find({
      exam_mode_id: 4,
      correct_answer: "",
    }).limit(1000);

    // Loop through the data and update correct_answer
    for (const dt of dataToUpdate) {
      const { paper_code, question_no } = dt;

      // Query your database to get the correct answer (replace with your logic)
      const testTable = await PreviousTestTable.findOne({
        paper_code,
        paper_id: question_no,
      });

      if (testTable && testTable.correct_answer) {
        // Update the correct_answer field
        await AnswerList.updateOne(
          {
            exam_mode_id: 4,
            paper_code,
            question_no,
          },
          {
            correct_answer: testTable.correct_answer,
          }
        );
      }
    }

    
  } catch (error) {
    console.error("Error updating answers:", error);
  }
};

exports.AttemptedTest = async (req, res) => {
  try {
    const email_id = req.body.email_id || "";

    // Query paper_status_table_cgltier2 collection
    const test_series_data_cgltier = await PaperStatusTableCgltier2.find({
      status: 1,
      email_id,
    }).groupBy("paper_code");

    const attempted_ar = [];

    for (const testcgltier of test_series_data_cgltier) {
      const tpaper_code = testcgltier.paper_code;
      const ranking_data_cgltier = await PaperStatusTableCgltier2.countDocuments(
        {
          paper_code: tpaper_code,
          email_id,
        }
      );

      if (ranking_data_cgltier > 0) {
        const paper_code = tpaper_code;
        const test_series_id = testcgltier.test_series_id;

        const post_tier_row = await TestSeriesName.findOne({
          id: test_series_id,
        }).lean();
        const post_tier_iid = post_tier_row.post_tier_id;

        const exam_mode_id = testcgltier.exam_mode_id;
        const old_date = testcgltier.ts;
        const attempted_date = moment(old_date).format("ddd, DD MMM YYYY");

        const rank_mark = await RankingTable.findOne({ paper_code, email_id });
        if (rank_mark !== null) {
          const rank_rmark = rank_mark.total_marks;
          const data_rank = await RankingTable.countDocuments({
            paper_code,
            total_marks: { $gt: rank_rmark },
          });
          const rank = data_rank + 1;

          const m_query = await RankingTable.findOne({
            email_id,
            paper_code,
            exam_mode_id,
            test_series_id,
          });
          const obtain_marks = m_query.total_marks;

          const marks_query = await PaperCodeMasterTableCgltier2.findOne({
            paper_code,
            exam_mode_id,
          });
          const paper_marks = marks_query.marks;
          const test_title = marks_query.test_title;
          const end_date = marks_query.end_date;
          const end_time = marks_query.end_time;
          const subject_id = 17;

          attempted_ar.push({
            paper_code,
            post_tier_id: post_tier_iid,
            test_title,
            attempted_date,
            test_series_id,
            exam_mode_id,
            expiry_date: end_date,
            expiry_time: end_time,
            subject_id,
            Rank: rank,
            TotalStudent: rank_mark,
            Score: obtain_marks,
            TotalMarks: paper_marks,
          });
        }
      }
    }

    // Query paper_status_table collection
    const test_series_data = await PaperStatusTable.find({
      status: 1,
      email_id,
    });

    for (const row of test_series_data) {
      const paper_code = row.paper_code;
      const test_series_id = row.test_series_id;

      const post_tier_row = await TestSeriesName.findOne({
        id: test_series_id,
      }).lean();
      const post_tier_iid = post_tier_row.post_tier_id;

      const exam_mode_id = row.exam_mode_id;
      const old_date = row.ts;
      const attempted_date = moment(old_date).format("ddd, DD MMM YYYY");

      const collection = await RankingTable.find({
        paper_code,
        exam_mode_id,
        test_series_id,
      })
        .sort({ total_marks: -1 })
        .lean();

      const rank_mark = await RankingTable.findOne({ paper_code, email_id });
      const rank_rmark = rank_mark.total_marks;

      const data_rank = await RankingTable.countDocuments({
        paper_code,
        exam_mode_id,
        test_series_id,
        total_marks: { $gt: rank_rmark },
      });

      const rank = data_rank + 1;
      const total_std = collection.length;
      const obtain_marks = rank_rmark;

      const marks_query = await PaperCodeMasterTable.findOne({
        paper_code,
        exam_mode_id,
      });

      const paper_marks = marks_query.marks;
      const test_title = marks_query.test_title;
      const end_date = marks_query.end_date;
      const end_time = marks_query.end_time;
      const subject_id = marks_query.subject_id;

      attempted_ar.push({
        paper_code,
        post_tier_id: post_tier_iid,
        test_title,
        attempted_date,
        test_series_id,
        exam_mode_id,
        expiry_date: end_date,
        expiry_time: end_time,
        subject_id,
        Rank: rank,
        TotalStudent: total_std,
        Score: obtain_marks,
        TotalMarks: paper_marks,
      });
    }

    res.json(attempted_ar);
  } catch (error) {
    console.error("Error:", error);
    res.status(500).json({ error: "An error occurred" });
  }
};

exports.AttemptedTestTesting = async (req, res) => {
  try {
    const email_id = req.body.email_id || "";

    // Query paper_status_table_cgltier2 collection
    const test_series_data_cgltier = await PaperStatusTableCgltier2.find({
      status: 1,
      email_id,
    }).groupBy("paper_code");

    const attempted_ar = [];

    for (const testcgltier of test_series_data_cgltier) {
      const tpaper_code = testcgltier.paper_code;
      const ranking_data_cgltier = await PaperStatusTableCgltier2.countDocuments(
        {
          paper_code: tpaper_code,
          email_id,
        }
      );

      if (ranking_data_cgltier > 0) {
        const paper_code = tpaper_code;
        const test_series_id = testcgltier.test_series_id;

        // Add logic to fetch additional data here

        attempted_ar.push({
          // Customize this with your desired data
          paper_code,
          test_series_id,
          // ... other data
        });
      }
    }

    // Query paper_status_table collection
    const test_series_data = await PaperStatusTable.find({
      status: 1,
      email_id,
    });

    for (const row of test_series_data) {
      const paper_code = row.paper_code;
      const test_series_id = row.test_series_id;

      // Add logic to fetch additional data here

      attempted_ar.push({
        // Customize this with your desired data
        paper_code,
        test_series_id,
        // ... other data
      });
    }

    res.json(attempted_ar);
  } catch (error) {
    console.error("Error:", error);
    res.status(500).json({ error: "An error occurred" });
  }
};
