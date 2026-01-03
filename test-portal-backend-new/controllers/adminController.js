const { ExamModeTable } = require("../models/ExamModeTable");
const { FullTestTable } = require("../models/FullTestTable");
const { PaperCodeMasterTable } = require("../models/PaperCodeMasterTable");
const {
  PaperCodeMasterTableCgltier2,
} = require("../models/PaperCodeMasterTableCgltier2");
const { PreviousTestTable } = require("../models/PreviousTestTable");
const { SubjectMasterTable } = require("../models/SubjectMasterTable");
const { ChapterTestTable } = require("../models/ChapterTestTable");
const { SubjectTestTable } = require("../models/SubjectTestTable");
const {
  PreviousTestTableCgltier2,
} = require("../models/PreviousTestTableCgltier2");

const { FullTestTableCgltier2 } = require("../models/FullTestTableCgltier2");

const { StudentRegister } = require("../models/student-register");

const { PaperCode } = require("../models/PaperCode");

const { ProductBuy } = require("../models/ProductBuy");

const DummyProduct = require("../models/DummyProduct");

const { TestSeriesName } = require("../models/TestSeriesName");

const { ReportTable } = require("../models/ReportTable");

const { AnswerList } = require("../models/AnswerList");

const { AnswerListCgltier2 } = require("../models/AnswerListCgltier2");

const { PaperStatusTable } = require("../models/PaperStatusTable");

const {
  PaperStatusTableCgltier2,
} = require("../models/PaperStatusTableCgltier2");

const { RankingTable } = require("../models/RankingTable");

const { TestSeriesPackageTable } = require("../models/TestSeriesPackageTable");

exports.getSubjects = async (req, res) => {
  try {
    const data = await SubjectMasterTable.find({});
    res.json(data);
    //
    //
  } catch (error) {
    console
      .error(500)
      .json([{ status: "FAILED", error: "Internal Server Error" }]);
  }
};

exports.getExamMode = async (req, res) => {
  try {
    const data = await ExamModeTable.find({});
    res.json(data);
  } catch (error) {
    console.error(error);
    res
      .status(500)
      .json([{ status: "FAILED", error: "internal server error" }]);
  }
};

exports.addPaperCode = async (req, res) => {
  try {
    const data = req.body;
    const data1 = await PaperCodeMasterTable.insertMany(data);
    //
    res.json([{ status: "success", message: "data inserted successfully" }]);
  } catch (error) {
    console.error(error);
    res
      .status(500)
      .json([{ status: "FAILED", error: "Internal Server Error" }]);
  }
};

exports.addPaperCodeCglTier2 = async (req, res) => {
  try {
    const data = req.body;
    const data1 = await PaperCodeMasterTableCgltier2.insertMany(data);
    //
    res.json([{ status: "success", message: "data inserted successfully" }]);
  } catch (error) {
    console.error(error);
    res
      .status(500)
      .json([{ status: "FAILED", error: "internal server error" }]);
  }
};

exports.PaperCodeMasterTableController = async (req, res) => {
  try {
    const {
      examMode,
      paper_code,
      test_title,
      questions,
      time,
      marks,
      langauge,
      test_type,
      status,
      start_date,
      start_time,
      end_date,
      end_time,
      ts,
    } = req.body;

    // Validate the required fields
    if (!examMode) {
      return res.status(400).json({ error: "Exam mode is required" });
    }

    if (!paper_code) {
      return res.status(400).json({ error: "Paper code is required" });
    }
    if (!test_title) {
      return res.status(400).json({ error: "Test title is required" });
    }
    if (!questions) {
      return res.status(400).json({ error: "Total questions are required" });
    }
    if (!time) {
      return res.status(400).json({ error: "Total time is required" });
    }
    if (!marks) {
      return res.status(400).json({ error: "Total marks are required" });
    }
    if (!langauge || !Array.isArray(langauge) || langauge.length === 0) {
      return res
        .status(400)
        .json({ error: "At least one language is required" });
    }
    if (!test_type) {
      return res.status(400).json({ error: "Test type is required" });
    }
    if (!status) {
      return res.status(400).json({ error: "Status is required" });
    }
    if (!start_date) {
      return res.status(400).json({ error: "Start date is required" });
    }
    if (!start_time) {
      return res.status(400).json({ error: "Start time is required" });
    }
    if (!end_date) {
      return res.status(400).json({ error: "End date is required" });
    }
    if (!end_time) {
      return res.status(400).json({ error: "End time is required" });
    }
    if (
      !req.body.subjects ||
      !Array.isArray(req.body.subjects) ||
      req.body.subjects.length === 0
    ) {
      return res
        .status(400)
        .json({ error: "At least one subject is required" });
    }

    const isPaperCodeAvailable = await PaperCodeMasterTable.findOne({
      paper_code,
    });
    if (isPaperCodeAvailable) {
      return res.status(400).json({
        error: "PaperCode is already available.",
        message: "PaperCode is already available.",
      });
    }

    let maxValueOfID = 0;

    // Aggregation for finding the max value of field id
    const result = await PaperCodeMasterTable.aggregate([
      {
        $group: {
          _id: null,
          maxId: { $max: "$id" },
        },
      },
    ]);

    maxValueOfID = result.length > 0 ? result[0].maxId : 0;

    const langaugeString = Array.isArray(langauge)
      ? langauge.join(", ")
      : langauge;

    // Create a new paper record using the CreatePaperCode model
    let paper;
    for (let i = 0; i < req.body.subjects.length; i++) {
      paper = new PaperCodeMasterTable({
        id: maxValueOfID + i + 1,
        exam_mode_id: examMode,
        // subject_id: 0,
        subject_id: req.body.subjects[i],
        paper_code,
        test_title,
        questions,
        time,
        marks,
        langauge: langaugeString,
        test_type,
        status,
        start_date,
        start_time,
        end_date,
        end_time,
        ts,
      });
      await paper.save();
    }

    // Respond with a success message and the created paper details
    res.json({
      message: "Paper details created successfully!",
      paper,
    });
  } catch (error) {
    // If an error occurs, respond with an error message
    console.error("Error creating paper:", error);
    res
      .status(500)
      .json({ error: "An error occurred while creating the paper." });
  }
};

// exports.PaperCodeMasterTableCgltier2Controller = async (req, res) => {
//
//   try {
//     const {
//       // id,
//       exam_mode_id,
//       list,
//       paper_code,
//       test_title,
//       questions,
//       time,
//       marks,
//       total_questions,
//       total_time,
//       total_marks,
//       langauge,
//       test_type,
//       status,
//       start_date,
//       start_time,
//       end_date,
//       end_time,
//       ts,
//       // subjects,
//     } = req.body;

//     // Validate the required fields
//     if (!exam_mode_id) {
//       return res.status(400).json({ error: "Exam mode is required" });
//     }
//     if (!Section || Section.length === 0) {
//       return res
//         .status(400)
//         .json({ error: "At least one section is required" });
//     }
//     if (!paper_code) {
//       return res.status(400).json({ error: "Paper code is required" });
//     }
//     if (!test_title) {
//       return res.status(400).json({ error: "Test title is required" });
//     }
//     if (!questions) {
//       return res.status(400).json({ error: "Total questions are required" });
//     }
//     if (!time) {
//       return res.status(400).json({ error: "Total time is required" });
//     }
//     if (!marks) {
//       return res.status(400).json({ error: "Total marks are required" });
//     }
//     if (!total_questions) {
//       return res.status(400).json({ error: "Total questions is required" });
//     }
//     if (!total_time) {
//       return res.status(400).json({ error: "Total time is required" });
//     }
//     if (!total_marks) {
//       return res.status(400).json({ error: "Total marks is required" });
//     }
//     if (!langauge || !Array.isArray(langauge) || langauge.length === 0) {
//       return res
//         .status(400)
//         .json({ error: "At least one language is required" });
//     }
//     if (!test_type) {
//       return res.status(400).json({ error: "Test type is required" });
//     }
//     if (!status) {
//       return res.status(400).json({ error: "Status is required" });
//     }
//     if (!start_date) {
//       return res.status(400).json({ error: "Start date is required" });
//     }
//     if (!start_time) {
//       return res.status(400).json({ error: "Start time is required" });
//     }
//     if (!end_date) {
//       return res.status(400).json({ error: "End date is required" });
//     }
//     if (!end_time) {
//       return res.status(400).json({ error: "End time is required" });
//     }
//     // if (!Array.isArray(subjects) || subjects.length === 0) {
//     //   return res.status(400).json({ error: "At least one subject is required" });
//     // }

