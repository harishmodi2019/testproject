const mongoose = require('mongoose'); // Add this line
const { AnswerList } = require("../models/AnswerList");
const { AnswerListCgltier2 } = require("../models/AnswerListCgltier2");
const { ChapterTestTable } = require("../models/ChapterTestTable");
const { FullTestTable } = require("../models/FullTestTable");
const { FullTestTableCgltier2 } = require("../models/FullTestTableCgltier2");
const { PaperCodeMasterTable } = require("../models/PaperCodeMasterTable");
const { PaperCodeMasterTableCgltier2 } = require("../models/PaperCodeMasterTableCgltier2");
const { PaperStatusTable } = require("../models/PaperStatusTable");
const { PaperStatusTableCgltier2 } = require("../models/PaperStatusTableCgltier2");
const { PreviousTestTable } = require("../models/PreviousTestTable");
const { PreviousTestTableCgltier2 } = require("../models/PreviousTestTableCgltier2");
const { RankingTable } = require("../models/RankingTable");
const { ReportTable } = require("../models/ReportTable");
const { SubjectMasterTable } = require("../models/SubjectMasterTable");
const { SubjectTestTable } = require("../models/SubjectTestTable");
const { StudentRegister } = require("../models/student-register");
const { SolutionSaveData } = require('../models/SolutionSaveData');
const { LikeDislikeTable } = require('../models/LikeDislikeTable');
const { TestSeriesPackageTable } = require('../models/TestSeriesPackageTable');
const { TestSeriesName } = require('../models/TestSeriesName');
const { testSeriesName } = require('./laravelTestSeriesController');
const { ExamPostTierTable } = require('../models/ExamPostTierTable');
const {ProductBuy} = require('../models/ProductBuy');

exports.newfullTestQuestionPaperApi = async (req, res) => {
    try {
        const allData = req.body;
        const match = [];
    
        for (const data of allData) {
          const {
            paper_code,
            exam_mode_id,
            userid,
            test_series_id,
          } = data;
    
          const pauseQuery = await PaperStatusTable.findOne({
            email_id: userid,
            paper_code: paper_code,
            exam_mode_id: exam_mode_id,
            test_series_id: test_series_id,
            status: 0,
          });

          const pause_question = pauseQuery ? pauseQuery.pause_question : '';
    
          var table = null;
          if (exam_mode_id == 1) {
             table = FullTestTable;
          } else if (exam_mode_id == 2) {
             table = SubjectTestTable;
          } else if (exam_mode_id == 3) {
             table = ChapterTestTable;
          } else {
            table = PreviousTestTable;
          }

          const subjects = await table.aggregate([
            {
                $match: {
                paper_code: paper_code,
                },
            },
            {
                $lookup: {
                from: 'subject_master_table', // Use the actual table name or variable if needed
                localField: 'subject_id',
                foreignField: 'id',
                as: 'joinedData',
                },
            },
            {
                $unwind: '$joinedData', // Unwind the joinedData array (since it's 1:1)
            },
            {
                $project: {
                _id: 0, // Exclude the _id field if you don't need it
                subject_name: '$joinedData.subject_name',
                id: '$joinedData.id',
                paper_code: '$paper_code',
                paper_id: '$paper_id',
                },
            },
            {
                $sort: {
                paper_id: 1, // Sort by paper_id in ascending order
                },
            },
          ]);
    
          const data_ar = [];
    
          for (const subject of subjects) {
            const subject_id = subject.id;
            const subject_name = subject.subject_name;
            const ppr_id = subject.paper_id;
    
            const question = await table.findOne({
              paper_code: paper_code,
              paper_id: ppr_id,
            });
    
            const {
              question_id,
              eng_question,
              hindi_question,
              option1,
              option2,
              option3,
              option4,
              option1_hindi,
              option2_hindi,
              option3_hindi,
              option4_hindi,
              marks,
              minus_marking,
              paper_id,
            } = question;
    
            const answerQuery = await AnswerList.findOne({
              paper_code: paper_code,
              email_id: userid,
              exam_mode_id: exam_mode_id,
              question_no: paper_id,
              test_series_id: test_series_id,
              answer_status: { $in: [1, 2, 3, 4] },
            });
    
            const answer = answerQuery ? answerQuery.answer : '';
            const answer_status = answerQuery ? answerQuery.answer_status : 5;
            const answer_time = answerQuery ? answerQuery.answer_time : '';
    
            data_ar.push({
              subject_id,
              subject_name,
              paper_id,
              question_id,
              question_english: eng_question,
              question_hindi: hindi_question,
              option1,
              option2,
              option3,
              option4,
              option1_hindi,
              option2_hindi,
              option3_hindi,
              option4_hindi,
              marks,
              minus_marking,
              answer,
              answer_status,
              answer_time,
            });
          }
    
          match.push({ paused_question: pause_question, data: data_ar });
        }
    
        res.json(match);
  } catch (error) {
    console.error('Error:', error);
    res.status(500).json({ error: 'Internal Server Error' });
  }
}

exports.newFullTestTierTwoApi = async (req, res) => {
  try {
    const allData = req.body;
    const match = [];

    for (const data of allData) {
      const {
        paper_code,
        exam_mode_id,
        userid,
        test_series_id,
      } = data;

      const pauseQuery = await PaperStatusTableCgltier2.findOne({
        email_id: userid,
        paper_code: paper_code,
        exam_mode_id: exam_mode_id,
        test_series_id: test_series_id,
        status: 0,
      });

      const pause_question = pauseQuery ? pauseQuery.pause_question : '';

      var table = null;
      if (exam_mode_id == 1) {
         table = FullTestTableCgltier2;
      } else {
        table = PreviousTestTableCgltier2;
      }

      const subjects = await table.aggregate([
        {
            $match: {
            paper_code: paper_code,
            },
        },
        {
            $lookup: {
            from: 'subject_master_table', // Use the actual table name or variable if needed
            localField: 'subject_id',
            foreignField: 'id',
            as: 'joinedData',
            },
        },
        {
            $unwind: '$joinedData', // Unwind the joinedData array (since it's 1:1)
        },
        {
            $project: {
            _id: 0, // Exclude the _id field if you don't need it
            subject_name: '$joinedData.subject_name',
            id: '$joinedData.id',
            paper_code: '$paper_code',
            paper_id: '$paper_id',
            },
        },
        {
            $sort: {
            paper_id: 1, // Sort by paper_id in ascending order
            },
        },
      ]);

      const data_ar = [];

      for (const subject of subjects) {
        const subject_id = subject.id;
        const subject_name = subject.subject_name;
        const ppr_id = subject.paper_id;

        const question = await table.findOne({
          paper_code: paper_code,
          paper_id: ppr_id,
        });

        const {
          question_id,
          eng_question,
          hindi_question,
          option1,
          option2,
          option3,
          option4,
          option1_hindi,
          option2_hindi,
          option3_hindi,
          option4_hindi,
          marks,
          minus_marking,
          paper_id,
          section
        } = question;

        const answerQuery = await AnswerListCgltier2.findOne({
          paper_code: paper_code,
          email_id: userid,
          exam_mode_id: exam_mode_id,
          question_no: paper_id,
          test_series_id: test_series_id,
          answer_status: { $in: [1, 2, 3, 4] },
        });

        const answer = answerQuery ? answerQuery.answer : '';
        const answer_status = answerQuery ? answerQuery.answer_status : 5;
        const answer_time = answerQuery ? answerQuery.answer_time : '';

        data_ar.push({
          section,
          subject_id,
          subject_name,
          paper_id,
          question_id,
          question_english: eng_question,
          question_hindi: hindi_question,
          option1,
          option2,
          option3,
          option4,
          option1_hindi,
          option2_hindi,
          option3_hindi,
          option4_hindi,
          marks,
          minus_marking,
          answer,
          answer_status,
          answer_time,
        });
      }

      match.push({ paused_question: pause_question, data: data_ar });
    }

    res.json(match);
  } catch (error) {
  console.error('Error:', error);
  res.status(500).json({ error: 'Internal Server Error' });
  }
}

exports.newpaperStatusApi1 = async (req, res) => {
  const data = req.body;
  const ts = new Date().toISOString();
  
  try {
    const paperStatus = await PaperStatusTable.findOne({
      email_id: data.email_id,
      exam_mode_id: data.exam_mode_id,
      test_series_id: data.test_series_id,
      paper_code: data.paper_code,
    });

    if (paperStatus) {
      if (data.test_type === 1) {
        await PaperStatusTable.updateOne({
          email_id: data.email_id,
          exam_mode_id: data.exam_mode_id,
          test_series_id: data.test_series_id,
          paper_code: data.paper_code,
        }, {
          status: data.test_type,
          remaining_time: data.overall_time,
          ts: ts,
        });
      } else {
        await PaperStatusTable.updateOne({
          email_id: data.email_id,
          exam_mode_id: data.exam_mode_id,
          test_series_id: data.test_series_id,
          paper_code: data.paper_code,
        }, {
          status: data.test_type,
          remaining_time: data.overall_time,
          pause_question: data.paused_question_no,
          ts: ts,
        });
      }
    } else {
      const newPaperStatus = new PaperStatusTable({
        email_id: data.email_id,
        exam_mode_id: data.exam_mode_id,
        test_series_id: data.test_series_id,
        paper_code: data.paper_code,
        status: data.test_type,
        remaining_time: data.overall_time,
        pause_question: data.paused_question_no,
        ts: ts,
      });
      await newPaperStatus.save();
    }
    
    res.json({ status: 'success' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ status: 'error' });
  }
}

exports.newPaperStatusTierTwo = async (req, res) => {
  const data = req.body;
  const ts = new Date().toISOString();
  
  try {
    const paperStatus = await PaperStatusTableCgltier2.findOne({
      email_id: data.email_id,
      paper_code: data.paper_code,
      section: data.section,
    });

    if (paperStatus) {
      if (data.test_type == 1) {
        await PaperStatusTableCgltier2.updateOne({
          email_id: data.email_id,
          paper_code: data.paper_code,
          section: data.section,
        }, {
          status: data.test_type,
          remaining_time: data.overall_time,
          ts: ts,
        });
      } else {
        await PaperStatusTableCgltier2.updateOne({
          email_id: data.email_id,
          paper_code: data.paper_code,
          section: data.section,
        }, {
          status: data.test_type,
          remaining_time: data.overall_time,
          pause_question: data.paused_question_no,
          ts: ts,
        });
      }
    } else {
      if (data.test_type == 1) {
        const newPaperStatus = new PaperStatusTableCgltier2({
          section: data.section,
          email_id: data.email_id,
          exam_mode_id: data.exam_mode_id,
          test_series_id: data.test_series_id,
          paper_code: data.paper_code,
          status: data.test_type,
          remaining_time: data.overall_time,
          ts: ts,
        });
        await newPaperStatus.save();
      } else {
        const newPaperStatus = new PaperStatusTableCgltier2({
          section: data.section,
          email_id: data.email_id,
          exam_mode_id: data.exam_mode_id,
          test_series_id: data.test_series_id,
          paper_code: data.paper_code,
          status: data.test_type,
          remaining_time: data.overall_time,
          pause_question: data.paused_question_no,
          ts: ts,
        });
        await newPaperStatus.save();
      }
    }
    
    res.json({ status: 'success' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ status: 'error' });
  }
}

exports.reportQuestionApi = async (req, res) => {
  const data = req.body;
  const ts = new Date().toISOString();
  
  try {
    const newReport = new ReportTable({
      exam_mode_id: data.exam_mode_id,
      test_series_id: data.test_series_id,
      paper_code: data.paper_code,
      ques_no: data.question_no,
      email_id: data.email_id,
      rp_status: data.report_status,
      cmt: data.comment,
      ts: ts,
    });

    await newReport.save();
    
    res.json({ status: 'report submitted' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ status: 'error' });
  }
}

