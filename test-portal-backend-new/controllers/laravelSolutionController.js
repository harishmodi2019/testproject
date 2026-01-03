const { FullTestTable } = require("../models/FullTestTable");
const { SubjectTestTable } = require("../models/SubjectTestTable");
const { ChapterTestTable } = require("../models/ChapterTestTable");
const { PreviousTestTable } = require("../models/PreviousTestTable");
const { FullTestTableCgltier2 } = require("../models/FullTestTableCgltier2");
const { PreviousTestTableCgltier2 } = require("../models/PreviousTestTableCgltier2");
const { AnswerList } = require("../models/AnswerList");
const { SolutionSaveData } = require("../models/SolutionSaveData");
const { SubjectMasterTable } = require("../models/SubjectMasterTable");
const { AnswerListCgltier2 } = require("../models/AnswerListCgltier2");
const { PerformanceRating } = require("../models/PerformanceRating");
const { PaperCodeMasterTable } = require("../models/PaperCodeMasterTable");
const { TestSeriesName } = require("../models/TestSeriesName");
const { PaperCodeMasterTableCgltier2 } = require("../models/PaperCodeMasterTableCgltier2");

// exports.solution = async (req, res) => {
//   try {
//     const paper_code = req.body.paper_code || "";
//     const email_id = req.body.email_id || "";
//     const test_series_id = req.body.test_series_id || "";
//     const exam_mode_id = req.body.exam_mode_id || "";
//     let table = "";

//     // console.log("20 line p paper code" + req.body.paper_code);

//     // console.log("32 line p table");

//     if (exam_mode_id == 1) {
//       table = FullTestTable;
//     } else if (exam_mode_id == 2) {
//       table = SubjectTestTable;
//     } else if (exam_mode_id == 3) {
//       table = ChapterTestTable;
//     } else if (exam_mode_id == 4) {
//       table = PreviousTestTable;
//     }

//     const sub_query = await PaperCodeMasterTable.find({
//       paper_code: req.body.paper_code,
//       exam_mode_id: req.body.exam_mode_id,
//     }).select({
//       subject_id: 1,
//     });

//     const subjects_table = await SubjectMasterTable.find({}).select({
//       id: 1,
//       subject_name: 1,
//       _id: 0, // Correct way to exclude the _id field
//     });

//     const new_sb_data = await table
//       .find({ paper_code: req.body.paper_code })
//       // .select({
//       //   id: 1,
//       //   paper_id: 1,
//       //   question_id: 1,
//       //   subject_id: 1,
//       // })
//       .sort({ paper_id: 1 });

//       const totalQuestions = new_sb_data.length;
//       // console.log( "totalQuestions", totalQuestions);

//     const ar = [];

//     for (const { subject_id } of sub_query) {
//       let subjectObj = subjects_table.find((s) => s.id === subject_id); // Find subject object corresponding to subject_id
//       const paperObj = new_sb_data.find((s) => s.subject_id === subject_id); // Find subject object corresponding to subject_id

//       if (subjectObj && paperObj) {
//         subjectObj = { ...subjectObj._doc, ppr_id: paperObj.paper_id }; // Clone and add ppr_id
//         ar.push({
//           sb_id: subjectObj.id,
//           ppr_id: subjectObj.ppr_id,
//           subject_name: subjectObj.subject_name,
//         });
//       }
//     }

//     // Sort subjects array by ppr_id
//     ar.sort((a, b) => a.ppr_id - b.ppr_id);

//     // console.log("subjects", ar);

//     const user_seen_list = await AnswerList.find({
//       email_id: email_id,
//       paper_code: paper_code,
//       exam_mode_id: exam_mode_id,
//       test_series_id: test_series_id,
//       // answer_status: { $in: [1, 4] },
//     }).sort({ question_no: 1 });

//     const correctCountQuery = user_seen_list.filter((answer) =>
//       [1, 4].includes(answer.answer_status)
//     );

//     const crans = [];
//     const wrns = [];

//     // Process the query results
//     correctCountQuery.forEach((crow) => {
//       const c_answer = crow.answer;
//       const c_correct_answer = crow.correct_answer;

//       if (c_correct_answer === c_answer) {
//         crans.push(c_answer);
//       } else {
//         wrns.push(c_answer);
//       }
//     });

//     // console.log("crans",crans);
//     // console.log("wrns",wrns);

//     const correctCount = crans.length;
//     const incorrectCount = wrns.length;

//     const unattemptedQuestions =
//       totalQuestions - (correctCount + incorrectCount);

//     const response = [];

//     for (const query of new_sb_data) {

//       const paperId = query.paper_id;
//       const questionId = query.question_id;
//       const correctAnswer = query.correct_answer;
//       const subjectId = query.subject_id;
//       const positiveMarks = query.marks;
//       const negativeMarks = query.minus_marking;
//       const hindiQuestion = query.hindi_question || "";
//       const hindiOption1 = query.option1_hindi || "";
//       const hindiOption2 = query.option2_hindi || "";
//       const hindiOption3 = query.option3_hindi || "";
//       const hindiOption4 = query.option4_hindi || "";
//       const engQuestion = query.eng_question || "";
//       const option1 = query.option1 || "";
//       const option2 = query.option2 || "";
//       const option3 = query.option3 || "";
//       const option4 = query.option4 || "";
//       const solution = query.solution || "";
//       let hindiSolution = query.hindi_solution || "";
//       if (hindiSolution === "") {
//         hindiSolution = solution;
//       }

//       const answerData = user_seen_list.find((s) => s.question_no === paperId); // Find subject object corresponding to subject_id

//       // console.log("ANSWER DATA ", answerData);

//       let answeredQuestions = 0;
//       let hrs = "00";
//       let mins = "00";
//       let secs = "00";
//       let answerType = "Skipped";
//       let chooseAnswer = "";
//       let totalYourSeconds = "00:00:00";

//       if (answerData) {
//         chooseAnswer = answerData.answer;
//         const answerStatus = answerData.answer_status;
//         const answerTime = answerData.answer_time;
//         const timeSplit = answerTime.split(":");
//         hrs = timeSplit[0];
//         mins = timeSplit[1];
//         secs = timeSplit[2];
//         totalYourSeconds = `${hrs}:${mins}:${secs}`;