//     const isPaperCodeAvailable = await PaperCodeMasterTableCgltier2.findOne({
//       paper_code,
//     });
//     if (isPaperCodeAvailable) {
//       return res.status(400).json({
//         error: "PaperCode is already available.",
//         message: "PaperCode is already available.",
//       });
//     }

//     let maxValueOfID = 0;

//     // Aggregation for finding the max value of field id
//     const result = await PaperCodeMasterTableCgltier2.aggregate([
//       {
//         $group: {
//           _id: null,
//           maxId: { $max: "$id" },
//         },
//       },
//     ]);

//     maxValueOfID = result.length > 0 ? result[0].maxId : 0;

//     const langaugeString = Array.isArray(langauge)
//       ? langauge.join(", ")
//       : langauge;

//     // Create a new paper record using the CreatePaperCode model
//     let paper;
//     // for (let i = 0; i < req.body.subjects.length; i++) {
//     for (let i = 0; i < list.length; i++) {
//       paper = new PaperCodeMasterTableCgltier2({
//         id: maxValueOfID + i + 1,
//         // id,
//         exam_mode_id: exam_mode_id,
//         section: list[i],
//         // subject_id: 0,
//         // subject_id: req.body.subjects[i],
//         // subject_id: subjects[i],
//         paper_code,
//         test_title,
//         questions: questions[i],
//         time: [i],
//         marks: marks[i],
//         total_questions,
//         total_time,
//         total_marks,
//         langauge: langaugeString,
//         test_type,
//         status,
//         start_date,
//         start_time,
//         end_date,
//         end_time,
//         ts,
//       });
//       await paper.save();
//       // }
//     }

//     // Respond with a success message and the created paper details
//     res.json({
//       message: "Paper details created successfully!",
//       paper,
//     });
//   } catch (error) {
//     // If an error occurs, respond with an error message
//     console.error("Error creating paper:", error);
//     res
//       .status(500)
//       .json({ error: "An error occurred while creating the paper." });
//   }
// };

exports.PaperCodeMasterTableCgltier2Controller = async (req, res) => {
  //
  try {
    const {
      // id,
      exam_mode,
      list,
      paper_code,
      test_title,
      questions,
      time,
      marks,
      total_question,
      total_time,
      total_marks,
      choose_language,
      test_type,
      status,
      start_date,
      start_time,
      end_date,
      end_time,
      ts,
      // subjects,
    } = req.body;
    // console.log({
    //     exam_mode,
    //     list,
    //     paper_code,
    //     test_title,
    //     questions,
    //     time,
    //     marks,
    //     total_question,
    //     total_time,
    //     total_marks,
    //     choose_language,
    //     test_type,
    //     status,
    //     start_date,
    //     start_time,
    //     end_date,
    //     end_time,
    //     ts
    // });
    // return res.json({status: "check", data: {check: "correct"}});
    // Validate the required fields
    if (!exam_mode) {
      return res.status(400).json({ error: "Exam mode is required" });
    }
    if (!list || list.length === 0) {
      return res
        .status(400)
        .json({ error: "At least one section is required" });
    }
    if (!paper_code) {
      return res.status(400).json({ error: "Paper code is required" });
    }
    if (!test_title) {
      return res.status(400).json({ error: "Test title is required" });
    }
    if (!questions || !Array.isArray(questions) || questions.length === 0) {
      return res.status(400).json({ error: "Questions are required" });
    }
    if (!time || !Array.isArray(time) || time.length === 0) {
      return res.status(400).json({ error: "Time is required" });
    }
    if (!marks || !Array.isArray(marks) || marks.length === 0) {
      return res.status(400).json({ error: "Marks are required" });
    }
    if (!total_question) {
      return res.status(400).json({ error: "Total questions is required" });
    }
    if (!total_time) {
      return res.status(400).json({ error: "Total time is required" });
    }
    if (!total_marks) {
      return res.status(400).json({ error: "Total marks is required" });
    }
    if (
      !choose_language ||
      !Array.isArray(choose_language) ||
      choose_language.length === 0
    ) {
      return res
        .status(400)
        .json({ error: "At least one language is required" });
    }
    if (!test_type) {
      return res.status(400).json({ error: "Test type is required" });
    }
    if (!status) {
      return res.status(400).json({ error: "Status is required" });
    }
    if (!start_date) {
      return res.status(400).json({ error: "Start date is required" });
    }
    if (!start_time) {
      return res.status(400).json({ error: "Start time is required" });
    }
    if (!end_date) {
      return res.status(400).json({ error: "End date is required" });
    }
    if (!end_time) {
      return res.status(400).json({ error: "End time is required" });
    }
    // if (!Array.isArray(subjects) || subjects.length === 0) {
    //   return res.status(400).json({ error: "At least one subject is required" });
    // }
    const isPaperCodeAvailable = await PaperCodeMasterTableCgltier2.findOne({
      paper_code,
    });
    if (isPaperCodeAvailable) {
      return res.status(400).json({
        error: "PaperCode is already available.",
        message: "PaperCode is already available.",
      });
    }
    let maxValueOfID = 0;
    // Aggregation for finding the max value of field id
    const result = await PaperCodeMasterTableCgltier2.aggregate([
      {
        $group: {
          _id: null,
          maxId: { $max: "$id" },
        },
      },
    ]);
    maxValueOfID = result.length > 0 ? result[0].maxId : 0;
    const langaugeString = Array.isArray(choose_language)
      ? choose_language.join(", ")
      : choose_language;
    // Create an array to store all created papers
    const createdPapers = [];
    // Create a new paper record using the CreatePaperCode model
    let paper;
    // for (let i = 0; i < req.body.subjects.length; i++) {
    for (let i = 0; i < list.length; i++) {
      paper = new PaperCodeMasterTableCgltier2({
        id: maxValueOfID + i + 1,
        // id,
        exam_mode_id: exam_mode,
        // subject_id: 0,
        // subject_id: req.body.subjects[i],
        // subject_id: subjects[i],
        section: list[i],
        paper_code,
        test_title,
        questions: questions[i],
        time: time[i],
        marks: marks[i],
        total_questions: total_question,
        total_time,
        total_marks,
        langauge: langaugeString,
        test_type,
        status,
        start_date,
        start_time,
        end_date,
        end_time,
        ts,
      });
      await paper.save();
      // }
    }
    // Respond with a success message and the created paper details
    res.json({
      message: "Paper details created successfully!",
      paper,
    });
  } catch (error) {
    // If an error occurs, respond with an error message
    console.error("Error creating paper:", error);
    res
      .status(500)
      .json({ error: "An error occurred while creating the paper." });
  }
};

