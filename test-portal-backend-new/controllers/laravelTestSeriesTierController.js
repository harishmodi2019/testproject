const { AnswerListCgltier2 } = require("../models/AnswerListCgltier2");
const {
  PaperCodeMasterTableCgltier2,
} = require("../models/PaperCodeMasterTableCgltier2");
const {
  PaperStatusTableCgltier2,
} = require("../models/PaperStatusTableCgltier2");

exports.sectionSubmit = async (req, res) => {
  
  try {
    
    // date_default_timezone_set('asia/kolkata');
    const ts = new Date().toISOString();

    const query = {
      section: req.body.section,
      email_id: req.body.email_id,
      paper_code: req.body.paper_code,
      exam_mode_id: parseInt(req.body.exam_mode_id), // Converting to integer
      test_series_id: parseInt(req.body.test_series_id), // Converting to integer
    };

    

    const updateData = {
      section: req.body.section,
      email_id: req.body.email_id,
      exam_mode_id: parseInt(req.body.exam_mode_id),
      test_series_id: parseInt(req.body.test_series_id),
      paper_code: req.body.paper_code,
      status: 1, // Assuming you're setting this to indicate the section was submitted
      remaining_time: req.body.rTem, // The remaining time from client
      pause_question: 0, // Resetting pause_question to 0
      ts: ts, // The current timestamp
    };

    

    // 
    // 

    const user = await PaperStatusTableCgltier2.findOneAndUpdate(
      query,
      updateData,
      { upsert: true, new: true }
    ).catch((err) => console.error("Error in MongoDB update", err));

    

    // const user = await PaperStatusTableCgltier2.findOneAndUpdate(
    //   {
    //     section: req.body.section,
    //     email_id: req.body.email_id,
    //     paper_code: req.body.paper_code,
    //     exam_mode_id: parseInt(req.body.exam_mode_id),
    //     test_series_id: parseInt(req.body.test_series_id),
    //   },
    //   {
    //     section: req.body.section,
    //     email_id: req.body.email_id,
    //     exam_mode_id: parseInt(req.body.exam_mode_id),
    //     test_series_id: parseInt(req.body.test_series_id),
    //     paper_code: req.body.paper_code,
    //     status: 1,
    //     remaining_time: req.body.rTem,
    //     pause_question: 0,
    //     ts: ts,
    //   },
    //   { upsert: true }
    // );

    // 

    const response = { sub_id: 1 };

    res.json(response);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Something went wrong" });
  }
};

exports.sectionSummary = async (req, res) => {
  try {
    const {
      email_id,
      paper_code,
      section,
      exam_mode_id,
      test_series_id,
    } = req.body;

    const attempt_query = await AnswerListCgltier2.countDocuments({
      email_id,
      answer: { $ne: "blank" },
      answer_status: { $in: [1, 4] },
      paper_code,
      section,
      test_series_id,
      exam_mode_id,
    });

    const total_question = await PaperCodeMasterTableCgltier2.findOne({
      paper_code,
      section,
      exam_mode_id,
    });
    const questions = total_question.questions;

    const unattempted_question = questions - attempt_query;

    const marked_query = await AnswerListCgltier2.countDocuments({
      email_id,
      answer: { $ne: "blank" },
      answer_status: 3,
      paper_code,
      section,
      test_series_id,
      exam_mode_id,
    });

    const match = {
      attempted: attempt_query,
      unattempted: unattempted_question,
      marked: marked_query,
    };

    res.json(match);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Something went wrong" });
  }
};