//         if (answerStatus === 1 || answerStatus === 4) {
//           if (chooseAnswer === correctAnswer) {
//             answerType = "Correct";
//             answeredQuestions = 1;
//           } else {
//             answerType = "Incorrect";
//             answeredQuestions = 2;
//           }
//         } else {
//           answerType = "Skipped";
//           chooseAnswer = "";
//           answeredQuestions = 0;
//         }
//       }

//       let subId;
//       let subPrvId;

//       if (paperId !== totalQuestions) {
//         const sData = new_sb_data.find((item) => item.paper_id === paperId + 1);
//         subId = sData ? sData.subject_id : undefined;
//       }

//       if (paperId !== 1) {
//         const sPrvData = new_sb_data.find((item) => item.paper_id === paperId - 1);
//         subPrvId = sPrvData ? sPrvData.subject_id : undefined;
//       } else {
//         subPrvId = 1;
//       }

//       // Find bookmark status from Bookmark model
//       const bk = await SolutionSaveData.findOne({
//         email_id: email_id,
//         paper_code: paper_code,
//         ques_no: paperId,
//       }).exec();

//       const bookmarkQues = bk ? "Savednvg" : "unsave";

//       // Add the details to the response array
//       response.push({
//         qid: paperId,
//         question_id: questionId,
//         sub_id: subId,
//         sub_prv_id: subPrvId,
//         subject_id: subjectId,
//         question: engQuestion,
//         option1: option1,
//         option2: option2,
//         option3: option3,
//         option4: option4,
//         hindi_question: hindiQuestion,
//         hindi_option1: hindiOption1,
//         hindi_option2: hindiOption2,
//         hindi_option3: hindiOption3,
//         hindi_option4: hindiOption4,
//         positive_marks: positiveMarks,
//         answered_ques: answeredQuestions,
//         hrs: hrs,
//         mins: mins,
//         secs: secs,
//         negative_marks: negativeMarks,
//         solution: solution,
//         hindi_solution: hindiSolution,
//         correct_answer: correctAnswer,
//         answer_type: answerType,
//         choose_answer: chooseAnswer,
//         correct_count: correctCount,
//         incorrect_count: incorrectCount,
//         unattempted_ques: unattemptedQuestions,
//         bookmark_ques: bookmarkQues,
//       });
//     }

//     const resp = [
//       {
//         subjects: ar,
//         details: response,
//       },
//     ];

//     // Send the 'resp' array as a JSON response
//     res.json(resp);
//   } catch (error) {
//     console.error("Error:", error);
//     res.status(500).json({ error: "An error occurred" });
//   }
// };