// exports.PaperCodeMasterTableController = async (req, res) => {
//   try {
//     const {
//       examMode,
//       paper_code,
//       test_title,
//       questions,
//       time,
//       marks,
//       langauge,
//       test_type,
//       status,
//       start_date,
//       start_time,
//       end_date,
//       end_time,
//       ts,
//     } = req.body;
//     // console.log(req.body)
//     let maxValueOfID = 0;

//     //aggregation for finding the max value of field id
//     const result = await PaperCodeMasterTable.aggregate([
//       {
//         $group: {
//           _id: null,
//           maxId: { $max: "$id" },
//         },
//       },
//     ]);

//     //
//     maxValueOfID = result[0].maxId;

//     // const langaugeString = langauge.join(', ');
//     const langaugeString = Array.isArray(langauge)
//       ? langauge.join(", ")
//       : langauge;
//     // console.log(langaugeString)
//     // console.log("paper_code_master_table",
//     // id,
//     // exam_mode_id,
//     // subject_id,
//     // paper_code,
//     // test_title,
//     // questions,
//     // time,
//     // marks,
//     // langauge,
//     // test_type,
//     // status,
//     // start_date,
//     // start_time,
//     // end_date,
//     // end_time,
//     // ts);

//     // Create a new paper record using the CreatePaperCode model
//     let paper;
//     for (let i = 0; i < req.body.subjects.length; i++) {
//       paper = new PaperCodeMasterTable({
//         id: maxValueOfID + i + 1,
//         exam_mode_id: examMode,
//         subject_id: req.body.subjects[i],
//         paper_code,
//         test_title,
//         questions,
//         time,
//         marks,
//         langauge: langaugeString,
//         test_type,
//         status,
//         start_date,
//         start_time,
//         end_date,
//         end_time,
//         ts,
//       });
//
//       // Save the paper record to the database
//       await paper.save();
//     }

//     // Respond with a success message and the created paper details
//     res.json({
//       message: "Paper details created successfully!",
//       paper,
//     });
//   } catch (error) {
//     // If an error occurs, respond with an error message
//     console.error("Error creating paper:", error);
//     res
//       .status(500)
//       .json({ error: "An error occurred while creating the paper." });
//   }
// };

// exports.getPaperByCodeAndTitle = async (req, res) => {
//     try {
//     //   const { paperCode } = req.body;
//         // const { paperCode, paperTitle } = req.body;

//         //

//         // Retrieve data from the database
//         // const papers = await PaperCodeMasterTable.find({ paperCode, paperTitle } );

//         // const papers = await PaperCodeMasterTable.find();
//         const papers = await PaperCodeMasterTable.aggregate([
//             {
//                 // Sort by paperCode and then by id in descending order (largest id first)
//                 $sort: { paper_code: 1, id: -1 }
//             },
//             {
//                 // Group by paperCode, keeping only the first document (with the largest id)
//                 $group: {
//                     _id: "$paper_code",
//                     doc: { $first: "$$ROOT" }  // $$ROOT keeps the whole document
//                 }
//             },
//             {
//                 // Replace the root with the document stored in `doc`
//                 $replaceRoot: { newRoot: "$doc" }
//             }
//         ]);

//         // If no papers are found, send a 404 response
//         if (papers.length === 0) {
//             return res.status(404).json({ message: "No papers found." });
//         }

//
//         // Send the retrieved data as a response
//         res.json(papers);
//     } catch (error) {
//         console.error("Error fetching paper:", error);
//         res.status(500).json({ error: "An error occurred while fetching the paper." });
//     }
// };

exports.getPaperByCodeAndTitle = async (req, res) => {
  try {
    // Aggregation pipeline
    const aggregationPipeline = [
      {
        // Sort by paperCode and then by id in descending order (largest id first)
        $sort: { paper_code: 1, id: -1 },
      },
      {
        // Group by paperCode, keeping only the first document (with the largest id)
        $group: {
          _id: "$paper_code",
          doc: { $first: "$$ROOT" }, // $$ROOT keeps the whole document
        },
      },
      {
        // Replace the root with the document stored in `doc`
        $replaceRoot: { newRoot: "$doc" },
      },
    ];
    // Retrieve data from the first table
    const papersTier1 = await PaperCodeMasterTable.aggregate(
      aggregationPipeline
    );

    // Retrieve data from the second table
    const papersTier2 = await PaperCodeMasterTableCgltier2.aggregate(
      aggregationPipeline
    );

    // Combine the results from both tables
    const combinedPapers = [...papersTier1, ...papersTier2];

    // If no papers are found, send a 404 response
    if (combinedPapers.length === 0) {
      return res.status(404).json({ message: "No papers found." });
    }
    //
    // Send the retrieved data as a response
    res.json(combinedPapers);
  } catch (error) {
    console.error("Error fetching paper:", error);
    res
      .status(500)
      .json({ error: "An error occurred while fetching the papers." });
  }
};

// exports.updatePaperByCodeAndTitle = async (req, res) => {
//     try {
//       const { paperCodes, testTitle, start_date, end_date, start_time, end_time } = req.body;

//

//         // Retrieve data from the database
//         const papers = await PaperCodeMasterTable.updateMany(
//           { paper_code: paperCodes[0] },
//           {
//             test_title: testTitle,
//             start_date: start_date,
//             end_date: end_date,
//             start_time: start_time,
//             end_time: end_time
//           }
//         );
//         // Send the retrieved data as a response
//         res.json({massage: "Successfully updated"});
//     } catch (error) {
//         console.error("Error fetching paper:", error);
//         res.status(500).json({ error: "An error occurred while fetching the paper." });
//     }
// };

exports.updatePaperByCodeAndTitle = async (req, res) => {
  try {
    const {
      paperCodes,
      testTitle,
      start_date,
      end_date,
      start_time,
      end_time,
    } = req.body;

    //

    // First, check if the paper code exists in the first table
    const paperInFirstTable = await PaperCodeMasterTable.findOne({
      paper_code: paperCodes[0],
    });

    let updateResult;

    if (paperInFirstTable) {
      // If found in the first table, update it there
      updateResult = await PaperCodeMasterTable.updateMany(
        { paper_code: paperCodes[0] },
        {
          test_title: testTitle,
          start_date: start_date,
          end_date: end_date,
          start_time: start_time,
          end_time: end_time,
        }
      );
    } else {
      // If not found in the first table, check in the second table
      const paperInSecondTable = await PaperCodeMasterTableCgltier2.findOne({
        paper_code: paperCodes[0],
      });

      if (paperInSecondTable) {
        // If found in the second table, update it there
        updateResult = await PaperCodeMasterTableCgltier2.updateMany(
          { paper_code: paperCodes[0] },
          {
            test_title: testTitle,
            start_date: start_date,
            end_date: end_date,
            start_time: start_time,
            end_time: end_time,
          }
        );
      } else {
        // If not found in either table, return a 404 response
        return res
          .status(404)
          .json({ message: "No matching papers found to update." });
      }
    }

    //

    // // Optionally, you can check if any documents were matched and updated
    // const totalMatched = updateResult.matchedCount;
    const totalModified = updateResult.modifiedCount;

    // if (totalMatched === 0) {
    //     return res.status(404).json({ message: "No matching papers found to update." });
    // }

    // Send a success response
    res.json({
      message: `${totalModified} documents successfully updated`,
      // totalMatched,
      // totalModified
    });
  } catch (error) {
    console.error("Error updating paper:", error);
    res
      .status(500)
      .json({ error: "An error occurred while updating the paper." });
  }
};

exports.GetUpdateSubjectName = async (req, res) => {
  try {
    const subjectName = await SubjectMasterTable.find();

    res.json(subjectName);
  } catch (error) {
    console.error("Error fetching paper:", error);
    res
      .status(500)
      .json({ error: "An error occured while fetching the paper " });
  }
};