exports.saveNextApi = async (req, res) => {
  const data = req.body;
  const ts = new Date().toISOString();
  
  try {
    let table;
    if (data.exam_mode_id == 1) {
      table = 'full_test_table';
    } else if (data.exam_mode_id == 2) {
      table = 'subject_test_table';
    } else if (data.exam_mode_id == 3) {
      table = 'chapter_test_table';
    } else {
      table = 'previous_test_table';
    } 

    const result = await db.collection(table).findOne({
      paper_code: data.paper_code,
      paper_id: data.question_no,
    });

    const subject_id = result.subject_id;
    const correct_answer = result.correct_answer;

    if (data.answer_status != 5) {
      const ques_count = await AnswerList.countDocuments({
        paper_code: data.paper_code,
        email_id: data.email_id,
        exam_mode_id: data.exam_mode_id,
        test_series_id: data.test_series_id,
        question_no: data.question_no,
      });

      if (ques_count === 1) {
        await AnswerList.updateOne({
          paper_code: data.paper_code,
          email_id: data.email_id,
          exam_mode_id: data.exam_mode_id,
          test_series_id: data.test_series_id,
          question_no: data.question_no,
        }, {
          time: ts,
          answer: data.answer,
          answer_status: data.answer_status,
          answer_time: data.answer_time,
        });
      } else {
        const newAnswer = new AnswerList({
          exam_mode_id: data.exam_mode_id,
          test_series_id: data.test_series_id,
          subject_id: subject_id,
          email_id: data.email_id,
          paper_code: data.paper_code,
          question_no: data.question_no,
          answer: data.answer,
          correct_answer: correct_answer,
          answer_status: data.answer_status,
          answer_time: data.answer_time,
          ts: ts,
        });
        await newAnswer.save();
      }
    }

    res.json({ status: 'save next success' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ status: 'error' });
  }
}

exports.saveNextTierTwoApi = async (req, res) => {
  const data = req.body;
  const ts = new Date().toISOString();
  
  try {
    let table;
    let schema;
    
    if (data.exam_mode_id == 1) {
      table = 'full_test_table_cgltier2';
      schema = FullTestTableCgltier2;
    } else {
      table = 'previous_test_table_cgltier2';
      schema = PreviousTestTableCgltier2;
    }

    const result = await db.collection(table).findOne({
      paper_code: data.paper_code,
      paper_id: data.question_no,
    });

    const subject_id = result.subject_id;
    const correct_answer = result.correct_answer;

    if (data.answer_status != 5) {
      const ques_count = await AnswerListCgltier2.countDocuments({
        paper_code: data.paper_code,
        email_id: data.email_id,
        exam_mode_id: data.exam_mode_id,
        test_series_id: data.test_series_id,
        question_no: data.question_no,
      });

      if (ques_count === 1) {
        await AnswerListCgltier2.updateOne({
          paper_code: data.paper_code,
          email_id: data.email_id,
          exam_mode_id: data.exam_mode_id,
          test_series_id: data.test_series_id,
          question_no: data.question_no,
        }, {
          section: data.section,
          time: ts,
          answer: data.answer,
          answer_status: data.answer_status,
          answer_time: data.answer_time,
        });
      } else {
        const newAnswer = new AnswerListCgltier2({
          section: data.section,
          exam_mode_id: data.exam_mode_id,
          test_series_id: data.test_series_id,
          subject_id: subject_id,
          email_id: data.email_id,
          paper_code: data.paper_code,
          question_no: data.question_no,
          answer: data.answer,
          correct_answer: correct_answer,
          answer_status: data.answer_status,
          answer_time: data.answer_time,
          ts: ts,
        });
        await newAnswer.save();
      }
    }

    res.json({ status: 'save next success' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ status: 'error' });
  }
}