exports.solution = async (req, res) => {
    try {
        const paper_code = req.body.paper_code || "";
        const email_id = req.body.email_id || "";
        const test_series_id = req.body.test_series_id || "";
        const exam_mode_id = req.body.exam_mode_id || "";
        let table = "";

        // console.log("20 line p paper code" + req.body.paper_code);

        // console.log("32 line p table");

        if (exam_mode_id == 1) {
            table = FullTestTable;
        } else if (exam_mode_id == 2) {
            table = SubjectTestTable;
        } else if (exam_mode_id == 3) {
            table = ChapterTestTable;
        } else if (exam_mode_id == 4) {
            table = PreviousTestTable;
        }

        const sub_query = await PaperCodeMasterTable.find({
            paper_code: req.body.paper_code,
            exam_mode_id: req.body.exam_mode_id,
        }).select({
            subject_id: 1,
        });

        // console.log("line 292", sub_query);

        const subjects_table = await SubjectMasterTable.find({}).select({
            id: 1,
            subject_name: 1,
            _id: 0, // Correct way to exclude the _id field
        });

        // console.log("line 301", subjects_table);

        const new_sb_data = await table
            .find({ paper_code: req.body.paper_code })
            // .select({
            //   id: 1,
            //   paper_id: 1,
            //   question_id: 1,
            //   subject_id: 1,
            // })
            .sort({ paper_id: 1 });

        // console.log("line 307", new_sb_data);

        const totalQuestions = new_sb_data.length;
        // console.log("totalQuestions", totalQuestions);

        const ar = [];

        for (const { subject_id } of sub_query) {
            // console.log("line 315", subject_id);
            let subjectObj = subjects_table.find((s) => s.id === subject_id); // Find subject object corresponding to subject_id

            // console.log("line 318", subjectObj);
            const paperObj = new_sb_data.find((s) => s.subject_id === subject_id); // Find subject object corresponding to subject_id

            if (subjectObj && paperObj) {
                subjectObj = { ...subjectObj._doc, ppr_id: paperObj.paper_id }; // Clone and add ppr_id
                ar.push({
                    sb_id: subjectObj.id,
                    ppr_id: subjectObj.ppr_id,
                    subject_name: subjectObj.subject_name,
                });
            }
        }

        // Sort subjects array by ppr_id
        ar.sort((a, b) => a.ppr_id - b.ppr_id);

        // console.log("subjects", ar);

        const user_seen_list = await AnswerList.find({
            email_id: email_id,
            paper_code: paper_code,
            exam_mode_id: exam_mode_id,
            test_series_id: test_series_id,
            // answer_status: { $in: [1, 4] },
        }).sort({ question_no: 1 });

        const correctCountQuery = user_seen_list.filter((answer) => [1, 4].includes(answer.answer_status));

        const crans = [];
        const wrns = [];

        // Process the query results
        correctCountQuery.forEach((crow) => {
            const c_answer = crow.answer;
            const c_correct_answer = crow.correct_answer;

            if (c_correct_answer === c_answer) {
                crans.push(c_answer);
            } else {
                wrns.push(c_answer);
            }
        });

        // console.log("crans",crans);
        // console.log("wrns",wrns);

        const correctCount = crans.length;
        const incorrectCount = wrns.length;

        const unattemptedQuestions = totalQuestions - (correctCount + incorrectCount);

        const response = [];

        for (const query of new_sb_data) {
            const paperId = query.paper_id;
            const questionId = query.question_id;
            const correctAnswer = query.correct_answer;
            const subjectId = query.subject_id;
            const positiveMarks = query.marks;
            const negativeMarks = query.minus_marking;
            const hindiQuestion = query.hindi_question || "";
            const hindiOption1 = query.option1_hindi || "";
            const hindiOption2 = query.option2_hindi || "";
            const hindiOption3 = query.option3_hindi || "";
            const hindiOption4 = query.option4_hindi || "";
            const engQuestion = query.eng_question || "";
            const option1 = query.option1 || "";
            const option2 = query.option2 || "";
            const option3 = query.option3 || "";
            const option4 = query.option4 || "";
            const solution = query.solution || "";
            let hindiSolution = query.hindi_solution || "";
            if (hindiSolution === "") {
                hindiSolution = solution;
            }

            const answerData = user_seen_list.find((s) => s.question_no === paperId); // Find subject object corresponding to subject_id

            // console.log("ANSWER DATA ", answerData);

            let answeredQuestions = 0;
            let hrs = "00";
            let mins = "00";
            let secs = "00";
            let answerType = "Skipped";
            let chooseAnswer = "";
            let totalYourSeconds = "00:00:00";

            if (answerData) {
                chooseAnswer = answerData.answer;
                const answerStatus = answerData.answer_status;
                const answerTime = answerData.answer_time;
                const timeSplit = answerTime.split(":");
                hrs = timeSplit[0];
                mins = timeSplit[1];
                secs = timeSplit[2];
                totalYourSeconds = `${hrs}:${mins}:${secs}`;

                if (answerStatus === 1 || answerStatus === 4) {
                    if (chooseAnswer === correctAnswer) {
                        answerType = "Correct";
                        answeredQuestions = 1;
                    } else {
                        answerType = "Incorrect";
                        answeredQuestions = 2;
                    }
                } else {
                    answerType = "Skipped";
                    chooseAnswer = "";
                    answeredQuestions = 0;
                }
            }

            let subId;
            let subPrvId;

            if (paperId !== totalQuestions) {
                const sData = new_sb_data.find((item) => item.paper_id === paperId + 1);
                subId = sData ? sData.subject_id : undefined;
            }

            if (paperId !== 1) {
                const sPrvData = new_sb_data.find((item) => item.paper_id === paperId - 1);
                subPrvId = sPrvData ? sPrvData.subject_id : undefined;
            } else {
                subPrvId = 1;
            }

            // Find bookmark status from Bookmark model
            const bk = await SolutionSaveData.findOne({
                email_id: email_id,
                paper_code: paper_code,
                ques_no: paperId,
            }).exec();

            const bookmarkQues = bk ? "Savednvg" : "unsave";

            // Add the details to the response array
            response.push({
                qid: paperId,
                question_id: questionId,
                sub_id: subId,
                sub_prv_id: subPrvId,
                subject_id: subjectId,
                question: engQuestion,
                option1: option1,
                option2: option2,
                option3: option3,
                option4: option4,
                hindi_question: hindiQuestion,
                hindi_option1: hindiOption1,
                hindi_option2: hindiOption2,
                hindi_option3: hindiOption3,
                hindi_option4: hindiOption4,
                positive_marks: positiveMarks,
                answered_ques: answeredQuestions,
                hrs: hrs,
                mins: mins,
                secs: secs,
                negative_marks: negativeMarks,
                solution: solution,
                hindi_solution: hindiSolution,
                correct_answer: correctAnswer,
                answer_type: answerType,
                choose_answer: chooseAnswer,
                correct_count: correctCount,
                incorrect_count: incorrectCount,
                unattempted_ques: unattemptedQuestions,
                bookmark_ques: bookmarkQues,
            });
        }

        let ratingData = await PerformanceRating.findOne({
            email_id,
            paper_code,
            exam_mode_id,
            test_series_id,
        }).select({ rating: 1 });

        // console.log("ratingData", ratingData);

        // if( !ratingData ){
        //   ratingData = {rating: 0}
        // }

        const resp = [
            {
                subjects: ar,
                details: response,
                ratingData,
            },
        ];

        // Send the 'resp' array as a JSON response
        res.json(resp);
    } catch (error) {
        console.error("Error:", error);
        res.status(500).json({ error: "An error occurred" });
    }
};

// exports.solution = async (req, res) => {
//   try {
//     const { paper_code, email_id, test_series_id, exam_mode_id } = req.body;

//     // Validate required fields
//     if (!paper_code || !email_id || !test_series_id || !exam_mode_id) {
//       return res.status(400).json({ error: "Missing required fields" });
//     }

//     // Validate exam_mode_id
//     const validExamModeIds = [1, 2, 3, 4];
//     if (!validExamModeIds.includes(Number(exam_mode_id))) {
//       return res.status(400).json({ error: "Invalid exam_mode_id" });
//     }

//     // Determine the correct table based on exam_mode_id
//     let table;
//     switch (Number(exam_mode_id)) {
//       case 1:
//         table = FullTestTable;
//         break;
//       case 2:
//         table = SubjectTestTable;
//         break;
//       case 3:
//         table = ChapterTestTable;
//         break;
//       case 4:
//         table = PreviousTestTable;
//         break;
//     }

//     const [sub_query, subjects_table, new_sb_data, user_seen_list, bookmark_list, ratingData] = await Promise.all([
//       PaperCodeMasterTable.find({ paper_code, exam_mode_id }).select({ subject_id: 1 }),
//       SubjectMasterTable.find({}).select({ id: 1, subject_name: 1, _id: 0 }),
//       table.find({ paper_code }).sort({ paper_id: 1 }),
//       AnswerList.find({ email_id, paper_code, exam_mode_id, test_series_id }).sort({ question_no: 1 }),
//       SolutionSaveData.find({ email_id, paper_code }).select({ ques_no: 1 }),
//       PerformanceRating.findOne({ email_id, paper_code, exam_mode_id, test_series_id }).select({ rating: 1 })
//     ]);

//     const totalQuestions = new_sb_data.length;
//     const subjectMap = new Map(subjects_table.map(s => [s.id, s]));
//     const paperMap = new Map(new_sb_data.map(p => [p.subject_id, p]));
//     const userAnswerMap = new Map(user_seen_list.map(u => [u.question_no, u]));
//     const bookmarkSet = new Set(bookmark_list.map(b => b.ques_no));

