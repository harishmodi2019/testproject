const moment = require("moment");
const mongoose = require("mongoose");
const { PaperCodeMasterTable } = require("../models/PaperCodeMasterTable");
const { AnswerList } = require("../models/AnswerList");
const { RankingTable } = require("../models/RankingTable");
const {
  PreviousTestTableCgltier2,
} = require("../models/PreviousTestTableCgltier2");
const { FullTestTableCgltier2 } = require("../models/FullTestTableCgltier2");
const { AnswerListCgltier2 } = require("../models/AnswerListCgltier2");
const {
  PaperStatusTableCgltier2,
} = require("../models/PaperStatusTableCgltier2");
const { PaperStatusTable } = require("../models/PaperStatusTable");
const {
  PaperCodeMasterTableCgltier2,
} = require("../models/PaperCodeMasterTableCgltier2");
const { SubjectMasterTable } = require("../models/SubjectMasterTable");

exports.submit = async (req, res) => {
  try {
    const {
      subject,
      SingleTm,
      paper_code,
      paper_id,
      email_id,
      exam_mode_id,
      test_series_id,
      rTem,
    } = req.body;
    // 
    // option, answer_status, SingleTm, subject, CurrentPaperId, SaveType
    const ts = moment().format("YY-MM-DD HH:mm:ss");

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

    // const data = await PaperStatusTable.updateOne(
    //   {
    //     email_id: req.body.email_id,
    //     paper_code: req.body.paper_code,
    //     exam_mode_id: req.body.exam_mode_id,
    //     test_series_id: req.body.test_series_id,
    //   },
    //   {
    //     email_id: req.body.email_id,
    //     exam_mode_id: req.body.exam_mode_id,
    //     test_series_id: req.body.test_series_id,
    //     paper_code: req.body.paper_code,
    //     status: 1,
    //     remaining_time: req.body.rTem,
    //     ts,
    //   },
    //   { upsert: true, new: true }
    // );

    //1) UPDATE PAPER STATUS TABLE
    let existingPaperStatus = await PaperStatusTable.findOne({
      email_id,
      paper_code,
      exam_mode_id,
      test_series_id,
    });

    let paperStatusTableData;

    if (existingPaperStatus) {
      paperStatusTableData = {
        email_id,
        paper_code,
        exam_mode_id,
        test_series_id,
        status: 1,
        remaining_time: rTem,
        pause_question: paper_id,
        ts: ts,
      };

      await PaperStatusTable.updateOne(
        {
          email_id,
          paper_code,
          exam_mode_id,
          test_series_id,
        },
        paperStatusTableData
      );
    } else {
      const lastidObj = await PaperStatusTable.findOne().sort({ id: -1 });
      const newId = lastidObj.id + 1;

      paperStatusTableData = {
        id: newId,
        email_id,
        paper_code,
        exam_mode_id,
        test_series_id,
        status: 1,
        remaining_time: rTem,
        pause_question: paper_id,
        ts: ts,
      };

      await PaperStatusTable.create(paperStatusTableData);
    }

    //2) UPDATE ANSWER_LIST TABLE

    const m_query = await mongoose.model(table).find({
      paper_code: req.body.paper_code,
    });

    // 
    console.log(
      "m_query[paper_id].correct_answer",
      m_query[parseInt(paper_id - 1)]
    );
    // 

    const lastQuestionData = await AnswerList.findOne({
      email_id,
      paper_code,
      question_no: paper_id,
    });

    if (lastQuestionData) {
      await AnswerList.updateOne(
        {
          email_id,
          paper_code,
          question_no: paper_id,
        },
        {
          answer_time: SingleTm,
        }
      );
    } else {
      const lastAnsweredIdObj = await AnswerList.findOne().sort({ id: -1 });
      const newAnsweredId = lastAnsweredIdObj.id + 1;

      const answerListModelData = {
        id: newAnsweredId,
        email_id,
        paper_code,
        exam_mode_id,
        test_series_id,
        question_no: paper_id,
        subject_id: subject,
        answer: "",
        correct_answer: m_query[paper_id - 1].correct_answer,
        answer_status: 2,
        answer_time: SingleTm,
        time: ts,
      };

      await AnswerList.create(answerListModelData);
    }

    //     const corrData = await mongoose
    //     .model(table)
    //     .findOne({ paper_code, paper_id })
    //     .select("correct_answer");

    //   const correct_answer = corrData.correct_answer;

    //   const answeredQuestions = await AnswerList.find({
    //     paper_code, email_id
    //  })

    //  if(answeredQuestions){
    //   await AnswerList.updateOne(
    //     {
    //       email_id,
    //       paper_code,
    //       question_no: paper_id,
    //       exam_mode_id,
    //       test_series_id,
    //     },
    //     {
    //       answer_time: SingleTm,
    //     }
    //   );
    //  }

    const postive_marks = m_query[0].marks;
    const negative_marks = m_query[0].minus_marking;

    const ans_query = await AnswerList.find({
      email_id: req.body.email_id,
      paper_code: req.body.paper_code,
      exam_mode_id: req.body.exam_mode_id,
      test_series_id: req.body.test_series_id,
      answer_status: { $in: [1, 4] },
    });

    // const ans_query = await AnswerList.find({
    //   email_id: req.body.email_id,
    //   paper_code: req.body.paper_code,
    //   exam_mode_id: req.body.exam_mode_id,
    //   test_series_id: req.body.test_series_id,
    //   answer_status: { $in: [1, 4] },
    // }).distinct("question_no");

    const pos_marks = [];
    const neg_marks = [];

    for (const question of ans_query) {
      // 

      // const row = await AnswerList.findOne({
      //   email_id: req.body.email_id,
      //   paper_code: req.body.paper_code,
      //   exam_mode_id: req.body.exam_mode_id,
      //   test_series_id: req.body.test_series_id,
      //   question: question.question_no,
      // });

      // const choose_answer = row.answer;
      // const correct_answer = row.correct_answer;
      const choose_answer = question.answer;
      const correct_answer = question.correct_answer;

      if (choose_answer === correct_answer) {
        pos_marks.push(question);
      } else {
        neg_marks.push(question);
      }
    }

    // 
    // 
    // 
    // 

    const p_marks = pos_marks.length * postive_marks;
    const n_marks = neg_marks.length * negative_marks;
    const obtain_marks = p_marks - n_marks;

    

    const p_query = await PaperCodeMasterTable.findOne({
      paper_code: req.body.paper_code,
      exam_mode_id: req.body.exam_mode_id,
    });

    const time = p_query.time * 60;
    const tmp = req.body.rTem.split(":");
    const hrs = parseInt(tmp[0]) * 3600;
    const min = parseInt(tmp[1]) * 60;
    const sec = parseInt(tmp[2]);
    const total_sec = time - (hrs + min + sec);
    const taking_time = moment.utc(total_sec * 1000).format("HH:mm:ss");

    const ranking = await RankingTable.updateOne(
      {
        email_id: req.body.email_id,
        paper_code: req.body.paper_code,
        exam_mode_id: req.body.exam_mode_id,
        test_series_id: req.body.test_series_id,
      },
      {
        total_marks: obtain_marks,
        total_time_taken: taking_time,
        ts,
      },
      { upsert: true, new: true }
    );

    const resp = { status: "success" };
    res.json(resp);
  } catch (error) {
    console.error("Error:", error);
    res.status(500).json({ error: "An error occurred" });
  }
};