exports.UpdateQuestionPaper = async (req, res) => {
  try {
    const exam_mode_id = req.body.exam_mode_id;
    const paper_code = req.body.paper_code;
    const exam_tier_id = req.body.exam_tier_id;
    const exam_post_id = req.body.exam_post_id;

    console.log("exam_mode_id", exam_mode_id);
    console.log("paper_code", paper_code);
    console.log("exam_tier_id", exam_tier_id);
    console.log("exam_post_id", exam_post_id);

    const { selectedSubject, range } = req.body;

    //

    let Test_Table;

    if (
      (exam_tier_id == 2 && exam_mode_id == 1) ||
      (exam_tier_id === 4 && exam_mode_id == 1) ||
      (exam_tier_id === 11 && exam_mode_id == 1)
      //   (exam_tier_id === 1 && exam_mode_id == 1)
    ) {
      Test_Table = FullTestTableCgltier2;
    } else if (
      (exam_tier_id === 2 && exam_mode_id == 5) ||
      (exam_tier_id === 4 && exam_mode_id == 5) ||
      (exam_tier_id === 11 && exam_mode_id == 5) ||
      (exam_tier_id === 1 && exam_mode_id == 5)
    ) {
      Test_Table = PreviousTestTableCgltier2;
    } else {
      if (exam_mode_id == 1) {
        Test_Table = FullTestTable;
      } else if (exam_mode_id == 2) {
        Test_Table = SubjectTestTable;
      } else if (exam_mode_id == 3) {
        Test_Table = ChapterTestTable;
      } else if (exam_mode_id == 4) {
        Test_Table = PreviousTestTable;
      }
    }

    console.log("test_table", Test_Table);

    // const response = await Table.find({ paper_code: paper_code });
    // res.send(response.data);
    //
    const paper = await Test_Table.find({ paper_code: paper_code }).sort({
      id: 1,
    });

    //
    for (let i = range.start - 1; i <= range.end - 1; i++) {
      const result = await Test_Table.updateOne(
        { _id: paper[i]._id },

        { $set: { subject_id: selectedSubject } },
        { upsert: true }
      );
    }

    res.status(200).send("Updated successfully");
  } catch (error) {
    console.error("Error fetching paper:", error);
    res
      .status(500)
      .json({ error: "An error occured while fetching the paper" });
  }
};

exports.UpdateMarks = async (req, res) => {
  try {
    const { paper_code, marks, negativeMarks } = req.body;
    //

    const tables = [
      FullTestTable,
      SubjectTestTable,
      ChapterTestTable,
      PreviousTestTable,
      FullTestTableCgltier2,
      PreviousTestTableCgltier2,
    ];
    // Loop through each table and update matching records
    for (let table of tables) {
      const papers = await table.find({ paper_code });

      if (papers.length > 0) {
        // Update all matching records in the current table
        const updateResult = await table.updateMany(
          { paper_code },
          { $set: { marks: marks, minus_marking: negativeMarks } }
        );
        //
        res.json(updateResult);
      }
    }
  } catch (error) {
    console.error("Error updating marks:", error);
    res.status(500).json({ error: "An error occurred while updating marks" });
  }
};

// exports.GetAllRegisteredStudent = async (req, res) => {
//     try {
//         const registeredStudent = await StudentRegister.find().limit(1000);
//         res.json(registeredStudent);
//
//     } catch (error) {
//         console.error("Error fetching student data:", error);
//         res.status(500).json({ error: "An error occurred while fetching student data" });
//     }
// };

// Report Error API ********

// exports.GetAllErrorRecordStudents = async (req, res) => {
//     try {
//         const errorrecordStudent = await ReportTable.find();

//         //

//     // Use the array of email_ids to find matching students
//     const emailIds = errorrecordStudent.map(record => record.email_id);
//     // const examModeName = errorrecordStudent.map(record => record.examMode);

//     // Fetch all student data where email_id matches any in the error records
//     const studentData = await StudentRegister.find({ email_id: { $in: emailIds } });
//     // const examModeData = await PaperCode.find({ examMode: { $in: examModeName }});

//     const examModes = await ExamModeTable.find();
//     // const reportData = [];
//     const data = errorrecordStudent.map((record) => {
//         // if(record.exam_mode_id === examModes.id)
//         const examModeName = examModes.find(mode=> mode.id === record.exam_mode_id).exam_mode_name
//         return  {
//             email_id: record.email_id,
//             exam_mode: examModeName,
//             question_no: record.question_no,
//             reports_type: record.reports_type,
//             reports: record.reports,
//             date: record.date,
//         }
//     });
//
//     //
//     //
//         res.json({errorrecordStudent, studentData, examModeName });
//     }  catch (error) {
//         console.error("Error fetching student data:", error);
//         res.status(500).json({ error: "An error occurred while fetching student data" });
//     }
// }

// exports.GetAllErrorRecordStudents = async (req, res) => {
//     const page = parseInt(req.query.page) || 1;
//     const limit = parseInt(req.query.limit) || 10;
//     const skip = (page - 1) * limit;
//     try {

//         // Fetch error records from ReportTable
//         const errorrecordStudent = await ReportTable.find().sort({ _id: -1 }).skip(skip).limit(limit);

//         // Extract email IDs from the error records
//         const emailIds = errorrecordStudent.map(record => record.email_id);

//         // Fetch matching student data based on email IDs
//         const studentData = await StudentRegister.find({ email_id: { $in: emailIds } });

//         // Fetch all exam modes from ExamModeTable
//         const examModes = await ExamModeTable.find();

//         // Map through the error records and add exam mode names
//         const data = errorrecordStudent.map((record) => {
//             // Find the matching exam mode name by exam_mode_id
//             const examModeName = examModes.find(mode => mode.id === record.exam_mode_id)?.exam_mode_name || 'Unknown';

//             return {
//                 email_id: record.email_id,
//                 exam_mode: examModeName,  // Assign exam mode name
//                 question_no: record.question_no,
//                 reports_type: record.reports_type,
//                 reports: record.reports,
//                 date: record.date,
//                 id: record.id,
//                 paper_code:record.paper_code,
//             };
//         });

//         // Log data to check the result
//

//         // Return the result in the response
//         res.json({ errorrecordStudent: data, studentData });
//     } catch (error) {
//         // Log any errors and return a 500 status with error message
//         console.error("Error fetching student or exam mode data:", error);
//         res.status(500).json({ error: "An error occurred while fetching student and exam mode data" });
//     }
// };

// exports.GetAllReportedQuestion = async (req, res) => {
//     try {
//         const reportedquestion = await ReportTable.find();
//         console.log("ERROR Reported Question:",reportedquestion)
//     } catch (error) {
//         console.error("Error Reported Question:", error)
//     }
// }

// exports.GetAllTransactions = async (req, res) => {
//   const page = parseInt(req.query.page) || 1; // Default to page 1 if not provided
//   const limit = parseInt(req.query.limit) || 10; // Default to 10 records per page
//   const skip = (page - 1) * limit; // Calculate the number of records to skip for pagination

//   try {
//     // Fetch total count of transactions for pagination calculation
//     const totalTransactions = await ProductBuy.countDocuments();

//     // Fetch transactions with pagination
//     const transactions = await ProductBuy.find({}, "id email_id pay_amount payment_mode payment_type message ts product_id")
//       .sort({ _id: -1}) // Sort by timestamp in descending order
//       .skip(skip)
//       .limit(limit);

//

//     // Fetch student and product details for each transaction
//     const transactionsWithDetails = await Promise.all(
//       transactions.map(async (transaction) => {
//         // Find the student details by email_id in StudentRegister
//         const student = await StudentRegister.findOne(
//           { email_id: transaction.email_id },
//           "email_id full_name mobile_number"
//         );