//     const subjects = sub_query.map(({ subject_id }) => {
//       const subjectObj = subjectMap.get(subject_id);
//       const paperObj = paperMap.get(subject_id);
//       if (subjectObj && paperObj) {
//         return { sb_id: subjectObj.id, ppr_id: paperObj.paper_id, subject_name: subjectObj.subject_name };
//       }
//     }).filter(Boolean).sort((a, b) => a.ppr_id - b.ppr_id);

//     const correctCountQuery = user_seen_list.filter(({ answer_status }) => [1, 4].includes(answer_status));
//     const correctCount = correctCountQuery.reduce((count, { answer, correct_answer }) => count + (answer === correct_answer ? 1 : 0), 0);
//     const incorrectCount = correctCountQuery.length - correctCount;
//     const unattemptedQuestions = totalQuestions - (correctCount + incorrectCount);

//     const response = new_sb_data.map(query => {
//       const { paper_id, question_id, subject_id, correct_answer, marks, minus_marking, hindi_question, option1_hindi, option2_hindi, option3_hindi, option4_hindi, eng_question, option1, option2, option3, option4, solution, hindi_solution } = query;
//       const answerData = userAnswerMap.get(paper_id) || {};
//       const { answer, answer_status, answer_time = "00:00:00" } = answerData;
//       const [hrs, mins, secs] = answer_time.split(":");
//       const answeredQuestions = answer_status === 1 || answer_status === 4 ? (answer === correct_answer ? 1 : 2) : 0;
//       const answerType = answeredQuestions === 1 ? "Correct" : (answeredQuestions === 2 ? "Incorrect" : "Skipped");
//       const subId = paper_id !== totalQuestions ? new_sb_data.find(item => item.paper_id === paper_id + 1)?.subject_id : undefined;
//       const subPrvId = paper_id !== 1 ? new_sb_data.find(item => item.paper_id === paper_id - 1)?.subject_id : 1;
//       const bookmarkQues = bookmarkSet.has(paper_id) ? "Savednvg" : "unsave";

//       return {
//         qid: paper_id,
//         question_id,
//         sub_id: subId,
//         sub_prv_id: subPrvId,
//         subject_id,
//         question: eng_question,
//         option1,
//         option2,
//         option3,
//         option4,
//         hindi_question,
//         hindi_option1: option1_hindi,
//         hindi_option2: option2_hindi,
//         hindi_option3: option3_hindi,
//         hindi_option4: option4_hindi,
//         positive_marks: marks,
//         answered_ques: answeredQuestions,
//         hrs,
//         mins,
//         secs,
//         negative_marks: minus_marking,
//         solution,
//         hindi_solution: hindi_solution || solution,
//         correct_answer,
//         answer_type: answerType,
//         choose_answer: answer || "",
//         correct_count: correctCount,
//         incorrect_count: incorrectCount,
//         unattempted_ques: unattemptedQuestions,
//         bookmark_ques: bookmarkQues
//       };
//     });

//     res.json([{ subjects, details: response, ratingData }]);
//   } catch (error) {
//     console.error("Error:", error);
//     res.status(500).json({ error: "An error occurred" });
//   }
// };