exports.newperformanceApi = async (req, res) => {
  try {
    const allData = req.body;
    const ts = new Date();
  
    const match = [];
    var arDetail = [];
    
    for (const testData of allData) {
      const { exam_mode_id, userid, paper_code, test_series_id } = testData;
      
      let table;
      if (exam_mode_id == 1) {
        table = FullTestTable;
      } else if (exam_mode_id == 2) {
        table = SubjectTestTable;
      } else if (exam_mode_id == 3) {
        table = ChapterTestTable;
      } else {
        table = PreviousTestTable;
      }

      //function for time addition
      function addTime(times) {
        let seconds = 0;
        
        times.forEach(time => {
          const [hour, minute, second] = (time || '00:00:00').split(':').map(Number);
          seconds += hour * 3600 + minute * 60 + second;
        });
        
        const hours = Math.floor(seconds / 3600);
        seconds -= hours * 3600;
        const minutes = Math.floor(seconds / 60);
        seconds -= minutes * 60;
        
        return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
      }
  
      //part one
      //Attempted
      const attemptedQuery = await AnswerList.find({
        paper_code,
        email_id: userid,
        test_series_id,
        exam_mode_id,
        answer_status: { $in: [1, 4] },
      });

      const attemptedCount = attemptedQuery.length;

      //TotalMarks, TotalQuestions, TotalTime
      const questionsQuery = await PaperCodeMasterTable.findOne({
        paper_code,
        exam_mode_id,
      });
      
      const total_ques = questionsQuery.questions;
      const total_marks = questionsQuery.marks;
      const total_time = questionsQuery.time;

      //TotalTimeTaken
      const answerTime = [];
      
      const rowRes = await AnswerList.aggregate([
        {
          $match: {
            paper_code,
            email_id: userid,
            test_series_id: parseInt(test_series_id),
            exam_mode_id: parseInt(exam_mode_id),
          },
        },
        {
          $group: {
            _id: '$question_no',
            answer_time: { $first: '$answer_time' }, // Assuming 'answer_time' is a field in the 'AnswerList' model
          },
        },
      ]).exec();
      
      for (const row of rowRes) {
        answerTime.push(row.answer_time);
      }
      
      const stdTime = addTime(answerTime);

      //Accuracy, 
      const a = [];
      const b = [];
      const correctAns = [];
      
      //const answers = []
      const answers = await AnswerList.aggregate([
        {
          $match: {
            paper_code,
            email_id: userid,
            test_series_id: parseInt(test_series_id),
            exam_mode_id: parseInt(exam_mode_id),
            answer_status: { $in: [1, 4] },
          },
        },
        {
          $group: {
            _id: '$question_no',
            question_no: { $first: '$question_no' },
            answer: { $first: '$answer' },
          },
        },
        {
          $project: {
            _id: 0, // Exclude the _id field
            question_no: 1,
            answer: 1
          }
        }
      ]).exec();
      
      for (const question_no of answers) {

        const answer = question_no.answer;
        const question_no2 = question_no.question_no; 

        const paper_answer = await table.findOne({
          paper_code,
          paper_id: question_no2,
        });
        
        const correct_answer = paper_answer.correct_answer;
  
        if (answer == correct_answer) {
          correctAns.push(paper_answer.paper_id);
          const marks = paper_answer.marks;
          a.push(parseInt(marks));
        } else {
          const minus_marking = paper_answer.minus_marking;
          b.push(minus_marking);
        }
      }

      const countCorrectAnswers = correctAns.length;
      const countAnswers = attemptedCount;

      //Accuracy
      let accuracy;
      if (countAnswers === 0) {
        accuracy = 0;
      } else {
        accuracy = ((countCorrectAnswers * 100) / countAnswers).toFixed(2);
      }

      //Score
      const obtainMarks = a.reduce((sum, mark) => sum + mark, 0);
      const negativeMarks = b.reduce((sum, mark) => sum + mark, 0);
      const totalObtainMarks = obtainMarks - negativeMarks;
      

      //updating and inserting ranking table
      const recordCount = await RankingTable.countDocuments({
        paper_code,
        email_id: userid,
        test_series_id,
        exam_mode_id,
      });
      
      if (recordCount >= 1) {
        const updatedRecord = await RankingTable.findOneAndUpdate(
          {
            paper_code,
            email_id: userid,
            test_series_id,
            exam_mode_id,
          },
          {
            total_marks: totalObtainMarks,
            total_time_taken: stdTime,
          },
          { new: true } // Return the updated document
        );
      } else {
        const newRanking = await RankingTable.create({
          exam_mode_id,
          test_series_id,
          email_id: userid,
          paper_code,
          total_marks: totalObtainMarks,
          total_time_taken: stdTime,
          ts,
        });
      }
      
      //TotalStudent
      const rankings = await RankingTable.aggregate([
        {
          $match: {
            paper_code,
            test_series_id: parseInt(test_series_id),
            exam_mode_id: parseInt(exam_mode_id),
          },
        },
        {
          $group: {
            _id: '$email_id',
            total_marks: { $first: '$total_marks' },
          },
        },
        {
          $project: {
              _id: 0,
            email_id: '$_id',
            total_marks: 1,
          },
        },
        {
          $sort: {
            total_marks: -1,
          }
        }
      ]);
      const student_count = rankings.length;
      const mrks = [];
      const eml = [];

      for (const ranking of rankings) { 
        mrks.push(ranking.total_marks);
        eml.push(ranking.email_id);
      }

      //BestScore
      const topper_std_marks = mrks[0];
      const topeer_std_email = eml[0];
      const avg_marks = mrks.reduce((total, mark) => total + mark, 0);
      const std_count = mrks.length;

      const std_rank_sql = await RankingTable.find({
        paper_code,
        email_id: userid,
      });
      var student_marks = 0;
      if (std_rank_sql.length > 0) {
        student_marks = std_rank_sql[0].total_marks;
      }
      
      //Rank, Percentile, AverageScore
      var percentile = '';
      var std_avg_marks = '';
      var student_rank = '';
      if (student_marks !== null) {
        const rnk = mrks.findIndex(mark => mark === student_marks);
        student_rank = rnk !== -1 ? rnk + 1 : null;
        const ahead_std = student_rank !== null ? student_rank - 1 : null;
        percentile = student_rank !== null ? ((student_count - ahead_std) / student_count) * 100 : null;
        std_avg_marks = (avg_marks / std_count).toFixed(2);
      }
  
      //part2
      //Subjects
      const subjects = await table.aggregate([
        {
          $lookup: {
            from: 'subject_master_table',
            localField: 'subject_id',
            foreignField: 'id',
            as: 'subjectInfo'
          }
        },
        {
          $unwind: '$subjectInfo'
        },
        {
          $match: {
            'paper_code': paper_code
          }
        },
        {
          $group: {
            _id: '$subject_id',
            subject_name: { $first: '$subjectInfo.subject_name' },
            subject_id: { $first: '$subject_id' }
          }
        },
        {
          $project: {
            _id: 0,
            subject_name: 1,
            subject_id: 1
          }
        }
      ]).exec();
          
      const sub_ar = [];
          
      for (const subject of subjects) {
        const sub_name = subject.subject_name;
        const s_id = subject.subject_id;
      
        const r = [];
        const d = [];
        const answer_sub_time = [];
        const correct_sub_ques = [];
        const correct_sub_atempt = [];
        const overall_scored_marks = [];
      
        const paper_full_query = {
          paper_code: paper_code,
          subject_id: s_id,
        };
      
        const paper_full = await table.find(paper_full_query);

        const answerQuery = {
          paper_code: paper_code,
          email_id: userid,
          question_no: { $in: paper_full.map(row => row.paper_id) },
          answer_status: { $in: [1, 4] },
        };

        const sub_answers = await AnswerList.find(answerQuery);

        for (const row_sub_full of paper_full) {
          const plus_mark = row_sub_full.marks;
          const min_mark = row_sub_full.minus_marking;
          const p_id = row_sub_full.paper_id;
          const correct_sub_full = row_sub_full.correct_answer;
        
          const sub_answer = sub_answers.find(sub => sub.question_no === p_id);
        
          if (sub_answer) {
            const correct_sub_answer = sub_answer.answer;
            correct_sub_atempt.push(correct_sub_answer);
        
            if (correct_sub_answer === correct_sub_full) {
              const sub_marks = plus_mark;
              r.push(parseInt(sub_marks));
              correct_sub_ques.push(correct_sub_answer);
            } else {
              const minus_sub_marking = min_mark;
              d.push(minus_sub_marking);
            }
        
            const answer_time = sub_answer.answer_time;
            answer_sub_time.push(answer_time);
          }
        }
        
        const p_marks = r.reduce((acc, mark) => acc + mark, 0);
        const n_marks = d.reduce((acc, mark) => acc + mark, 0);
        const t_marks = p_marks - n_marks;
        overall_scored_marks.push(t_marks);
      
        const std_time_sub = addTime(answer_sub_time);
        const count_ans_sub = correct_sub_ques.length;
        const sub_attempted_count = correct_sub_atempt.length;
        const accuracy_sub = sub_attempted_count !== 0 ? ((count_ans_sub * 100) / sub_attempted_count).toFixed(2) : 100;

        const query_marks_sub = {
          paper_code: paper_code,
          subject_id: s_id,
        };
      
        const query_conn_sub = await table.aggregate([
          {
            $match: query_marks_sub,
          },
          {
            $project: {
              _id: null,
              marks: { $toInt: '$marks' }, // Convert 'marks' from string to int
              total_ques_sub: 1
            }
          },
          {
            $group: {
              _id: null,
              marks: { $sum: '$marks' },
              total_ques_sub: { $sum: 1 },
            },
          },
        ]);
        
        const overall_row_sub = query_conn_sub[0];
        const overall_marks_sub = overall_row_sub ? overall_row_sub.marks : 0;
        const total_questions_sub = overall_row_sub ? overall_row_sub.total_ques_sub : 0;
      
        const sql_time_sub = {
          paper_code: paper_code,
        };
      
        const sql_time_sub_row = await PaperCodeMasterTable.findOne(sql_time_sub);
        const taking_sub_time = sql_time_sub_row ? sql_time_sub_row.time : 0;
      
        const subject_count_query = {
          paper_code: paper_code,
        };

        //const subject_count_result = []
        const subject_count_result = await PaperCodeMasterTable.aggregate([
          {
            $match: subject_count_query,
          },
          {
            $group: {
              _id: null,
              num_subjects: { $sum: 1 },
            },
          },
        ]);
      
        const subject_count = subject_count_result[0] ? subject_count_result[0].num_subjects : 0;
      
        const total_taking_sub_time = taking_sub_time / subject_count;
      
        sub_ar.push({
          SubjectName: sub_name,
          SubScore: t_marks,
          SubTotalMarks: overall_marks_sub,
          SubAttempted: sub_attempted_count,
          SubTotalQuestion: total_questions_sub,
          SubTakingTime: std_time_sub,
          SubAccuracy: accuracy_sub,
          SubTotalTime: total_taking_sub_time,
        });
      }

      //part 3
      //Top Rankers
      const topRankerQuery = [
        {
          $match: { paper_code: paper_code },
        },
        {
          $group: {
            _id: '$email_id',
            total_marks: { $first: '$total_marks' },
          },
        },
        {
          $sort: { total_marks: -1, total_time_taken: 1 },
        },
        {
          $limit: 10,
        },
      ];
          
      const topRankers = await RankingTable.aggregate(topRankerQuery);
      
      const toper_arr = [];
      
      for (const ranker of topRankers) {
        const topper_email = ranker._id;
        const topper_marks = ranker.total_marks;
      
        const rankerNameQuery = { email_id: topper_email };
        const topperNameRow = await StudentRegister.findOne(rankerNameQuery, 'full_name');
        const topper_name = topperNameRow ? topperNameRow.full_name : null;
      
        toper_arr.push({ Name: topper_name, TopperMarks: topper_marks });
      }

      // Assuming you have already fetched 'paper_code' and 'topeer_std_email'
      const answer_time_toper = [];
      const attempted_no = [];
      const correct_ans_toper = [];

      // Fetch answer times for the topper
      const topperAnswerTimeQuery = {
        paper_code: paper_code,
        email_id: topeer_std_email,
      };

      const topperAnswerTimeResult = await AnswerList.find(topperAnswerTimeQuery);

      for (const row of topperAnswerTimeResult) {
        answer_time_toper.push(row.answer_time);
      }

      // Fetch attempted questions and correct answers for the topper
      const topperAnswerQuery = {
        paper_code: paper_code,
        email_id: topeer_std_email,
        answer_status: { $in: [1, 4] },
      };

      const topperAnswerResult = await AnswerList.find(topperAnswerQuery);

      const questionNumbersTopper = topperAnswerResult.map(row => row.question_no);

      const paperAnswerQueryTopper = {
        paper_code: paper_code,
        paper_id: { $in: questionNumbersTopper },
      };
      
      const paperAnswerResultsTopper = await table.find(paperAnswerQueryTopper);
      
      const correctAnswerMapTopper = new Map();
      paperAnswerResultsTopper.forEach(result => {
        correctAnswerMapTopper.set(result.paper_id, result.correct_answer);
      });

      topperAnswerResult.forEach(row => {
        const answer_toper = row.answer;
        const question_no_toper = row.question_no;
        attempted_no.push(question_no_toper);

        const correct_answer_toper = correctAnswerMapTopper.get(question_no_toper) || '';

        if (answer_toper === correct_answer_toper) {
          correct_ans_toper.push(question_no_toper);
        }
      });

      const attempted_questionss = attempted_no.length;
      const attempted_questions = String(attempted_questionss);

      const toper_correct_anss = correct_ans_toper.length;
      const toper_correct_ans = String(toper_correct_anss);

      
      let toper_accuracys = 0;
      if (attempted_questionss !== 0) {
        toper_accuracys = ((toper_correct_anss * 100) / attempted_questionss).toFixed(2);
      }
      const toper_accuracy = String(toper_accuracys);
      

      const attempted_false_counttt = attempted_questionss - toper_correct_anss;
      const attempted_false_count = String(attempted_false_counttt);

      // Assuming you have a function 'add_time' for adding time values
      const std_time_toper = addTime(answer_time_toper);
      const you_incorrecttt = attemptedCount - countCorrectAnswers;
      const you_incorrect = String(you_incorrecttt);

      // Compare arrays
      const compare_score_arr = { topic: 'score', you: student_marks, topper: topper_std_marks };
      const compare_attempted_arr = { topic: 'Attempted', you: attemptedCount, topper: attempted_questions };
      const compare_average_arr = { topic: 'Accuracy', you: accuracy, topper: toper_accuracy };
      const compare_correct_arr = { topic: 'Correct', you: countCorrectAnswers, topper: toper_correct_ans };
      const compare_incorrect_arr = { topic: 'Incorrect', you: you_incorrect, topper: attempted_false_count };
      const compare_time_arr = { topic: 'Time', you: stdTime, topper: std_time_toper };

      const compare_arr = [
        compare_score_arr,
        compare_attempted_arr,
        compare_average_arr,
        compare_correct_arr,
        compare_incorrect_arr,
        compare_time_arr
      ];

      // Other arrays and objects
      arDetail = {
        Rank: student_rank,
        TotalStudent: student_count,
        Score: student_marks,
        TotalMarks: total_marks,
        Attempted: attemptedCount,
        TotalQuestions: total_ques,
        Accuracy: accuracy,
        Percentile: percentile,
        cast: 'obc',
        BestScore: topper_std_marks,
        AverageScore: std_avg_marks,
        TotalTimeTaken: stdTime,
        TotalTime: total_time,
        Subjects: sub_ar,
        TopRanker: toper_arr,
        compare: compare_arr
      };
      
      match.push(arDetail);
    }
  
    res.json(match);
  } catch (err) {
    console.error(err);
    res.status(500).json({ status: 'error' });
  }
}