exports.submitSectionTest = async (req, res) => {
  // 
  try {
    const ts = moment().format("YY-MM-DD HH:mm:ss");
    const exam_mode_id = parseInt(req.body.exam_mode_id);
    const test_series_id = parseInt(req.body.test_series_id);
    let table;
    if (exam_mode_id === 5) {
      table = PreviousTestTableCgltier2;
    } else {
      table = FullTestTableCgltier2;
    }

    const m_query = await table.findOne({ paper_code: req.body.paper_code });
    const postive_marks = m_query.marks;
    const negative_marks = m_query.minus_marking;

    const ans_query = await AnswerListCgltier2.find({
      email_id: req.body.email_id,
      paper_code: req.body.paper_code,
      exam_mode_id: req.body.exam_mode_id,
      test_series_id: req.body.test_series_id,
      section: { $in: [1, 2] },
      answer_status: { $in: [1, 4] },
    }).distinct("question_no");

    const pos_marks = [];
    const neg_marks = [];

    for (const question_no of ans_query) {
      const rows = await AnswerListCgltier2.find({
        email_id: req.body.email_id,
        paper_code: req.body.paper_code,
        exam_mode_id: req.body.exam_mode_id,
        test_series_id: req.body.test_series_id,
        section: { $in: [1, 2] },
        answer_status: { $in: [1, 4] },
        question_no,
      });

      for (const row of rows) {
        const choose_answer = row.answer;
        const correct_answer = row.correct_answer;

        if (choose_answer === correct_answer) {
          pos_marks.push(question_no);
        } else {
          neg_marks.push(question_no);
        }
      }
    }

    const p_marks = pos_marks.length * postive_marks;
    const n_marks = neg_marks.length * negative_marks;
    const obtain_marks = p_marks - n_marks;

    const sbj_time_query = await AnswerListCgltier2.find({
      email_id: req.body.email_id,
      paper_code: req.body.paper_code,
    });

    const ans_time = sbj_time_query.map((sbt_query) => sbt_query.answer_time);

    let hrs = 0;
    let min = 0;
    let sec = 0;

    for (const element of ans_time) {
      const temp = element.split(":");
      hrs += parseInt(temp[0]) * 3600;
      min += parseInt(temp[1]) * 60;
      sec += parseInt(temp[2]);
    }

    const total_sec = hrs + min + sec;
    const taking_time = moment.utc(total_sec * 1000).format("HH:mm:ss");

    await PaperStatusTableCgltier2.updateMany(
      { email_id: req.body.email_id, paper_code: req.body.paper_code },
      { status: 1 }
    );

    const ranking = await RankingTable.findOneAndUpdate(
      {
        email_id: req.body.email_id,
        paper_code: req.body.paper_code,
        exam_mode_id: req.body.exam_mode_id,
        test_series_id: req.body.test_series_id,
      },
      {
        email_id: req.body.email_id,
        exam_mode_id: req.body.exam_mode_id,
        test_series_id: req.body.test_series_id,
        paper_code: req.body.paper_code,
        total_marks: obtain_marks,
        total_time_taken: taking_time,
        ts,
      },
      { upsert: true, new: true }
    );

    const resp = { status: "success" };
    res.json(resp);
  } catch (error) {
    console.error("Error:", error);
    res.status(500).json({ error: "An error occurred" });
  }
};