exports.solutionTest = async (req, res) => {
    try {
        const paper_code = req.body.paper_code || "";
        const email_id = req.body.email_id || "";
        const test_series_id = req.body.test_series_id || "";
        const exam_mode_id = req.body.exam_mode_id || "";
        let table = "";

        if (exam_mode_id === 1) {
            table = FullTestTable;
        } else if (exam_mode_id === 2) {
            table = SubjectTestTable;
        } else if (exam_mode_id === 3) {
            table = ChapterTestTable;
        } else if (exam_mode_id === 4) {
            table = PreviousTestTable;
        }

        const sb_data = table
            .aggregate([
                {
                    $lookup: {
                        from: table,
                        localField: "subject_id",
                        foreignField: "subject_id",
                        as: "subjectData",
                    },
                },
                {
                    $unwind: "$subjectData",
                },
                {
                    $group: {
                        _id: "$subject_id",
                        ppr_id: { $first: "$subjectData.paper_id" },
                        subject_name: { $first: "$subjectData.subject_name" },
                    },
                },
                {
                    $sort: {
                        ppr_id: 1, // Sorting by paper_id in ascending order
                    },
                },
            ])
            .exec();

        const ar = [];

        for (const sb of sb_data) {
            const subjId = sb.subject_id;
            const pprId = sb.paper_id;

            // Fetch additional data from the SubjectMaster collection
            const subjectData = await SubjectMaster.findOne({ id: subjId });
            const subjectName = subjectData.subject_name;

            ar.push({ sb_id: subjId, ppr_id: pprId, subject_name: subjectName });
        }

        const correctCountQuery = await AnswerList.find({
            paper_code: paper_code,
            email_id: email_id,
            exam_mode_id: exam_mode_id,
            test_series_id: test_series_id,
            answer_status: { $in: [1, 4] }, // Match answer_status 1 or 4
        }).exec();

        const crans = [];
        const wrns = [];

        // Process the query results
        correctCountQuery.forEach((crow) => {
            const c_answer = crow.answer;
            const c_correct_answer = crow.correct_answer;

            if (c_correct_answer === c_answer) {
                crans.push(c_answer);
            } else {
                wrns.push(c_answer);
            }
        });

        const correctCount = crans.length;
        const incorrectCount = wrns.length;

        const totalQuestions = await FullTestTable.countDocuments({
            paper_code: paper_code,
        }).exec();

        const unattemptedQuestions = totalQuestions - (correctCount + incorrectCount);

        const data = await FullTestTable.find({
            paper_code: paper_code,
        })
            .sort({ paper_id: "asc" })
            .exec();

        const response = [];

        for (const query of data) {
            const paperId = query.paper_id;
            const questionId = query.question_id;
            const correctAnswer = query.correct_answer;
            const subjectId = query.subject_id;
            const positiveMarks = query.marks;
            const negativeMarks = query.minus_marking;
            const hindiQuestion = query.hindi_question || "";
            const hindiOption1 = query.option1_hindi || "";
            const hindiOption2 = query.option2_hindi || "";
            const hindiOption3 = query.option3_hindi || "";
            const hindiOption4 = query.option4_hindi || "";
            const engQuestion = query.eng_question || "";
            const option1 = query.option1 || "";
            const option2 = query.option2 || "";
            const option3 = query.option3 || "";
            const option4 = query.option4 || "";
            const solution = query.solution || "";
            let hindiSolution = query.hindi_solution || "";
            if (hindiSolution === "") {
                hindiSolution = solution;
            }

            // Find answer data from AnswerListModel
            const answerData = await AnswerList.findOne({
                paper_code: paper_code,
                email_id: email_id,
                question_no: paperId,
                exam_mode_id: exam_mode_id,
                test_series_id: test_series_id,
            }).exec();

            let answeredQuestions = 0;
            let hrs = "00";
            let mins = "00";
            let secs = "00";
            let answerType = "Skipped";
            let chooseAnswer = "";
            let totalYourSeconds = "00:00:00";

            if (answerData) {
                const ansStatus = answerData.answer_status;
                chooseAnswer = answerData.answer;
                const answerStatus = answerData.answer_status;
                const answerTime = answerData.answer_time;
                const timeSplit = answerTime.split(":");
                hrs = timeSplit[0];
                mins = timeSplit[1];
                secs = timeSplit[2];
                totalYourSeconds = `${hrs}:${mins}:${secs}`;

                if (answerStatus === 1 || answerStatus === 4) {
                    if (chooseAnswer === correctAnswer) {
                        answerType = "Correct";
                        answeredQuestions = 1;
                    } else {
                        answerType = "Incorrect";
                        answeredQuestions = 2;
                    }
                } else {
                    answerType = "Skipped";
                    chooseAnswer = "";
                    answeredQuestions = 0;
                }
            }

            // Find the total number of data entries
            const totalData = await table
                .countDocuments({
                    paper_code: paper_code,
                })
                .exec();

            let subId;
            let subPrvId;

            if (paperId !== totalData) {
                const sData = data.find((item) => item.paper_id === paperId + 1);
                subId = sData ? sData.subject_id : undefined;
            }

            if (paperId !== 1) {
                const sPrvData = data.find((item) => item.paper_id === paperId - 1);
                subPrvId = sPrvData ? sPrvData.subject_id : undefined;
            } else {
                subPrvId = 1;
            }

            // Find bookmark status from Bookmark model
            const bk = await SolutionSaveData.findOne({
                email_id: email_id,
                paper_code: paper_code,
                ques_no: paperId,
            }).exec();

            const bookmarkQues = bk ? "Savednvg" : "unsave";

            // Add the details to the response array
            response.push({
                qid: paperId,
                question_id: questionId,
                sub_id: subId,
                sub_prv_id: subPrvId,
                subject_id: subjectId,
                question: engQuestion,
                option1: option1,
                option2: option2,
                option3: option3,
                option4: option4,
                hindi_question: hindiQuestion,
                hindi_option1: hindiOption1,
                hindi_option2: hindiOption2,
                hindi_option3: hindiOption3,
                hindi_option4: hindiOption4,
                positive_marks: positiveMarks,
                answered_ques: answeredQuestions,
                hrs: hrs,
                mins: mins,
                secs: secs,
                negative_marks: negativeMarks,
                solution: solution,
                hindi_solution: hindiSolution,
                correct_answer: correctAnswer,
                answer_type: answerType,
                choose_answer: chooseAnswer,
                correct_count: correctCount,
                incorrect_count: incorrectCount,
                unattempted_ques: unattemptedQuestions,
                bookmark_ques: bookmarkQues,
            });
        }

        const resp = [
            {
                subjects: ar,
                details: response,
            },
        ];

        // Send the 'resp' array as a JSON response
        res.json(resp);
    } catch (error) {
        console.error("Error:", error);
        res.status(500).json({ error: "An error occurred" });
    }
};