//         // Ensure product_id is in the correct format (String or Number)
//         const productId = typeof transaction.product_id === 'number' ? transaction.product_id : parseInt(transaction.product_id);

//         // Find the product name by product_id in DummyProduct
//         // const product = await DummyProduct.findOne(
//         //   { id: productId },
//         //   "Product_title" // Fetch only the Product_title field
//         // );

//         //

//         const studentPurchasedProducts = await DummyProduct.findOne({
//           id: productId, // Query only for numeric product_id
//       });

//         // Log product for debugging
//

//         // Check if product exists; if not, set product_name to "N/A"
//         const product_name = studentPurchasedProducts ? studentPurchasedProducts.Product_title : "N/A";

//         // Return a new object combining transaction, student, and product details
//         return {
//           ...transaction._doc, // Include all transaction fields
//           student: student || null, // Add student details or null if not found
//           product_name, // Add product title or "N/A" if not found
//         };
//       })
//     );

//

//     // Send the fetched transactions and pagination details as a JSON response
//     res.status(200).json({
//       transactions: transactionsWithDetails,
//       totalTransactions,
//       totalPages: Math.ceil(totalTransactions / limit),
//       currentPage: page,
//     });
//   } catch (error) {
//     console.error("Error fetching transactions data:", error);
//     res.status(500).json({
//       error: "An error occurred while fetching transaction data",
//     });
//   }
// };

// Backend API - Get All Transactions
// exports.GetAllTransactions = async (req, res) => {
//   const page = parseInt(req.query.page) || 1; // Default to page 1 if not provided
//   const limit = parseInt(req.query.limit) || 10; // Default to 10 records per page
//   const skip = (page - 1) * limit; // Calculate the number of records to skip for pagination

//   try {
//     // Fetch total count of transactions for pagination calculation
//     const totalTransactions = await ProductBuy.countDocuments();

//     // Fetch transactions with pagination and sorting by timestamp in descending order
//     const transactions = await ProductBuy.find({}, "id email_id pay_amount payment_mode payment_type message ts product_id")
//       .sort({_id: -1 }) // Sort by timestamp in descending order
//       .skip(skip)
//       .limit(limit);

//

//     // Fetch student and product details for each transaction
//     const transactionsWithDetails = await Promise.all(
//       transactions.map(async (transaction) => {
//         // Find the student details by email_id in StudentRegister
//         const student = await StudentRegister.findOne(
//           { email_id: transaction.email_id },
//           "email_id full_name mobile_number"
//         );

//         // Ensure product_id is in the correct format (String or Number)
//         const productId = typeof transaction.product_id === 'number' ? transaction.product_id : parseInt(transaction.product_id);

//         // Find the product name by product_id in DummyProduct
//         const product = await DummyProduct.findOne(
//           { id: productId },
//           "Product_title" // Fetch only the Product_title field
//         );

//         // Log product for debugging
//

//         // Check if product exists; if not, set product_name to "N/A"
//         const product_name = product ? product.Product_title : "N/A";

//         // Return a new object combining transaction, student, and product details
//         return {
//           ...transaction._doc, // Include all transaction fields
//           student: student || null, // Add student details or null if not found
//           product_name, // Add product title or "N/A" if not found
//         };
//       })
//     );

//

//     // Send the fetched transactions and pagination details as a JSON response
//     res.status(200).json({
//       transactions: transactionsWithDetails,
//       totalTransactions,
//       totalPages: Math.ceil(totalTransactions / limit),
//       currentPage: page,
//     });
//   } catch (error) {
//     console.error("Error fetching transactions data:", error);
//     res.status(500).json({
//       error: "An error occurred while fetching transaction data",
//     });
//   }
// };

// Backend - Controller Function to Get Paginated and Filtered Transactions
// exports.GetFilteredTransactions = async (req, res) => {
//   const page = parseInt(req.query.page) || 1;
//   const limit = parseInt(req.query.limit) || 10;
//   const search = req.query.search || "";

//   const skip = (page - 1) * limit;

//   try {
//     // Create a filter based on the search term
//     const filter = search
//       ? {
//           $or: [
//             { "student.full_name": { $regex: search, $options: "i" } },
//             { email_id: { $regex: search, $options: "i" } },
//             { product_name: { $regex: search, $options: "i" } },
//             { "student.mobile_number": { $regex: search, $options: "i" } },
//             { pay_amount: { $regex: search, $options: "i" } },
//             { payment_mode: { $regex: search, $options: "i" } },
//             { payment_type: { $regex: search, $options: "i" } },
//             { message: { $regex: search, $options: "i" } },
//           ],
//         }
//       : {};

//     // Fetch total count of matching transactions
//     const totalTransactions = await ProductBuy.countDocuments(filter);

//     // Fetch transactions with pagination and search filtering
//     const transactions = await ProductBuy.find(filter)
//       .skip(skip)
//       .limit(limit);

//     res.status(200).json({
//       transactions,
//       totalTransactions,
//       totalPages: Math.ceil(totalTransactions / limit),
//       currentPage: page,
//     });
//   } catch (error) {
//     console.error("Error fetching transactions:", error);
//     res.status(500).json({ error: "An error occurred while fetching transactions" });
//   }
// };

// exports.GetAllTransactions = async (req, res) => {
//   const page = parseInt(req.query.page) || 1; // Default to page 1 if not provided
//   const limit = parseInt(req.query.limit) || 10; // Default to 10 records per page
//   const search = req.query.search || "";
//   const skip = (page - 1) * limit; // Calculate the number of records to skip for pagination

//   try {

//     const filter = search ? {
//       $or:[
//         {"student.full_name": { $regex: search, $options: "i" }},
//         { email_id: { $regex: search, $options: "i" } },
//         { "student.mobile_number": { $regex: search, $options: "i" } },

//       ]
//     }
//     // Fetch total count of transactions for pagination calculation
//     const totalTransactions = await ProductBuy.countDocuments();

//     // Fetch transactions with pagination and sorting by timestamp in descending order
//     const transactions = await ProductBuy.find((filter){}, "id email_id pay_amount payment_mode payment_type message ts product_id")
//       .sort({ _id: -1 }) // Sort by timestamp in descending order
//       .skip(skip)
//       .limit(limit);

//

//     // Fetch student and product details for each transaction
//     const transactionsWithDetails = await Promise.all(
//       transactions.map(async (transaction) => {
//         // Find the student details by email_id in StudentRegister
//         const student = await StudentRegister.findOne(
//           { email_id: transaction.email_id },
//           "email_id full_name mobile_number"
//         );

//         // Check and convert product_id to a valid number, or set it to NaN if not convertible
//         const productId = Number(transaction.product_id);

//         let product_name = "N/A";
//         if (!isNaN(productId)) { // Only query if productId is a valid number
//           const product = await DummyProduct.findOne(
//             { id: productId },
//             "Product_title" // Fetch only the Product_title field
//           );

//           // Log product for debugging
//

//           // If product exists, get the product title
//           product_name = product ? product.Product_title : "N/A";
//         } else {
//           console.warn(`Invalid product_id for transaction ID ${transaction.id}: ${transaction.product_id}`);
//         }

//         // Return a new object combining transaction, student, and product details
//         return {
//           ...transaction._doc, // Include all transaction fields
//           student: student || null, // Add student details or null if not found
//           product_name, // Add product title or "N/A" if not found or invalid
//         };
//       })
//     );

//

//     // Send the fetched transactions and pagination details as a JSON response
//     res.status(200).json({
//       transactions: transactionsWithDetails,
//       totalTransactions,
//       totalPages: Math.ceil(totalTransactions / limit),
//       currentPage: page,
//     });
//   } catch (error) {
//     console.error("Error fetching transactions data:", error);
//     res.status(500).json({
//       error: "An error occurred while fetching transaction data",
//     });
//   }
// };

