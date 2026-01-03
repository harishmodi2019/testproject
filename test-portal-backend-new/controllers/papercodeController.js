// controllers/productController.js
const { mongoose } = require("mongoose");
const PaperCode = require("../models/PaperCode");
const { ExamPostTable } = require("../models/ExamPostTable");
const { FullTestTable } = require("../models/FullTestTable");
const { PreviousTestTable } = require("../models/PreviousTestTable");
const { SubjectTestTable } = require("../models/SubjectTestTable");
const { ChapterTestTable } = require("../models/ChapterTestTable");
const { FullTestTableCgltier2 } = require("../models/FullTestTableCgltier2");

const {
  PreviousTestTableCgltier2,
} = require("../models/PreviousTestTableCgltier2");
const {
  PaperCodeMasterTableCgltier2,
} = require("../models/PaperCodeMasterTableCgltier2");

const DummyProduct = require("../models/DummyProduct");

const fs = require("fs");
const path = require("path");

const AWS = require("aws-sdk"); // Import AWS SDK
const { PaperCodeMasterTable } = require("../models/PaperCodeMasterTable");
const { TestSeriesPackageTable } = require("../models/TestSeriesPackageTable");
const { TestSeriesName } = require("../models/TestSeriesName");
const { DeleteProductData } = require("./productController");
const { ExamPostTierTable } = require("../models/ExamPostTierTable");
// // Configure AWS SDK with your credentials
AWS.config.update({
  accessKeyId: process.env.AWS_ACCESS_KEY,
  secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
  region: process.env.AWS_REGION,
});
//
// console.log(
//   "process.env.AWS_SECRET_ACCESS_KEY",
//   process.env.AWS_SECRET_ACCESS_KEY
// );
// console.log(
//   "process.env.CLOUDFRONT_DOMAIN_NAME",
//   process.env.CLOUDFRONT_DOMAIN_NAME
// );

const s3 = new AWS.S3(); // Create an S3 object

exports.addImagesOnS3andGenereateCloudfrontUrl = async (req, res) => {
  //

  try {
    // Function to save image on S3 and return the S3 URL
    const saveImageOnS3 = async (imageData, imageName) => {
      const fileBuffer = Buffer.from(imageData, "base64"); // Assuming imageData is base64 encoded

      const uploadParams = {
        Bucket: "docxreader-image-v1",
        Key: imageName,
        Body: fileBuffer,
        ContentType: "image/png", // Adjust the content type based on your image type
      };

      try {
        const data = await s3.upload(uploadParams).promise();
        return data.Location;
      } catch (error) {
        console.error("Error uploading file:", error);
        throw error;
      }
    };

    // Function to update image URL
    const updateImageUrl = async (imageUrl) => {
      if (imageUrl) {
        const base64Content = imageUrl.replace(/^data:image\/png;base64,/, "");
        const fileName = `image_${Date.now()}.png`;
        const filePath = path.join("uploads", fileName);
        fs.writeFileSync(filePath, base64Content);

        // Save image to S3
        const s3ImageUrl = await saveImageOnS3(base64Content, fileName);

        // Construct CloudFront URL
        const cloudFrontUrl = process.env.CLOUDFRONT_DOMAIN_NAME + fileName;

        // Remove the local image file after uploading to S3
        fs.unlinkSync(filePath);

        return cloudFrontUrl;
      }
    };

    // Call updateImageUrl function with req.body.imageUrl
    const cloudFrontUrl = await updateImageUrl(req.body.imageUrl);

    // Send the generated CloudFront URL as response

    res.send(cloudFrontUrl);
  } catch (error) {
    res.status(500).send("Error occurred while processing the image.");
  }
};

// exports.addPaperCode = async (req, res) => {
//   try {
//     const {
//       examMode,
//       paperCode,
//       exam_id,
//       exam_post_id,
//       exam_post_tier_id,
//       positiveMark,
//       negativeMark,
//       questionsData,
//     } = req.body;

//     console.log(
//       examMode,
//       paperCode,
//       exam_id,
//       exam_post_id,
//       exam_post_tier_id,
//       positiveMark,
//       negativeMark
//     );

//     if (!examMode || !paperCode || !exam_id || !positiveMark || !negativeMark) {
//       return res
//         .status(400)
//         .json({ message: "All the input field must not be empty" });
//     }

//     const parsedQuestionsData = JSON.parse(questionsData);
//
//
//     // const newPaperCode = new PaperCode({
//     //   examMode,
//     //   paperCode,
//     //   paperTitle,
//     //   totalQuestions,
//     //   totalMarks,
//     //   totalTime,
//     //   positiveMark,
//     //   negativeMark,
//     //   language,
//     //   paperType,
//     //   ...Object.fromEntries(updatedParsedQuestionsData),
//     // });

//     const isTier1 = await PaperCodeMasterTable.find({
//       paper_code: paperCode,
//     });
//     let savedData;

//     if (isTier1) {
//       let table;
//       if (examMode == "1") {
//         table = FullTestTable;
//         // table = 'full_test_table';
//       } else if (examMode == "2") {
//         table = SubjectTestTable;
//         // table = 'subject_test_table';
//       } else if (examMode == "3") {
//         table = ChapterTestTable;
//         // table = 'chapter_test_table';
//       } else if (examMode == "4") {
//         table = PreviousTestTable;
//         // table = 'previous_test_table';
//       }

//       const isPaperCodeQuestionAvailable = await table.findOne({
//         paper_code: paperCode,
//       });
//       // const m_queryTable = await mongoose.model(table).findOne({ paper_code: req.body.paper_code });
//

//       if (isPaperCodeQuestionAvailable) {
//         console.log(
//           "isPaperCodeQuestionAvailable: ",
//           isPaperCodeQuestionAvailable
//         );
//         return res.status(200).json({
//           message: `paper_code ${paperCode}'s Question is already in table ${table.modelName}. Please delete it from "Mock delete" and try again`,
//         });
//       }

//       // const result = await table.find({paper_code:"3201"})
//       // const result = "success";
//
//       // const max_id = await table.aggregate([
//       //   {
//       //     $group: {
//       //       _id: null,
//       //       maxId: { $max: "$id" },
//       //     },
//       //   },
//       // ]);
//       // let maxValueOfId = max_id[0].maxId;

//       // const max_id = await table.find().sort({id: -1})
//       const maxIdDoc = await table.findOne().sort({ id: -1 }).exec();
//       const maxValueOfId = maxIdDoc ? maxIdDoc.id : null;

//       for (let i = 0; i < parsedQuestionsData.englishquestions.length; i++) {
//         //validators for not sending null value

//         let eng_question =
//           parsedQuestionsData.englishquestions[i] === null
//             ? "---Can't read from the Document---"
//             : parsedQuestionsData.englishquestions[i].option;
//         let hindi_question =
//           parsedQuestionsData.hindiquestions[i] === null
//             ? "---Can't read from the Document---"
//             : parsedQuestionsData.hindiquestions[i].option;
//         let option1 =
//           parsedQuestionsData.englishoptionA[i] === null
//             ? "---Can't read from the Document---"
//             : parsedQuestionsData.englishoptionA[i].option;
//         let option2 =
//           parsedQuestionsData.englishoptionB[i] === null
//             ? "---Can't read from the Document---"
//             : parsedQuestionsData.englishoptionB[i].option;
//         let option3 =
//           parsedQuestionsData.englishoptionC[i] === null
//             ? "---Can't read from the Document---"
//             : parsedQuestionsData.englishoptionC[i].option;
//         let option4 =
//           parsedQuestionsData.englishoptionD[i] === null
//             ? "---Can't read from the Document---"
//             : parsedQuestionsData.englishoptionD[i].option;
//         let option1_hindi =
//           parsedQuestionsData.HindioptionA[i] == null
//             ? "---Can't read from the Document---"
//             : parsedQuestionsData.HindioptionA[i].option;
//         let option2_hindi =
//           parsedQuestionsData.HindioptionB[i] === null
//             ? "---Can't read from the Document---"
//             : parsedQuestionsData.HindioptionB[i].option;
//         let option3_hindi =
//           parsedQuestionsData.HindioptionC[i] === null
//             ? "---Can't read from the Document---"
//             : parsedQuestionsData.HindioptionC[i].option;
//         let option4_hindi =
//           parsedQuestionsData.HindioptionD[i] === null
//             ? "---Can't read from the Document---"
//             : parsedQuestionsData.HindioptionD[i].option;
//         let correct_answer =
//           parsedQuestionsData.answers[i] === null
//             ? "---Can't read from the Document---"
//             : parsedQuestionsData.answers[i].option;
//         let solution =
//           parsedQuestionsData.solutions[i] === null
//             ? "---Can't read from the Document---"
//             : parsedQuestionsData.solutions[i].option;
//         let hindi_solution =
//           parsedQuestionsData.hindiSolutions[i] === null
//             ? "---Can't read from the Document---"
//             : parsedQuestionsData.hindiSolutions[i].option;

//         const newData = new table({
//           id: maxValueOfId + i + 1,
//           paper_id: i + 1,
//           question_id: i + 1,
//           exam_id: parseInt(exam_id),
//           exam_post_id: parseInt(exam_post_id),
//           exam_tier_id: exam_post_tier_id ? parseInt(exam_post_tier_id) : 0,
//           subject_id: 0,
//           paper_code: paperCode,
//           eng_question: eng_question,
//           hindi_question: hindi_question,
//           option1: option1,
//           option2: option2,
//           option3: option3,
//           option4: option4,
//           option1_hindi: option1_hindi,
//           option2_hindi: option2_hindi,
//           option3_hindi: option3_hindi,
//           option4_hindi: option4_hindi,
//           correct_answer: correct_answer,
//           solution: solution,
//           hindi_solution: hindi_solution,
//           marks: positiveMark,
//           // minus_marking: parseInt(negativeMark),
//           minus_marking: negativeMark,
//           topic_id: " ",
//           level: " ",
//         });
//         // console.log("representing you the newData")
//         //
//         savedData = await newData.save();
//       }