exports.newPerformanceApi2 = async (req, res) => {
  try {
    const allData = req.body;
    const ts = new Date();
  
    const match = [];
    var arDetail = [];
    
    for (const testData of allData) {
      const { exam_mode_id, userid, paper_code, test_series_id } = testData;
      
      let table;
      if (exam_mode_id == 1) {
        table = FullTestTableCgltier2;
      } else {
        table = PreviousTestTableCgltier2;
      }

      //function for time addition
      function addTime(times) {
        let seconds = 0;
        
        times.forEach(time => {
          const [hour, minute, second] = (time || '00:00:00').split(':').map(Number);
          seconds += hour * 3600 + minute * 60 + second;
        });
        
        const hours = Math.floor(seconds / 3600);
        seconds -= hours * 3600;
        const minutes = Math.floor(seconds / 60);
        seconds -= minutes * 60;
        
        return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
      }
  
      //part one
      //Attempted
      const attemptedQuery = await AnswerListCgltier2.find({
        paper_code,
        email_id: userid,
        answer_status: { $in: [1, 4] },
      });

      const attemptedCount = attemptedQuery.length;

      //TotalMarks, TotalQuestions, TotalTime
      const questionsQuery = await PaperCodeMasterTableCgltier2.findOne({
        paper_code,
        exam_mode_id,
      });
      
      const total_ques = questionsQuery.total_questions;
      const total_marks = questionsQuery.total_marks;
      const total_time = questionsQuery.total_time;

      //TotalTimeTaken
      const answerTime = [];
      
      const rowRes = await AnswerListCgltier2.aggregate([
        {
          $match: {
            paper_code,
            email_id: userid,
          },
        },
        {
          $group: {
            _id: '$question_no',
            answer_time: { $first: '$answer_time' }, // Assuming 'answer_time' is a field in the 'AnswerList' model
          },
        },
      ]).exec();
      
      for (const row of rowRes) {
        answerTime.push(row.answer_time);
      }
      
      const stdTime = addTime(answerTime);

      //Accuracy, 
      const a = [];
      const b = [];
      const correctAns = [];
      
      const answers = await AnswerListCgltier2.aggregate([
        {
          $match: {
            paper_code,
            email_id: userid,
            answer_status: { $in: [1, 4] },
            section: {$in: ['1', '2']}
          },
        },
        {
          $group: {
            _id: '$question_no',
            question_no: { $first: '$question_no' },
            answer: { $first: '$answer' },
          },
        },
        {
          $project: {
            _id: 0, // Exclude the _id field
            question_no: 1,
            answer: 1
          }
        }
      ]).exec();
      
      for (const question_no of answers) {

        const answer = question_no.answer;
        const question_no2 = question_no.question_no; 

        const paper_answer = await table.findOne({
          paper_code,
          paper_id: question_no2,
        });
        
        const correct_answer = paper_answer.correct_answer;
  
        if (answer == correct_answer) {
          correctAns.push(paper_answer.paper_id);
          const marks = paper_answer.marks;
          a.push(parseInt(marks));
        } else {
          const minus_marking = paper_answer.minus_marking;
          b.push(minus_marking);
        }
      }

      const countCorrectAnswers = correctAns.length;
      const countAnswers = attemptedCount;

      //Accuracy
      let accuracy;
      if (countAnswers === 0) {
        accuracy = 0;
      } else {
        accuracy = ((countCorrectAnswers * 100) / countAnswers).toFixed(2);
      }

      //Score
      const obtainMarks = a.reduce((sum, mark) => sum + mark, 0);
      const negativeMarks = b.reduce((sum, mark) => sum + mark, 0);
      const totalObtainMarks = obtainMarks - negativeMarks;
      

      //updating and inserting ranking table
      const filter = {
        paper_code,
        email_id: userid,
        test_series_id,
        exam_mode_id,
      };
      
      const update = {
        total_marks: totalObtainMarks,
        total_time_taken: stdTime,
      };
      
      const options = {
        upsert: true, // Create a new document if it doesn't exist
        new: true,    // Return the updated document
      };
      
      const updatedRecord = await RankingTable.findOneAndUpdate(filter, update, options);
      
      //TotalStudent
      const rankings = await RankingTable.aggregate([
        {
          $match: {
            paper_code,
            test_series_id: parseInt(test_series_id),
            exam_mode_id: parseInt(exam_mode_id),
          },
        },
        {
          $group: {
            _id: '$email_id',
            total_marks: { $first: '$total_marks' },
          },
        },
        {
          $project: {
              _id: 0,
            email_id: '$_id',
            total_marks: 1,
          },
        },
        {
          $sort: {
            total_marks: -1,
          }
        }
      ]);
      const student_count = rankings.length;
      const mrks = [];
      const eml = [];

      for (const ranking of rankings) { 
        mrks.push(ranking.total_marks);
        eml.push(ranking.email_id);
      }

      //BestScore
      const topper_std_marks = mrks[0];
      const topeer_std_email = eml[0];
      const avg_marks = mrks.reduce((total, mark) => total + mark, 0);
      const std_count = mrks.length;

      const std_rank_sql = await RankingTable.find({
        paper_code,
        email_id: userid,
      });
      var student_marks = 0;
      if (std_rank_sql.length > 0) {
        student_marks = std_rank_sql[0].total_marks;
      }
      
      //Rank, Percentile, AverageScore
      var percentile = '';
      var std_avg_marks = '';
      var student_rank = '';
      if (student_marks !== null) {
        const rnk = mrks.findIndex(mark => mark === student_marks);
        student_rank = rnk !== -1 ? rnk + 1 : null;
        const ahead_std = student_rank !== null ? student_rank - 1 : null;
        percentile = student_rank !== null ? ((student_count - ahead_std) / student_count) * 100 : null;
        std_avg_marks = (avg_marks / std_count).toFixed(2);
      }
  
      //part2
      //section wise data
      const subjects = await table.aggregate([
        {
          $match: {
            paper_code: paper_code
          }
        },
        {
          $group: {
            _id: "$section", // Group by the "section" field
          }
        }
      ]);

      const sub_ar = [];
          
      for (const subject of subjects) {
        const section = subject._id;
        const sub_name = 'Section ' + section;
        var cut_off_section = 0;
        if (section == 1) {
          cut_off_section = 54;
        } else if (section == 2) {
          cut_off_section = 63;
        } else if (section == 3) {
          cut_off_section = 18;
        }
      
        const r = [];
        const d = [];
        const answer_sub_time = [];
        const correct_sub_ques = [];
        const correct_sub_atempt = [];
        const overall_scored_marks = [];
      
        const paper_full_query = {
          paper_code: paper_code,
          section: section,
        };
      
        const paper_full = await table.find(paper_full_query);
        
        const answerQuery = {
          paper_code: paper_code,
          email_id: userid,
          answer_status: { $in: [1, 4] },
          question_no: { $in: paper_full.map(row => row.paper_id) },
        };
        
        const sub_answers = await AnswerListCgltier2.find(answerQuery);
        
        for (const row_sub_full of paper_full) {
          const plus_mark = row_sub_full.marks;
          const min_mark = row_sub_full.minus_marking;
          const p_id = row_sub_full.paper_id;
          const correct_sub_full = row_sub_full.correct_answer;
        
          const sub_answer = sub_answers.find(sub => sub.question_no === p_id);
          
          if (sub_answer) {
            const correct_sub_answer = sub_answer.answer;
            correct_sub_atempt.push(correct_sub_answer);
        
            if (correct_sub_answer === correct_sub_full) {
              const sub_marks = plus_mark;
              r.push(parseInt(sub_marks));
              correct_sub_ques.push(correct_sub_answer);
            } else {
              const minus_sub_marking = min_mark;
              d.push(minus_sub_marking);
            }
        
            const answer_time = sub_answer.answer_time;
            answer_sub_time.push(answer_time);
          }
        }
        
        const p_marks = r.reduce((acc, mark) => acc + mark, 0);
        const n_marks = d.reduce((acc, mark) => acc + mark, 0);
        const t_marks = p_marks - n_marks;
        overall_scored_marks.push(t_marks);
      
        const std_time_sub = addTime(answer_sub_time);
        const count_ans_sub = correct_sub_ques.length;
        const sub_attempted_count = correct_sub_atempt.length;
        const accuracy_sub = sub_attempted_count !== 0 ? ((count_ans_sub * 100) / sub_attempted_count).toFixed(2) : 100;

        const query_marks_sub = {
          paper_code: paper_code,
          section: section,
        };
      
        const query_conn_sub = await table.aggregate([
          {
            $match: query_marks_sub,
          },
          {
            $project: {
              _id: null,
              marks: { $toInt: '$marks' }, // Convert 'marks' from string to int
              total_ques_sub: 1
            }
          },
          {
            $group: {
              _id: null,
              marks: { $sum: '$marks' },
              total_ques_sub: { $sum: 1 },
            },
          },
        ]);
        
        const overall_row_sub = query_conn_sub[0];
        const overall_marks_sub = overall_row_sub ? overall_row_sub.marks : 0;
        const total_questions_sub = overall_row_sub ? overall_row_sub.total_ques_sub : 0;
      
        const sql_time_sub = {
          paper_code: paper_code,
          section: section,
        };
      
        const sql_time_sub_row = await PaperCodeMasterTableCgltier2.findOne(sql_time_sub);
        const taking_sub_time = sql_time_sub_row ? sql_time_sub_row.time : 0;
      
        sub_ar.push({
          SubjectName: sub_name,
          SubScore: t_marks,
          SubTotalMarks: overall_marks_sub,
          SubAttempted: sub_attempted_count,
          SubTotalQuestion: total_questions_sub,
          SubTakingTime: std_time_sub,
          SubAccuracy: accuracy_sub,
          SubTotalTime: taking_sub_time,
          cut_off_section: cut_off_section
        });
      }

      //part 3
      //Top Rankers
      const topRankerQuery = [
        {
          $match: { paper_code: paper_code },
        },
        {
          $group: {
            _id: '$email_id',
            total_marks: { $first: '$total_marks' },
          },
        },
        {
          $sort: { total_marks: -1, total_time_taken: 1 },
        },
        {
          $limit: 10,
        },
      ];
          
      const topRankers = await RankingTable.aggregate(topRankerQuery);
      
      const toper_arr = [];
      
      for (const ranker of topRankers) {
        const topper_email = ranker._id;
        const topper_marks = ranker.total_marks;
      
        const rankerNameQuery = { email_id: topper_email };
        const topperNameRow = await StudentRegister.findOne(rankerNameQuery, 'full_name');
        const topper_name = topperNameRow ? topperNameRow.full_name : null;
      
        toper_arr.push({ Name: topper_name, TopperMarks: topper_marks });
      }

      // Assuming you have already fetched 'paper_code' and 'topeer_std_email'
      const answer_time_toper = [];
      const attempted_no = [];
      const correct_ans_toper = [];

      // Fetch answer times for the topper
      const topperAnswerTimeQuery = {
        paper_code: paper_code,
        email_id: topeer_std_email,
      };

      const topperAnswerTimeResult = await AnswerListCgltier2.find(topperAnswerTimeQuery);

      for (const row of topperAnswerTimeResult) {
        answer_time_toper.push(row.answer_time);
      }

      // Fetch attempted questions and correct answers for the topper
      const topperAnswerQuery = {
        paper_code: paper_code,
        email_id: topeer_std_email,
        answer_status: { $in: [1, 4] },
      };

      const topperAnswerResult = await AnswerListCgltier2.find(topperAnswerQuery);

      const questionNumbersTopper = topperAnswerResult.map(row => row.question_no);

      const paperAnswerQueryTopper = {
        paper_code: paper_code,
        paper_id: { $in: questionNumbersTopper },
      };
      
      const paperAnswerResultsTopper = await table.find(paperAnswerQueryTopper);
      
      const correctAnswerMapTopper = new Map();
      paperAnswerResultsTopper.forEach(result => {
        correctAnswerMapTopper.set(result.paper_id, result.correct_answer);
      });

      topperAnswerResult.forEach(row => {
        const answer_toper = row.answer;
        const question_no_toper = row.question_no;
        attempted_no.push(question_no_toper);

        const correct_answer_toper = correctAnswerMapTopper.get(question_no_toper) || '';

        if (answer_toper === correct_answer_toper) {
          correct_ans_toper.push(question_no_toper);
        }
      });

      const attempted_questionss = attempted_no.length;
      const attempted_questions = String(attempted_questionss);

      const toper_correct_anss = correct_ans_toper.length;
      const toper_correct_ans = String(toper_correct_anss);

      
      let toper_accuracys = 0;
      if (attempted_questionss !== 0) {
        toper_accuracys = ((toper_correct_anss * 100) / attempted_questionss).toFixed(2);
      }
      const toper_accuracy = String(toper_accuracys);
      

      const attempted_false_counttt = attempted_questionss - toper_correct_anss;
      const attempted_false_count = String(attempted_false_counttt);

      // Assuming you have a function 'add_time' for adding time values
      const std_time_toper = addTime(answer_time_toper);
      const you_incorrecttt = attemptedCount - countCorrectAnswers;
      const you_incorrect = String(you_incorrecttt);

      // Compare arrays
      const compare_score_arr = { topic: 'score', you: student_marks, topper: topper_std_marks };
      const compare_attempted_arr = { topic: 'Attempted', you: attemptedCount, topper: attempted_questions };
      const compare_average_arr = { topic: 'Accuracy', you: accuracy, topper: toper_accuracy };
      const compare_correct_arr = { topic: 'Correct', you: countCorrectAnswers, topper: toper_correct_ans };
      const compare_incorrect_arr = { topic: 'Incorrect', you: you_incorrect, topper: attempted_false_count };
      const compare_time_arr = { topic: 'Time', you: stdTime, topper: std_time_toper };

      const compare_arr = [
        compare_score_arr,
        compare_attempted_arr,
        compare_average_arr,
        compare_correct_arr,
        compare_incorrect_arr,
        compare_time_arr
      ];

      // Other arrays and objects
      arDetail = {
        Rank: student_rank,
        TotalStudent: student_count,
        Score: student_marks,
        TotalMarks: total_marks,
        Attempted: attemptedCount,
        TotalQuestions: total_ques,
        Accuracy: accuracy,
        Percentile: percentile,
        cast: 'obc',
        BestScore: topper_std_marks,
        AverageScore: std_avg_marks,
        TotalTimeTaken: stdTime,
        TotalTime: total_time,
        Subjects: sub_ar,
        TopRanker: toper_arr,
        compare: compare_arr
      };
      
      match.push(arDetail);
    }
  
    res.json(match);
  } catch (err) {
    console.error(err);
    res.status(500).json({ status: 'error' });
  }
}