exports.solutionSection = async (req, res) => {
    try {
        const paper_code = req.body.paper_code || "";
        const email_id = req.body.email_id || "";
        const test_series_id = req.body.test_series_id || "";
        const exam_mode_id = req.body.exam_mode_id || "";

        const table = "full_test_table_cgltier2";

        // Fetch sb_data using Mongoose
        const sb_data = await FullTestTableCgltier2.find({ paper_code }).select("section paper_id").sort("paper_id");

        const ar = [];
        for (const sb of sb_data) {
            const section = sb.section;
            const ppr_id = sb.paper_id;

            // You can fetch subject_name using a Mongoose model
            // const subject_data = await SubjectMasterTable.findOne({ id: subj_id });
            const section_name = "Section " + section;

            // Push data into ar array
            ar.push({ sb_id: section, ppr_id: ppr_id, subject_name: section_name });
        }

        // Continue implementing the rest of your logic using Mongoose queries

        const correct_count_query = await AnswerListCgltier2.find({
            paper_code,
            email_id,
            exam_mode_id,
            test_series_id,
            answer_status: { $in: [1, 4] },
        });

        const crans = [];
        const wrns = [];
        for (const crow of correct_count_query) {
            const c_answer = crow.answer;
            const c_correct_answer = crow.correct_answer;

            if (c_correct_answer === c_answer) {
                crans.push(c_answer);
            } else {
                wrns.push(c_answer);
            }
        }

        const correct_count = crans.length;
        const incorrect_count = wrns.length;

        const total_ques = await FullTestTableCgltier2.countDocuments({
            paper_code,
        });
        const unattempted_ques = total_ques - (correct_count + incorrect_count);

        const data = await FullTestTableCgltier2.find({ paper_code }).sort("paper_id");
        const response = [];

        for (const query of data) {
            const section = query.section;
            const paper_id = query.paper_id;
            const question_id = query.question_id;
            const correct_answer = query.correct_answer;
            const subject_id = query.subject_id;
            const positive_marks = query.marks;
            const negative_marks = query.minus_marking;
            const hindi_question = query.hindi_question;
            const hindi_option1 = query.option1_hindi;
            const hindi_option2 = query.option2_hindi;
            const hindi_option3 = query.option3_hindi;
            const hindi_option4 = query.option4_hindi;
            const eng_question = query.eng_question;
            const option1 = query.option1;
            const option2 = query.option2;
            const option3 = query.option3;
            const option4 = query.option4;
            const solution = query.solution;
            let hindi_solution = query.hindi_solution || solution;

            const answer_data = await AnswerListCgltier2.findOne({
                paper_code,
                email_id,
                question_no: paper_id,
                exam_mode_id,
                test_series_id,
            });

            let answered_ques, hrs, mins, secs, answer_type, choose_answer, total_your_seconds;

            if (!answer_data) {
                answered_ques = 0;
                hrs = "00";
                mins = "00";
                secs = "00";
                answer_type = "Skipped";
                choose_answer = "";
                total_your_seconds = "00:00:00";
            } else {
                const ans_status = answer_data.answer_status;
                choose_answer = answer_data.answer;
                const answer_status = ans_status;
                const answer_time = answer_data.answer_time;
                const timesplit = answer_time.split(":");
                hrs = timesplit[0];
                mins = timesplit[1];
                secs = timesplit[2];

                total_your_seconds = parseInt(hrs) * 3600 + parseInt(mins) * 60 + parseInt(secs);

                if (ans_status === 1 || ans_status === 4) {
                    if (choose_answer === correct_answer) {
                        answer_type = "Correct";
                        answered_ques = 1;
                    } else {
                        answer_type = "Incorrect";
                        answered_ques = 2;
                    }
                } else {
                    answer_type = "Skipped";
                    choose_answer = "";
                    answered_ques = 0;
                }
            }

            const total_data = await FullTestTableCgltier2.countDocuments({
                paper_code,
            });

            let sub_id, sub_prv_id;
            if (paper_id !== total_data) {
                const s_data = data.find((d) => d.paper_id === paper_id + 1);
                sub_id = s_data ? s_data.subject_id : null;
            }

            if (paper_id !== 1) {
                const s_prv_data = data.find((d) => d.paper_id === paper_id - 1);
                sub_prv_id = s_prv_data ? s_prv_data.subject_id : 1;
            } else {
                sub_prv_id = 1;
            }

            const bk = await SolutionSaveData.findOne({
                email_id,
                paper_code,
                exam_mode_id,
                test_series_id,
                ques_no: paper_id,
            });

            const bookmark_ques = bk ? "Savednvg" : "unsave";

            response.push({
                section,
                qid: paper_id,
                question_id,
                sub_id,
                sub_prv_id,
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
                answered_ques,
                hrs,
                mins,
                secs,
                negative_marks,
                solution,
                hindi_solution,
                correct_answer,
                answer_type,
                choose_answer,
                correct_count,
                incorrect_count,
                unattempted_ques,
                bookmark_ques,
            });
        }

        const resp = [{ subjects: ar, details: response }];

        res.json(resp);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: "Internal server error" });
    }
};

exports.solutionSectionTesting = async (req, res) => {
    try {
        // Extracting data from request body
        const paper_code = req.body.paper_code || "";
        const email_id = req.body.email_id || "";
        const test_series_id = req.body.test_series_id || "";
        const exam_mode_id = req.body.exam_mode_id || "";

        let table;

        // Deciding the table to use based on exam_mode_id
        if (exam_mode_id == 5) {
            table = PreviousTestTableCgltier2;
        } else {
            table = FullTestTableCgltier2;
        }

        // Fetch section data
        const sb_data = await table.aggregate([
            { $match: { paper_code: paper_code } }, // Match paper_code
            { $group: { _id: "$section", paper_id: { $first: "$paper_id" } } }, // Group by section
            { $sort: { paper_id: 1 } }, // Sort by paper_id ascending
            { $project: { section: "$_id", paper_id: 1, _id: 0 } }, // Project the result
        ]);

        // Initialize the result array
        const ar = [];

        for (const sb of sb_data) {
            const section = sb.section;
            const ppr_id = sb.paper_id;
            const section_name = `Section ${section}`;

            // Fetch correct and incorrect answers for this section
            const correct_count_query = await AnswerListCgltier2.find({
                paper_code: paper_code,
                email_id: email_id,
                section: section,
                answer_status: { $in: [1, 4] }, // Status 1 and 4 are assumed to be correct/incorrect
            }).select("answer correct_answer");

            // Initialize arrays to store correct and incorrect answers
            let crans = [],
                wrns = [];
            correct_count_query.forEach((crow) => {
                if (crow.correct_answer === crow.answer) {
                    crans.push(crow.answer); // Correct answers
                } else {
                    wrns.push(crow.answer); // Incorrect answers
                }
            });

            // Calculating the counts
            const correct_count = crans.length;
            const incorrect_count = wrns.length;

            // Count the total number of questions in this section
            const total_ques = await table.countDocuments({
                paper_code: paper_code,
                section: section,
            });

            // Calculating unattempted questions
            const unattempted_ques = total_ques - (correct_count + incorrect_count);

            // Push section data into the array
            ar.push({
                sb_id: section,
                ppr_id: ppr_id,
                subject_name: section_name,
                correct_count: correct_count,
                incorrect_count: incorrect_count,
                unattempted_ques: unattempted_ques,
            });
        }

        // Fetch all questions for the given paper_code
        const data = await table.find({ paper_code: paper_code }).sort("paper_id");

        const response = [];

        // Fetch the answer data for all questions at once
        const all_answer_data = await AnswerListCgltier2.find({
            paper_code: paper_code,
            email_id: email_id,
            exam_mode_id: exam_mode_id,
            test_series_id: test_series_id,
        });

        // Map to store answer data for fast lookup
        const answerMap = new Map();
        all_answer_data.forEach((answer) => {
            answerMap.set(answer.question_no, answer);
        });

        // Iterate over questions to prepare response
        for (const query of data) {
            const section = query.section;
            const paper_id = query.paper_id;
            const question_id = query.question_id;
            const correct_answer = query.correct_answer;
            const subject_id = query.subject_id;
            const positive_marks = query.marks;
            const negative_marks = query.minus_marking;
            const hindi_question = query.hindi_question;
            const eng_question = query.eng_question;
            const option1 = query.option1;
            const option2 = query.option2;
            const option3 = query.option3;
            const option4 = query.option4;
            const hindi_solution = query.hindi_solution || query.solution;

            // Get user's answer data for this question
            const answer_data = answerMap.get(paper_id);
            console.log("ANSWER_DATA", answer_data);

            // Initialize answer details
            let answered_ques, hrs, mins, secs, answer_type, choose_answer, total_your_seconds;

            console.log("answered_ques", answered_ques);

            if (!answer_data) {
                answered_ques = 0;
                hrs = "00";
                mins = "00";
                secs = "00";
                answer_type = "Skipped";
                choose_answer = "";
                total_your_seconds = "00:00:00";
            } else {
                const answer_time = answer_data.answer_time || "00:00:00";
                const timesplit = answer_time.split(":");
                hrs = timesplit[0];
                mins = timesplit[1];
                secs = timesplit[2];

                total_your_seconds = parseInt(hrs) * 3600 + parseInt(mins) * 60 + parseInt(secs);

                if (answer_data.answer_status === 1 || answer_data.answer_status === 4) {
                    if (answer_data.answer === correct_answer) {
                        answer_type = "Correct";
                        answered_ques = 1;
                    } else {
                        answer_type = "Incorrect";
                        answered_ques = 2;
                    }
                } else {
                    answer_type = "Skipped";
                    choose_answer = "";
                    answered_ques = 0;
                }
            }

            // Add question details to the response
            response.push({
                section: section,
                qid: paper_id,
                question_id: question_id,
                subject_id: subject_id,
                question: eng_question,
                option1: option1,
                option2: option2,
                option3: option3,
                option4: option4,
                hindi_question: hindi_question,
                hindi_option1: query.option1_hindi,
                hindi_option2: query.option2_hindi,
                hindi_option3: query.option3_hindi,
                hindi_option4: query.option4_hindi,
                positive_marks: positive_marks,
                answered_ques: answered_ques,
                question_time: `${hrs}:${mins}:${secs}`,
                negative_marks: negative_marks,
                solution: query.solution,
                hindi_solution: hindi_solution,
                correct_answer: correct_answer,
                answer_type: answer_type,
                choose_answer: choose_answer,
                bookmark_ques: "unsave", // Placeholder for bookmark functionality
                average_time: "00:00:50", // Static value; can be dynamically fetched if needed
                time_status: "You were on Time", // Example time status; can be dynamic
            });
        }

        // Send the final response
        res.json([{ subjects: ar, details: response }]);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: "Internal server error" });
    }
};