//     } else {

//       const isTier2 = await PaperCodeMasterTableCgltier2.find({
//         paper_code: paperCode,
//       });

//       if( isTier2 ) {
//         let table;
//         if (examMode == "1") {
//           table = FullTestTableCgltier2;
//           // table = 'full_test_table';
//         } else if (examMode == "5") {
//           table = PreviousTestTableCgltier2;
//         }

//         const isPaperCodeQuestionAvailable = await table.findOne({
//           paper_code: paperCode,
//         });
//         // const m_queryTable = await mongoose.model(table).findOne({ paper_code: req.body.paper_code });
//

//         if (isPaperCodeQuestionAvailable) {
//           console.log(
//             "isPaperCodeQuestionAvailable: ",
//             isPaperCodeQuestionAvailable
//           );
//           return res.status(200).json({
//             message: `paper_code ${paperCode}'s Question is already in table ${table.modelName}. Please delete it from "Mock delete" and try again`,
//           });
//         }

//         const maxIdDoc = await table.findOne().sort({ id: -1 }).exec();
//         const maxValueOfId = maxIdDoc ? maxIdDoc.id : null;

//         for (let i = 0; i < parsedQuestionsData.englishquestions.length; i++) {
//           //validators for not sending null value

//           let eng_question =
//             parsedQuestionsData.englishquestions[i] === null
//               ? "---Can't read from the Document---"
//               : parsedQuestionsData.englishquestions[i].option;
//           let hindi_question =
//             parsedQuestionsData.hindiquestions[i] === null
//               ? "---Can't read from the Document---"
//               : parsedQuestionsData.hindiquestions[i].option;
//           let option1 =
//             parsedQuestionsData.englishoptionA[i] === null
//               ? "---Can't read from the Document---"
//               : parsedQuestionsData.englishoptionA[i].option;
//           let option2 =
//             parsedQuestionsData.englishoptionB[i] === null
//               ? "---Can't read from the Document---"
//               : parsedQuestionsData.englishoptionB[i].option;
//           let option3 =
//             parsedQuestionsData.englishoptionC[i] === null
//               ? "---Can't read from the Document---"
//               : parsedQuestionsData.englishoptionC[i].option;
//           let option4 =
//             parsedQuestionsData.englishoptionD[i] === null
//               ? "---Can't read from the Document---"
//               : parsedQuestionsData.englishoptionD[i].option;
//           let option1_hindi =
//             parsedQuestionsData.HindioptionA[i] == null
//               ? "---Can't read from the Document---"
//               : parsedQuestionsData.HindioptionA[i].option;
//           let option2_hindi =
//             parsedQuestionsData.HindioptionB[i] === null
//               ? "---Can't read from the Document---"
//               : parsedQuestionsData.HindioptionB[i].option;
//           let option3_hindi =
//             parsedQuestionsData.HindioptionC[i] === null
//               ? "---Can't read from the Document---"
//               : parsedQuestionsData.HindioptionC[i].option;
//           let option4_hindi =
//             parsedQuestionsData.HindioptionD[i] === null
//               ? "---Can't read from the Document---"
//               : parsedQuestionsData.HindioptionD[i].option;
//           let correct_answer =
//             parsedQuestionsData.answers[i] === null
//               ? "---Can't read from the Document---"
//               : parsedQuestionsData.answers[i].option;
//           let solution =
//             parsedQuestionsData.solutions[i] === null
//               ? "---Can't read from the Document---"
//               : parsedQuestionsData.solutions[i].option;
//           let hindi_solution =
//             parsedQuestionsData.hindiSolutions[i] === null
//               ? "---Can't read from the Document---"
//               : parsedQuestionsData.hindiSolutions[i].option;

//           const newData = new table({
//             id: maxValueOfId + i + 1,
//             paper_id: i + 1,
//             question_id: i + 1,
//             exam_id: parseInt(exam_id),
//             exam_post_id: parseInt(exam_post_id),
//             exam_tier_id: exam_post_tier_id ? parseInt(exam_post_tier_id) : 0,
//             subject_id: 0,
//             section: section,
//             paper_code: paperCode,
//             eng_question: eng_question,
//             hindi_question: hindi_question,
//             option1: option1,
//             option2: option2,
//             option3: option3,
//             option4: option4,
//             option1_hindi: option1_hindi,
//             option2_hindi: option2_hindi,
//             option3_hindi: option3_hindi,
//             option4_hindi: option4_hindi,
//             correct_answer: correct_answer,
//             solution: solution,
//             hindi_solution: hindi_solution,
//             marks: positiveMark,
//             // minus_marking: parseInt(negativeMark),
//             minus_marking: negativeMark,
//             topic_id: " ",
//             level: " ",
//           });
//           // console.log("representing you the newData")
//           //
//           savedData = await newData.save();
//         }
//       }

//     }

//     return res.status(201).json({
//       message: `Successfully uploaded paper_code:-" ${paperCode} " in table:- ${table.modelName}`,
//     });

//     // res.send(savedData);
//   } catch (error) {
//     console.error(error);
//     res
//       .status(500)
//       .json({ message: "An error occurred while adding the product.", error });
//   }
// };

exports.addPaperCode = async (req, res) => {
  try {
    const {
      examMode,
      paperCode,
      exam_id,
      exam_post_id,
      exam_post_tier_id,
      positiveMark,
      negativeMark,
      questionsData,
    } = req.body;

    if (!examMode || !paperCode || !exam_id || !positiveMark || !negativeMark) {
      return res
        .status(400)
        .json({ message: "All the input fields must not be empty" });
    }

    //

    const parsedQuestionsData = JSON.parse(questionsData);

    const isTier1 = await PaperCodeMasterTable.findOne({
      paper_code: paperCode,
    });

    let table;
    if (isTier1) {
      table = getTableByExamMode(examMode);

      const isPaperCodeQuestionAvailable = await table.findOne({
        paper_code: paperCode,
      });
      if (isPaperCodeQuestionAvailable) {
        return res.status(200).json({
          message: `Paper code ${paperCode}'s Question is already in table ${table.modelName}. Please delete it from "Mock delete" and try again`,
        });
      }

      const maxValueOfId = await getMaxIdFromTable(table);

      await saveQuestions(table, parsedQuestionsData, maxValueOfId, req.body);
    } else {
      const isTier2 = await PaperCodeMasterTableCgltier2.findOne({
        paper_code: paperCode,
      });

      if (isTier2) {
        table = getTableByExamModeTier2(examMode);

        const isPaperCodeQuestionAvailable = await table.findOne({
          paper_code: paperCode,
        });
        if (isPaperCodeQuestionAvailable) {
          return res.status(200).json({
            message: `Paper code ${paperCode}'s Question is already in table ${table.modelName}. Please delete it from "Mock delete" and try again`,
          });
        }

        const maxValueOfId = await getMaxIdFromTable(table);

        await saveQuestions(table, parsedQuestionsData, maxValueOfId, req.body);
      }
    }

    return res.status(201).json({
      message: `Successfully uploaded paper_code: "${paperCode}" in table: ${table.modelName}`,
    });
  } catch (error) {
    console.error(error);
    res
      .status(500)
      .json({ message: "An error occurred while adding the product.", error });
  }
};

exports.addPaperCodeCglTier2 = async (req, res) => {
  try {
    const {
      examMode,
      paperCode,
      exam_id,
      exam_post_id,
      exam_post_tier_id,
      positiveMark,
      negativeMark,
      questionsData,
    } = req.body;

    if (!examMode || !paperCode || !exam_id || !positiveMark || !negativeMark) {
      return res
        .status(400)
        .json({ message: "All the input fields must not be empty" });
    }

    const parsedQuestionsData = JSON.parse(questionsData);

    const isTier1 = await PaperCodeMasterTable.find({ paper_code: paperCode });

    let table;
    if (isTier1.length) {
      table = getTableByExamMode(examMode);

      const isPaperCodeQuestionAvailable = await table.findOne({
        paper_code: paperCode,
      });
      if (isPaperCodeQuestionAvailable) {
        return res.status(200).json({
          message: `Paper code ${paperCode}'s Question is already in table ${table.modelName}. Please delete it from "Mock delete" and try again`,
        });
      }

      const maxValueOfId = await getMaxIdFromTable(table);

      await saveQuestions(table, parsedQuestionsData, maxValueOfId, req.body);
    } else {
      const isTier2 = await PaperCodeMasterTableCgltier2.find({
        paper_code: paperCode,
      });

      if (isTier2.length) {
        table = getTableByExamModeTier2(examMode);

        const isPaperCodeQuestionAvailable = await table.findOne({
          paper_code: paperCode,
        });
        if (isPaperCodeQuestionAvailable) {
          return res.status(200).json({
            message: `Paper code ${paperCode}'s Question is already in table ${table.modelName}. Please delete it from "Mock delete" and try again`,
          });
        }

        const maxValueOfId = await getMaxIdFromTable(table);

        await saveQuestionsCglTier2(
          table,
          parsedQuestionsData,
          maxValueOfId,
          req.body,
          isTier2
        );
      }
    }

    return res.status(201).json({
      message: `Successfully uploaded paper_code: "${paperCode}" in table: ${table.modelName}`,
    });
  } catch (error) {
    console.error(error);
    res
      .status(500)
      .json({ message: "An error occurred while adding the product.", error });
  }
};