exports.newPerformanceApi3 = async (req, res) => {
  try {
    const allData = req.body;
    const ts = new Date();
  
    const match = [];
    var arDetail = [];
    
    for (const testData of allData) {
      const { exam_mode_id, userid, paper_code, test_series_id } = testData;
      
      let table;
      if (exam_mode_id == 1) {
        table = FullTestTableCgltier2;
      } else {
        table = PreviousTestTableCgltier2;
      }

      //function for time addition
      function addTime(times) {
        let seconds = 0;
        
        times.forEach(time => {
          const [hour, minute, second] = (time || '00:00:00').split(':').map(Number);
          seconds += hour * 3600 + minute * 60 + second;
        });
        
        const hours = Math.floor(seconds / 3600);
        seconds -= hours * 3600;
        const minutes = Math.floor(seconds / 60);
        seconds -= minutes * 60;
        
        return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
      }
  
      //part one
      //Attempted
      const attemptedQuery = await AnswerListCgltier2.find({
        paper_code,
        email_id: userid,
        answer_status: { $in: [1, 4] },
      });

      const attemptedCount = attemptedQuery.length;

      //TotalMarks, TotalQuestions, TotalTime
      const questionsQuery = await PaperCodeMasterTableCgltier2.findOne({
        paper_code,
        exam_mode_id,
      });
      
      const total_ques = questionsQuery.total_questions;
      const total_marks = questionsQuery.total_marks;
      const total_time = questionsQuery.total_time;

      //TotalTimeTaken
      const answerTime = [];
      
      const rowRes = await AnswerListCgltier2.aggregate([
        {
          $match: {
            paper_code,
            email_id: userid,
          },
        },
        {
          $group: {
            _id: '$question_no',
            answer_time: { $first: '$answer_time' }, // Assuming 'answer_time' is a field in the 'AnswerList' model
          },
        },
      ]).exec();
      
      for (const row of rowRes) {
        answerTime.push(row.answer_time);
      }
      
      const stdTime = addTime(answerTime);

      //Accuracy, 
      const a = [];
      const b = [];
      const correctAns = [];
      
      const answers = await AnswerListCgltier2.aggregate([
        {
          $match: {
            paper_code,
            email_id: userid,
            answer_status: { $in: [1, 4] },
            section: {$in: ['1', '2']}
          },
        },
        {
          $group: {
            _id: '$question_no',
            question_no: { $first: '$question_no' },
            answer: { $first: '$answer' },
          },
        },
        {
          $project: {
            _id: 0, // Exclude the _id field
            question_no: 1,
            answer: 1
          }
        }
      ]).exec();
      
      for (const question_no of answers) {

        const answer = question_no.answer;
        const question_no2 = question_no.question_no; 

        const paper_answer = await table.findOne({
          paper_code,
          paper_id: question_no2,
        });
        
        const correct_answer = paper_answer.correct_answer;
  
        if (answer == correct_answer) {
          correctAns.push(paper_answer.paper_id);
          const marks = paper_answer.marks;
          a.push(parseInt(marks));
        } else {
          const minus_marking = paper_answer.minus_marking;
          b.push(minus_marking);
        }
      }

      const countCorrectAnswers = correctAns.length;
      const countAnswers = attemptedCount;

      //Accuracy
      let accuracy;
      if (countAnswers === 0) {
        accuracy = 0;
      } else {
        accuracy = ((countCorrectAnswers * 100) / countAnswers).toFixed(2);
      }

      //Score
      const obtainMarks = a.reduce((sum, mark) => sum + mark, 0);
      const negativeMarks = b.reduce((sum, mark) => sum + mark, 0);
      const totalObtainMarks = obtainMarks - negativeMarks;
      

      //updating and inserting ranking table
      const filter = {
        paper_code,
        email_id: userid,
        test_series_id,
        exam_mode_id,
      };
      
      const update = {
        total_marks: totalObtainMarks,
        total_time_taken: stdTime,
      };
      
      const options = {
        upsert: true, // Create a new document if it doesn't exist
        new: true,    // Return the updated document
      };
      
      const updatedRecord = await RankingTable.findOneAndUpdate(filter, update, options);
      
      //TotalStudent
      const rankings = await RankingTable.aggregate([
        {
          $match: {
            paper_code,
            test_series_id: parseInt(test_series_id),
            exam_mode_id: parseInt(exam_mode_id),
          },
        },
        {
          $group: {
            _id: '$email_id',
            total_marks: { $first: '$total_marks' },
          },
        },
        {
          $project: {
              _id: 0,
            email_id: '$_id',
            total_marks: 1,
          },
        },
        {
          $sort: {
            total_marks: -1,
          }
        }
      ]);
      const student_count = rankings.length;
      const mrks = [];
      const eml = [];

      for (const ranking of rankings) { 
        mrks.push(ranking.total_marks);
        eml.push(ranking.email_id);
      }

      //BestScore
      const topper_std_marks = mrks[0];
      const topeer_std_email = eml[0];
      const avg_marks = mrks.reduce((total, mark) => total + mark, 0);
      const std_count = mrks.length;

      const std_rank_sql = await RankingTable.find({
        paper_code,
        email_id: userid,
      });
      var student_marks = 0;
      if (std_rank_sql.length > 0) {
        student_marks = std_rank_sql[0].total_marks;
      }
      
      //Rank, Percentile, AverageScore
      var percentile = '';
      var std_avg_marks = '';
      var student_rank = '';
      if (student_marks !== null) {
        const rnk = mrks.findIndex(mark => mark === student_marks);
        student_rank = rnk !== -1 ? rnk + 1 : null;
        const ahead_std = student_rank !== null ? student_rank - 1 : null;
        percentile = student_rank !== null ? ((student_count - ahead_std) / student_count) * 100 : null;
        std_avg_marks = (avg_marks / std_count).toFixed(2);
      }
  
      //part2
      //section wise data
      const subjects = await table.aggregate([
        {
          $match: {
            paper_code: paper_code
          }
        },
        {
          $group: {
            _id: "$section", // Group by the "section" field
          }
        }
      ]);

      const sub_ar = [];
          
      for (const subject of subjects) {
        const section = subject._id;
        const sub_name = 'Session ' + section;
        var cut_off_section = 0;
        if (section == 1) {
          cut_off_section = 36;
        } else if (section == 2) {
          cut_off_section = 45;
        }
      
        const r = [];
        const d = [];
        const answer_sub_time = [];
        const correct_sub_ques = [];
        const correct_sub_atempt = [];
        const overall_scored_marks = [];
      
        const paper_full_query = {
          paper_code: paper_code,
          section: section,
        };
      
        const paper_full = await table.find(paper_full_query);
        
        const answerQuery = {
          paper_code: paper_code,
          email_id: userid,
          answer_status: { $in: [1, 4] },
          question_no: { $in: paper_full.map(row => row.paper_id) },
        };
        
        const sub_answers = await AnswerListCgltier2.find(answerQuery);
        
        for (const row_sub_full of paper_full) {
          const plus_mark = row_sub_full.marks;
          const min_mark = row_sub_full.minus_marking;
          const p_id = row_sub_full.paper_id;
          const correct_sub_full = row_sub_full.correct_answer;
        
          const sub_answer = sub_answers.find(sub => sub.question_no === p_id);
          
          if (sub_answer) {
            const correct_sub_answer = sub_answer.answer;
            correct_sub_atempt.push(correct_sub_answer);
        
            if (correct_sub_answer === correct_sub_full) {
              const sub_marks = plus_mark;
              r.push(parseInt(sub_marks));
              correct_sub_ques.push(correct_sub_answer);
            } else {
              const minus_sub_marking = min_mark;
              d.push(minus_sub_marking);
            }
        
            const answer_time = sub_answer.answer_time;
            answer_sub_time.push(answer_time);
          }
        }
        
        const p_marks = r.reduce((acc, mark) => acc + mark, 0);
        const n_marks = d.reduce((acc, mark) => acc + mark, 0);
        const t_marks = p_marks - n_marks;
        overall_scored_marks.push(t_marks);
      
        const std_time_sub = addTime(answer_sub_time);
        const count_ans_sub = correct_sub_ques.length;
        const sub_attempted_count = correct_sub_atempt.length;
        const accuracy_sub = sub_attempted_count !== 0 ? ((count_ans_sub * 100) / sub_attempted_count).toFixed(2) : 100;

        const query_marks_sub = {
          paper_code: paper_code,
          section: section,
        };
      
        const query_conn_sub = await table.aggregate([
          {
            $match: query_marks_sub,
          },
          {
            $project: {
              _id: null,
              marks: { $toInt: '$marks' }, // Convert 'marks' from string to int
              total_ques_sub: 1
            }
          },
          {
            $group: {
              _id: null,
              marks: { $sum: '$marks' },
              total_ques_sub: { $sum: 1 },
            },
          },
        ]);
        
        const overall_row_sub = query_conn_sub[0];
        const overall_marks_sub = overall_row_sub ? overall_row_sub.marks : 0;
        const total_questions_sub = overall_row_sub ? overall_row_sub.total_ques_sub : 0;
      
        const sql_time_sub = {
          paper_code: paper_code,
          section: section,
        };
      
        const sql_time_sub_row = await PaperCodeMasterTableCgltier2.findOne(sql_time_sub);
        const taking_sub_time = sql_time_sub_row ? sql_time_sub_row.time : 0;
      
        sub_ar.push({
          SubjectName: sub_name,
          SubScore: t_marks,
          SubTotalMarks: overall_marks_sub,
          SubAttempted: sub_attempted_count,
          SubTotalQuestion: total_questions_sub,
          SubTakingTime: std_time_sub,
          SubAccuracy: accuracy_sub,
          SubTotalTime: taking_sub_time,
          cut_off_section: cut_off_section
        });
      }

      //part 3
      //Top Rankers
      const topRankerQuery = [
        {
          $match: { paper_code: paper_code },
        },
        {
          $group: {
            _id: '$email_id',
            total_marks: { $first: '$total_marks' },
          },
        },
        {
          $sort: { total_marks: -1, total_time_taken: 1 },
        },
        {
          $limit: 10,
        },
      ];
          
      const topRankers = await RankingTable.aggregate(topRankerQuery);
      
      const toper_arr = [];
      
      for (const ranker of topRankers) {
        const topper_email = ranker._id;
        const topper_marks = ranker.total_marks;
      
        const rankerNameQuery = { email_id: topper_email };
        const topperNameRow = await StudentRegister.findOne(rankerNameQuery, 'full_name');
        const topper_name = topperNameRow ? topperNameRow.full_name : null;
      
        toper_arr.push({ Name: topper_name, TopperMarks: topper_marks });
      }

      // Assuming you have already fetched 'paper_code' and 'topeer_std_email'
      const answer_time_toper = [];
      const attempted_no = [];
      const correct_ans_toper = [];

      // Fetch answer times for the topper
      const topperAnswerTimeQuery = {
        paper_code: paper_code,
        email_id: topeer_std_email,
      };

      const topperAnswerTimeResult = await AnswerListCgltier2.find(topperAnswerTimeQuery);

      for (const row of topperAnswerTimeResult) {
        answer_time_toper.push(row.answer_time);
      }

      // Fetch attempted questions and correct answers for the topper
      const topperAnswerQuery = {
        paper_code: paper_code,
        email_id: topeer_std_email,
        answer_status: { $in: [1, 4] },
      };

      const topperAnswerResult = await AnswerListCgltier2.find(topperAnswerQuery);

      const questionNumbersTopper = topperAnswerResult.map(row => row.question_no);

      const paperAnswerQueryTopper = {
        paper_code: paper_code,
        paper_id: { $in: questionNumbersTopper },
      };
      
      const paperAnswerResultsTopper = await table.find(paperAnswerQueryTopper);
      
      const correctAnswerMapTopper = new Map();
      paperAnswerResultsTopper.forEach(result => {
        correctAnswerMapTopper.set(result.paper_id, result.correct_answer);
      });

      topperAnswerResult.forEach(row => {
        const answer_toper = row.answer;
        const question_no_toper = row.question_no;
        attempted_no.push(question_no_toper);

        const correct_answer_toper = correctAnswerMapTopper.get(question_no_toper) || '';

        if (answer_toper === correct_answer_toper) {
          correct_ans_toper.push(question_no_toper);
        }
      });

      const attempted_questionss = attempted_no.length;
      const attempted_questions = String(attempted_questionss);

      const toper_correct_anss = correct_ans_toper.length;
      const toper_correct_ans = String(toper_correct_anss);

      
      let toper_accuracys = 0;
      if (attempted_questionss !== 0) {
        toper_accuracys = ((toper_correct_anss * 100) / attempted_questionss).toFixed(2);
      }
      const toper_accuracy = String(toper_accuracys);
      

      const attempted_false_counttt = attempted_questionss - toper_correct_anss;
      const attempted_false_count = String(attempted_false_counttt);

      // Assuming you have a function 'add_time' for adding time values
      const std_time_toper = addTime(answer_time_toper);
      const you_incorrecttt = attemptedCount - countCorrectAnswers;
      const you_incorrect = String(you_incorrecttt);

      // Compare arrays
      const compare_score_arr = { topic: 'score', you: student_marks, topper: topper_std_marks };
      const compare_attempted_arr = { topic: 'Attempted', you: attemptedCount, topper: attempted_questions };
      const compare_average_arr = { topic: 'Accuracy', you: accuracy, topper: toper_accuracy };
      const compare_correct_arr = { topic: 'Correct', you: countCorrectAnswers, topper: toper_correct_ans };
      const compare_incorrect_arr = { topic: 'Incorrect', you: you_incorrect, topper: attempted_false_count };
      const compare_time_arr = { topic: 'Time', you: stdTime, topper: std_time_toper };

      const compare_arr = [
        compare_score_arr,
        compare_attempted_arr,
        compare_average_arr,
        compare_correct_arr,
        compare_incorrect_arr,
        compare_time_arr
      ];

      // Other arrays and objects
      arDetail = {
        Rank: student_rank,
        TotalStudent: student_count,
        Score: student_marks,
        TotalMarks: total_marks,
        Attempted: attemptedCount,
        TotalQuestions: total_ques,
        Accuracy: accuracy,
        Percentile: percentile,
        BestScore: topper_std_marks,
        AverageScore: std_avg_marks,
        TotalTimeTaken: stdTime,
        TotalTime: total_time,
        Subjects: sub_ar,
        TopRanker: toper_arr,
        compare: compare_arr
      };
      
      match.push(arDetail);
    }
  
    res.json(match);
  } catch (err) {
    console.error(err);
    res.status(500).json({ status: 'error' });
  }
}