exports.GetAllTransactions = async (req, res) => {
  const page = parseInt(req.query.page) || 1; // Default to page 1 if not provided
  const limit = parseInt(req.query.limit) || 10; // Default to 10 records per page
  const search = req.query.search || "";
  const skip = (page - 1) * limit; // Calculate the number of records to skip for pagination

  try {
    // Get product IDs that match the search criteria in the DummyProduct collection
    let productIds = [];
    if (search) {
      const products = await DummyProduct.find(
        { Product_title: { $regex: search, $options: "i" } },
        "id"
      );
      productIds = products.map((product) => product.id);
    }

    // Get email_ids that match the search criteria by mobile number or full name in the StudentRegister collection
    let emailIds = [];
    if (search) {
      const studentsByMobile = await StudentRegister.find(
        { mobile_number: { $regex: search, $options: "i" } },
        "email_id"
      );
      const studentsByName = await StudentRegister.find(
        { full_name: { $regex: search, $options: "i" } },
        "email_id"
      );

      // Combine email_ids from both queries
      emailIds = [
        ...new Set([
          ...studentsByMobile.map((student) => student.email_id),
          ...studentsByName.map((student) => student.email_id),
        ]),
      ];
    }

    // Set up the filter for searching
    const filter = search
      ? {
          $or: [
            { email_id: { $regex: search, $options: "i" } },
            { product_id: { $in: productIds } },
            { email_id: { $in: emailIds } },
          ],
        }
      : {};

    // Fetch total count of transactions based on the filter
    const totalTransactions = await ProductBuy.countDocuments(filter);

    // Fetch transactions with pagination and sorting by timestamp in descending order
    const transactions = await ProductBuy.find(
      filter,
      "id email_id pay_amount payment_mode payment_type message ts product_id"
    )
      .sort({ _id: -1 }) // Sort by timestamp in descending order
      .skip(skip)
      .limit(limit);

    // Fetch student and product details for each transaction
    const transactionsWithDetails = await Promise.all(
      transactions.map(async (transaction) => {
        // Find the student details by email_id in StudentRegister
        const student = await StudentRegister.findOne(
          { email_id: transaction.email_id },
          "email_id full_name mobile_number"
        );

        // Check and convert product_id to a valid number, or set it to NaN if not convertible
        const productId = Number(transaction.product_id);

        let product_name = "N/A";
        if (!isNaN(productId)) {
          // Only query if productId is a valid number
          const product = await DummyProduct.findOne(
            { id: productId },
            "Product_title" // Fetch only the Product_title field
          );

          // Log product for debugging
          //

          // If product exists, get the product title
          product_name = product ? product.Product_title : "N/A";
        } else {
          console.warn(
            `Invalid product_id for transaction ID ${transaction.id}: ${transaction.product_id}`
          );
        }

        // Return a new object combining transaction, student, and product details
        return {
          ...transaction._doc, // Include all transaction fields
          student: student || null, // Add student details or null if not found
          product_name, // Add product title or "N/A" if not found or invalid
        };
      })
    );

    //

    // Send the fetched transactions and pagination details as a JSON response
    res.status(200).json({
      transactions: transactionsWithDetails,
      totalTransactions,
      totalPages: Math.ceil(totalTransactions / limit),
      currentPage: page,
    });
  } catch (error) {
    console.error("Error fetching transactions data:", error);
    res.status(500).json({
      error: "An error occurred while fetching transaction data",
    });
  }
};

// exports.GetAllErrorRecordStudents = async (req, res) => {
//     const page = parseInt(req.query.page) || 1; // Default to page 1 if not provided
//     const limit = parseInt(req.query.limit) || 10; // Default to 10 records per page
//     const skip = (page - 1) * limit; // Calculate the number of records to skip for pagination

//     try {
//         // Fetch error records from ReportTable, applying pagination and sorting by most recent
//         const errorrecordStudent = await ReportTable.find().sort({ _id: -1 }).skip(skip).limit(limit);

//         // Extract email IDs from the error records
//         const emailIds = errorrecordStudent.map((record) => record.email_id);

//         // Fetch matching student data based on the extracted email IDs
//         const studentData = await StudentRegister.find({
//             email_id: { $in: emailIds },
//         });

//         // Fetch all exam modes from ExamModeTable
//         const examModes = await ExamModeTable.find();

//         // Map through the error records and add the corresponding exam mode names
//         const data = errorrecordStudent.map((record) => {
//             // Find the matching exam mode name by exam_mode_id
//             const examModeName = examModes.find((mode) => mode.id === record.exam_mode_id)?.exam_mode_name || "Unknown";

//             return {
//                 id: record._id, // Ensure you return the correct ID field
//                 email_id: record.email_id,
//                 paper_code: record.paper_code,
//                 exam_mode: examModeName, // Assign exam mode name
//                 question_no: record.question_no,
//                 reports_type: record.reports_type,
//                 reports: record.reports,
//                 ts: record.ts,
//             };
//         });

//         // Log the mapped data to check the result
//

//         // Calculate the total number of records in ReportTable (for pagination purposes)
//         const totalRecords = await ReportTable.countDocuments();

//         // Return the paginated result along with student data
//         res.json({
//             errorrecordStudent: data,
//             studentData,
//             totalRecords, // Total number of records for client-side pagination logic
//             totalPages: Math.ceil(totalRecords / limit), // Calculate total pages
//             currentPage: page,
//         });
//     } catch (error) {
//         // Log any errors and return a 500 status with error message
//         console.error("Error fetching student or exam mode data:", error);
//         res.status(500).json({
//             error: "An error occurred while fetching student and exam mode data",
//         });
//     }
// };

exports.GetAllErrorRecordStudents = async (req, res) => {
  const page = parseInt(req.query.page) || 1; // Default to page 1 if not provided
  const limit = parseInt(req.query.limit) || 10; // Default to 10 records per page
  const skip = (page - 1) * limit; // Calculate the number of records to skip for pagination

  try {
    // Fetch error records from ReportTable, applying pagination and sorting by most recent
    const errorrecordStudent = await ReportTable.find()
      .sort({ _id: -1 })
      .skip(skip)
      .limit(limit);

    // Extract email IDs from the error records
    const emailIds = errorrecordStudent.map((record) => record.email_id);

    // Fetch matching student data based on the extracted email IDs
    const studentData = await StudentRegister.find({
      email_id: { $in: emailIds },
    });

    // Fetch all exam modes from ExamModeTable
    const examModes = await ExamModeTable.find();

    // Map through the error records and add the corresponding exam mode names
    const data = await Promise.all(
      errorrecordStudent.map(async (record) => {
        // Find the matching exam mode name by exam_mode_id
        const examModeName =
          examModes.find((mode) => mode.id === record.exam_mode_id)
            ?.exam_mode_name || "Unknown";

        // Determine the correct table and fetch the test title
        let testTitle = "Unknown Title";

        const testTitleRecordCgltier2 = await PaperCodeMasterTableCgltier2.findOne(
          { paper_code: record.paper_code }
        );
        if (testTitleRecordCgltier2) {
          testTitle = testTitleRecordCgltier2.test_title;
        } else {
          const testTitleRecord = await PaperCodeMasterTable.findOne({
            paper_code: record.paper_code,
          });
          if (testTitleRecord) {
            testTitle = testTitleRecord.test_title;
          }
        }

        // Return the mapped object
        return {
          id: record._id, // Ensure you return the correct ID field
          email_id: record.email_id,
          paper_code: record.paper_code,
          test_title: testTitle, // Add test title
          exam_mode: examModeName, // Assign exam mode name
          question_no: record.question_no,
          reports_type: record.reports_type,
          reports: record.reports,
          ts: record.ts,
        };
      })
    );

    // Log the mapped data to check the result
    //

    // Calculate the total number of records in ReportTable (for pagination purposes)
    const totalRecords = await ReportTable.countDocuments();

    // Return the paginated result along with student data
    res.json({
      errorrecordStudent: data,
      studentData,
      totalRecords, // Total number of records for client-side pagination logic
      totalPages: Math.ceil(totalRecords / limit), // Calculate total pages
      currentPage: page,
    });
  } catch (error) {
    // Log any errors and return a 500 status with error message
    console.error("Error fetching student or exam mode data:", error);
    res.status(500).json({
      error: "An error occurred while fetching student and exam mode data",
    });
  }
};