// Helper function to get the appropriate table based on exam mode
function getTableByExamMode(examMode) {
  switch (examMode) {
    case "1":
      return FullTestTable;
    case "2":
      return SubjectTestTable;
    case "3":
      return ChapterTestTable;
    case "4":
      return PreviousTestTable;
    default:
      throw new Error("Invalid exam mode");
  }
}

// Helper function to get the appropriate table based on exam mode for Tier 2
function getTableByExamModeTier2(examMode) {
  switch (examMode) {
    case "1":
      return FullTestTableCgltier2;
    case "5":
      return PreviousTestTableCgltier2;
    default:
      throw new Error("Invalid exam mode for Tier 2");
  }
}

// Helper function to get the max id from the table
async function getMaxIdFromTable(table) {
  const maxIdDoc = await table.findOne().sort({ id: -1 }).exec();
  return maxIdDoc ? maxIdDoc.id : 0;
}

// Helper function to save questions to the table
// async function saveQuestions(table, parsedQuestionsData, maxValueOfId, body) {
//   for (let i = 0; i < parsedQuestionsData.englishquestions.length; i++) {
//     const newData = new table({
//       id: maxValueOfId + i + 1,
//       paper_id: i + 1,
//       question_id: i + 1,
//       exam_id: parseInt(body.exam_id),
//       exam_post_id: parseInt(body.exam_post_id),
//       exam_tier_id: body.exam_post_tier_id ? parseInt(body.exam_post_tier_id) : 0,
//       subject_id: 0,
//       paper_code: body.paperCode,
//       eng_question: parsedQuestionsData.englishquestions[i]?.option || "---Can't read from the Document---",
//       hindi_question: parsedQuestionsData.hindiquestions[i]?.option || "---Can't read from the Document---",
//       option1: parsedQuestionsData.englishoptionA[i]?.option || "---Can't read from the Document---",
//       option2: parsedQuestionsData.englishoptionB[i]?.option || "---Can't read from the Document---",
//       option3: parsedQuestionsData.englishoptionC[i]?.option || "---Can't read from the Document---",
//       option4: parsedQuestionsData.englishoptionD[i]?.option || "---Can't read from the Document---",
//       option1_hindi: parsedQuestionsData.HindioptionA[i]?.option || "---Can't read from the Document---",
//       option2_hindi: parsedQuestionsData.HindioptionB[i]?.option || "---Can't read from the Document---",
//       option3_hindi: parsedQuestionsData.HindioptionC[i]?.option || "---Can't read from the Document---",
//       option4_hindi: parsedQuestionsData.HindioptionD[i]?.option || "---Can't read from the Document---",
//       correct_answer: parsedQuestionsData.answers[i]?.option || "---Can't read from the Document---",
//       solution: parsedQuestionsData.solutions[i]?.option || "---Can't read from the Document---",
//       hindi_solution: parsedQuestionsData.hindiSolutions[i]?.option || "---Can't read from the Document---",
//       marks: body.positiveMark,
//       minus_marking: body.negativeMark,
//       topic_id: " ",
//       level: " ",
//     });

//     await newData.save();
//   }
// }
// Helper function to save questions to the table
// async function saveQuestions(table, parsedQuestionsData, maxValueOfId, body) {
//   for (let i = 0; i < parsedQuestionsData.englishquestions.length; i++) {
//     // Prepare the base data
//     const questionData = {
//       id: maxValueOfId + i + 1,
//       paper_id: i + 1,
//       question_id: i + 1,
//       exam_id: parseInt(body.exam_id),
//       exam_post_id: parseInt(body.exam_post_id),
//       exam_tier_id: body.exam_post_tier_id ? parseInt(body.exam_post_tier_id) : 0,
//       subject_id: 0,
//       paper_code: body.paperCode,
//       eng_question: parsedQuestionsData.englishquestions[i]?.option || "---Can't read from the Document---",
//       hindi_question: parsedQuestionsData.hindiquestions[i]?.option || "---Can't read from the Document---",
//       option1: parsedQuestionsData.englishoptionA[i]?.option || "---Can't read from the Document---",
//       option2: parsedQuestionsData.englishoptionB[i]?.option || "---Can't read from the Document---",
//       option3: parsedQuestionsData.englishoptionC[i]?.option || "---Can't read from the Document---",
//       option4: parsedQuestionsData.englishoptionD[i]?.option || "---Can't read from the Document---",
//       option1_hindi: parsedQuestionsData.HindioptionA[i]?.option || "---Can't read from the Document---",
//       option2_hindi: parsedQuestionsData.HindioptionB[i]?.option || "---Can't read from the Document---",
//       option3_hindi: parsedQuestionsData.HindioptionC[i]?.option || "---Can't read from the Document---",
//       option4_hindi: parsedQuestionsData.HindioptionD[i]?.option || "---Can't read from the Document---",
//       correct_answer: parsedQuestionsData.answers[i]?.option || "---Can't read from the Document---",
//       solution: parsedQuestionsData.solutions[i]?.option || "---Can't read from the Document---",
//       hindi_solution: parsedQuestionsData.hindiSolutions[i]?.option || "---Can't read from the Document---",
//       marks: body.positiveMark,
//       minus_marking: body.negativeMark,
//       topic_id: " ",
//       level: " ",
//     };

//     // Include the section only for Tier 2
//     if (body.exam_post_tier_id && body.exam_post_tier_id == "2") {
//       questionData.section = parsedQuestionsData.section[i]?.option || "";
//     }

//     const newData = new table(questionData);
//     await newData.save();
//   }
// }

// Helper function to save questions to the table
async function saveQuestions(table, parsedQuestionsData, maxValueOfId, body) {
  for (let i = 0; i < parsedQuestionsData.englishquestions.length; i++) {
    //
    const newData = new table({
      id: maxValueOfId + i + 1,
      paper_id: i + 1,
      question_id: i + 1,
      exam_id: parseInt(body.exam_id),
      exam_post_id: parseInt(body.exam_post_id),
      exam_tier_id: body.exam_post_tier_id
        ? parseInt(body.exam_post_tier_id)
        : 0,
      subject_id: 0,
      paper_code: body.paperCode,
      section: parsedQuestionsData.sections[i]?.option || "", // Added section property here
      eng_question:
        parsedQuestionsData.englishquestions[i]?.option ||
        "---Can't read from the Document---",
      hindi_question:
        parsedQuestionsData.hindiquestions[i]?.option ||
        "---Can't read from the Document---",
      option1:
        parsedQuestionsData.englishoptionA[i]?.option ||
        "---Can't read from the Document---",
      option2:
        parsedQuestionsData.englishoptionB[i]?.option ||
        "---Can't read from the Document---",
      option3:
        parsedQuestionsData.englishoptionC[i]?.option ||
        "---Can't read from the Document---",
      option4:
        parsedQuestionsData.englishoptionD[i]?.option ||
        "---Can't read from the Document---",
      option1_hindi:
        parsedQuestionsData.HindioptionA[i]?.option ||
        "---Can't read from the Document---",
      option2_hindi:
        parsedQuestionsData.HindioptionB[i]?.option ||
        "---Can't read from the Document---",
      option3_hindi:
        parsedQuestionsData.HindioptionC[i]?.option ||
        "---Can't read from the Document---",
      option4_hindi:
        parsedQuestionsData.HindioptionD[i]?.option ||
        "---Can't read from the Document---",
      correct_answer:
        parsedQuestionsData.answers[i]?.option ||
        "---Can't read from the Document---",
      solution:
        parsedQuestionsData.solutions[i]?.option ||
        "---Can't read from the Document---",
      hindi_solution:
        parsedQuestionsData.hindiSolutions[i]?.option ||
        "---Can't read from the Document---",
      marks: body.positiveMark,
      minus_marking: body.negativeMark,
      topic_id: " ",
      level: " ",
    });

    await newData.save();
  }
}