exports.newFullTestSolutionOptimizedApi = async (req, res) => {
  try {
    const allData = req.body;
    const match = [];

    // Iterate through allData, query MongoDB, and build the 'match' array

    for (const data of allData) {
      const paperCode = data.paper_code;
      const examModeId = data.exam_mode_id;
      const emailId = data.userid;
      const testSeriesId = data.test_series_id;

      let table;

      if (examModeId == 1) {
        table = FullTestTable;
      } else if (examModeId == 2) {
        table = SubjectTestTable;
      } else if (examModeId == 3) {
        table = ChapterTestTable;
      } else {
        table = PreviousTestTable;
      }

      const result = await table.aggregate([
        {
          $lookup: {
            from: 'subject_master_table',
            localField: 'subject_id',
            foreignField: 'id',
            as: 'subjectInfo'
          }
        },
        {
          $unwind: '$subjectInfo'
        },
        {
          $match: {
            'paper_code': paperCode
          }
        },
        {
          $sort: {
            paper_id: 1
          }
        }
      ]).exec();
      //const sqlSub = `SELECT * FROM subject_master_table AS smt JOIN ${table} AS tbl ON tbl.subject_id = smt.id WHERE tbl.paper_code = '${paperCode}' ORDER BY tbl.paper_id`;
      //const result = await mongoose.SubjectMasterTable.query(sqlSub); // Replace 'modelName' with your actual model name

      for (const rowSub of result) {
        const subjectId = rowSub.subject_id;
        const subjectName = rowSub.subject_name;

        const questionId = rowSub.question_id;
        const engQuestion = rowSub.eng_question ? rowSub.eng_question.trim().replace(/\s\s+/g, ' ') : "";
        const hindiQuestion = rowSub.hindi_question ? rowSub.hindi_question.trim().replace(/\s\s+/g, ' ') : "";
        const option1 = rowSub.option1 ? rowSub.option1.trim().replace(/\s\s+/g, ' ') : "";
        const option2 = rowSub.option2 ? rowSub.option2.trim().replace(/\s\s+/g, ' ') : "";
        const option3 = rowSub.option3 ? rowSub.option3.trim().replace(/\s\s+/g, ' ') : "";
        const option4 = rowSub.option4 ? rowSub.option4.trim().replace(/\s\s+/g, ' ') : "";
        const option1Hindi = rowSub.option1_hindi ? rowSub.option1_hindi.trim().replace(/\s\s+/g, ' ') : "";
        const option2Hindi = rowSub.option2_hindi ? rowSub.option2_hindi.trim().replace(/\s\s+/g, ' ') : "";
        const option3Hindi = rowSub.option3_hindi ? rowSub.option3_hindi.trim().replace(/\s\s+/g, ' ') : "";
        const option4Hindi = rowSub.option4_hindi ? rowSub.option4_hindi.trim().replace(/\s\s+/g, ' ') : "";
        const solution = rowSub.solution ? rowSub.solution.trim().replace(/\s\s+/g, ' ') : "";
        var hindiSolution = rowSub.hindi_solution ? rowSub.hindi_solution.trim().replace(/\s\s+/g, ' ') : "";

        if (hindiSolution === '') {
          hindiSolution = solution;
        }

        const marks = rowSub.marks;
        const minusMarking = rowSub.minus_marking;
        const paperId = rowSub.paper_id;
        const correctAnswer = rowSub.correct_answer;

        // const answerQuery = `SELECT * FROM answer_list WHERE question_no = ${paperId} AND answer_status IN (1, 4) AND paper_code = '${paperCode}' AND email_id = '${emailId}' AND exam_mode_id = ${examModeId} AND test_series_id = ${testSeriesId}`;
        // const answerResult = await mongoose.AnswerList.query(answerQuery); // Replace 'modelName' with your actual model name
        const answerQuery = {
          paper_code: paperCode,
          email_id: emailId,
          question_no: paperId,
          answer_status: {$in: [1, 4]}
        };
        const answerResult = await AnswerList.find(answerQuery)
        var chooseAnswer = '';
        var answerTime = '';
        var rowAnslist = '';
        var answerType = '';
        if (answerResult.length > 0) {
          chooseAnswer = answerResult[0].answer;
          answerTime = answerResult[0].answer_time;
          rowAnslist = answerResult[0].answer_status;

          if (chooseAnswer === correctAnswer) {
            answerType = 'correct';
          } else {
            answerType = 'incorrect';
          }
        } else {
          chooseAnswer = '';
          answerTime = '';
          answerType = 'skipped';
          rowAnslist = '';
        }

        const avgTime = '00:00:30';
        const onTime = '00:00:33';
        let timeStatus;

        if (
          answerTime >= avgTime &&
          answerTime <= onTime &&
          chooseAnswer === correctAnswer &&
          rowAnslist === 1
        ) {
          timeStatus = '2';
        } else if (
          answerTime < avgTime &&
          chooseAnswer === correctAnswer &&
          rowAnslist === 1
        ) {
          timeStatus = '1';
        } else if (
          answerTime <= avgTime &&
          chooseAnswer !== correctAnswer &&
          rowAnslist === 1
        ) {
          timeStatus = '4';
        } else if (
          answerTime > avgTime &&
          chooseAnswer === correctAnswer &&
          rowAnslist === 1
        ) {
          timeStatus = '3';
        } else if (
          answerTime >= avgTime &&
          answerTime <= onTime &&
          rowAnslist === 4
        ) {
          timeStatus = '2';
        } else if (
          answerTime < avgTime &&
          chooseAnswer === correctAnswer &&
          rowAnslist === 4
        ) {
          timeStatus = '1';
        } else if (
          answerTime <= avgTime &&
          chooseAnswer !== correctAnswer &&
          rowAnslist === 4
        ) {
          timeStatus = '4';
        } else if (
          answerTime > avgTime &&
          chooseAnswer === correctAnswer &&
          rowAnslist === 4
        ) {
          timeStatus = '3';
        } else {
          timeStatus = '4';
        }

        match.push({
          subject_id: subjectId,
          subject_name: subjectName,
          question_id: paperId,
          question_english: engQuestion,
          question_hindi: hindiQuestion,
          option1,
          option2,
          option3,
          option4,
          option1_hindi: option1Hindi,
          option2_hindi: option2Hindi,
          option3_hindi: option3Hindi,
          option4_hindi: option4Hindi,
          marks,
          minus_marking: minusMarking,
          answer_type: answerType,
          correct_answer: correctAnswer,
          choose_answer: chooseAnswer,
          answer_time: answerTime,
          speed_indicator: timeStatus,
          solution,
          hindi_solution: hindiSolution,
        });
      }
    }

    // Send the 'match' array as a JSON response
    res.json(match);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Internal Server Error' });
  }
}

exports.getAllBookmark = async (req, res) => {
  try {
    const all_data = req.body;
    const match = [];

    for (const data of all_data) {
      const { paper_code, exam_mode_id, userid, test_series_id } = data;

      // Query the MongoDB database using Mongoose
      const bookmarks = await SolutionSaveData.find({
        paper_code,
        email_id: userid,
      });
      console.log(bookmarks)
      if (bookmarks.length > 0) {
        for (const bookmark of bookmarks) {
          match.push(bookmark.ques_no);
        }
      }
    }

    res.json(match);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error : 'Internal Server Error'});
  }
}

exports.getAllLikes = async (req, res) => {
  try {
    const all_data = req.body;
    const match = [];

    for (const data of all_data) {
      const { paper_code, exam_mode_id, userid, test_series_id } = data;

      // Query the MongoDB database using Mongoose
      const bookmarks = await LikeDislikeTable.find({
        paper_code,
        email_id: userid,
      })
        .sort({ id: -1 })
        .limit(1); // Select the latest record for each group

      if (bookmarks.length > 0) {
        for (const bookmark of bookmarks) {
          const { question_no, status } = bookmark;
          match.push({ question_no, status });
        }
      }
    }

    res.json(match);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error : 'Internal Server Error'});
  }
}