exports.bookmark = async (req, res) => {
    try {
        const paper_code = req.body.paper_code || "";
        const email_id = req.body.email_id || "";
        const test_series_id = req.body.test_series_id || "";
        const exam_mode_id = req.body.exam_mode_id || "";
        const savedquestion = req.body.savedquestion || "";
        const type = req.body.type || "";

        // Set timezone
        const ts = new Date().toLocaleString("en-US", { timeZone: "Asia/Kolkata" });

        if (type === "Save") {
            // Create or update bookmark
            const data = await SolutionSaveData.findOneAndUpdate(
                {
                    email_id,
                    paper_code,
                    exam_mode_id,
                    test_series_id,
                    ques_no: savedquestion,
                },
                {
                    email_id,
                    paper_code,
                    test_series_id,
                    exam_mode_id,
                    ques_no: savedquestion,
                    ts,
                },
                {
                    upsert: true,
                    new: true,
                }
            );
        } else {
            // Delete bookmark
            const user = await SolutionSaveData.findOneAndDelete({
                ques_no: savedquestion,
                email_id,
                paper_code,
                exam_mode_id,
                test_series_id,
            });
        }
        res.status(200).json({ message: "Bookmark updated successfully" });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: "Internal server error" });
    }
};

exports.allbookmarkquestions = async (req, res) => {
    try {
        // Extract parameters from the request query
        const { email_id } = req.query;

        // Validate input
        if (!email_id) {
            return res.status(400).json({
                message: "Missing required parameter: email_id",
            });
        }

        // Fetch all bookmarked questions
        const bookmarkedQuestions = await SolutionSaveData.find({
            email_id,
        })
            .select("test_series_id createdAt email_id exam_mode_id paper_code ques_no test_series_id")
            .sort({ createdAt: -1 });

        // If no bookmarks are found
        if (!bookmarkedQuestions || bookmarkedQuestions.length === 0) {
            return res.status(200).json({
                message: "No bookmarked questions found",
                bookmarks: [],
                papers: [],
            });
        }

        // Extract paper_code and ques_no from bookmarks
        const paper_code = bookmarkedQuestions.map((bookmark) => bookmark.paper_code);
        const paper_id = bookmarkedQuestions.map((bookmark) => bookmark.ques_no);
        const testSeriesId = bookmarkedQuestions.map((bookmark) => bookmark.test_series_id);

        const testseriesname = await TestSeriesName.find({
            id: testSeriesId,
        }).select("test_series_name id");

        // Aggregate count of bookmarks for each test series
        const testSeriesCounts = testseriesname.map((testSeries) => {
            const count = bookmarkedQuestions.filter((bookmark) => bookmark.test_series_id === testSeries.id).length;

            return {
                id: testSeries.id,
                test_series_name: testSeries.test_series_name,
                count,
            };
        });

        // Success response
        return res.status(200).json({
            bookmarks: bookmarkedQuestions,
            testseriesname: testSeriesCounts,
        });
    } catch (error) {
        console.error("Error fetching bookmarked questions:", error);
        return res.status(500).json({
            error: "Internal server error",
        });
    }
};