async function saveQuestionsCglTier2(
  table,
  parsedQuestionsData,
  maxValueOfId,
  body,
  isTier2
) {
  let section_id = parseInt(isTier2[0].section.trim());
  let j = 0;
  for (let i = 0; i < parsedQuestionsData.englishquestions.length; i++) {
    //
    //
    if (j >= isTier2[section_id - 1].questions) {
      section_id = section_id + 1;
      j = 1;
    } else {
      ++j;
    }

    console.log(
      `section_id = ${section_id}, section = ${
        parsedQuestionsData.sections[i]?.option || ""
      }, paper_id = ${i + 1}, question_id = ${j}`
    );

    const newData = new table({
      id: maxValueOfId + i + 1,
      paper_id: i + 1,
      question_id: j,
      exam_id: parseInt(body.exam_id),
      exam_post_id: parseInt(body.exam_post_id),
      exam_tier_id: body.exam_post_tier_id
        ? parseInt(body.exam_post_tier_id)
        : 0,
      subject_id: 0,
      paper_code: body.paperCode,
      // section: parsedQuestionsData.sections[i]?.option || "", // Added section property here
      section: String(section_id),
      eng_question:
        parsedQuestionsData.englishquestions[i]?.option ||
        "---Can't read from the Document---",
      hindi_question:
        parsedQuestionsData.hindiquestions[i]?.option ||
        "---Can't read from the Document---",
      option1:
        parsedQuestionsData.englishoptionA[i]?.option ||
        "---Can't read from the Document---",
      option2:
        parsedQuestionsData.englishoptionB[i]?.option ||
        "---Can't read from the Document---",
      option3:
        parsedQuestionsData.englishoptionC[i]?.option ||
        "---Can't read from the Document---",
      option4:
        parsedQuestionsData.englishoptionD[i]?.option ||
        "---Can't read from the Document---",
      option1_hindi:
        parsedQuestionsData.HindioptionA[i]?.option ||
        "---Can't read from the Document---",
      option2_hindi:
        parsedQuestionsData.HindioptionB[i]?.option ||
        "---Can't read from the Document---",
      option3_hindi:
        parsedQuestionsData.HindioptionC[i]?.option ||
        "---Can't read from the Document---",
      option4_hindi:
        parsedQuestionsData.HindioptionD[i]?.option ||
        "---Can't read from the Document---",
      correct_answer:
        parsedQuestionsData.answers[i]?.option ||
        "---Can't read from the Document---",
      solution:
        parsedQuestionsData.solutions[i]?.option ||
        "---Can't read from the Document---",
      hindi_solution:
        parsedQuestionsData.hindiSolutions[i]?.option ||
        "---Can't read from the Document---",
      marks: body.positiveMark,
      minus_marking: body.negativeMark,
      topic_id: " ",
      level: " ",
    });

    await newData.save();
  }
}

exports.addPaperCodeTier2 = async (req, res) => {
  //
  try {
    const {
      examMode,
      paperCode,
      exam_id,
      exam_post_id,
      exam_post_tier_id,
      positiveMark,
      negativeMark,
      questionsData,
    } = req.body;

    console.log(
      examMode,
      paperCode,
      exam_id,
      exam_post_id,
      exam_post_tier_id,
      positiveMark,
      negativeMark
    );

    if (!examMode || !paperCode || !exam_id || !positiveMark || !negativeMark) {
      return res
        .status(400)
        .json({ message: "All the input field must not be empty" });
    }

    const parsedQuestionsData = JSON.parse(questionsData);
    //
    //
    // const newPaperCode = new PaperCode({
    //   examMode,
    //   paperCode,
    //   paperTitle,
    //   totalQuestions,
    //   totalMarks,
    //   totalTime,
    //   positiveMark,
    //   negativeMark,
    //   language,
    //   paperType,
    //   ...Object.fromEntries(updatedParsedQuestionsData),
    // });

    let table;
    if (examMode == "1") {
      table = FullTestTableCgltier2;
      // table = 'full_test_table_tier2';
    } else if (examMode == "5") {
      table = PreviousTestTableCgltier2;
      // table = 'previous_test_table_tier2';
    }

    const isPaperCodeQuestionAvailable = await table.findOne({
      paper_code: paperCode,
    });
    // const m_queryTable = await mongoose.model(table).findOne({ paper_code: req.body.paper_code });

    if (isPaperCodeQuestionAvailable) {
      console.log(
        "isPaperCodeQuestionAvailable: ",
        isPaperCodeQuestionAvailable
      );
      return res.status(400).json({
        message: `paper_code ${paperCode}'s Question is already in table ${table.modelName} `,
      });
    }

    // const result = await table.find({paper_code:"3201"})
    const result = "success";
    //
    let savedData;
    const max_id = await TestSeriesPackageTable.aggregate([
      {
        $group: {
          _id: null,
          maxId: { $max: "$id" },
        },
      },
    ]);
    let maxValueOfId = max_id[0].maxId;

    for (let i = 0; i < parsedQuestionsData.englishquestions.length; i++) {
      //validators for not sending null value

      let eng_question =
        parsedQuestionsData.englishquestions[i] === null
          ? "---Can't read from the Document---"
          : parsedQuestionsData.englishquestions[i].option;
      let hindi_question =
        parsedQuestionsData.hindiquestions[i] === null
          ? "---Can't read from the Document---"
          : parsedQuestionsData.hindiquestions[i].option;
      let option1 =
        parsedQuestionsData.englishoptionA[i] === null
          ? "---Can't read from the Document---"
          : parsedQuestionsData.englishoptionA[i].option;
      let option2 =
        parsedQuestionsData.englishoptionB[i] === null
          ? "---Can't read from the Document---"
          : parsedQuestionsData.englishoptionB[i].option;
      let option3 =
        parsedQuestionsData.englishoptionC[i] === null
          ? "---Can't read from the Document---"
          : parsedQuestionsData.englishoptionC[i].option;
      let option4 =
        parsedQuestionsData.englishoptionD[i] === null
          ? "---Can't read from the Document---"
          : parsedQuestionsData.englishoptionD[i].option;
      let option1_hindi =
        parsedQuestionsData.HindioptionA[i] == null
          ? "---Can't read from the Document---"
          : parsedQuestionsData.HindioptionA[i].option;
      let option2_hindi =
        parsedQuestionsData.HindioptionB[i] === null
          ? "---Can't read from the Document---"
          : parsedQuestionsData.HindioptionB[i].option;
      let option3_hindi =
        parsedQuestionsData.HindioptionC[i] === null
          ? "---Can't read from the Document---"
          : parsedQuestionsData.HindioptionC[i].option;
      let option4_hindi =
        parsedQuestionsData.HindioptionD[i] === null
          ? "---Can't read from the Document---"
          : parsedQuestionsData.HindioptionD[i].option;
      let correct_answer =
        parsedQuestionsData.answers[i] === null
          ? "---Can't read from the Document---"
          : parsedQuestionsData.answers[i].option;
      let solution =
        parsedQuestionsData.solutions[i] === null
          ? "---Can't read from the Document---"
          : parsedQuestionsData.solutions[i].option;
      let hindi_solution =
        parsedQuestionsData.hindiSolutions[i] === null
          ? "---Can't read from the Document---"
          : parsedQuestionsData.hindiSolutions[i].option;

      const newData = new table({
        id: maxValueOfId + i + 1,
        paper_id: i + 1,
        question_id: i + 1,
        exam_id: parseInt(exam_id),
        exam_post_id: parseInt(exam_post_id),
        exam_tier_id: exam_post_tier_id ? parseInt(exam_post_tier_id) : 0,
        subject_id: 0,
        paper_code: paperCode,
        eng_question: eng_question,
        hindi_question: hindi_question,
        option1: option1,
        option2: option2,
        option3: option3,
        option4: option4,
        option1_hindi: option1_hindi,
        option2_hindi: option2_hindi,
        option3_hindi: option3_hindi,
        option4_hindi: option4_hindi,
        correct_answer: correct_answer,
        solution: solution,
        hindi_solution: hindi_solution,
        marks: positiveMark,
        // minus_marking: parseInt(negativeMark),
        minus_marking: negativeMark,
        topic_id: " ",
        level: " ",
      });
      // console.log("representing you the newData")
      //
      savedData = await newData.save();
    }

    return res.status(201).json({
      message: `Successfully uploaded paper_code:-" ${paperCode} " in table:- ${table.modelName}`,
    });

    // res.send(savedData);
  } catch (error) {
    console.error(error);
    res
      .status(500)
      .json({ message: "An error occurred while adding the product.", error });
  }
};

exports.getPaperCodes = async (req, res) => {
  try {
    const paperCodes = await PaperCodeMasterTable.aggregate([
      {
        $unionWith: {
          coll: "paper_code_master_table_cgltier2",
          pipeline: [
            {
              $project: {
                id: 1,
                paper_code: 1,
                // status: 1,
                start_date: 1,
                test_title: 1,
                test_type: 1,
                exam_mode_id: 1,
              },
            },
          ],
        },
      },

      {
        $group: {
          _id: {
            paper_code: "$paper_code",
            exam_mode_id: "$exam_mode_id",
          },
          id: { $first: "$id" },
          // status: { $first: "$status" },
          start_date: { $first: "$start_date" },
          test_title: { $first: "$test_title" },
          test_type: { $first: "$test_type" },
          document: { $first: "$$ROOT" },
        },
      },
      {
        $replaceRoot: { newRoot: "$document" },
      },
      {
        $project: {
          paper_code: 1,
          exam_mode_id: 1,
          id: 1,
          // status: 1,
          start_date: 1,
          test_title: 1,
          test_type: 1,
        },
      },
      {
        $sort: { id: -1 },
      },
    ]);

    //

    // const enrichedPaperCodes = await Promise.all(
    //   paperCodes.map(async (code) => {
    //     const testSeries = await TestSeriesPackageTable.find({
    //       paper_code: code.paper_code,
    //     });
    //     if (testSeries) {
    //       code.status = testSeries.status;
    //       code.test_series_id = testSeries.test_series_id;
    //     } else {
    //       code.status = "";
    //       code.test_series_id = null;
    //     }
    //     return code;
    //   })
    // );
    //
    res.status(200).json(paperCodes);
    // const paperCodes = await PaperCodeMasterTable.find(
    //   {},
    //   // "paper_code test_title questions time marks language test_type"
    //   {
    //     paper_code: 1,
    //     id: 1,
    //     status: 1,
    //     start_date: 1,
    //     test_title: 1,
    //     test_type: 1,
    //   }
    // ).sort({ id: -1 });
    // const paperCodes = await PaperCodeMasterTable.aggregate([
    //   {
    //     $group: {
    //       _id: "$paper_code", // Grouping by paper_code to eliminate duplicates
    //       id: { $first: "$id" },
    //       status: { $first: "$status" },
    //       start_date: { $first: "$start_date" },
    //       test_title: { $first: "$test_title" },
    //       test_type: { $first: "$test_type" },
    //       document: { $first: "$$ROOT" }, // Capturing the first document encountered
    //     },
    //   },
    //   {
    //     $replaceRoot: { newRoot: "$document" }, // Replace the root to the original document
    //   },
    //   {
    //     $project: {
    //       // Projecting only the required fields
    //       paper_code: 1,
    //       exam_mode_id: 1,
    //       id: 1,
    //       status: 1,
    //       start_date: 1,
    //       test_title: 1,
    //       test_type: 1,
    //     },
    //   },
    //   {
    //     $sort: { id: -1 }, // Sorting first to get the latest entries first
    //   },
    // ]);

    // //

    // paperCodes.sort({ id: -1 });
    // res.status(200).json(paperCodes);
  } catch (error) {
    console.error(error);
    res.status(500).json({
      message: "An error occurred while fetching paper codes.",
      error,
    });
  }
};