exports.solutionTier2Api = async (req, res) => {
  try {
    const allData = req.body;
    const match = [];

    // Iterate through allData, query MongoDB, and build the 'match' array

    for (const data of allData) {
      const paperCode = data.paper_code;
      const examModeId = data.exam_mode_id;
      const emailId = data.userid;
      const testSeriesId = data.test_series_id;

      let table;

      if (examModeId == 1) {
        table = FullTestTableCgltier2;
      } else {
        table = PreviousTestTableCgltier2;
      }

      const result = await table.aggregate([
        {
          $lookup: {
            from: 'subject_master_table',
            localField: 'subject_id',
            foreignField: 'id',
            as: 'subjectInfo'
          }
        },
        {
          $unwind: '$subjectInfo'
        },
        {
          $match: {
            'paper_code': paperCode
          }
        },
        {
          $sort: {
            paper_id: 1
          }
        }
      ]).exec();
      //const sqlSub = `SELECT * FROM subject_master_table AS smt JOIN ${table} AS tbl ON tbl.subject_id = smt.id WHERE tbl.paper_code = '${paperCode}' ORDER BY tbl.paper_id`;
      //const result = await mongoose.SubjectMasterTable.query(sqlSub); // Replace 'modelName' with your actual model name

      for (const rowSub of result) {
        const subjectId = rowSub.subject_id;
        const subjectName = rowSub.subject_name;
        const section = rowSub.section;

        const questionId = rowSub.question_id;
        const engQuestion = rowSub.eng_question ? rowSub.eng_question.trim().replace(/\s\s+/g, ' ') : "";
        const hindiQuestion = rowSub.hindi_question ? rowSub.hindi_question.trim().replace(/\s\s+/g, ' ') : "";
        const option1 = rowSub.option1 ? rowSub.option1.trim().replace(/\s\s+/g, ' ') : "";
        const option2 = rowSub.option2 ? rowSub.option2.trim().replace(/\s\s+/g, ' ') : "";
        const option3 = rowSub.option3 ? rowSub.option3.trim().replace(/\s\s+/g, ' ') : "";
        const option4 = rowSub.option4 ? rowSub.option4.trim().replace(/\s\s+/g, ' ') : "";
        const option1Hindi = rowSub.option1_hindi ? rowSub.option1_hindi.trim().replace(/\s\s+/g, ' ') : "";
        const option2Hindi = rowSub.option2_hindi ? rowSub.option2_hindi.trim().replace(/\s\s+/g, ' ') : "";
        const option3Hindi = rowSub.option3_hindi ? rowSub.option3_hindi.trim().replace(/\s\s+/g, ' ') : "";
        const option4Hindi = rowSub.option4_hindi ? rowSub.option4_hindi.trim().replace(/\s\s+/g, ' ') : "";
        const solution = rowSub.solution ? rowSub.solution.trim().replace(/\s\s+/g, ' ') : "";
        var hindiSolution = rowSub.hindi_solution ? rowSub.hindi_solution.trim().replace(/\s\s+/g, ' ') : "";

        if (hindiSolution === '') {
          hindiSolution = solution;
        }

        const marks = rowSub.marks;
        const minusMarking = rowSub.minus_marking;
        const paperId = rowSub.paper_id;
        const correctAnswer = rowSub.correct_answer;

        // const answerQuery = `SELECT * FROM answer_list WHERE question_no = ${paperId} AND answer_status IN (1, 4) AND paper_code = '${paperCode}' AND email_id = '${emailId}' AND exam_mode_id = ${examModeId} AND test_series_id = ${testSeriesId}`;
        // const answerResult = await mongoose.AnswerList.query(answerQuery); // Replace 'modelName' with your actual model name
        const answerQuery = {
          paper_code: paperCode,
          email_id: emailId,
          question_no: paperId,
          answer_status: {$in: [1, 4]}
        };
        const answerResult = await AnswerListCgltier2.find(answerQuery)
        var chooseAnswer = '';
        var answerTime = '';
        var rowAnslist = '';
        var answerType = '';
        if (answerResult.length > 0) {
          chooseAnswer = answerResult[0].answer;
          answerTime = answerResult[0].answer_time;
          rowAnslist = answerResult[0].answer_status;

          if (chooseAnswer === correctAnswer) {
            answerType = 'correct';
          } else {
            answerType = 'incorrect';
          }
        } else {
          chooseAnswer = '';
          answerTime = '';
          answerType = 'skipped';
          rowAnslist = '';
        }

        const avgTime = '00:00:30';
        const onTime = '00:00:33';
        let timeStatus;

        if (
          answerTime >= avgTime &&
          answerTime <= onTime &&
          chooseAnswer === correctAnswer &&
          rowAnslist === 1
        ) {
          timeStatus = '2';
        } else if (
          answerTime < avgTime &&
          chooseAnswer === correctAnswer &&
          rowAnslist === 1
        ) {
          timeStatus = '1';
        } else if (
          answerTime <= avgTime &&
          chooseAnswer !== correctAnswer &&
          rowAnslist === 1
        ) {
          timeStatus = '4';
        } else if (
          answerTime > avgTime &&
          chooseAnswer === correctAnswer &&
          rowAnslist === 1
        ) {
          timeStatus = '3';
        } else if (
          answerTime >= avgTime &&
          answerTime <= onTime &&
          rowAnslist === 4
        ) {
          timeStatus = '2';
        } else if (
          answerTime < avgTime &&
          chooseAnswer === correctAnswer &&
          rowAnslist === 4
        ) {
          timeStatus = '1';
        } else if (
          answerTime <= avgTime &&
          chooseAnswer !== correctAnswer &&
          rowAnslist === 4
        ) {
          timeStatus = '4';
        } else if (
          answerTime > avgTime &&
          chooseAnswer === correctAnswer &&
          rowAnslist === 4
        ) {
          timeStatus = '3';
        } else {
          timeStatus = '4';
        }

        match.push({
          section: section,
          subject_id: subjectId,
          subject_name: subjectName,
          question_id: paperId,
          question_english: engQuestion,
          question_hindi: hindiQuestion,
          option1,
          option2,
          option3,
          option4,
          option1_hindi: option1Hindi,
          option2_hindi: option2Hindi,
          option3_hindi: option3Hindi,
          option4_hindi: option4Hindi,
          marks,
          minus_marking: minusMarking,
          answer_type: answerType,
          correct_answer: correctAnswer,
          choose_answer: chooseAnswer,
          answer_time: answerTime,
          speed_indicator: timeStatus,
          solution,
          hindi_solution: hindiSolution,
        });
      }
    }

    // Send the 'match' array as a JSON response
    res.json(match);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Internal Server Error' });
  }
}

exports.newbookmarkApi = async (req, res) => {
  try {
    const all_data = req.body;
    const match = [];

    for (const testdata of all_data) {
      const { exam_mode_id, userid, paper_code, test_series_id, question_id, bookmark } = testdata;
      
      // Query the MongoDB database using Mongoose to check if the record exists
      const existingRecord = await SolutionSaveData.findOne({
        paper_code,
        ques_no: question_id,
        email_id: userid,
      });

      if (!existingRecord && bookmark == 1) {
        // Insert a new record if it doesn't exist and bookmark is 1
        const newRecord = new SolutionSaveData({
          email_id: userid,
          paper_code,
          test_series_id,
          exam_mode_id,
          ques_no: question_id,
          time: new Date().toISOString(),
        });
        await newRecord.save();
      } else if (bookmark == 0) {
        // Delete the record if bookmark is 0
        await SolutionSaveData.deleteOne({
          paper_code,
          ques_no: question_id,
          email_id: userid,
        });
      }
    }

    match.push({ status: 'success' });
    res.json(match);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Internal Server Error'});
  }
}

exports.newreportApi = async (req, res) => {
  try {
    const allData = req.body
    const match = []
    for (const testData of allData) {
      const {exam_mode_id, userid: email_id, paper_code, test_series_id, question_id, report} = testData
      const ttt = typeof report === 'string' ? JSON.parse(report) : report
      for (let i = 0; i < ttt.length; i++) {
        const {report_status, comment} = ttt[i]
        const filter = {email_id: email_id, paper_code: paper_code, question_no: question_id};
        const checkData = await ReportTable.findOne(filter)
        if (checkData) {
          console.log('check data true')
          const update = {
            $set: {
              reports_type: report_status,
              reports: comment,
            }
          };
          const result = await ReportTable.updateOne(filter, update);
          if (result.matchedCount === 1) {
            
          } else {
            
          }
        } else {
          console.log('check data false')
          const newRecord = new ReportTable({
            exam_mode_id,
            test_series_id,
            paper_code,
            question_no: question_id,
            email_id,
            reports_type: report_status,
            reports: comment,
            ts: new Date().toISOString(),
          });
          await newRecord.save();
        }
      }
    }
    match.push({ status: 'success' });
    res.json(match);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Internal Server Error'});
  }
}

exports.newlikeApi = async (req, res) => {
  try {
    const all_data = req.body;
    const match = [];

    for (const testdata of all_data) {
      const {
        exam_mode_id,
        userid: email_id,
        paper_code,
        test_series_id,
        question_id,
        like_status,
      } = testdata;

      // Define the filter criteria to identify the document you want to update
      const filter = {
        paper_code,
        question_no: question_id,
        email_id,
      };

      // Define the update operation
      const update = {
        $set: {
          status: like_status,
          ts: new Date().toISOString(),
        },
      };

      // Find and update the document using Mongoose
      const result = await LikeDislikeTable.updateOne(filter, update, { upsert: true });

      if (result.nModified === 1 || result.upsertedCount === 1) {
        
      } else {
        
      }
    }

    match.push({ status: 'success' });
    res.json(match);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Internal Server Error'});
  }
}

exports.attemptedTestApi2 = async (req, res) => {
  try {
    const all_data = req.body;
    var match = [];

    for (const testdata of all_data) {
      const email_id = testdata.userid;

      const attemptedTests = await RankingTable.aggregate([
        {
          $match: { email_id: email_id }
        },
        {
          $group: {
            _id: '$paper_code',
            test_series_ids: { $push: '$test_series_id' },
            max_id: { $max: '$id' }
          }
        },
        {
          $sort: { max_id: -1 }
        },
        {
          $project: {
            _id: 0,
            paper_code: '$_id',
            test_series_id: { $arrayElemAt: ['$test_series_ids', 0] }
          }
        }
      ]).exec();

      match = await Promise.all(
        attemptedTests.map(async (attemptedTest) => {
          const { paper_code, test_series_id } = attemptedTest;
      
          const [testSeriesPackage, testSeriesName] = await Promise.all([
            TestSeriesPackageTable.findOne({ paper_code }).select('exam_mode_id').exec(),
            TestSeriesName.findOne({ id: test_series_id }).select('post_tier_id').exec(),
          ]);
      
          const { exam_mode_id } = testSeriesPackage || {};
          const { post_tier_id } = testSeriesName || {};
      
          const paperCodeTable = post_tier_id === 2 || post_tier_id === 4 ? PaperCodeMasterTableCgltier2 : PaperCodeMasterTable;
          const paperStatusTable = post_tier_id === 2 || post_tier_id === 4 ? PaperStatusTableCgltier2 : PaperStatusTable;
      
          const [paperCodeInfo, paperStatus] = await Promise.all([
            paperCodeTable.findOne({ paper_code }).select('test_title total_questions questions').exec(),
            paperStatusTable.findOne({ email_id, paper_code }).sort({ ts: -1 }).select('ts').exec(),
          ]);
      
          const { test_title, total_questions } = paperCodeInfo || {};
          const attempted_date = paperStatus ? paperStatus.ts : '';
      
          return {
            paper_code,
            test_series_id,
            exam_mode_id,
            post_tier_id,
            test_title,
            total_questions,
            attempted_date,
          };
        })
      );
    }

    res.json(match);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Internal Server Error'});
  }
}