exports.GetAllRegisteredStudent = async (req, res) => {
  const page = parseInt(req.query.page) || 1; // Default to page 1 if not provided
  const limit = parseInt(req.query.limit) || 10; // Default to 10 records per page
  const skip = (page - 1) * limit;

  try {
    const registeredStudent = await StudentRegister.find()
      .sort({ _id: -1 })
      .skip(skip)
      .limit(limit);

    const totalRecords = await StudentRegister.countDocuments(); // Get total number of students for pagination

    res.json({
      students: registeredStudent,
      totalRecords,
      totalPages: Math.ceil(totalRecords / limit),
      currentPage: page,
    });
  } catch (error) {
    console.error("Error fetching student data:", error);
    res
      .status(500)
      .json({ error: "An error occurred while fetching student data" });
  }
};

exports.SearchFromAllStudent = async (req, res) => {
  const { searchTerm } = req.params;

  try {
    // Create a regex for case-insensitive search
    const searchRegex = new RegExp(searchTerm, "i"); // 'i' for case-insensitive

    // Search by full_name, email_id, or mobile_number
    const students = await StudentRegister.find({
      $or: [
        { full_name: { $regex: searchRegex } }, // Search by name
        { email_id: { $regex: searchRegex } }, // Search by email
        { mobile_number: { $regex: searchRegex } }, // Search by phone
      ],
    }).sort({ _id: -1 });

    // If no students found, return an empty array
    if (!students || students.length === 0) {
      return res.status(404).json({ message: "No students found" });
    }

    //

    // Return the search results
    res.status(200).json({ students });
  } catch (error) {
    console.error("Error searching for students:", error);
    res
      .status(500)
      .json({ error: "An error occurred while searching for students" });
  }
};

// exports.SearchFromAllStudent = async (req, res) => {
//     const { searchTerm } = req.params;

//     try {
//       // Use $or for the fields and match exactly on full_name, email_id, or mobile_number
//       const students = await StudentRegister.find({
//         $or: [
//           { full_name: searchTerm },      // Exact match by name
//           { email_id: searchTerm },       // Exact match by email
//           { mobile_number: searchTerm },  // Exact match by mobile number
//         ],
//       }).limit(5);

//       // If no students found, return an empty array
//       if (!students || students.length === 0) {
//         return res.status(404).json({ message: 'No students found' });
//       }

//       // Return the search results
//       res.status(200).json({ students });
//     } catch (error) {
//       console.error('Error searching for students:', error);
//       res.status(500).json({ error: 'An error occurred while searching for students' });
//     }
//   };

// Controller for creating a new student
exports.createStudent = async (req, res) => {
  try {
    const {
      full_name,
      email_id,
      mobile_number,
      residence_state,
      password,
      passwordConfirm,
      status,
      ts,
    } = req.body;

    // Initialize lastStudent with the most recent student sorted by `id` in descending order
    let lastStudent = await StudentRegister.findOne().sort({ id: -1 });
    let validLastId = lastStudent ? lastStudent.id : null;

    // If lastStudent or lastStudent.id is null or undefined, loop back to find a valid id
    while (!validLastId && lastStudent) {
      lastStudent = await StudentRegister.findOne({
        _id: { $lt: lastStudent._id },
      }).sort({ _id: -1 });
      validLastId = lastStudent ? lastStudent.id : null;
    }

    const newId = lastStudent ? lastStudent.id + 1 : 1;

    // Create a new student object
    const newStudent = new StudentRegister({
      id: newId,
      full_name,
      email_id,
      mobile_number,
      residence_state,
      password, // You should hash the password before storing
      passwordConfirm, // You should also hash the password before storing
      status: status, // Default status if not provided
      ts: ts, // Use current date if timestamp is not provided
    });

    // Save the new student to the database
    await newStudent.save();

    // Return a success response with the newly created student
    return res.status(201).json({
      message: "Student registered successfully",
      student: newStudent,
    });
  } catch (error) {
    console.error("Error registering new student:", error);
    return res
      .status(500)
      .json({ error: "An error occurred while registering the student" });
  }
};

exports.updateStudent = async (req, res) => {
  try {
    // Destructure the fields from the request body
    const { id, full_name, email_id, mobile_number, role } = req.body;

    //  // Ensure role is one of the allowed enum values (this validation can also happen via the schema)
    //     const validRoles = ["student", "manager", "employee"];
    //     if (!validRoles.includes(role)) {
    //       return res.status(400).json({
    //         success: false,
    //         message: "Invalid role provided",
    //       });
    //     }

    // Find the student by their `id` and update only full_name, email_id, and mobile_number
    const updatedStudent = await StudentRegister.findOneAndUpdate(
      { id }, // Use the `id` to find the student
      {
        full_name: full_name,
        email_id: email_id,
        mobile_number: mobile_number,
        role: role,
      },
      { new: true } // Return the updated document
    );

    // If no student was found, return a 404
    if (!updatedStudent) {
      return res.status(404).json({
        success: false,
        message: "Student not found",
      });
    }

    // Return the updated student data
    return res.status(200).json({
      success: true,
      message: "Student updated successfully",
      data: updatedStudent,
    });
  } catch (error) {
    console.error("Error updating student:", error);

    // Return a failure response in case of an error
    return res.status(500).json({
      success: false,
      message: "An error occurred while updating the student",
    });
  }
};

exports.deleteStudent = async (req, res) => {
  try {
    const { id, email_id, mobile_number } = req.body;

    // Build the query dynamically with priority: id > mobile_number > email_id
    let query = {};

    if (id) {
      query.id = id; // If id is present, query by id
    } else if (mobile_number) {
      query.mobile_number = mobile_number; // If id is not present, query by mobile_number
    } else if (email_id) {
      query.email_id = email_id; // If mobile_number is not present, query by email_id
    } else {
      return res.status(400).json({
        error:
          "At least one identifier (id, mobile_number or email_id ) is required.",
      });
    }

    //
    const student = await StudentRegister.findOneAndDelete(query);
    if (!student) {
      return res.status(404).json({ message: "Student not found" });
    }
    return res.status(200).json({
      message: "Student deleted successfully",
      student: student,
    });
  } catch (error) {
    console.error("Error deleting student:", error);
    return res
      .status(500)
      .json({ error: "An error occurred while deleting the student" });
  }
};

// exports.GetStudentByStudentEmailId = async (req, res) => {
//     try {
//         const studentEmailId = req.params.studentEmailId;
//         const student = await StudentRegister.findOne({ email_id: studentEmailId });
//         res.json(student);
//
//     } catch (error) {
//         console.error("Error fetching student data:", error);
//         res.status(500).json({ error: "An error occurred while fetching student data" });
//     }
// };