exports.getPaperCodesCglTier2 = async (req, res) => {
  try {
    //
    // const paperCodes = await PaperCodeMasterTable.find(
    //   {},
    //   // "paper_code test_title questions time marks language test_type"
    //   {
    //     paper_code: 1,
    //     id: 1,
    //     status: 1,
    //     start_date: 1,
    //     test_title: 1,
    //     test_type: 1,
    //   }
    // ).sort({ id: -1 });
    const paperCodesCgltier2 = await PaperCodeMasterTableCgltier2.aggregate([
      {
        $group: {
          _id: "$paper_code", // Grouping by paper_code to eliminate duplicates
          id: { $first: "$id" },
          status: { $first: "$status" },
          start_date: { $first: "$start_date" },
          test_title: { $first: "$test_title" },
          test_type: { $first: "$test_type" },
          document: { $first: "$$ROOT" }, // Capturing the first document encountered
        },
      },
      {
        $replaceRoot: { newRoot: "$document" }, // Replace the root to the original document
      },
      {
        $project: {
          // Projecting only the required fields
          paper_code: 1,
          exam_mode_id: 1,
          id: 1,
          status: 1,
          start_date: 1,
          test_title: 1,
          test_type: 1,
        },
      },
      {
        $sort: { id: -1 }, // Sorting first to get the latest entries first
      },
    ]);

    //

    // paperCodes.sort({ id: -1 });
    res.status(200).json(paperCodesCgltier2);
  } catch (error) {
    console.error(error);
    res.status(500).json({
      message: "An error occurred while fetching paper codes.",
      error,
    });
  }
};

// exports.getPaperCodeByCode = async (req, res) => {
//     //
//     try {
//
//         const paperCode = req.params.paperCode;
//         const exam_mode_id = parseInt(req.params.exam_mode_id);

//         // Find paper details
//         const paperDetails = await TestSeriesPackageTable.findOne({
//             paper_code: paperCode,
//         }).exec();

//
//         if (!paperDetails) {
//             return res.status(404).json({ message: "Paper details not found" });
//         }

//         // Find test series details
//         const testSeriesDetails = await TestSeriesName.findOne({
//             id: paperDetails.test_series_id,
//         }).exec();

//         if (!testSeriesDetails) {
//             return res.status(404).json({ message: "Test series details not found" });
//         }

//         const postTierID = testSeriesDetails.post_tier_id;
//         let Test_Table;

//         // Determine the appropriate table based on postTierID and exam_mode_id
//         if ((postTierID == 2 && exam_mode_id == 1) || (postTierID === 4 && exam_mode_id == 1) || (postTierID === 11 && exam_mode_id == 1)) {
//             Test_Table = FullTestTableCgltier2;
//         } else if ((postTierID === 2 && exam_mode_id == 5) || (postTierID === 4 && exam_mode_id == 5)) {
//             Test_Table = PreviousTestTableCgltier2;
//         } else {
//             if (exam_mode_id == 1) {
//                 Test_Table = FullTestTable;
//             } else if (exam_mode_id == 2) {
//                 Test_Table = SubjectTestTable;
//             } else if (exam_mode_id == 3) {
//                 Test_Table = ChapterTestTable;
//             } else if (exam_mode_id == 4) {
//                 Test_Table = PreviousTestTable;
//             }
//         }

//         // Fetch the paper from the appropriate table
//         const paper = await Test_Table.find({ paper_code: paperCode }).sort({
//             id: 1,
//         });

//         if (!paper || paper.length === 0) {
//             return res.status(404).json({ message: "Paper not found" });
//         }

//         // Return the paper details
//         res.status(200).json(paper);
//     } catch (error) {
//         console.error(error);
//         res.status(500).json({ message: "An error occurred while fetching the paper.", error });
//     }
// };

exports.getPaperCodeByCode = async (req, res) => {
  //
  try {
    //
    const paperCode = req.params.paperCode;
    const exam_mode_id = parseInt(req.params.exam_mode_id);

    let counter = 0;
    let Test_Table;
    let Paper_Master_Table;

    const PaperCodeAvailable1 = await PaperCodeMasterTable.findOne({
      paper_code: paperCode,
    }).exec();

    if (PaperCodeAvailable1) {
      Paper_Master_Table = PaperCodeMasterTable;
      if (exam_mode_id == 1) {
        Test_Table = FullTestTable;
      } else if (exam_mode_id == 2) {
        Test_Table = SubjectTestTable;
      } else if (exam_mode_id == 3) {
        Test_Table = ChapterTestTable;
      } else if (exam_mode_id == 4) {
        Test_Table = PreviousTestTable;
      }
    } else {
      const PaperCodeAvailable2 = await PaperCodeMasterTableCgltier2.findOne({
        paper_code: paperCode,
      }).exec();
      if (PaperCodeAvailable2) {
        counter = 1;
        Paper_Master_Table = PaperCodeMasterTableCgltier2;
        if (exam_mode_id == 1) {
          Test_Table = FullTestTableCgltier2;
        } else if (exam_mode_id == 5) {
          Test_Table = PreviousTestTableCgltier2;
        }
      }
    }

    let paper;
    //
    //

    paper = await Test_Table.find({ paper_code: paperCode }).sort({ id: 1 });
    //

    // if (paper.length === 0) {
    //     return res.status(200).json({ status: "Fail", message: "Paper not found in test table" });
    // }

    // Return the paper detailss
    //
    res.status(200).json(paper);
  } catch (error) {
    console.error(error);
    res
      .status(500)
      .json({ message: "An error occurred while fetching the paper.", error });
  }
};

// exports.getPaperCodeByCode = async (req, res) => {
//     //
//     try {
//
//         const paperCode = req.params.paperCode;
//         const exam_mode_id = parseInt(req.params.exam_mode_id);

//         // Find paper details
//         const paperDetails = await TestSeriesPackageTable.findOne({
//             paper_code: paperCode,
//         }).exec();

//
//         if (!paperDetails) {
//             return res.status(404).json({ message: "Paper details not found" });
//         }

//         // Find test series details
//         const testSeriesDetails = await TestSeriesName.findOne({
//             id: paperDetails.test_series_id,
//         }).exec();

//         if (!testSeriesDetails) {
//             return res.status(404).json({ message: "Test series details not found" });
//         }

//         const postTierID = testSeriesDetails.post_tier_id;
//         let Test_Table;

//         // Determine the appropriate table based on postTierID and exam_mode_id
//         if ((postTierID == 2 && exam_mode_id == 1) || (postTierID === 4 && exam_mode_id == 1) || (postTierID === 11 && exam_mode_id == 1)) {
//             Test_Table = FullTestTableCgltier2;
//         } else if ((postTierID === 2 && exam_mode_id == 5) || (postTierID === 4 && exam_mode_id == 5)) {
//             Test_Table = PreviousTestTableCgltier2;
//         } else {
//             if (exam_mode_id == 1) {
//                 Test_Table = FullTestTable;
//             } else if (exam_mode_id == 2) {
//                 Test_Table = SubjectTestTable;
//             } else if (exam_mode_id == 3) {
//                 Test_Table = ChapterTestTable;
//             } else if (exam_mode_id == 4) {
//                 Test_Table = PreviousTestTable;
//             }
//         }

//         // Fetch the paper from the appropriate table
//         const paper = await Test_Table.find({ paper_code: paperCode }).sort({
//             id: 1,
//         });

//         if (!paper || paper.length === 0) {
//             return res.status(404).json({ message: "Paper not found" });
//         }

//         // Return the paper details
//         res.status(200).json(paper);
//     } catch (error) {
//         console.error(error);
//         res.status(500).json({ message: "An error occurred while fetching the paper.", error });
//     }
// };