exports.allbookmarkquestionsshow = async (req, res) => {
    try {
        // Extract parameters from the request query
        const { email_id, test_series_id } = req.body;

        // Validate input
        if (!email_id) {
            return res.status(400).json({
                message: "Missing required parameter: email_id",
            });
        }

        // Fetch all bookmarked questions
        const bookmarkedQuestions = await SolutionSaveData.find({
            email_id,
            test_series_id,
        })
            .select("test_series_id createdAt email_id exam_mode_id paper_code ques_no test_series_id")
            .sort({ createdAt: -1 });

        const paper_code = bookmarkedQuestions.map((bookmark) => bookmark.paper_code);
        const paper_id = bookmarkedQuestions.map((bookmark) => bookmark.ques_no);

        // Determine which table to query for paper titles
        let paperTitles = await PaperCodeMasterTable.find({ paper_code: { $in: paper_code } }).select("paper_code test_title exam_mode_id");
        if (!paperTitles.length) {
            paperTitles = await PaperCodeMasterTableCgltier2.find({ paper_code: { $in: paper_code } }).select("paper_code test_title exam_mode_id");
            if (!paperTitles.length) {
                return res.status(404).json({
                    message: "No matching paper titles found",
                });
            }
        }

        // Create a map of paper_code to paper_title for quick lookup
        const paperTitleMap = paperTitles.reduce((acc, { paper_code, test_title, exam_mode_id }) => {
            acc[paper_code] = { test_title, exam_mode_id };
            return acc;
        }, {});

        const collections = [FullTestTable, SubjectTestTable, ChapterTestTable, PreviousTestTable, FullTestTableCgltier2, PreviousTestTableCgltier2];

        let papers = [];

        // Iterate through collections to find papers
        for (const collection of collections) {
            const foundPapers = await collection
                .find({
                    paper_id: { $in: paper_id },
                    paper_code: { $in: paper_code },
                });

            papers = [...papers, ...foundPapers];
        }

                // Sort papers to match the order of bookmarkedQuestions and add paper_title
                const sortedPapers = bookmarkedQuestions
                .map((bookmark) => {
                    const matchedPaper = papers.find(
                        (paper) =>
                            paper.paper_code === bookmark.paper_code &&
                            paper.paper_id === bookmark.ques_no
                    );
    
                    if (matchedPaper) {
                        return {
                            ...matchedPaper._doc, // Include all fields of the matched paper
                            test_title: paperTitleMap[bookmark.paper_code] || "Title not found", // Add corresponding paper_title
                        };
                    }
    
                    return null;
                })
                .filter((paper) => paper); // Remove nulls if any paper is not found

        // Success response
        return res.status(200).json({
            message: "All bookmarked questions retrieved successfully",
            // bookmarks: bookmarkedQuestions,
            papers: sortedPapers,
        });
    } catch (error) {
        console.error("Error fetching bookmarked questions:", error);
        return res.status(500).json({
            error: "Internal server error",
        });
    }
};

exports.deletebookmarkedquestion = async (req, res) => {
    try {
      const { email_id, test_series_id, paper_code, ques_no } = req.body;
  
      // Validate request data
      if (!email_id || !test_series_id || !ques_no || !paper_code) {
        return res.status(400).json({ message: "Missing required fields" });
      }
  
      // Find and delete the bookmarked question
      const deletedQuestion = await SolutionSaveData.findOneAndDelete({
        email_id: email_id,
        test_series_id: test_series_id,
        paper_code: paper_code,
        ques_no: ques_no,
      });
  
      if (!deletedQuestion) {
        return res.status(404).json({ message: "Bookmarked question not found" });
      }
  
      res.status(200).json({
        message: "Bookmarked question deleted successfully",
        deletedQuestion,
      });
    } catch (error) {
      console.error("Error deleting bookmarked question:", error);
      res.status(500).json({ message: "Server error. Please try again later." });
    }
  };

exports.next = async (req, res) => {
    try {
        const paper_code = req.body.paper_code || "";
        const email_id = req.body.email_id || "";
        const test_series_id = req.body.test_series_id || "";
        const exam_mode_id = req.body.exam_mode_id || "";
        const paperid = req.body.paperid || "";

        // Check if the next question is bookmarked
        const bk = await SolutionSaveData.findOne({
            email_id,
            paper_code,
            exam_mode_id,
            test_series_id,
            ques_no: paperid + 1,
        });

        const bookmark_ques = bk ? "Saved" : "Save";

        const match = { bookmark_ques };
        res.status(200).json(match);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: "Internal server error" });
    }
};

exports.rating = async (req, res) => {
    try {
        const paper_code = req.body.paper_code || "";
        const email_id = req.body.email_id || "";
        const test_series_id = req.body.test_series_id || "";
        const exam_mode_id = req.body.exam_mode_id || "";
        const rating = req.body.rating || "";

        // Get the current timestamp
        const ts = new Date();

        // Check if a rating entry exists for this user and paper
        const data_check = await PerformanceRating.countDocuments({
            email_id,
            paper_code,
            exam_mode_id,
            test_series_id,
        });

        // if (data_check === 0) {
        //   // Create a new rating entry
        //   await PerformanceRating.create({
        //     email_id,
        //     paper_code,
        //     test_series_id,
        //     exam_mode_id,
        //     rating,
        //     ts,
        //   });
        // } else {
        //   // Update the existing rating entry
        //   await PerformanceRating.findOneAndUpdate(
        //     {
        //       email_id,
        //       paper_code,
        //       exam_mode_id,
        //       test_series_id,
        //     },
        //     {
        //       rating,
        //       ts,
        //     }
        //   );
        // }

        const updatedPerformanceRatingTable = await PerformanceRating.updateOne(
            {
                email_id,
                paper_code,
                exam_mode_id,
                test_series_id,
            },
            {
                email_id,
                paper_code,
                test_series_id,
                exam_mode_id,
                rating,
                ts,
            },
            { upsert: true }
        );

        console.log("updatedPerformanceRatingTable", updatedPerformanceRatingTable);

        res.status(200).json({ message: "Rating saved successfully" });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: "Internal server error" });
    }
};

exports.ratingSection = async (req, res) => {
    try {
        const paper_code = req.body.paper_code || "";
        const email_id = req.body.email_id || "";
        const test_series_id = req.body.test_series_id || "";
        const exam_mode_id = req.body.exam_mode_id || "";
        const rating = req.body.rating || "";
        const section = req.body.section || "";

        // Get the current timestamp
        const ts = new Date();

        // Check if a rating entry exists for this user and paper
        const data_check = await PerformanceRating.countDocuments({
            email_id,
            paper_code,
            exam_mode_id,
            test_series_id,
        });

        if (data_check === 0) {
            // Create a new rating entry
            await PerformanceRating.create({
                email_id,
                paper_code,
                test_series_id,
                exam_mode_id,
                rating,
                ts,
            });
        } else {
            // Update the existing rating entry
            await PerformanceRating.findOneAndUpdate(
                {
                    email_id,
                    paper_code,
                    exam_mode_id,
                    test_series_id,
                },
                {
                    rating,
                    ts,
                }
            );
        }

        res.status(200).json({ message: "Rating saved successfully" });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: "Internal server error" });
    }
};