exports.GetStudentByStudentEmailId = async (req, res) => {
  try {
    const studentEmailId = req.params.studentEmailId;

    // Fetch the student data
    // const student = await StudentRegister.findOne({ email_id: studentEmailId });
    const student = await StudentRegister.findOne({
      email_id: { $regex: new RegExp(`^${studentEmailId}$`, "i") },
    });

    if (!student) {
      return res.status(404).json({ error: "Student not found" });
    }

    // Fetch the product buy data
    const product_buy = await ProductBuy.find({ email_id: studentEmailId });

    // Fetch the dummy product buy data based on product IDs
    // const productIds = product_buy.map((item) => parseInt(item.product_id)); // Extract product IDs
    let purchasedData = [];
    // const dummyproduct = await Promise.all(productIds.map(async (item) => {
    //     const studentPurchasedProducts = await DummyProduct.findOne({ id: { $in: item } });
    // }));

    for (const productId of product_buy) {
      //
      // const studentPurchasedProducts = await DummyProduct.findOne({
      //   id: productId.product_id,
      // });

      // Check if the product_id is numeric
      if (isNaN(productId.product_id)) {
        continue; // Skip this iteration if product_id is not a number
      }

      // If it's a number, proceed with the query
      const studentPurchasedProducts = await DummyProduct.findOne({
        id: productId.product_id, // Query only for numeric product_id
      });

      //
      if (!studentPurchasedProducts) {
        continue;
      }

      const studentPurchasedObj = {
        productId: productId.product_id,
        productName: studentPurchasedProducts.Product_title,
        examPostTierId: studentPurchasedProducts.exam_post_tier_id,
        status: productId.status,
      };
      purchasedData.push(studentPurchasedObj);
    }

    const alldummyproducts = await DummyProduct.find();

    //
    //

    const TestSeriesPostTierId = purchasedData
      .map((product) => {
        return product.examPostTierId;
      })
      .flat(); // Flatten the array of arrays into one array
    //
    const testseriesname = await TestSeriesName.find({
      post_tier_id: { $in: TestSeriesPostTierId },
    }).select("test_series_name id");

    // Get the counts of available and taken tests for each test series
    const testSeriesData = await Promise.all(
      testseriesname.map(async (series) => {
        const countOfTests = await TestSeriesPackageTable.countDocuments({
          test_series_id: series.id,
        });

        // Determine the count of TakeTests based on the series
        let TakeTests = await PaperStatusTable.countDocuments({
          test_series_id: series.id,
          email_id: studentEmailId,
        });

        if (TakeTests < 1) {
          // If no records in PaperStatusTable, check in PaperStatusTableCgltier2
          TakeTests = await PaperStatusTableCgltier2.countDocuments({
            test_series_id: series.id,
            email_id: studentEmailId,
          });
        }
        return {
          test_series_name: series.test_series_name,
          id: series.id,
          numberOfTests: countOfTests,
          TakeTests,
        };
      })
    );

    //

    //
    // Combine both student and product buy data into one response
    res.json({
      student,
      product_buy,
      purchasedData,
      alldummyproducts,
      // testseriesname,
      testSeriesData, // Added the combined test series data with counts
    });
  } catch (error) {
    console.error("Error fetching student data:", error);
    res
      .status(500)
      .json({ error: "An error occurred while fetching student data" });
  }
};

// exports.AddedNewProduct = async (req, res) => {
//   const { email_id, product_id, status } = req.body;
//
//   try {
//     // Validate the product exists
//     const productExists = await DummyProduct.findOne({ id: product_id });
//
//     if (!productExists) {
//       return res.status(400).json({ error: "Product not found" });
//     }

//     const productId = await StudentRegister.findOne({
//       email_id: { $regex: new RegExp(`^${email_id}$`, "i") },
//     });
//     if (!productId) {
//       return res.status(400).json({ error: "Student not found" });
//     }

//

//     const NewId = productId._id.toString();

//     // Find the last product entry in ProductBuy collection to get the last id
//     const lastProduct = await ProductBuy.findOne().sort({ id: -1 });

//     // If there's a product, increment its ID, else start from 1
//     const Id = lastProduct ? lastProduct.id + 1 : 1;

//     // Add new product to ProductBuy collection
//     const newProduct = new ProductBuy({
//       id: Id,
//       student_id: NewId,
//       email_id: email_id,
//       product_id: product_id,
//       status: status,
//     });
//     await newProduct.save();

//     // Respond with the newly added product
//     res.status(200).json({ newProduct });
//   } catch (error) {
//     console.error("Error adding product:", error);
//     res.status(500).json({ error: "An error occurred while adding product" });
//   }
// };

exports.AddedNewProduct = async (req, res) => {
  const { email_id, product_id, status } = req.body;
  //
  try {
    // Validate the product exists
    const productExists = await DummyProduct.findOne({ id: product_id });
    //

    if (!productExists) {
      return res.status(400).json({ error: "Product not found" });
    }

    const productId = await StudentRegister.findOne({
      email_id: { $regex: new RegExp(`^${email_id}$`, "i") },
    });
    if (!productId) {
      return res.status(400).json({ error: "Student not found" });
    }

    //

    const NewId = productId._id.toString();

    // Find the last product entry in ProductBuy collection to get the last id
    const lastProduct = await ProductBuy.findOne().sort({ id: -1 });

    // If there's a product, increment its ID, else start from 1
    const Id = lastProduct ? lastProduct.id + 1 : 1;

    // Add new product to ProductBuy collection
    const newProduct = new ProductBuy({
      id: Id,
      student_id: NewId,
      email_id: email_id,
      product_id: product_id,
      status: status,
    });
    await newProduct.save();

    // Include product details from DummyProduct in the response
    const productDetails = {
      productName: productExists.Product_title, // Assuming Product_title holds the product name
      status: status,
      productId: product_id,
    };

    // Respond with the newly added product and product details
    res.status(200).json({ newProduct: productDetails });
  } catch (error) {
    console.error("Error adding product:", error);
    res.status(500).json({ error: "An error occurred while adding product" });
  }
};

exports.DeleteProduct = async (req, res) => {
  const { email_id, product_id } = req.body;
  try {
    const deleteProduct = await ProductBuy.findOneAndDelete({
      email_id: email_id,
      product_id: product_id,
    });
    //
    if (!deleteProduct) {
      return res.status(404).json({ message: "Product not found" });
    }
    return res.status(200).json({ message: "Product deleted successfully" });
  } catch (error) {
    console.error("Error deleting product:", error);
    res.status(500).json({ error: "An error occurred while deleting product" });
  }
};

exports.DeleteTakeTestData = async (req, res) => {
  const { email_id, paper_code } = req.body; // Ensure these fields are in the request body
  try {
    // Try to delete the answer list data from the first collection
    let answerlistdata = await AnswerList.deleteMany({
      paper_code: paper_code,
      email_id: email_id,
    });

    // If no data is found, check in the second collection
    if (answerlistdata.deletedCount === 0) {
      answerlistdata = await AnswerListCgltier2.deleteMany({
        paper_code: paper_code,
        email_id: email_id,
      });
    }

    let paperstatusdata = await PaperStatusTable.deleteMany({
      paper_code: paper_code,
      email_id: email_id,
    });

    if (paperstatusdata.deletedCount === 0) {
      paperstatusdata = await PaperStatusTableCgltier2.deleteMany({
        paper_code: paper_code,
        email_id: email_id,
      });
    }

    const rankingdata = await RankingTable.deleteMany({
      paper_code: paper_code,
      email_id: email_id,
    });

    return res
      .status(200)
      .json({ message: "Take Test Data deleted successfully" });
  } catch (error) {
    console.error("Error deleting Take Test Data:", error);
    res
      .status(500)
      .json({ error: "An error occurred while deleting Take Test Data" });
  }
};