exports.updatePaperCode = async (req, res) => {
  try {
    const { paperCode, questionIndex } = req.params;
    //

    let exam_mode_id = req.body.exam_mode_id;
    let exam_tier_id = req.body.exam_tier_id;
    const updatedQuestion = req.body.updatedQuestion; // Assuming the client sends the updated question data
    console.log("exam_mode_id", exam_mode_id);
    console.log("exam_tier_id", exam_tier_id);

    let Test_Table;

    if (
      (exam_tier_id == 2 && exam_mode_id == 1) ||
      (exam_tier_id == 4 && exam_mode_id == 1) ||
      (exam_tier_id == 11 && exam_mode_id == 1)
    ) {
      Test_Table = FullTestTableCgltier2;
    } else if (
      (exam_tier_id == 2 && exam_mode_id == 5) ||
      (exam_tier_id == 4 && exam_mode_id == 5)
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

    const data = {
      eng_question: updatedQuestion.question,
      option1: updatedQuestion.optionA,
      option2: updatedQuestion.optionB,
      option3: updatedQuestion.optionC,
      option4: updatedQuestion.optionD,
      hindi_question: updatedQuestion.hindiquestions,
      option1_hindi: updatedQuestion.hindioptionA,
      option2_hindi: updatedQuestion.hindioptionB,
      option3_hindi: updatedQuestion.hindioptionC,
      option4_hindi: updatedQuestion.hindioptionD,
      solution: updatedQuestion.solutions,
      hindi_solution: updatedQuestion.hindiSolutions,
      correct_answer: updatedQuestion.answer,
    };

    const final_result = await Test_Table.findOneAndUpdate(
      { _id: req.body._idData._id }, // Query by _id
      { $set: data }, // Use $set to explicitly specify fields to update
      { new: true } // Return the updated document
    );
    if (!final_result) {
      return res
        .status(404)
        .json({ message: "No document found with the provided ID." });
    }

    //
    res
      .status(200)
      .json({ message: "Document updated successfully", data: final_result });
  } catch (error) {
    console.error("Error updating question:", error);
    res
      .status(500)
      .json({ message: "An error occurred while updating question" });
  }
};

// app.delete("/papercodes/:paperCode/:examMode/delete/:questionIndex", papercodeController.deleteQuestionIndex)

exports.deleteQuestionIndex = async (req, res) => {
  // const { paperCode, questionIndex, examMode, exam_tier_id } = req.params;
  const paperCode = req.params.paperCode;
  const questionIndex = req.params.questionIndex;
  const exam_mode_id = parseInt(req.params.examMode);
  const exam_tier_id = parseInt(req.params.exam_tier_id);

  //
  //
  //
  //

  if (!paperCode || !questionIndex || !exam_mode_id || !exam_tier_id) {
    return res.status(400).json({ status: "fail", message: "Invalid request" });
  }

  let Test_Table;

  if (
    (exam_tier_id == 2 && exam_mode_id == 1) ||
    (exam_tier_id == 4 && exam_mode_id == 1) ||
    (exam_tier_id == 11 && exam_mode_id == 1)
  ) {
    Test_Table = FullTestTableCgltier2;
  } else if (
    (exam_tier_id == 2 && exam_mode_id == 5) ||
    (exam_tier_id == 4 && exam_mode_id == 5)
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

  try {
    const deleteQuestionIndex = await Test_Table.findOneAndDelete({
      _id: questionIndex,
      paper_code: paperCode,
    });

    if (!deleteQuestionIndex) {
      return res.status(404).json({
        status: "fail",
        message: "No document found with the provided ID.",
      });
    }

    res.status(200).json({
      status: "success",
      message: "Document deleted successfully",
      data: deleteQuestionIndex,
    });
  } catch (error) {
    console.error("Error deleting question:", error);
    res.status(500).json({
      status: "fail",
      message: "An error occurred while deleting the question",
    });
  }
};

exports.getAllPaperCodes = async (req, res) => {
  //
  try {
    const exam_mode_id = parseInt(req.query.exam_mode_id);
    const postTierId = parseInt(req.query.post_tier_id);
    // const { exam_mode_id } = req.query;

    //
    //
    if (!exam_mode_id && !postTierId) {
      return res.status(400).json({
        message: "Exam mode Id is required && post tier id is require",
      });
    }

    let paperCodes;
    if (
      (exam_mode_id === 1 && [2, 4, 11].includes(postTierId)) ||
      (exam_mode_id === 5 && [2, 4, 11].includes(postTierId))
    ) {
      paperCodes = await PaperCodeMasterTableCgltier2.aggregate([
        {
          $match: {
            exam_mode_id: exam_mode_id,
          },
        },
        {
          $project: {
            paper_code: 1,
            status: 1,
          },
        },
        {
          $group: {
            _id: { paper_code: "$paper_code", status: "$status" },
            document: { $first: "$$ROOT" },
          },
        },
        {
          $replaceRoot: { newRoot: "$document" },
        },
        {
          $project: {
            _id: 0,
          },
        },
      ]);
    } else {
      paperCodes = await PaperCodeMasterTable.aggregate([
        {
          $match: {
            exam_mode_id: exam_mode_id,
          },
        },
        {
          $project: {
            paper_code: 1,
            status: 1,
          },
        },
        {
          $group: {
            _id: { paper_code: "$paper_code", status: "$status" },
            document: { $first: "$$ROOT" },
          },
        },

        {
          $replaceRoot: { newRoot: "$document" },
        },
        {
          $project: {
            _id: 0,
          },
        },
      ]);
    }
    // const paperCodes = await PaperCodeMasterTable.find(
    //   { exam_mode_id: exam_mode_id },
    //   "paper_code status"
    // );
    // const paperCodes = await PaperCodeMasterTable.aggregate([
    //   {
    //     $match: {
    //       exam_mode_id: parseInt(exam_mode_id)
    //     }
    //   },
    //   {
    //     $group: {
    //       _id: { paper_code: "$paper_code", status: "$status" }, // Group by combination of paper_code and status
    //       document: { $first: "$$ROOT" } // Keep the first document encountered for each group
    //     }
    //   },
    //   {
    //     $replaceRoot: { newRoot: "$document" } // Replace the root to clean up the document structure
    //   },
    //   {
    //     $project: {
    //       _id: 0, // Exclude the default _id field
    //       id:0,
    //       exam_mode_id:0,
    //       subject_id:0,
    //       test_title:0,
    //       questions:0,
    //       time:0,
    //       marks:0,
    //       langauge:0,
    //       test_type:0,
    //       start_date:0,
    //       start_time:0,
    //       end_date:0,
    //       end_time:0,
    //       ts:0

    //     }
    //   }
    // ]);

    // const paperCodes = await PaperCodeMasterTable.aggregate([
    //   {
    //     $match: {
    //       exam_mode_id: parseInt(exam_mode_id)
    //     }
    //   },
    //   {
    //     $group: {
    //       _id: { paper_code: "$paper_code", status: "$status" },
    //       document: { $first: "$$ROOT" }
    //     }
    //   },
    //   {
    //     $replaceRoot: { newRoot: "$document" }
    //   },
    //   {
    //     $project: {
    //       _id: 0, // Exclude the default _id field
    //       paper_code: "$paper_code", // Include paper_code
    //       status: "$status", // Include status
    //       createdAt: {
    //         $cond: { if: { $gt: ["$createdAt", null] }, then: "$createdAt", else: "$$REMOVE" }
    //       },
    //       updatedAt: {
    //         $cond: { if: { $gt: ["$updatedAt", null] }, then: "$updatedAt", else: "$$REMOVE" }
    //       }

    //       // All other fields are excluded by default since they are not mentioned
    //     }
    //   }
    // ]);

    // const paperCodes = await PaperCodeMasterTable.aggregate([
    //   {
    //     $match: {
    //       exam_mode_id: parseInt(exam_mode_id), // Ensure exam_mode_id is an integer
    //     },
    //   },
    //   {
    //     $project: {
    //       paper_code: 1, // Include paper_code
    //       status: 1, // Include status
    //     },
    //   },
    //   {
    //     $group: {
    //       _id: { paper_code: "$paper_code", status: "$status" },
    //       document: { $first: "$$ROOT" },
    //     },
    //   },
    //   {
    //     $replaceRoot: { newRoot: "$document" },
    //   },
    //   {
    //     $project: {
    //       _id: 0, // Exclude the default _id field
    //     },
    //   },
    // ]);
    //
    res.status(200).json(paperCodes);
  } catch (error) {
    res
      .status(500)
      .json({ message: "An error occured while fetching paper codes", error });
  }
};

exports.addPaperCodesinTestSeries = async (req, res) => {
  //
  const { id, examMode, selectedPaperCodes, paidStatus, paperType } = req.body;

  try {
    // const getData = await TestSeriesPackageTable.find();
    //
    let maxValueOfID = 0;

    //aggregation for finding the max value of field id
    const result = await TestSeriesPackageTable.aggregate([
      {
        $group: {
          _id: null,
          maxId: { $max: "$id" },
        },
      },
    ]);

    //
    maxValueOfID = result[0].maxId;

    // for(let i=0;i<getData.length;i++){
    //   if(maxValueOfID<getData[i].id){
    //     maxValueOfID = getData[i].id;
    //   }
    // }
    // console.log("max VAlue of id is ", maxValueOfID)
    // console.log("test_sereies_id is ",id)
    // saving algorithm started
    let data;
    //
    const lastOrderListInTestSeries = await TestSeriesPackageTable.findOne({
      test_series_id: id,
    }).sort({ test_order_list: -1 });

    //
    const lastOrderListId = lastOrderListInTestSeries
      ? lastOrderListInTestSeries.test_order_list
      : 0;

    for (let i = 0; i < selectedPaperCodes.length; i++) {
      let resultFound = await TestSeriesPackageTable.findOne({
        test_series_id: id,
        paper_code: selectedPaperCodes[i].paper_code,
      });

      if (resultFound) {
      } else {
        console.log(
          `maxValueOfID ${maxValueOfID}, id ${id} , examMode ${examMode}  , selectedPaperCodes[i].paper_code ${selectedPaperCodes[i].paper_code} , paidStatus ${paidStatus} , paperType ${paperType} , selectedPaperCodes[i].status ${selectedPaperCodes[i].status}`
        );
        let paperStatus;
        if (selectedPaperCodes[i].status === true) {
          paperStatus = 1;
        } else {
          paperStatus = 0;
        }

        data = new TestSeriesPackageTable({
          id: maxValueOfID + i + 1,
          test_order_list: lastOrderListId + i + 1,
          test_series_id: id,
          exam_mode_id: examMode,
          paper_code: selectedPaperCodes[i].paper_code,
          paid_status: paidStatus,
          add_test_type: paperType,
          // status: selectedPaperCodes[i].status,
          status: paperStatus,
        });
        //
        //

        await data.save();
      }
    }

    res.json({
      message: "Paper details created successfully!",
      data,
    });
  } catch (error) {}
};

exports.showTestInTestSeries = async (req, res) => {
  const { test_series_id } = req.body;
  //
  try {
    const result = await TestSeriesPackageTable.find({
      test_series_id: test_series_id,
    });

    res.status(200).json(result);
  } catch (error) {
    res.send("error fetching data");
  }
};

exports.SetDeleteTest = async (req, res) => {
  // const { test_series_id, paper_code } = req.body;
  //
  // let intValue = parseInt(test_series_id);
  const formData = req.body;

  let test_series_id = formData.test_series_id;
  let paper_code = "" + formData.paper_code;
  try {
    const result = await TestSeriesPackageTable.find({
      test_series_id: test_series_id,
    });

    const resultDeleted = await TestSeriesPackageTable.findOneAndDelete({
      test_series_id: test_series_id,
      paper_code: paper_code,
    });

    res.status(200).json(resultDeleted);
  } catch (error) {
    console.error("error deleting test", error);
    res.status(500).json({ error: "could not delete test " });
  }
};

exports.SetEditPaper = async (req, res) => {
  const formData = req.body;
  //
  const {
    test_series_id,
    test_order_list,
    paper_code,
    id,
    exam_mode_id,
    paid_status,
    add_test_type,
    status,
  } = formData;
  //

  try {
    // const existingPaper = await TestSeriesPackageTable.findOne({
    //   test_series_id: test_series_id,
    //   id: id,
    //   exam_mode_id: exam_mode_id,
    // });
    //

    // if (!existingPaper) {
    //   return res.status(404).json({ error: "Paper not found" });
    // }

    const updatedPaper = await TestSeriesPackageTable.findOneAndUpdate(
      {
        test_series_id: test_series_id,
        id: id,
        exam_mode_id: exam_mode_id,
      },
      {
        test_order_list: test_order_list,
        paper_code: paper_code,
        paid_status: paid_status,
        add_test_type: add_test_type,
        status: status,
      },
      { new: true }
    );
    //
    res
      .status(200)
      .json({ status: "SUCCESS", message: "Paper updated successfully" });
  } catch (error) {
    console.error("Error updating paper:", error);
    res.status(500).json({ error: "Could not update paper" });
  }
};

exports.PostSelectedExamID = async (req, res) => {
  //
  const exam_id = parseInt(req.body.exam_id);
  //
  try {
    const data = await ExamPostTable.find({ exam_id: exam_id });

    //
    res.status(200).json(data);
  } catch (error) {
    res.status(500).send("error fetching data");
  }
};

exports.UpdatePaperCodeStatus = async (req, res) => {
  const { paper_code, id } = req.body;
  try {
    const data = await PaperCodeMasterTable.find({
      id: id,
      paper_code: paper_code,
    });
    //
    let zeroValue = "0";
    let oneValue = "1";

    if (data[0].status === "0") {
      //
      // const updatedData = await PaperCodeMasterTable.updateOne({
      //   status: oneValue,
      // });
      const updatedData = await PaperCodeMasterTable.updateOne(
        { id: id, paper_code: paper_code },
        { $set: { status: "1" } }
      );

      //
      res.status(200).send("Active");
    } else {
      //
      const updatedData = await PaperCodeMasterTable.updateOne(
        { id: id, paper_code: paper_code },
        { $set: { status: "0" } }
      );

      //
      res.status(200).send("Inactive");
    }

    // data.map((papercode, id) => {
    //
    // });

    // res.send("update successfully");
  } catch (error) {
    console.error("Error updating paper code status:", error);
    res.status(500).send("error fetching data");
  }
};

// exports.deletePaperCode = async (req, res) => {
//     try {
//         // const { paperCode, exam_mode_id } = req.params;
//         //
//         const paper_code = req.params.paperCode;
//         const exam_mode_id = parseInt(req.params.exam_mode_id);

//         const deletePaperCodeDetails = await TestSeriesPackageTable.findOne({
//             paper_code: paper_code,
//         }).exec();

//         if (!deletePaperCodeDetails) {
//             return res.status(404).json({ message: "Paper detils not found" });
//         }

//         const testSeriesDetails = await TestSeriesName.findOne({
//             id: deletePaperCodeDetails.test_series_id,
//         }).exec();

//         if (!testSeriesDetails) {
//             return res.status(404).json({ message: "Test series details not found" });
//         }

//         const postTierID = testSeriesDetails.post_tier_id;
//         let Test_Table;

//         // Determine the appropriate table based on postTierID and exam_mode_id
//         if ((postTierID == 2 && exam_mode_id == 1) || (postTierID === 4 && exam_mode_id == 1) || (postTierID === 11 && exam_mode_id == 1)) {
//             Test_Table = FullTestTableCgltier2;
//         } else if ((postTierID === 2 && exam_mode_id == 5) || (postTierID === 4 && exam_mode_id == 5)) {
//             Test_Table = PreviousTestTableCgltier2;
//         } else {
//             if (exam_mode_id == 1) {
//                 Test_Table = FullTestTable;
//             } else if (exam_mode_id == 2) {
//                 Test_Table = SubjectTestTable;
//             } else if (exam_mode_id == 3) {
//                 Test_Table = ChapterTestTable;
//             } else if (exam_mode_id == 4) {
//                 Test_Table = PreviousTestTable;
//             }
//         }

//         // Delete all questions associated with the paper
//         const paper = await Test_Table.deleteMany({ paper_code: paper_code });
//
//         if (!paper) {
//             return res.status(404).json({ message: "Paper not found" });
//         }
//
//         res.status(200).json({
//             message: "Paper and its questions deleted successfully",
//             table: Test_Table,
//         });
//     } catch (error) {
//         console.error("Error deleting paper and questions:", error);
//         res.status(500).json({ error: "Could not delete paper and its questions" });
//     }
// };

exports.deletePaperCode = async (req, res) => {
  try {
    // const { paperCode, exam_mode_id } = req.params;
    const paperCode = req.params.paperCode;
    const exam_mode_id = parseInt(req.params.exam_mode_id);
    //

    let counter = 0;
    let Test_Table;
    let Paper_Master_Table;

    const PaperCodeAvailable1 = await PaperCodeMasterTable.findOne({
      paper_code: paperCode,
    }).exec();

    if (PaperCodeAvailable1) {
      Paper_Master_Table = PaperCodeMasterTable;
      if (exam_mode_id == 1) {
        Test_Table = FullTestTable;
      } else if (exam_mode_id == 2) {
        Test_Table = SubjectTestTable;
      } else if (exam_mode_id == 3) {
        Test_Table = ChapterTestTable;
      } else if (exam_mode_id == 4) {
        Test_Table = PreviousTestTable;
      }
    } else {
      const PaperCodeAvailable2 = await PaperCodeMasterTableCgltier2.findOne({
        paper_code: paperCode,
      }).exec();
      if (PaperCodeAvailable2) {
        counter = 1;
        Paper_Master_Table = PaperCodeMasterTableCgltier2;
        if (exam_mode_id == 1) {
          Test_Table = FullTestTableCgltier2;
        } else if (exam_mode_id == 5) {
          Test_Table = PreviousTestTableCgltier2;
        }
      }
    }
    if (Test_Table && Paper_Master_Table) {
      const paper = await Test_Table.deleteMany({ paper_code: paperCode });
      //
      if (paper.deletedCount === 0) {
        return res
          .status(404)
          .json({ message: "Paper not found in test table" });
      }

      return res.status(200).json({
        message: "Paper deleted successfully from table",
        testTable: Test_Table,
        paperCodeMasterTable: Paper_Master_Table,
      });
    }
  } catch (error) {
    console.error("Error deleting paper and questions:", error);
    return res
      .status(500)
      .json({ error: "Could not delete paper and its questions" });
  }
};

// exports.deleteFullPaperCode = async (req, res) => {
//   try {
//     // const { paperCode, exam_mode_id } = req.params;
//     const paperCode = req.params.paperCode;
//     const exam_mode_id = parseInt(req.params.exam_mode_id);
//

//     const DeletePaperDetails = await TestSeriesPackageTable.findOne({
//       paper_code: paperCode,
//     }).exec();

//     if (!DeletePaperDetails) {
//       return res.status(400).json({ message: "paper details not found" });
//     }

//     const testSeriesDetails = await TestSeriesName.findOne({
//       id: DeletePaperDetails.test_series_id,
//     }).exec();

//     if (!testSeriesDetails) {
//       return res.status(400).json({ message: "Test series details not found" });
//     }

//     const post_tier_id = testSeriesDetails.post_tier_id;

//     let Test_Table, Paper_Master_Table;
//     if (
//       (post_tier_id == 2 && exam_mode_id == 1) ||
//       (post_tier_id === 4 && exam_mode_id == 1) ||
//       (post_tier_id === 11 && exam_mode_id == 1)
//     ) {
//       Test_Table = FullTestTableCgltier2;
//     } else if (
//       (post_tier_id === 2 && exam_mode_id == 5) ||
//       (post_tier_id === 4 && exam_mode_id == 5)
//     ) {
//       Test_Table = PreviousTestTableCgltier2;
//     } else {
//       if (exam_mode_id == 1) {
//         Test_Table = FullTestTable;
//       } else if (exam_mode_id == 2) {
//         Test_Table = SubjectTestTable;
//       } else if (exam_mode_id == 3) {
//         Test_Table = ChapterTestTable;
//       } else if (exam_mode_id == 4) {
//         Test_Table = PreviousTestTable;
//       }
//     }
//     // Delete all questions associated with the paper from the test table
//     const paper = await Test_Table.deleteMany({ paper_code: paperCode });
//
//     if (!paper) {
//       return res.status(404).json({ message: "Paper not found in test table" });
//     }

//     if (
//       (post_tier_id == 2 && exam_mode_id == 1) ||
//       (post_tier_id === 4 && exam_mode_id == 1) ||
//       (post_tier_id === 11 && exam_mode_id == 1) ||
//       (post_tier_id === 2 && exam_mode_id == 5) ||
//       (post_tier_id === 4 && exam_mode_id == 5)
//     ) {
//       Paper_Master_Table = PaperCodeMasterTableCgltier2;
//     } else {
//       Paper_Master_Table = PaperCodeMasterTable;
//     }

//     // Delete multiple entries of the paper data from the paper_code_master_table
//     const paperMaster = await Paper_Master_Table.deleteMany({
//       paper_code: paperCode,
//     });
//     console.log(
//       "Paper deleted successfully from paper_code_master_table",
//       paperMaster
//     );
//     if (paperMaster.deletedCount === 0) {
//       return res
//         .status(404)
//         .json({ message: "Paper not found in master table" });
//     }

//     res.status(200).json({
//       message: "Paper and its questions deleted successfully from both tables",
//       testTable: Test_Table,
//       paperCodeMasterTable: Paper_Master_Table,
//     });
//   } catch (error) {
//     console.error("Error deleting paper and questions:", error);
//     res.status(500).json({ error: "Could not delete paper and its questions" });
//   }
// };

exports.deleteFullPaperCode = async (req, res) => {
  try {
    // const { paperCode, exam_mode_id } = req.params;
    const paperCode = req.params.paperCode;
    const exam_mode_id = parseInt(req.params.exam_mode_id);
    //

    let counter = 0;
    let Test_Table;
    let Paper_Master_Table;

    const PaperCodeAvailable1 = await PaperCodeMasterTable.findOne({
      paper_code: paperCode,
    }).exec();

    if (PaperCodeAvailable1) {
      Paper_Master_Table = PaperCodeMasterTable;
      if (exam_mode_id == 1) {
        Test_Table = FullTestTable;
      } else if (exam_mode_id == 2) {
        Test_Table = SubjectTestTable;
      } else if (exam_mode_id == 3) {
        Test_Table = ChapterTestTable;
      } else if (exam_mode_id == 4) {
        Test_Table = PreviousTestTable;
      }
    } else {
      const PaperCodeAvailable2 = await PaperCodeMasterTableCgltier2.findOne({
        paper_code: paperCode,
      }).exec();
      if (PaperCodeAvailable2) {
        counter = 1;
        Paper_Master_Table = PaperCodeMasterTableCgltier2;
        if (exam_mode_id == 1) {
          Test_Table = FullTestTableCgltier2;
        } else if (exam_mode_id == 5) {
          Test_Table = PreviousTestTableCgltier2;
        }
      }
    }

    if (Test_Table && Paper_Master_Table) {
      const paper = await Test_Table.deleteMany({ paper_code: paperCode });
      //
      // if (paper.deletedCount === 0) {
      //     return res.status(404).json({ message: "Paper not found in test table" });
      // }

      const DeletePaperDetails = await TestSeriesPackageTable.deleteOne({
        paper_code: paperCode,
      }).exec();
      //   console.log(
      //     "Paper deleted successfully from test_series_package_table",
      //     DeletePaperDetails
      //   );

      const paperMaster = await Paper_Master_Table.deleteMany({
        paper_code: paperCode,
      });
      console.log(
        "Paper deleted successfully from paper_code_master_table",
        paperMaster
      );
      if (paperMaster.deletedCount === 0) {
        return res
          .status(404)
          .json({ message: "Paper not found in paper_code_master_table" });
      }

      return res.status(200).json({
        message:
          "Paper and its questions deleted successfully from both tables",
        testTable: Test_Table,
        paperCodeMasterTable: Paper_Master_Table,
      });
    }
  } catch (error) {
    console.error("Error deleting paper and questions:", error);
    return res
      .status(500)
      .json({ error: "Could not delete paper and its questions" });
  }
};

// exports.deletePaperCode = async (req, res) => {
//   try {
//     const { paperCode, exam_mode_id } = req.params;
//     // const { paperCode, exam_mode_id } = req.body;

//

//     let Test_Table;
//     switch (parseInt(exam_mode_id)) {
//       case 1:
//         Test_Table = FullTestTable;
//         break;
//       case 2:
//         Test_Table = SubjectTestTable;
//         break;
//       case 3:
//         Test_Table = ChapterTestTable;
//         break;
//       case 4:
//         Test_Table = PreviousTestTable;
//         break;
//       default:
//         return res.status(400).json({ error: 'Invalid exam mode ID' });
//     }

//     // Find and delete the paper by paperCode
//     const paper = await Test_Table.findOneAndDelete({ paper_code: paperCode });
//     //
//     if (!paper) {
//       return res.status(404).json({ message: 'Paper not found' });
//     }

//     // Delete all questions associated with the paper
//     // await Question.deleteMany({ paperId: paper._id });

//
//     res.status(200).json({ message: 'Paper and its questions deleted successfully', table: Test_Table });
//   } catch (error) {
//     console.error('Error deleting paper and questions:', error);
//     res.status(500).json({ error: 'Could not delete paper and its questions' });
//   }
// };

exports.getParamsByPapercode = async (req, res) => {
  const paperCode = req.params.paperCode;

  try {
    let test = await PaperCodeMasterTable.findOne({
      paper_code: paperCode,
    }).exec();
    let Test_Table;

    if (test) {
      const exam_mode_id = test.exam_mode_id;
      // Determine which Test_Table to use
      if (exam_mode_id === 1) {
        Test_Table = FullTestTable;
      } else if (exam_mode_id === 2) {
        Test_Table = SubjectTestTable;
      } else if (exam_mode_id === 3) {
        Test_Table = ChapterTestTable;
      } else if (exam_mode_id === 4) {
        Test_Table = PreviousTestTable;
      }
    }

    if (!test) {
      // If not found in PaperCodeMasterTable, search in PaperCodeMasterTableCgltier2
      const testCgltier2 = await PaperCodeMasterTableCgltier2.findOne({
        paper_code: paperCode,
      }).exec();
      if (testCgltier2) {
        test = testCgltier2;
        const exam_mode_id = testCgltier2.exam_mode_id;

        // Determine which Test_Table to use for CGL tier 2
        if (exam_mode_id === 1) {
          Test_Table = FullTestTableCgltier2;
        } else if (exam_mode_id === 5) {
          Test_Table = PreviousTestTableCgltier2;
        }
      }
    }

    const question = await Test_Table.findOne({ paper_code: paperCode }).exec();
    if (!question) {
      return res
        .status(404)
        .json({ message: "Question not found for the given papercode" });
    }

    const test_series = await TestSeriesPackageTable.findOne({
      paper_code: paperCode,
    }).exec();
    if (!test_series) {
      return res
        .status(404)
        .json({ message: "Test series not found for the given papercode" });
    }

    const dummyproduct = await DummyProduct.findOne({
      exam_mode_id: test.exam_mode_id,
    }).exec();
    const post = await ExamPostTable.findOne({
      exam_id: question.exam_id,
    }).exec();
    const tier = await ExamPostTierTable.findOne({
      exam_id: question.exam_id,
    }).exec();

    // Base64 encode all necessary values
    const data = {
      exam_id: question.exam_id,
      post_id: post.id,
      exam_mode_id: Buffer.from(test.exam_mode_id.toString()).toString(
        "base64"
      ), // Base64 encode
      test_series_id: Buffer.from(
        test_series.test_series_id.toString()
      ).toString("base64"), // Base64 encode
      tier_id: tier.id,
      product_id: dummyproduct.id,
      papercode: Buffer.from(paperCode).toString("base64"), // Base64 encode
      test_title: test.test_title,
    };

    return res.status(200).json(data);
  } catch (error) {
    console.error("Error fetching test parameters:", error);
    return res
      .status(500)
      .json({ message: "Server error, please try again later." });
  }
};

exports.GetPaperCodestier2Controller = async (req, res) => {
  try {
    const { exam_mode_id } = req.query;
    //

    if (!exam_mode_id) {
      return res.status(400).json({ message: "Exam mode Id is required" });
    }

    const examModeIdInt = parseInt(exam_mode_id);

    if (isNaN(examModeIdInt)) {
      return res.status(400).json({ message: "Invalid exam mode Id" });
    }

    const paperCodes = await PaperCodeMasterTableCgltier2.aggregate([
      {
        $match: {
          exam_mode_id: examModeIdInt,
        },
      },
      {
        $group: {
          _id: "$paper_code",
        },
      },
      {
        $project: {
          _id: 0,
          paper_code: "$_id", // Send only the paper_code
        },
      },
    ]);

    res.status(200).json(paperCodes);
  } catch (error) {
    res
      .status(500)
      .json({ message: "An error occurred while fetching paper codes", error });
  }
};