exports.newsavedQuestionApi = async (req, res) => {
  try { 
    const all_data = req.body
    const match = []
    for (const data of all_data) {
      const email_id = data.email_id
      console.log(email_id)
      const solution_save_data = await SolutionSaveData.find({email_id})
      const matchPromises = solution_save_data.map(async (row_saved_data) => {
        const { paper_code, exam_mode_id, test_series_id, ques_no } = row_saved_data;
      
        const row_post_tier = await TestSeriesName.findOne({ id: test_series_id })
          .select('post_tier_id test_type_id')
          .exec();
      
        const { post_tier_id, test_type_id } = row_post_tier || {};
      
        let table;
        if ((post_tier_id == 2 && test_type_id == 1) || (post_tier_id == 4 && test_type_id == 1)) {
          table = FullTestTableCgltier2;
        } else if (exam_mode_id == 1) {
          table = FullTestTable;
        } else if (exam_mode_id == 2) {
          table = SubjectTestTable;
        } else if (exam_mode_id == 3) {
          table = ChapterTestTable;
        } else {
          table = PreviousTestTable;
        }
      
        const question_data = await table.findOne({ paper_code, paper_id: ques_no });
      
        const { hindi_question, option1_hindi, option2_hindi, option3_hindi, option4_hindi, solution, hindi_solution, eng_question, option1, option2, option3, option4, correct_answer, subject_id } = question_data || {};
      
        // Query SubjectMasterTable here using subject_id and return the subject_name
        const subject_name = ''; // Replace with actual logic to fetch subject_name
      
        return {
          paper_code,
          test_series_id,
          exam_mode_id,
          question_id: ques_no,
          question_english: eng_question,
          question_hindi: hindi_question,
          option1,
          option2,
          option3,
          option4,
          option1_hindi,
          option2_hindi,
          option3_hindi,
          option4_hindi,
          solution,
          solution_hindi: hindi_solution || solution,
          subject_name,
          correct_answer,
        };
      });
      
      Promise.all(matchPromises)
        .then((matches) => {
          const nonNullMatches = matches.filter((match) => match !== null);
          res.json(nonNullMatches)
        })
        .catch((error) => {
          console.error(error);
          res.status(500).json({ error: 'Error in Promise.all()'});
        });
    }
    //res.json(match)
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Internal Server Error'});
  }
}

exports.myTests = async (req, res) => {
  try {
    const { email_id } = req.body[0]; // Use destructuring to get the email_id
    
    let response = []
    // Fetch exam data with a filter using find
    const examData = await ExamPostTierTable.find({ status: 1 });
    

    // Initialize an array for my_tests
    const my_tests = await Promise.all(examData.map(async (exam) => {
      const { id: post_tier_id, post_tier_name, exam_id } = exam;

      let full_tests = 0;
      let subject_tests = 0;
      let chapter_tests = 0;
      let previous_year_tests = 0;

      // Fetch test series data with a filter using find
      const testSeriesData = await TestSeriesName.find({ post_tier_id });

      // Calculate test counts in parallel using Promise.all
      await Promise.all(testSeriesData.map(async (testSeries) => {
        const { id: test_series_id, test_type_id: exam_mode_id } = testSeries;

        // Count test documents in parallel
        const testCount = await TestSeriesPackageTable.countDocuments({ test_series_id });

        // Update counts based on exam mode
        switch (exam_mode_id) {
          case 1:
            full_tests += testCount;
            break;
          case 2:
            subject_tests += testCount;
            break;
          case 3:
            chapter_tests += testCount;
            break;
          case 4:
          case 5:
            previous_year_tests += testCount;
            break;
        }
      }));

      var data = {};
      data.post_tier_id = post_tier_id;
      data.post_tier_name = post_tier_name;
      if (full_tests != 0) {
        data.full_tests = full_tests;
      }
      if (subject_tests != 0) {
        data.subject_tests = subject_tests;
      }
      if (chapter_tests != 0) {
        data.chapter_tests = chapter_tests;
      }
      if (previous_year_tests != 0) {
        data.previous_year_tests = previous_year_tests;
      }

      return data;
      // return {
      //   post_tier_name,
      //   full_tests,
      //   subject_tests,
      //   chapter_tests,
      //   previous_year_tests,
      // };
    }));

    res.json([{ status: 'SUCCESS', my_tests }]);
  } catch (error) {
    console.error(error);
    res.status(500).json([{ status: 'FAILED', error: 'Internal Server Error' }]);
  }
};

exports.oneExamTests = async (req, res) => {
  try {
    const { email_id, post_tier_id, exam_mode_id } = req.body;
    //

    const testSeriesData = await TestSeriesName.find(
      { post_tier_id, test_type_id: exam_mode_id },
      { id: 1, _id: 0 }
    );
    //

    const buy_details = await ProductBuy.findOne({
      product_id: 42,    
      email_id: email_id,
      status: 'SUCCESS',
    });
    
    let paid_status = 2;

    if (!buy_details) {
      const cgl_buy_details = await ProductBuy.findOne({
        product_id: 110,
        email_id: email_id,
        status: 'SUCCESS',
      });

      if (cgl_buy_details) {
        const cgl_tier_details = await TestSeriesName.findOne({
          id: test_series_id,
        });

        const post_tier_id = cgl_tier_details.post_tier_id;

        if (post_tier_id == 2) {
          paid_status = 1;
        }
      }
    } else {
      paid_status = 1;
    }

    const my_tests = await Promise.all(
      testSeriesData.map(async (testSeries) => {
        const { id: test_series_id } = testSeries;
        const testSeriesPackageData = await TestSeriesPackageTable.find(
          { test_series_id },
          { paper_code: 1, paid_status: 1, _id: 0 }
        );

        

        return Promise.all(
          testSeriesPackageData.map(async (testSeriesPackage) => {
            const { paper_code, paid_status: free_status } = testSeriesPackage;

            const paper_code_details = await PaperCodeMasterTable.find(
              { paper_code },
              { test_title: 1, questions: 1, time: 1, marks: 1, langauge: 1, end_date: 1, end_time: 1, start_date: 1, start_time: 1, _id: 0 }
            );
            const {test_title, questions, time, marks, langauge, end_date, end_time, start_date, start_time} = paper_code_details[0];

            let paper_status = 2;
            let remaining_time = '';

            const resume_data = await PaperStatusTable.findOne({
              test_series_id: test_series_id,
              email_id: email_id,
              paper_code: paper_code,
            });

            if (resume_data) {
              if (resume_data.status == 1) {
                paper_status = 1;
                remaining_time = resume_data.remaining_time;
              } else {
                paper_status = 0;
                remaining_time = resume_data.remaining_time;
              }
            }

            return {
              exam_mode_id,
              paper_code,
              test_series_id,
              test_title,
              questions,
              time,
              marks,
              paper_status,
              remaining_time,
              language: langauge,
              end_date,
              end_time,
              start_date,
              start_time,
              paid_status,
              free_status
            };

            // return paper_code_details.map((paper_code_one) => ({
            //   exam_mode_id,
            //   paper_code,
            //   test_series_id,
            //   test_title: paper_code_one.test_title,
            //   questions: paper_code_one.questions,
            //   time: paper_code_one.time,
            //   marks: paper_code_one.marks,
            // }));
          })
        ).then((nestedArray) => nestedArray.flat());
      })
    ).then((nestedArray) => nestedArray.flat());

    res.json({ status: 'success', my_tests });
  } catch (error) {
    console.error(error);
    res.status(500).json({ status: 'FAILED', error: 'Internal Server Error' });
  }
  return null;
};

exports.oneExamTestsSection = async (req, res) => {
  try {
    const { email_id, post_tier_id, exam_mode_id } = req.body;
    //

    const testSeriesData = await TestSeriesName.find(
      { post_tier_id, test_type_id: exam_mode_id },
      { id: 1, _id: 0 }
    );
    //

    const buy_details = await ProductBuy.findOne({
      product_id: 42,    
      email_id: email_id,
      status: 'SUCCESS',
    });
    
    let paid_status = 2;

    if (!buy_details) {
      const cgl_buy_details = await ProductBuy.findOne({
        product_id: 110,
        email_id: email_id,
        status: 'SUCCESS',
      });

      if (cgl_buy_details) {
        const cgl_tier_details = await TestSeriesName.findOne({
          id: test_series_id,
        });

        const post_tier_id = cgl_tier_details.post_tier_id;

        if (post_tier_id == 2) {
          paid_status = 1;
        }
      }
    } else {
      paid_status = 1;
    }

    const currentDateTime = new Date();
    const strtdate = currentDateTime.toISOString().split('T')[0];
    const strtTime = currentDateTime.toTimeString().split(' ')[0];

    const my_tests = await Promise.all(
      testSeriesData.map(async (testSeries) => {
        const { id: test_series_id } = testSeries;
        const testSeriesPackageData = await TestSeriesPackageTable.find(
          { test_series_id },
          { paper_code: 1, paid_status: 1, _id: 0 }
        );

        return Promise.all(
          testSeriesPackageData.map(async (testSeriesPackage) => {
            const { paper_code, paid_status: free_status } = testSeriesPackage;

            const paper_details = await PaperCodeMasterTableCgltier2.findOne({
              paper_code: paper_code,
            });
      
            if (paper_details) {
              const exam_mode_id = paper_details.exam_mode_id;
              const {
                total_time,
                test_title,
                total_questions,
                total_marks,
                langauge,
                start_date,
                start_time,
              } = paper_details;
      
              let start_date_res = '';
              let start_time_res = '';
      
              if ((start_date > strtdate || (start_date == strtdate && start_time > strtTime)) && (exam_mode_id == 1 || exam_mode_id == 2)) {
                start_date_res = start_date;
                start_time_res = start_time;
              }
      
              let paper_status = 2;
              let remaining_time = '';
              let resumed_section = '';
      
              const paper_data_count = await PaperStatusTableCgltier2.countDocuments({
                email_id: email_id,
                paper_code: paper_code,
              });
      
              if (paper_data_count > 0) {
                const resume_data_count = await PaperStatusTableCgltier2.countDocuments(
                  {
                    email_id: email_id,
                    paper_code: paper_code,
                    status: 0,
                  }
                );
      
                if (resume_data_count > 0) {
                  const resu_data_count = await PaperStatusTableCgltier2.findOne({
                    email_id: email_id,
                    paper_code: paper_code,
                    status: 0,
                  });
      
                  paper_status = 0;
                  remaining_time = resu_data_count.remaining_time;
                  resumed_section = resu_data_count.section;
                } else {
                  paper_status = 1;
                }
              }
      
              const table = exam_mode_id === 1 ? 'full_test_table_cgltier2' : 'previous_test_table_cgltier2';
      
              const marks_query_count = await mongoose
                .model(table)
                .countDocuments({ paper_code: paper_code });
      
              let positive_mark = '';
              let negative_mark = '';
      
              if (marks_query_count > 0) {
                const marks_query = await mongoose
                  .model(table)
                  .findOne({ paper_code: paper_code }, 'marks minus_marking');
      
                positive_mark = marks_query.marks;
                negative_mark = marks_query.minus_marking;
              }
      
              return {
                test_series_id: test_series_id,
                paper_code: paper_code,
                exam_mode_id: exam_mode_id,
                Questions: total_questions,
                Marks: total_marks,
                Time: total_time,
                Title: test_title,
                PaperStatus: paper_status,
                RemainingTime: remaining_time,
                languages: langauge,
                paid_status: paid_status,
                resumed_section: resumed_section,
                positive_mark: positive_mark,
                negative_mark: negative_mark,
                start_date: start_date_res,
                start_time: start_time_res,
                free_status,
              };
            }
          })
        ).then((nestedArray) => nestedArray.flat());
      })
    ).then((nestedArray) => nestedArray.flat());

    res.json({ status: 'success', my_tests });
  } catch (error) {
    console.error(error);
    res.status(500).json({ status: 'FAILED', error: 'Internal Server Error' });
  }
  return null;
};

exports.getSSCExam = async (req, res) => {
  try {
    const query = {exam_id:1, status:1};
    const data = await ExamPostTierTable.find(query);
    res.json(data);
  } catch (error) {
    console.error(error);
    res.status(500).json([{ status: 'FAILED', error: 'Internal Server Error' }]);
  }
    
};

exports.getRailwayExam = async (req, res) => {
  try {
    const query = {exam_id:3, status:1};
    const data = await ExamPostTierTable.find(query);
    res.json(data);
  } catch (error) {
    console.error(error);
    res.status(500).json([{ status: 'FAILED', error: 'Internal Server Error' }]);
  }
};