exports.submitMtsSectionTest = async (req, res) => {
  try {
    const ts = moment().format("YY-MM-DD HH:mm:ss");

    const table = FullTestTableCgltier2;

    const m_query = await table.findOne({
      paper_code: req.body.paper_code,
      section: 2,
    });

    const postive_marks = m_query.marks;
    const negative_marks = m_query.minus_marking;

    const ans_query = await AnswerListCgltier2.find({
      email_id: req.body.email_id,
      paper_code: req.body.paper_code,
      exam_mode_id: req.body.exam_mode_id,
      test_series_id: req.body.test_series_id,
      section: 2,
      answer_status: { $in: [1, 4] },
    }).distinct("question_no");

    const pos_marks = [];
    const neg_marks = [];

    for (const question_no of ans_query) {
      const rows = await AnswerListCgltier2.find({
        email_id: req.body.email_id,
        paper_code: req.body.paper_code,
        exam_mode_id: req.body.exam_mode_id,
        test_series_id: req.body.test_series_id,
        section: 2,
        answer_status: { $in: [1, 4] },
        question_no,
      });

      for (const row of rows) {
        const choose_answer = row.answer;
        const correct_answer = row.correct_answer;

        if (choose_answer === correct_answer) {
          pos_marks.push(question_no);
        } else {
          neg_marks.push(question_no);
        }
      }
    }

    const p_marks = pos_marks.length * postive_marks;
    const n_marks = neg_marks.length * negative_marks;
    const obtain_marks = p_marks - n_marks;

    const sbj_time_query = await AnswerListCgltier2.find({
      email_id: req.body.email_id,
      paper_code: req.body.paper_code,
    });

    const ans_time = sbj_time_query.map((sbt_query) => sbt_query.answer_time);

    let hrs = 0;
    let min = 0;
    let sec = 0;

    for (const element of ans_time) {
      const temp = element.split(":");
      hrs += parseInt(temp[0]) * 3600;
      min += parseInt(temp[1]) * 60;
      sec += parseInt(temp[2]);
    }

    const total_sec = hrs + min + sec;
    const taking_time = moment.utc(total_sec * 1000).format("HH:mm:ss");

    await PaperStatusTableCgltier2.updateOne(
      { email_id: req.body.email_id, paper_code: req.body.paper_code },
      { status: 1 }
    );

    const ranking = await RankingTable.findOneAndUpdate(
      {
        email_id: req.body.email_id,
        paper_code: req.body.paper_code,
        exam_mode_id: req.body.exam_mode_id,
        test_series_id: req.body.test_series_id,
      },
      {
        email_id: req.body.email_id,
        exam_mode_id: req.body.exam_mode_id,
        test_series_id: req.body.test_series_id,
        paper_code: req.body.paper_code,
        total_marks: obtain_marks,
        total_time_taken: taking_time,
        ts,
      },
      { upsert: true, new: true }
    );

    const resp = { status: "success" };
    res.json(resp);
  } catch (error) {
    console.error("Error:", error);
    res.status(500).json({ error: "An error occurred" });
  }
};

exports.pauseTest = async (req, res) => {
  try {
    const ts = moment().format("YY-MM-DD HH:mm:ss");

    const data = await PaperStatusTable.findOneAndUpdate(
      {
        email_id: req.body.email_id,
        paper_code: req.body.paper_code,
        exam_mode_id: req.body.exam_mode_id,
        test_series_id: req.body.test_series_id,
      },
      {
        email_id: req.body.email_id,
        exam_mode_id: req.body.exam_mode_id,
        test_series_id: req.body.test_series_id,
        paper_code: req.body.paper_code,
        status: 0,
        remaining_time: req.body.rTem,
        pause_question: req.body.pause_question,
        ts,
      },
      { upsert: true, new: true }
    );

    res.json(data);
  } catch (error) {
    console.error("Error:", error);
    res.status(500).json({ error: "An error occurred" });
  }
};

exports.pauseSectionTest = async (req, res) => {
  try {
    // 
    const ts = moment().format("YY-MM-DD HH:mm:ss");

    const data = await PaperStatusTableCgltier2.findOneAndUpdate(
      {
        email_id: req.body.email_id,
        paper_code: req.body.paper_code,
        exam_mode_id: req.body.exam_mode_id,
        test_series_id: req.body.test_series_id,
        section: req.body.section,
      },
      {
        email_id: req.body.email_id,
        exam_mode_id: req.body.exam_mode_id,
        test_series_id: req.body.test_series_id,
        paper_code: req.body.paper_code,
        section: req.body.section,
        status: 0,
        remaining_time: req.body.rTem,
        pause_question: req.body.pause_question,
        ts,
      },
      { upsert: true, new: true }
    );

    // 

    res.json(data);
  } catch (error) {
    console.error("Error:", error);
    res.status(500).json({ error: "An error occurred" });
  }
};

exports.pauseQuestion = async (req, res) => {
  try {
    const data = await PaperStatusTable.findOne({
      email_id: req.body.email_id,
      paper_code: req.body.paper_code,
      exam_mode_id: req.body.exam_mode_id,
      test_series_id: req.body.test_series_id,
    });

    let pause_question = 1;
    if (data !== null) {
      pause_question = data.pause_question;
    }

    const match = { pause_question };

    res.json(match);
  } catch (error) {
    console.error("Error:", error);
    res.status(500).json({ error: "An error occurred" });
  }
};

exports.pauseQuestionSection = async (req, res) => {
  try {
    // 
    const data = await PaperStatusTableCgltier2.findOne({
      email_id: req.body.email_id,
      paper_code: req.body.paper_code,
      exam_mode_id: req.body.exam_mode_id,
      test_series_id: req.body.test_series_id,
      status: 0, // Filter by status = 0
    });

    let pause_question = 1;
    if (data !== null) {
      pause_question = data.pause_question;
    }

    const match = { pause_question };

    res.json(match);
  } catch (error) {
    console.error("Error:", error);
    res.status(500).json({ error: "An error occurred" });
  }
};

exports.pauseQuestionChoosedAnswer = async (req, res) => {
  try {
    // 
    const data = await AnswerList.findOne({
      email_id: req.body.email_id,
      paper_code: req.body.paper_code,
      exam_mode_id: req.body.exam_mode_id,
      test_series_id: req.body.test_series_id,
      question_no: req.body.question_no,
    });

    let answer = "";
    let subjectId = 0;
    let answerStatus = "2";
    if (data !== null) {
      answer = data.answer;
      subjectId = data.subject_id;
      answerStatus = data.answer_status;
    } else {
      const paperDetails = await PaperCodeMasterTable.findOne({
        paper_code: req.body.paper_code,
      });

      if (paperDetails) {
        subjectId = paperDetails.subject_id;
      }
    }

    let subjectName = "";
    if (subjectId !== 0) {
      const subjectData = await SubjectMasterTable.findOne({ id: subjectId });
      if (subjectData) {
        subjectName = subjectData.subject_name;
      }
    }

    const match = {
      choosed_answer: answer,
      answer_status: answerStatus,
      subject_id: subjectId,
      subject_name: subjectName,
    };

    res.json(match);
  } catch (error) {
    console.error("Error:", error);
    res.status(500).json({ error: "An error occurred" });
  }
};

exports.pauseQuestionChoosedAnswerSection = async (req, res) => {
  // 
  try {
    const data = await AnswerListCgltier2.findOne({
      email_id: req.body.email_id,
      paper_code: req.body.paper_code,
      exam_mode_id: req.body.exam_mode_id,
      test_series_id: req.body.test_series_id,
      question_no: req.body.question_no,
    });

    let answer = "";
    let sectionId = 0;
    let answerStatus = "2";
    if (data !== null) {
      answer = data.answer;
      sectionId = data.section;
      answerStatus = data.answer_status;
    } else {
      const paperDetails = await PaperCodeMasterTableCgltier2.findOne({
        paper_code: req.body.paper_code,
      });
      if (paperDetails) {
        sectionId = paperDetails.section;
      }
    }

    const match = {
      choosed_answer: answer,
      answer_status: answerStatus,
      section_id: sectionId,
    };

    res.json(match);
  } catch (error) {
    console.error("Error:", error);
    res.status(500).json({ error: "An error occurred" });
  }
};
