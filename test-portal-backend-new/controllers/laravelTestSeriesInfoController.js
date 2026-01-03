const moment = require("moment");
const Product = require("../models/Product");
const mongoose = require("mongoose");
const { ProductBuy } = require("../models/ProductBuy");
const { ExamMasterTable } = require("../models/ExamMasterTable");
const { ExamPostTierTable } = require("../models/ExamPostTierTable");
const { TestSeriesName } = require("../models/TestSeriesName");
const { TestSeriesPackageTable } = require("../models/TestSeriesPackageTable");
const { PaperStatusTable } = require("../models/PaperStatusTable");
const {
  PaperStatusTableCgltier2,
} = require("../models/PaperStatusTableCgltier2");
const { PaperCodeMasterTable } = require("../models/PaperCodeMasterTable");
const {
  PaperCodeMasterTableCgltier2,
} = require("../models/PaperCodeMasterTableCgltier2");
const { ExamModeTable } = require("../models/ExamModeTable");
const { FullTestTableCgltier2 } = require("../models/FullTestTableCgltier2");
const { RegisteredUser } = require("../models/RegisteredUser");
const {
  LiveTestCountMasterTable,
} = require("../models/LiveTestCountMasterTable");
const { StudentRegister } = require("../models/student-register");
const DummyProduct = require("../models/DummyProduct");

exports.examApi = async (req, res) => {
  try {
    const { email_id } = req.body[0].email_id;
    //

    const checkUser = await ProductBuy.exists({
      email_id,
      status: "SUCCESS",
      product_id: 42,
    });

    const user_status = checkUser ? "1" : "0";

    const exams = await ExamMasterTable.find().limit(3);

    const exam_ar = [];

    for (const examData of exams) {
      const { exam_name, id, logo } = examData;

      const exam_post = await ExamPostTierTable.find({
        exam_id: id,
        status: 1,
      }).sort("order_list");

      const exam_post_ar = [];

      for (const ex_post of exam_post) {
        const { id: post_tier_id } = ex_post;

        const test_query = await TestSeriesName.find({
          post_tier_id,
          status: 1,
        });

        const test_series_ids = test_query.map((row) => row.id);

        const test_count = await TestSeriesPackageTable.countDocuments({
          test_series_id: { $in: test_series_ids },
          status: 1,
        });

        exam_post_ar.push({
          exam_post_tier: ex_post.post_tier_name,
          exam_post_tier_id: post_tier_id,
          test_count,
        });
      }

      exam_ar.push({
        user_status,
        exam_id: id,
        exam_name,
        logo,
        exam_post: exam_post_ar,
      });
    }

    res.json(exam_ar);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Internal Server Error" });
  }
};

exports.examWebApi = async (req, res) => {
  try {
    const { email_id, exam_id } = req.body[0];
    //

    const eheck_user = await ProductBuy.findOne({
      email_id,
      status: "SUCCESS",
    });

    const user_status = eheck_user ? "1" : "0";

    const exam_post = await ExamPostTierTable.find({
      exam_id,
      status: 1,
    }).sort("order_list");

    const exam_post_ar = [];

    for (const ex_post of exam_post) {
      const { id: post_tier_id, post_tier_name } = ex_post;

      const test_query = await TestSeriesName.find({
        post_tier_id,
        status: 1,
      });

      const test_series_ids = test_query.map((row) => row.id);

      const logo_path = await ExamMasterTable.findOne({
        id: exam_id,
      });
      const logo = logo_path.logo;

      const test_count = await TestSeriesPackageTable.countDocuments({
        test_series_id: { $in: test_series_ids },
        status: 1,
      });

      const full_test_count = await TestSeriesPackageTable.countDocuments({
        test_series_id: { $in: test_series_ids },
        exam_mode_id: 1,
        status: 1,
      });

      const subject_test_count = await TestSeriesPackageTable.countDocuments({
        test_series_id: { $in: test_series_ids },
        exam_mode_id: 2,
        status: 1,
      });

      const chapter_test_count = await TestSeriesPackageTable.countDocuments({
        test_series_id: { $in: test_series_ids },
        exam_mode_id: 3,
        status: 1,
      });

      const previous_test_count = await TestSeriesPackageTable.countDocuments({
        test_series_id: { $in: test_series_ids },
        exam_mode_id: 4,
        status: 1,
      });

      exam_post_ar.push({
        exam_post_tier: post_tier_name,
        exam_post_tier_id: post_tier_id,
        test_count,
        full_test_count,
        subject_test_count,
        chapter_test_count,
        previous_test_count,
      });
    }

    const exam_ar = [
      {
        user_status,
        logo,
        exam_post: exam_post_ar,
      },
    ];

    res.json(exam_ar);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Internal Server Error" });
  }
};

exports.resumeInfo = async (req, res) => {
  try {
    const { email_id, exam_id } = req.body[0];

    const data = await TestSeriesName.find({
      category_id: exam_id,
      status: 1,
    });

    const ar = [];

    for (const row of data) {
      const { id: test_series_id } = row;

      const resume_data = await PaperStatusTable.find({
        test_series_id,
        email_id,
        status: 0,
      });

      for (const r_row of resume_data) {
        const { paper_code, exam_mode_id, remaining_time } = r_row;

        const paper_details = await PaperCodeMasterTable.findOne({
          paper_code,
        });

        if (paper_details !== null) {
          const { time, test_title, end_date, end_time } = paper_details;
          ar.push({
            paper_code,
            paper_title: test_title,
            test_series_id,
            exam_mode_id,
            remaining_time,
            expiry_date: end_date || "",
            expiry_time: end_time || "",
            TotalTime: time || "",
          });
        } else {
          ar.push({
            paper_code,
            paper_title: "",
            test_series_id,
            exam_mode_id,
            remaining_time,
            expiry_date: "",
            expiry_time: "",
            TotalTime: "",
          });
        }
      }
    }

    res.json(ar);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Internal Server Error" });
  }
};

exports.FreeTests = async (req, res) => {
  try {
    const { exam_post_tier_id, email_id } = req.body[0];

    const test_query = await TestSeriesName.find({
      post_tier_id: exam_post_tier_id,
      status: 1,
    });

    const test_series_id = test_query.map((row) => row.id);

    const full_test_count = await TestSeriesPackageTable.countDocuments({
      test_series_id: { $in: test_series_id },
      exam_mode_id: 1,
      status: 1,
    });

    const subject_test_count = await TestSeriesPackageTable.countDocuments({
      test_series_id: { $in: test_series_id },
      exam_mode_id: 2,
      status: 1,
    });

    const chapter_test_count = await TestSeriesPackageTable.countDocuments({
      test_series_id: { $in: test_series_id },
      exam_mode_id: 3,
      status: 1,
    });

    const previous_test_count = await TestSeriesPackageTable.countDocuments({
      test_series_id: { $in: test_series_id },
      exam_mode_id: 4,
      status: 1,
    });

    const previous_test_count_new = await TestSeriesPackageTable.countDocuments(
      {
        test_series_id: { $in: test_series_id },
        exam_mode_id: 5,
        status: 1,
      }
    );

    const match = [
      {
        MockTest: full_test_count,
        SubjectTest: subject_test_count,
        ChapterTest: chapter_test_count,
        PreviousTest: previous_test_count,
        previous_test_new_pattern: previous_test_count_new,
        details: [],
      },
    ];

    res.json(match);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Internal Server Error" });
  }
};

exports.FreeTestsTesting = async (req, res) => {
  try {
    const { exam_post_tier_id, email_id } = req.body[0];

    const test_query = await TestSeriesName.find({
      post_tier_id: exam_post_tier_id,
      status: 1,
    });

    const test_series_id = test_query.map((row) => row.id);

    const full_test_count = await TestSeriesPackageTable.countDocuments({
      test_series_id: { $in: test_series_id },
      exam_mode_id: 1,
      status: 0,
    });

    const subject_test_count = await TestSeriesPackageTable.countDocuments({
      test_series_id: { $in: test_series_id },
      exam_mode_id: 2,
      status: 1,
    });

    const chapter_test_count = await TestSeriesPackageTable.countDocuments({
      test_series_id: { $in: test_series_id },
      exam_mode_id: 3,
      status: 1,
    });

    const previous_test_count = await TestSeriesPackageTable.countDocuments({
      test_series_id: { $in: test_series_id },
      exam_mode_id: 4,
      status: 1,
    });

    const free_test_count = await TestSeriesPackageTable.countDocuments({
      test_series_id: { $in: test_series_id },
      status: 1,
      paid_status: 0,
    });

    const ar = [];

    if (free_test_count > 0) {
      const free_test_query = await TestSeriesPackageTable.find({
        test_series_id: { $in: test_series_id },
        status: 1,
        paid_status: 0,
      });

      for (const free_test of free_test_query) {
        const { paper_code, test_series_id: test_srid } = free_test;

        const paper_details = await PaperCodeMasterTable.findOne({
          paper_code,
        });

        if (paper_details !== null) {
          const {
            time,
            test_title,
            questions,
            marks,
            langauge,
            exam_mode_id,
            end_date,
            end_time,
          } = paper_details;

          const resume_data = await PaperStatusTable.findOne({
            test_series_id: test_srid,
            paper_code,
            email_id,
          });

          let paper_status, remaining_time;

          if (resume_data !== null) {
            if (resume_data.status === 1) {
              paper_status = 1;
              remaining_time = resume_data.remaining_time;
            } else {
              paper_status = 0;
              remaining_time = resume_data.remaining_time;
            }
          } else {
            paper_status = 2;
            remaining_time = "";
          }

          ar.push({
            paper_code,
            exam_mode_id,
            test_series_id: test_srid,
            Questions: questions,
            Marks: marks,
            Time: time,
            Title: test_title,
            PaperStatus: paper_status,
            RemainingTime: remaining_time,
            languages: langauge,
            expire_date: end_date || "0000-00-00",
            expiry_time: end_time || "00:00",
          });
        }
      }
    }

    const match = [
      {
        MockTest: full_test_count,
        SubjectTest: subject_test_count,
        ChapterTest: chapter_test_count,
        PreviousTest: previous_test_count,
        details: ar,
      },
    ];

    res.json(match);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Internal Server Error" });
  }
};

exports.FreeTestsWeb = async (req, res) => {
  try {
    const { exam_id, email_id } = req.body[0];

    const test_query = await TestSeriesName.find({
      category_id: exam_id,
    });

    const test_series_id = test_query.map((row) => row.id);

    const full_test_count = await TestSeriesPackageTable.countDocuments({
      test_series_id: { $in: test_series_id },
      exam_mode_id: 1,
    });

    const subject_test_count = await TestSeriesPackageTable.countDocuments({
      test_series_id: { $in: test_series_id },
      exam_mode_id: 2,
    });

    const chapter_test_count = await TestSeriesPackageTable.countDocuments({
      test_series_id: { $in: test_series_id },
      exam_mode_id: 3,
    });

    const previous_test_count = await TestSeriesPackageTable.countDocuments({
      test_series_id: { $in: test_series_id },
      exam_mode_id: 4,
    });

    const ar = [];

    const match = [
      {
        MockTest: full_test_count,
        SubjectTest: subject_test_count,
        ChapterTest: chapter_test_count,
        PreviousTest: previous_test_count,
        details: ar,
      },
    ];

    res.json(match);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Internal Server Error" });
  }
};

exports.NewTestsWeb = async (req, res) => {
  try {
    const { exam_post_tier_id, email_id, exam_id, tier_id } = req.body[0];
    // console.log(
    //   "this is new test web",
    //   exam_post_tier_id,
    //   email_id,
    //   exam_id,
    //   tier_id
    // );

    const post_tier_name_obj = await ExamPostTierTable.findOne({
      id: tier_id,
    }).select({ post_tier_name: 1, _id: 0 });

    //

    if (!post_tier_name_obj) {
      return res.status(404).json({ error: "Post tier not found" });
    }

    const post_tier_name = post_tier_name_obj.post_tier_name;
    //
    const match = [];
    const test_details = [];

    const free_test_count = await ExamModeTable.find().lean();
    //

    const testSeriesQueries = free_test_count.map(async (free_test) => {
      const { id: exam_mode_id } = free_test;
      //
      let test_type = "";

      switch (exam_mode_id) {
        case 1:
          test_type = "Mock Tests(Full Length)";
          break;
        case 2:
          test_type = "Sectional Tests";
          break;
        case 3:
          test_type = "Chapter Tests";
          break;
        case 4:
          test_type = "PYP(Full Length)";
          break;
        default:
          test_type = "PYP(New Pattern)";
      }

      const test_query = await TestSeriesName.find({
        post_tier_id: tier_id,
        test_type_id: exam_mode_id,
        status: 1,
      }).lean();

      //

      const test_series_id = test_query.map((row) => row.id);

      const [
        total_test_counts,
        test_free,
        test_series_count,
      ] = await Promise.all([
        TestSeriesPackageTable.countDocuments({
          test_series_id: { $in: test_series_id },
          exam_mode_id,
          status: 1,
        }),
        TestSeriesPackageTable.countDocuments({
          test_series_id: { $in: test_series_id },
          exam_mode_id,
          paid_status: 0,
          status: 1,
        }),
        TestSeriesName.countDocuments({
          post_tier_id: tier_id,
          category_id: exam_id,
          test_type_id: exam_mode_id,
          status: 1,
        }),
      ]);

      test_details.push({
        test_type,
        exam_mode_id,
        TotalTests: total_test_counts,
        FreeTests: test_free,
        TotalTestSeries: test_series_count,
      });
    });

    await Promise.all(testSeriesQueries);

    //

    // Sort test_details in ascending order of exam_mode_id
    test_details.sort((a, b) => a.exam_mode_id - b.exam_mode_id);

    match.push({
      ExamPost: post_tier_name,
      ExamPostTier: tier_id,
      TestType: test_details,
    });

    res.json(match);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Internal Server Error" });
  }
};

// exports.NewTestsWeb = async (req, res) => {
//     try {
//         const { exam_post_tier_id, email_id } = req.body[0];

//         const category_name_query = await TestSeriesName.findOne({
//           post_tier_id: exam_post_tier_id,
//         });

//         //

//         const ExamId = category_name_query.category_id;

//         const category_post_count_query = await ExamPostTierTable.find({
//           exam_id: ExamId,
//           status: 1,
//         });

//         const match = [];

//         for (const category_post_cnt_query of category_post_count_query) {
//           const { post_tier_name, id: exam_post_id } = category_post_cnt_query;

//           const free_test_count = await ExamModeTable.find();

//           const test_details = [];

//           for (const free_test of free_test_count) {
//             const { id: exam_mode_id } = free_test;

//             let test_type = '';

//             if (exam_mode_id === 1) {
//               test_type = 'Mock Tests(Full Length)';
//             } else if (exam_mode_id === 2) {
//               test_type = 'Sectional Tests';
//             } else if (exam_mode_id === 3) {
//               test_type = 'Chapter Tests';
//             } else if (exam_mode_id === 4) {
//               test_type = 'PYP(Full Length)';
//             } else {
//               test_type = 'PYP(New Pattern)';
//             }

//             const test_query = await TestSeriesName.find({
//               post_tier_id: exam_post_id,
//               test_type_id: exam_mode_id,
//               status: 1,
//             });

//             //

//             const test_series_id = test_query.map((row) => row.id);

//             const total_test_counts = await TestSeriesPackageTable.countDocuments({
//               test_series_id: { $in: test_series_id },
//               exam_mode_id,
//               status: 1,
//             });

//             const test_free = await TestSeriesPackageTable.countDocuments({
//               test_series_id: { $in: test_series_id },
//               exam_mode_id,
//               paid_status: 0,
//               status: 1,
//             });

//             const test_series_count = await TestSeriesName.countDocuments({
//               post_tier_id: exam_post_id,
//               category_id: ExamId,
//               test_type_id: exam_mode_id,
//               status: 1,
//             });

//             test_details.push({
//               test_type,
//               exam_mode_id,
//               TotalTests: total_test_counts,
//               FreeTests: test_free,
//               TotalTestSeries: test_series_count,
//             });
//           }

//           match.push({
//             ExamPost: post_tier_name,
//             ExamPostTier: exam_post_id,
//             TestType: test_details,
//           });
//         }

//         res.json(match);
//     } catch (error) {
//         console.error(error);
//         res.status(500).json({ error: 'Internal Server Error' });
//     }
// }

exports.ExamTier = async (req, res) => {
  try {
    const { exam_tier_id, exam_post_tier_id, email_id } = req.body[0];
    let exam_mode_id = 1; // Default to MockTest

    if (exam_tier_id === "SubjectTest") {
      exam_mode_id = 2;
    } else if (exam_tier_id === "ChapterTest") {
      exam_mode_id = 3;
    } else if (exam_tier_id === "PreviousTest") {
      exam_mode_id = 4;
    } else if (exam_tier_id === "PreviousTestNewPattern") {
      exam_mode_id = 5;
    }

    const data = await TestSeriesName.find({
      post_tier_id: exam_post_tier_id,
      test_type_id: exam_mode_id,
      status: 1,
    });

    const test_ar = [];

    if (data.length > 0) {
      const tstsid = [];

      for (const row of data) {
        const { id: test_series_id, test_series_name } = row;
        tstsid.push(test_series_id);

        const test_count = await TestSeriesPackageTable.countDocuments({
          test_series_id,
          status: 1,
        });

        test_ar.push({
          test_series_id,
          test_series_name,
          test_count,
        });
      }
    }

    const ar = [];

    const match = [
      {
        test_series_details: test_ar,
        free_tests: ar,
      },
    ];

    res.json(match);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Internal Server Error" });
  }
};

exports.ExamTierTesting = async (req, res) => {
  try {
    const { exam_tier_id, exam_post_tier_id, email_id } = req.body[0];
    let exam_mode_id = 1; // Default to MockTest

    if (exam_tier_id === "SubjectTest") {
      exam_mode_id = 2;
    } else if (exam_tier_id === "ChapterTest") {
      exam_mode_id = 3;
    } else if (exam_tier_id === "PreviousTest") {
      exam_mode_id = 4;
    }

    const data = await TestSeriesName.find({
      post_tier_id: exam_post_tier_id,
      test_type_id: exam_mode_id,
      status: 1,
    });

    const test_ar = [];

    if (data.length > 0) {
      const tstsid = [];

      for (const row of data) {
        const { id: test_series_id, test_series_name } = row;
        tstsid.push(test_series_id);

        const test_count = await TestSeriesPackageTable.countDocuments({
          test_series_id,
          status: 0,
        });

        test_ar.push({
          test_series_id,
          test_series_name,
          test_count,
        });
      }
    }

    const free_test_count = await TestSeriesPackageTable.countDocuments({
      exam_mode_id,
      test_series_id: { $in: tstsid },
      status: 1,
      paid_status: 0,
    });

    const free_test_data = await TestSeriesPackageTable.find({
      exam_mode_id,
      test_series_id: { $in: tstsid },
      status: 1,
      paid_status: 0,
    });

    const ar = [];

    if (free_test_count > 0) {
      for (const free_test of free_test_data) {
        const { paper_code, test_series_id: test_srid } = free_test;

        const paper_details = await PaperCodeMasterTable.findOne({
          paper_code,
        });

        if (paper_details !== null) {
          const {
            time,
            test_title,
            questions,
            marks,
            langauge,
            exam_mode_id,
            end_date,
            end_time,
          } = paper_details;

          const resume_data = await PaperStatusTable.findOne({
            test_series_id: test_srid,
            email_id,
          });

          let paper_status = 2;
          let remaining_time = "";

          if (resume_data !== null) {
            if (resume_data.status === 1) {
              paper_status = 1;
              remaining_time = resume_data.remaining_time;
            } else {
              paper_status = 0;
              remaining_time = resume_data.remaining_time;
            }
          }

          ar.push({
            paper_code,
            exam_mode_id,
            test_series_id: test_srid,
            Questions: questions,
            Marks: marks,
            Time: time,
            Title: test_title,
            PaperStatus: paper_status,
            RemainingTime: remaining_time,
            languages: langauge,
            expire_date: end_date,
            expiry_time: end_time,
          });
        }
      }
    }

    const match = [
      {
        test_series_details: test_ar,
        free_tests: ar,
      },
    ];

    res.json(match);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Internal Server Error" });
  }
};

exports.SpecificExam = async (req, res) => {
  try {
    const { email_id, exam_id } = req.query;
    //
    const eheck_user = await ProductBuy.findOne({
      email_id,
      status: "SUCCESS",
    });

    let user_status = "0";

    if (eheck_user !== null) {
      user_status = "1";
    }

    const exams = await ExamMasterTable.find({ id: exam_id });

    const exam_ar = [];

    for (const exm of exams) {
      const { exam_name, id: exam_id, logo } = exm;

      const exam_post = await ExamPostTierTable.find({
        exam_id: exam_id,
        status: 1,
      });

      const exam_post_ar = [];

      for (const expost of exam_post) {
        const { id: post_tier_id, post_tier_name } = expost;

        const test_query = await TestSeriesName.find({
          post_tier_id: post_tier_id,
        });

        const test_series_id = [];

        for (const row of test_query) {
          test_series_id.push(row.id);
        }

        const test_count = await TestSeriesPackageTable.countDocuments({
          test_series_id: { $in: test_series_id },
        });

        exam_post_ar.push({
          exam_post_tier: post_tier_name,
          exam_post_tier_id: post_tier_id,
          test_count: test_count,
        });
      }

      exam_ar.push({
        user_status: user_status,
        exam_id: exam_id,
        exam_name: exam_name,
        logo: logo,
        exam_post: exam_post_ar,
      });
    }

    res.json(exam_ar);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Internal Server Error" });
  }
};

exports.RelatedExam = async (req, res) => {
  try {
    const exam_post_tier_id = req.body.exam_post_tier_id || "";
    let related_query;

    if (exam_post_tier_id !== "") {
      related_query = await ExamPostTierTable.find({
        id: { $ne: exam_post_tier_id },
        status: 1,
      });
    } else {
      const related_query_count = await ExamPostTierTable.countDocuments({
        exam_id: { $ne: req.query.exam_id },
        status: 1,
      });

      if (related_query_count > 0) {
        related_query = await ExamPostTierTable.find({
          exam_id: { $ne: req.query.exam_id },
          status: 1,
        });
      } else {
        return res.json([]);
      }
    }

    const exam_ar = [];

    for (const re_query of related_query) {
      const {
        post_tier_name,
        id: post_tier_id,
        exam_id,
        exam_post_id,
      } = re_query;

      const logo_path = await ExamMasterTable.findOne({ id: exam_id });
      const logo = logo_path.logo;

      // const products = await DummyProduct.find();

      // for(const specificProduct of products){
      //   if (specificProduct.includes(exam_id))
      // }

      exam_ar.push({
        post_name: post_tier_name,
        exam_post_tier_id: post_tier_id,
        logo: logo,
        exam_id: exam_id,
        exam_post_id: exam_post_id,
      });
    }

    res.json(exam_ar);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Internal Server Error" });
  }
};

// exports.RelatedExam = async (req, res) => {
//   try {
//     const exam_post_tier_id = req.body.exam_post_tier_id || "";
//     let related_query;

//     if (exam_post_tier_id !== "") {
//       related_query = await ExamPostTierTable.find({
//         id: { $ne: exam_post_tier_id },
//         status: 1,
//       });
//     } else {
//       const related_query_count = await ExamPostTierTable.countDocuments({
//         exam_id: { $ne: req.query.exam_id },
//         status: 1,
//       });

//       if (related_query_count > 0) {
//         related_query = await ExamPostTierTable.find({
//           exam_id: { $ne: req.query.exam_id },
//           status: 1,
//         });
//       } else {
//         return res.json([]);
//       }
//     }

//     const exam_ar = [];

//     for (const re_query of related_query) {
//       const { post_tier_name, id: post_tier_id, exam_id, exam_post_id } = re_query;

//

//       // Fetch logo and other details from ExamMasterTable
//       const examMasterData = await ExamMasterTable.findOne({ id: exam_id });
//       const logo = examMasterData.logo;

//       // Find matching dummy products
//       const matchingProducts = await DummyProduct.find({
//         // exam_id: exam_id,
//         exam_id: { $in: exam_id },
//         exam_post_id: { $in: exam_post_id },
//         exam_post_tier_id: { $in: post_tier_id }
//       });

//       for (const product of matchingProducts) {
//         exam_ar.push({
//           post_name: post_tier_name,
//           exam_post_tier_id: post_tier_id,
//           logo: logo,
//           exam_id: exam_id,
//           exam_post_id: exam_post_id,
//           dummyProduct_id: product.id
//         });
//       }
//     }

//     res.json(exam_ar);
//   } catch (error) {
//     console.error(error);
//     res.status(500).json({ error: "Internal Server Error" });
//   }
// };

exports.TestSeries = async (req, res) => {
  try {
    const email_id = req.body.email_id || "";
    const exam_post_id = req.body.exam_post_id || "";
    const exam_mode_id = req.body.exam_mode_id || "";
    //

    const testseries_count = await TestSeriesName.countDocuments({
      test_type_id: exam_mode_id,
      post_tier_id: exam_post_id,
      status: 1,
    });

    if (testseries_count < 1) {
      return res.json([{ Data: "No Data Found" }]);
    }

    let testseries;

    if (exam_post_id === "2" && exam_mode_id === "2") {
      testseries = await TestSeriesName.find({
        test_type_id: exam_mode_id,
        post_tier_id: exam_post_id,
        status: 1,
      }).sort({ orderList: "asc" });
    } else {
      testseries = await TestSeriesName.find({
        test_type_id: exam_mode_id,
        post_tier_id: exam_post_id,
        status: 1,
      });
    }

    const match = [];

    for (const testser of testseries) {
      const { test_series_name, category_id, id: test_series_id } = testser;

      const exam_log = await ExamMasterTable.findOne({ id: category_id });
      const exam_logo = exam_log.logo;

      const test_count = await TestSeriesPackageTable.countDocuments({
        exam_mode_id: exam_mode_id,
        test_series_id: test_series_id,
        status: 1,
      });

      const free_test_count = await TestSeriesPackageTable.countDocuments({
        exam_mode_id: exam_mode_id,
        test_series_id: test_series_id,
        paid_status: 0,
        status: 1,
      });

      match.push({
        total_test: test_count,
        exam_logo: exam_logo,
        free_total_test: free_test_count,
        test_series_name: test_series_name,
        test_series_id: test_series_id,
      });
    }

    res.json(match);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Internal Server Error" });
  }
};

exports.TestSeriesDetails = async (req, res) => {
  try {
    const test_series_id = req.query.test_series_id || "";
    const email_id = req.query.email_id || "";
    //

    const buy_details = await ProductBuy.findOne({
      email_id: email_id,
      status: "SUCCESS",
    });

    const paid_status = buy_details ? 1 : 2;

    const currentDateTime = new Date();
    const strtdate = currentDateTime.toISOString().split("T")[0];
    const strtTime = currentDateTime.toTimeString().split(" ")[0];

    const test_series_details = await TestSeriesName.findOne({
      id: test_series_id,
    });
    const category_id = test_series_details.category_id;

    const free_test_count = await TestSeriesPackageTable.find({
      test_series_id: test_series_id,
      status: 1,
    }).sort({ test_order_list: "asc" });

    const ar = [];

    for (const free_test of free_test_count) {
      const paper_code = free_test.paper_code;

      const paper_details = await PaperCodeMasterTable.findOne({
        paper_code: paper_code,
      });

      if (paper_details) {
        const exam_mode_id = paper_details.exam_mode_id;
        let table;

        if (exam_mode_id == 1) {
          table = "full_test_table";
        } else if (exam_mode_id == 2) {
          table = "subject_test_table";
        } else if (exam_mode_id == 3) {
          table = "chapter_test_table";
        } else {
          table = "previous_test_table";
        }

        const {
          time,
          test_title,
          questions,
          marks,
          langauge,
          end_date,
          end_time,
          start_date,
          start_time,
        } = paper_details;

        let paper_status = 2;
        let remaining_time = "";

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

        //let start_date = '';
        //let start_time = '';

        if ((category_id == 1 || category_id == 3) && exam_mode_id == 1) {
          const start_datetime = new Date(`${start_date} ${start_time}`);
          if (start_datetime > currentDateTime) {
            start_date = start_datetime.toISOString().split("T")[0];
            start_time = start_datetime.toTimeString().split(" ")[0];
          }
        }

        ar.push({
          test_series_id: test_series_id,
          paper_code: paper_code,
          exam_mode_id: exam_mode_id,
          Questions: questions,
          Marks: marks,
          Time: time,
          Title: test_title,
          PaperStatus: paper_status,
          RemainingTime: remaining_time,
          languages: langauge,
          expire_date: end_date,
          expiry_time: end_time,
          paid_status: paid_status,
          start_date: start_date,
          start_time: start_time,
        });
      }
    }

    res.json(ar);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Internal Server Error" });
  }
};

exports.TestSeriesDetails2 = async (req, res) => {
  //
  // try {
  //
  //   const test_series_id = req.body.test_series_id || "";
  //   const email_id = req.body.email_id || "";
  //   const product_id = req.body.product_id || "";
  //
  //   //

  //   const buy_details = await ProductBuy.findOne({
  //     // product_id: 42,
  //     product_id: "122",
  //     email_id: email_id,
  //     status: "SUCCESS",
  //   });

  //   //
  //   //

  //   let paid_status = 2;

  //   if (buy_details != null) {
  //     // paid_status = 1;
  //     const product_id = buy_details.product_id;

  //

  //   const product_details = await Product.find(
  //     { id: product_id },
  //     "variety_id selected_variety_id"
  //   );
  //   if (product_details) {
  //     // console.log(
  //     //   "this is line of 1199 for product_details",
  //     //   product_details
  //     // );
  //     variety_id = product_details[0].variety_id;
  //     selected_variety_id = product_details[0].selected_variety_id;
  //     //
  //     //
  //     let data;
  //     if (variety_id == 1) {
  //       //
  //       data = await TestSeriesName.find({
  //         category_id: selected_variety_id,
  //       });
  //     } else if (variety_id == 2) {
  //       data = await TestSeriesName.find({
  //         post_tier_id: selected_variety_id,
  //       });
  //     } else if (variety_id == 4) {
  //       data = await TestSeriesName.find({
  //         test_type_id: selected_variety_id,
  //       });
  //     }
  //   }
  // }
  // } else {
  //   const cgl_buy_details = await ProductBuy.findOne({
  //     product_id: "110",
  //     email_id: email_id,
  //     status: "SUCCESS",
  //   });

  //   if (cgl_buy_details) {
  //     const cgl_tier_details = await TestSeriesName.findOne({
  //       id: test_series_id,
  //     });

  //     const post_tier_id = cgl_tier_details.post_tier_id;

  //     if (post_tier_id == 2) {
  //       paid_status = 1;
  //     }
  //   } else {
  //     paid_status = 2;
  //   }
  // }

  // //

  //
  //
  try {
    const test_series_id = req.body.test_series_id || "";
    const email_id = req.body.email_id || "";

    // const buy_details = await ProductBuy.findOne({
    //   product_id: "122",
    //   email_id: email_id,
    //   status: "SUCCESS",
    // });

    //

    // let paid_status = 2;

    // if (!buy_details) {
    //   const cgl_buy_details = await ProductBuy.findOne({
    //     product_id: 110,
    //     email_id: email_id,
    //     status: "SUCCESS",
    //   });

    // if (cgl_buy_details) {
    //   const cgl_tier_details = await TestSeriesName.findOne({
    //     id: test_series_id,
    //   });

    // const post_tier_id = cgl_tier_details.post_tier_id;

    //     if (post_tier_id == 2) {
    //       paid_status = 1;
    //     }
    //   }
    // } else {
    //   paid_status = 1;
    // }

    let paid_status = 1;

    const currentDateTime = new Date();
    const strtdate = currentDateTime.toISOString().split("T")[0];
    const strtTime = currentDateTime.toTimeString().split(" ")[0];

    //

    const test_series_details = await TestSeriesName.findOne({
      id: test_series_id,
    });

    //

    const category_id = test_series_details.category_id;

    //

    const free_test_count = await TestSeriesPackageTable.find({
      test_series_id: test_series_id,
      status: 1,
    }).sort({ test_order_list: "asc" });

    //

    const ar = [];

    for (const free_test of free_test_count) {
      const paper_code = free_test.paper_code;
      const paid_status_free = free_test.paid_status;

      // let counter = 0;
      // let Test_Table;
      // let Paper_Master_Table;

      let paper_details = await PaperCodeMasterTable.findOne({
        paper_code: paper_code,
      });

      if (!paper_details) {
        const PaperCodeAvailable2 = await PaperCodeMasterTableCgltier2.findOne({
          paper_code: paper_code,
        }).exec();

        paper_details = PaperCodeAvailable2;
      }

      if (!paper_details) {
        continue;
      }

      const exam_mode_id = paper_details.exam_mode_id;

      //

      if (paper_details) {
        // const exam_mode_id = paper_details.exam_mode_id;
        let table;

        // if (exam_mode_id == 1) {
        //   table = "full_test_table";
        // } else if (exam_mode_id == 2) {
        //   table = "subject_test_table";
        // } else if (exam_mode_id == 3) {
        //   table = "chapter_test_table";
        // } else {
        //   table = "previous_test_table";
        // }

        var {
          time,
          test_title,
          questions,
          marks,
          langauge,
          end_date,
          end_time,
          start_date,
          start_time,
        } = paper_details;

        //
        //

        let paper_status = 2;
        let remaining_time = "";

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

        //let start_date = '';
        //let start_time = '';

        if (
          ((category_id == 1 || category_id == 3) && exam_mode_id == 1) ||
          (category_id == 1 && exam_mode_id == 2)
        ) {
          //

          const start_datetime = new Date(`${start_date} ${start_time}`);

          // const [month, day, year] = start_date.split('/');
          // const formattedStartDate = `${year}-${month.padStart(2, '0')}-${day.padStart(2, '0')}`;
          // const timePart = start_time.split('T')[1];
          // const start_datetime = new Date(`${formattedStartDate}T${timePart}`);

          //

          //

          //   if (start_datetime < currentDateTime) {
          //     start_date = start_datetime.toISOString().split("T")[0];
          //     start_time = start_datetime.toTimeString().split(" ")[0];

          //     // console.log("CHECKING START DATE AND TIME AFTER COMPARISION WITH CURRENT DATE TIME")
          //     // console.log(start_date, start_time)
          //   } else {
          //     start_date = "";
          //     start_time = "";
          //   }
          // }

          start_date = start_datetime.toISOString().split("T")[0];

          start_time = start_datetime.toTimeString().split(" ")[0];
        }

        // console.log(
        //   `start_date ${start_date} start_time ${start_time} end_date ${end_date} end_time ${end_time}`
        // );

        ar.push({
          test_series_id: test_series_id,
          paper_code: paper_code,
          exam_mode_id: exam_mode_id,
          Questions: questions,
          Marks: marks,
          Time: time,
          Title: test_title,
          PaperStatus: paper_status,
          RemainingTime: remaining_time,
          languages: langauge,
          expire_date: end_date,
          expiry_time: end_time,
          paid_status: paid_status,
          start_date: start_date,
          start_time: start_time,
          free_status: paid_status_free,
        });
      }

      // var {
      //   time,
      //   test_title,
      //   questions,
      //   marks,
      //   langauge,
      //   end_date,
      //   end_time,
      //   start_date,
      //   start_time,
      // } = paper_details;

      // //
      // //

      // let paper_status = 2;
      // let remaining_time = "";

      // const resume_data = await PaperStatusTable.findOne({
      //   test_series_id: test_series_id,
      //   email_id: email_id,
      //   paper_code: paper_code,
      // });

      // if (resume_data) {
      //   if (resume_data.status == 1) {
      //     paper_status = 1;
      //     remaining_time = resume_data.remaining_time;
      //   } else {
      //     paper_status = 0;
      //     remaining_time = resume_data.remaining_time;
      //   }
      // }

      // //let start_date = '';
      // //let start_time = '';

      // if (
      //   ((category_id == 1 || category_id == 3) && exam_mode_id == 1) ||
      //   (category_id == 1 && exam_mode_id == 2)
      // ) {
      //   //

      //   const start_datetime = new Date(`${start_date} ${start_time}`);

      //   // const [month, day, year] = start_date.split('/');
      //   // const formattedStartDate = `${year}-${month.padStart(2, '0')}-${day.padStart(2, '0')}`;
      //   // const timePart = start_time.split('T')[1];
      //   // const start_datetime = new Date(`${formattedStartDate}T${timePart}`);

      //   //

      //   //

      //   // if (start_datetime < currentDateTime) {
      //   //   start_date = start_datetime.toISOString().split("T")[0];
      //   //   start_time = start_datetime.toTimeString().split(" ")[0];

      //   //   // console.log("CHECKING START DATE AND TIME AFTER COMPARISION WITH CURRENT DATE TIME")
      //   //   // console.log(start_date, start_time)
      //   // } else {
      //   //   start_date = "";
      //   //   start_time = "";
      //   // }

      //   // Adding 5 hours and 30 minutes to start_datetime to convert it to IST
      //   const start_datetime_ist = new Date(
      //     start_datetime.getTime() - 5.5 * 60 * 60 * 1000
      //   );

      //   if (start_datetime_ist < currentDateTime) {
      //     start_date = start_datetime.toISOString().split("T")[0];
      //     start_time = start_datetime.toTimeString().split(" ")[0];

      //     // console.log("CHECKING START DATE AND TIME AFTER COMPARISON WITH CURRENT DATE TIME")
      //     // console.log(start_date, start_time)
      //   } else {
      //     start_date = "";
      //     start_time = "";
      //   }
      // }

      // // console.log(`start_date ${start_date} start_time ${start_time} end_date ${end_date} end_time ${end_time}`)

      // ar.push({
      //   test_series_id: test_series_id,
      //   paper_code: paper_code,
      //   exam_mode_id: exam_mode_id,
      //   Questions: questions,
      //   Marks: marks,
      //   Time: time,
      //   Title: test_title,
      //   PaperStatus: paper_status,
      //   RemainingTime: remaining_time,
      //   languages: langauge,
      //   expire_date: end_date,
      //   expiry_time: end_time,
      //   paid_status: paid_status,
      //   start_date: start_date,
      //   start_time: start_time,
      //   free_status: paid_status_free,
      // });
    }

    //

    // res.json(ar);
    res.json({
      test_series_name: test_series_details.test_series_name,
      ar,
    });
    //
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Internal Server Error" });
  }
};

// exports.TestSeriesDetailsSection = async (req, res) => {
//   try {
//     const test_series_id = req.body[0].test_series_id || "";
//     const email_id = req.body[0].email_id || "";

//     const currentDateTime = new Date();
//     const strtdate = currentDateTime.toISOString().split("T")[0];
//     const strtTime = currentDateTime.toTimeString().split(" ")[0];

//     // 1. Fetch free_test_count first
//     const free_test_count = await TestSeriesPackageTable.find({
//       test_series_id: test_series_id,
//       status: 1,
//     })
//       .sort({ test_order_list: "asc" })
//       .select("paper_code paid_status");

//     if (!free_test_count || free_test_count.length === 0) {
//       return res.status(404).json({ error: "No test data found" });
//     }

//     // Get the paper codes after fetching free_test_count
//     const paper_codes = free_test_count.map(
//       (free_test) => free_test.paper_code
//     );

//     // 2. Fetch paper_statuses, paper_details_map, and marks_map in parallel
//     const [paper_statuses, paper_details_map, marks_map] = await Promise.all([
//       // Fetch all paper statuses for the user in one go
//       PaperStatusTableCgltier2.find({
//         email_id: email_id,
//         paper_code: { $in: paper_codes },
//       }).select("paper_code remaining_time section status"),

//       // Fetch paper details for all paper_codes
//       PaperCodeMasterTableCgltier2.find({
//         paper_code: { $in: paper_codes },
//       })
//         .select(
//           "paper_code exam_mode_id total_time test_title total_questions total_marks langauge start_date start_time"
//         )
//         .then((details) =>
//           details.reduce((map, detail) => {
//             map[detail.paper_code] = detail;
//             return map;
//           }, {})
//         ),

//       // Fetch marks information for all paper_codes
//       mongoose
//         .model("full_test_table_cgltier2")
//         .find({
//           paper_code: { $in: paper_codes },
//         })
//         .select("paper_code marks minus_marking")
//         .then((marks) =>
//           marks.reduce((map, mark) => {
//             map[mark.paper_code] = mark;
//             return map;
//           }, {})
//         ),
//     ]);

//     // 3. Prepare the result array
//     const ar = free_test_count
//       .map((free_test) => {
//         const paper_details = paper_details_map[free_test.paper_code];
//         if (!paper_details) return null;

//         const {
//           exam_mode_id,
//           total_time,
//           test_title,
//           total_questions,
//           total_marks,
//           langauge,
//           start_date,
//           start_time,
//         } = paper_details;

//         let start_date_res = "";
//         let start_time_res = "";

//         if (
//           (start_date > strtdate ||
//             (start_date == strtdate && start_time > strtTime)) &&
//           (exam_mode_id == 1 || exam_mode_id == 2)
//         ) {
//           start_date_res = start_date;
//           start_time_res = start_time;
//         }

//         let paper_status = 2;
//         let remaining_time = "";
//         let resumed_section = "";

//         // 4. Use the status map for faster access
//         const paper_status_entry = paper_statuses.find(
//           (status) => status.paper_code === free_test.paper_code
//         );
//         if (paper_status_entry) {
//           if (paper_status_entry.status === 0) {
//             paper_status = 0;
//             remaining_time = paper_status_entry.remaining_time;
//             resumed_section = paper_status_entry.section;
//           } else {
//             paper_status = 1;
//           }
//         }

//         const marks_entry = marks_map[free_test.paper_code];
//         const positive_mark = marks_entry ? marks_entry.marks : "";
//         const negative_mark = marks_entry ? marks_entry.minus_marking : "";

//         return {
//           test_series_id: test_series_id,
//           paper_code: free_test.paper_code,
//           exam_mode_id: exam_mode_id,
//           Questions: total_questions,
//           Marks: total_marks,
//           Time: total_time,
//           Title: test_title,
//           PaperStatus: paper_status,
//           RemainingTime: remaining_time,
//           languages: langauge,
//           paid_status: free_test.paid_status,
//           resumed_section: resumed_section,
//           positive_mark: positive_mark,
//           negative_mark: negative_mark,
//           start_date: start_date_res,
//           start_time: start_time_res,
//         };
//       })
//       .filter(Boolean); // Filter out null results

//     res.json(ar);
//   } catch (error) {
//     console.error(error);
//     res.status(500).json({ error: "Internal Server Error" });
//   }
// };

exports.TestSeriesDetailsSection = async (req, res) => {
  try {
    const { test_series_id, email_id } = req.body[0] || {};

    console.log("REQUEST TEST_SERIES_DETAILS_SECTION", req.body);
    const currentDateTime = new Date();
    const strtdate = currentDateTime.toISOString().split("T")[0]; // Get the current date in 'YYYY-MM-DD' format
    const strtTime = currentDateTime.toTimeString().split(" ")[0]; // Get current time

    // Fetch all active tests in the test series
    const free_test_count = await mongoose
      .model("test_series_package_table")
      .find({ test_series_id: test_series_id, status: 1 })
      .sort({ test_order_list: "asc" })
      .select("paper_code paid_status");

    if (!free_test_count || free_test_count.length === 0) {
      return res.status(404).json({ error: "No test data found" });
    }

    //

    const paper_codes = free_test_count.map((test) => test.paper_code);

    // Fetch all relevant data in parallel
    const [paperDetails, paperStatuses, marksData] = await Promise.all([
      // Fetch paper details for all paper codes
      mongoose
        .model("paper_code_master_table_cgltier2")
        .find({ paper_code: { $in: paper_codes } })
        .select(
          "paper_code exam_mode_id total_time test_title total_questions total_marks langauge start_date start_time"
        ),

      // Fetch paper statuses for all paper codes and the given user
      mongoose
        .model("paper_status_table_cgltier2")
        .find({ email_id: email_id, paper_code: { $in: paper_codes } })
        .select("paper_code remaining_time section status"),

      // Fetch marks data for all paper codes
      mongoose
        .model("full_test_table_cgltier2")
        .find({ paper_code: { $in: paper_codes } })
        .select("paper_code marks minus_marking"),
    ]);

    //

    // Create a lookup for paper statuses and marks
    const paperStatusMap = paperStatuses.reduce((map, status) => {
      //
      //
      map[status.paper_code] = status;
      //
      return map;
    }, {});

    //

    const marksMap = marksData.reduce((map, mark) => {
      map[mark.paper_code] = mark;
      //
      return map;
    }, {});

    const result = free_test_count.map((free_test) => {
      const paper_code = free_test.paper_code;
      const paid_status_free = free_test.paid_status;

      // Find corresponding paper details
      const paper_details = paperDetails.find(
        (details) => details.paper_code === paper_code
      );
      if (!paper_details) return null;

      const {
        exam_mode_id,
        total_time: time,
        test_title: title,
        total_questions: questions,
        total_marks: marks,
        langauge: language,
        start_date,
        start_time,
      } = paper_details;

      // Determine if test has started
      let start_date_res = "";
      let start_time_res = "";

      if (
        start_date > strtdate ||
        (start_date === strtdate && start_time > strtTime)
      ) {
        start_date_res = start_date;
        start_time_res = start_time;
      }

      // Get paper status if available
      const paper_status_entry = paperStatusMap[paper_code];
      let paper_status = 2; // Default to not started
      let remaining_time = "";
      let resumed_section = "";

      if (paper_status_entry) {
        if (paper_status_entry.status === 0) {
          // In progress
          paper_status = 0;
          remaining_time = paper_status_entry.remaining_time;
          resumed_section = paper_status_entry.section;
        } else if (paper_status_entry.status === 1) {
          // Completed
          paper_status = 1;
        }
      }

      // Get marks data if available
      const marks_entry = marksMap[paper_code];
      const positive_mark = marks_entry ? marks_entry.marks : "";
      const negative_mark = marks_entry ? marks_entry.minus_marking : "";

      return {
        test_series_id,
        paper_code,
        exam_mode_id,
        Questions: questions,
        Marks: marks,
        Time: time,
        Title: title,
        PaperStatus: paper_status,
        RemainingTime: remaining_time,
        languages: language,
        paid_status: paid_status_free,
        resumed_section: resumed_section,
        positive_mark: positive_mark,
        negative_mark: negative_mark,
        start_date: start_date_res,
        start_time: start_time_res,
      };
    });

    console.log("RESPONSE TEST_SERIES_DETAILS_SECTION", result);
    // Filter out any null results and return the data
    res.json(result.filter(Boolean));
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Internal Server Error" });
  }
};

exports.TestSeriesDetailsSectionTest = async (req, res) => {
  try {
    // const test_series_id = req.query.test_series_id || "";
    // const email_id = req.query.email_id || "";

    //
    const { email_id, test_series_id } = req.body[0] || {};

    const buy_details = await ProductBuy.findOne({
      email_id: email_id,
      status: "SUCCESS",
    });

    let paid_status = 2;

    if (buy_details) {
      paid_status = 1;
    }

    const free_test_count = await TestSeriesPackageTable.find({
      test_series_id: test_series_id,
      status: 0,
    }).sort({ test_order_list: "asc" });

    const ar = [];

    for (const free_test of free_test_count) {
      const paper_code = free_test.paper_code;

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
        } = paper_details;

        let paper_status = 2;
        let remaining_time = "";
        let resumed_section = "";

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

        const marks_query = await FullTestTableCgltier2.findOne(
          { paper_code: paper_code },
          "marks minus_marking"
        );

        const positive_mark = marks_query ? marks_query.marks : "3";
        const negative_mark = marks_query ? marks_query.minus_marking : "1";

        ar.push({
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
        });
      }
    }

    res.json(ar);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Internal Server Error" });
  }
};

exports.Breadcrump = async (req, res) => {
  //

  try {
    const tier_id = req.body.tier_id || "";

    const post_tier_name = await ExamPostTierTable.findOne({
      id: tier_id,
      status: 1,
    });

    if (post_tier_name) {
      //
      const exam_id = post_tier_name.exam_id;
      //
      const post_tier_name_value = post_tier_name.post_tier_name;

      const response = res.json([
        { ExamId: exam_id, PostTierId: post_tier_name_value },
      ]);
      //
    } else {
      res.json([]);
    }
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Internal Server Error" });
  }
};

exports.testDetails = async (req, res) => {
  try {
    const exam_post_tier_id = req.query.exam_post_tier_id || "";

    const exam_mode_ar = [1, 2, 3, 4, 5];
    const counts = {};

    for (const exam_mode of exam_mode_ar) {
      const testQuery = await TestSeriesName.find({
        post_tier_id: exam_post_tier_id,
        test_type_id: exam_mode,
        status: 1,
      });

      const testSeriesIds = testQuery.map((row) => row.id);

      const count = await TestSeriesPackageTable.countDocuments({
        test_series_id: { $in: testSeriesIds },
        exam_mode_id: exam_mode,
        status: 1,
      });

      if (exam_mode === 1) {
        counts["FullTest"] = count;
      } else if (exam_mode === 2) {
        counts["SectionalTest"] = count;
      } else if (exam_mode === 3) {
        counts["ChapterTest"] = count;
      } else if (exam_mode === 4) {
        counts["PreviousTest"] = count;
      } else if (exam_mode === 5) {
        counts["PreviousNewPatternTest"] = count;
      }
    }

    res.json(counts);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Internal Server Error" });
  }
};

exports.TestSeriesDetailsTest = async (req, res) => {
  try {
    const test_series_id = req.query.test_series_id || "";
    const email_id = req.query.email_id || "";
    //

    const free_test_count = await TestSeriesPackageTable.find({
      test_series_id: test_series_id,
      status: 1,
    });

    const ar = [];
    for (const free_test of free_test_count) {
      const paper_code = free_test.paper_code;
      let paid_status = free_test.paid_status;

      if (paid_status === 1) {
        const buy_details = await TestSeriesPackageTable.find({
          email_id: email_id,
          status: "SUCCESS",
        });

        if (buy_details !== null) {
          paid_status = 1;
        } else {
          paid_status = 2;
        }
      }

      const paper_details = await PaperCodeMasterTable.findOne({
        paper_code: paper_code,
      });

      if (paper_details !== null) {
        const exam_mode_id = paper_details.exam_mode_id;

        let table;
        if (exam_mode_id === 1) {
          table = "full_test_table";
        } else if (exam_mode_id === 2) {
          table = "subject_test_table";
        } else if (exam_mode_id === 3) {
          table = "chapter_test_table";
        } else {
          table = "previous_test_table";
        }

        const table_check_query = await mongoose.connection.db
          .collection(table)
          .findOne({ paper_code: paper_code });

        if (table_check_query !== null) {
          const time = paper_details.time;
          const title = paper_details.test_title;
          const questions = paper_details.questions;
          const marks = paper_details.marks;
          const language = paper_details.langauge;
          const expiry_date = paper_details.end_date || "";
          const end_time = paper_details.end_time || "";

          const resume_data = await PaperStatusTable.findOne({
            test_series_id: test_series_id,
            email_id: email_id,
            paper_code: paper_code,
          });

          let paper_status;
          let remaining_time;
          if (resume_data !== null) {
            if (resume_data.status === 1) {
              paper_status = 1;
              remaining_time = resume_data.remaining_time;
            } else {
              paper_status = 0;
              remaining_time = resume_data.remaining_time;
            }
          } else {
            paper_status = 2;
            remaining_time = "";
          }

          ar.push({
            test_series_id: test_series_id,
            paper_code: paper_code,
            exam_mode_id: exam_mode_id,
            Questions: questions,
            Marks: marks,
            Time: time,
            Title: title,
            PaperStatus: paper_status,
            RemainingTime: remaining_time,
            languages: language,
            expire_date: expiry_date,
            expiry_time: end_time,
            paid_status: paid_status,
          });
        }
      }
    }

    res.json(ar);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Internal Server Error" });
  }
};

exports.testSeriesAccess = async (req, res) => {
  try {
    //
    // const email_id = req.query.email_id || "";
    const { email_id } = req.body[0] || {};

    exam_id = parseInt(req.body[0].exam_id || {});
    tier_id = parseInt(req.body[0].tier_id || {});
    post_id = parseInt(req.body[0].post_id || {});
    exam_mode_id = parseInt(req.body[0].exam_mode_id || {});
    //
    //

    // const productIdString = String(product_id);
    //

    //
    // const parsed_test_series_id = parseInt(test_series_id, 10);

    const echeck_user_count = await ProductBuy.find(
      {
        email_id: email_id,

        // product_id: 42,

        status: { $in: ["SUCCESS", "PAID"] },
      },
      {
        product_id: 1,
        _id: 0,
      }
    );

    if (!echeck_user_count || echeck_user_count.length === 0) {
      return res.status(200).json({ user_status: 0 });
    }

    const validProducts = echeck_user_count.filter((product) => {
      const productId = parseInt(product.product_id, 10);
      return !isNaN(productId); // Only include valid product IDs
    });

    if (validProducts.length === 0) {
      return res.status(200).json({ user_status: 0 });
    }

    // const purchaseProductId = echeck_user_count
    //   .flat()
    //   .map((product) => parseInt(product.product_id, 10));
    // Filter and parse valid numeric product IDs
    const purchaseProductId = echeck_user_count
      .map((product) => parseInt(product.product_id, 10))
      .filter((productId) => !isNaN(productId));

    const matchingProducts = await DummyProduct.findOne({
      id: { $in: purchaseProductId },
      exam_id: { $in: [exam_id] },
      exam_post_id: { $in: [post_id] },
      exam_post_tier_id: { $in: [tier_id] },
      exam_mode_id: { $in: [exam_mode_id] },
    });

    if (matchingProducts) {
      return res.status(200).json({ user_status: 1 });
    } else {
      return res.status(200).json({ user_status: 0 });
    }
  } catch (error) {
    res.status(500).json({ error: "Internal Server Error" });
  }
};

// let product_id_int = parseInt(productId);

//

//
// const paper_count = await PaperCodeMasterTable.countDocuments({
//   test_series_id: { $in: test_series_ids },
// });
// if (test_series_ids.length >= 1) {
//   user_status = 1;
// } else {
//   user_status = 0;
// }

//     if (echeck_user_count >= 1) {
//       const parseProduct_id = parseInt(product_id, 10);
//       //

//       // const product_Details = await Product.find({ id: parseProduct_id });
//       //

//       const product_Details = await DummyProduct.find({ id: parseProduct_id });

//       const {
//         exam_id: product_exam_id,
//         exam_post_id: product_exam_post_id,
//         exam_post_tier_id: product_exam_post_tier_id,
//         exam_mode_id: product_exam_mode_id,
//       } = product_Details[0];

//       //

//       const examIdMatch = product_exam_id.includes(exam_id);
//       const postIdMatch = product_exam_post_id.includes(post_id);
//       const tierIdMatch = product_exam_post_tier_id.includes(tier_id);
//       const examModeIdMatch = product_exam_mode_id.includes(exam_mode_id);

//       if (examIdMatch && postIdMatch && tierIdMatch && examModeIdMatch) {
//         user_status = 1;
//       } else {
//         user_status = 0;
//       }

//       res.status(200).json({ user_status });

//       //
//     }
//   } catch (error) {
//     console.error(error);
//     res.status(500).json({ error: "Internal Server Error" });
//   }
// };

// exports.testSeriesAccessCglTier2 = async (req, res) => {
//   try {
//     const email_id = req.body[0].email_id || "";
//     //
//     const check_user_count = await ProductBuy.countDocuments({
//       email_id: email_id,
//       status: { $in: ["SUCCESS", "PAID"] },
//     });

//     let user_status = 0;

//     if (check_user_count === 0) {
//       return res.status(200).json({ user_status });
//     }

//     res.json([{ cgl_access: cgl_access }]);
//   } catch (error) {
//     console.error(error);
//     res.status(500).json({ error: "Internal Server Error" });
//   }
// };

exports.MegaMockChallenge = async (req, res) => {
  try {
    const email_id = req.query.email_id || "";
    const ldate = new Date();
    const latestTime = ldate.toLocaleTimeString("en-US", {
      hour12: false,
      hour: "2-digit",
      minute: "2-digit",
    });

    const check_student = await StudentRegister.findOne({ email_id: email_id });
    const registered_std = check_student ? "1" : "0";

    const live_test = await PaperCodeMasterTable.findOne({
      test_type: "live",
      start_date: { $lte: ldate },
      start_time: { $lte: latestTime },
      end_date: { $gte: ldate },
    });

    let upcoming_test = [];
    if (!live_test) {
      upcoming_test = await PaperCodeMasterTable.find({
        test_type: "live",
        start_date: { $gt: ldate },
      })
        .sort({ start_date: 1 })
        .limit(10);
    }

    const upcoming_ar = [];
    for (const upcoming of upcoming_test) {
      const {
        paper_code,
        test_title,
        start_date,
        start_time,
        exam_mode_id,
      } = upcoming;

      const test_series_data = await TestSeriesPackageTable.findOne({
        exam_mode_id: exam_mode_id,
        paper_code: paper_code,
      });

      const registered_user = await RegisteredUser.findOne({
        email_id: email_id,
        paper_code: paper_code,
      });

      const attempt_count = await LiveTestCountMasterTable.findOne({
        paper_code: paper_code,
      });

      upcoming_ar.push({
        paper_code: paper_code,
        start_date: start_date,
        start_time: start_time,
        test_series_id: test_series_data ? test_series_data.test_series_id : "",
        exam_mode_id: exam_mode_id,
        test_title: test_title,
        registered_std: registered_std,
        registered_user: registered_user ? "1" : "0",
        attempt: attempt_count ? attempt_count.attempt : "0",
      });
    }

    const attempted_test = await PaperCodeMasterTable.find({
      test_type: "live",
    }).distinct("paper_code");
    const attempted_ar = [];
    for (const attempted of attempted_test) {
      const check_user = await RegisteredUser.findOne({
        email_id: email_id,
        paper_code: attempted,
      });

      const attempt_count = await LiveTestCountMasterTable.findOne({
        paper_code: attempted,
      });

      const test_series_data = await PaperCodeMasterTable.findOne({
        exam_mode_id: exam_mode_id,
        paper_code: attempted,
      });

      if (check_user && test_series_data) {
        const attempted_data = await PaperStatusTable.findOne({
          exam_mode_id: test_series_data.exam_mode_id,
          paper_code: attempted,
          status: 1,
          email_id: email_id,
        });

        if (attempted_data) {
          attempted_ar.push({
            paper_code: attempted,
            test_title: test_series_data.test_title,
            attempted_date: attempted_data.ts,
            test_series_id: attempted_data.test_series_id,
            exam_mode_id: test_series_data.exam_mode_id,
            registered_std: registered_std,
            registered_user: "1",
            attempt: attempt_count ? attempt_count.attempt : "0",
          });
        }
      }
    }

    const exp_test = await PaperCodeMasterTable.find({
      test_type: "live",
      end_date: { $lt: ldate },
    }).distinct("paper_code");
    const exp_ar = [];
    for (const exp of exp_test) {
      const check_user = await RegisteredUser.findOne({
        email_id: email_id,
        paper_code: exp,
      });

      const attempt_count = await LiveTestCountMasterTable.findOne({
        paper_code: exp,
      });

      const test_series_data = await PaperCodeMasterTable.findOne({
        exam_mode_id: exam_mode_id,
        paper_code: exp,
      });

      if (check_user && test_series_data) {
        exp_ar.push({
          paper_code: exp,
          test_title: test_series_data.test_title,
          expiry_date: test_series_data.end_date,
          expiry_time: test_series_data.end_time,
          registered_std: registered_std,
          registered_user: "1",
          attempt: attempt_count ? attempt_count.attempt : "0",
        });
      }
    }

    const check_live_test = await PaperCodeMasterTable.findOne({
      test_type: "live",
      start_date: ldate,
    });

    let live_ar = [];
    if (!check_live_test) {
      const live = await PaperCodeMasterTable.findOne({
        test_type: "live",
        start_date: { $lt: ldate },
        end_date: ldate,
        end_time: { $gte: latestTime },
      });

      if (!live) {
        const nolive = await PaperCodeMasterTable.findOne({
          test_type: "live",
          start_date: { $gt: ldate },
        });

        if (nolive) {
          const {
            paper_code,
            questions,
            time,
            test_title,
            marks,
            exam_mode_id,
            start_date,
            start_time,
            end_date,
            end_time,
          } = nolive;

          const test_series_data = await TestSeriesPackageTable.findOne({
            exam_mode_id: exam_mode_id,
            paper_code: paper_code,
          });

          const check_user = await RegisteredUser.findOne({
            email_id: email_id,
            paper_code: paper_code,
          });

          const attempt_count = await LiveTestCountMasterTable.findOne({
            paper_code: paper_code,
          });

          const date1 = new Date(ldate);
          const date2 = new Date(start_date);
          const date3 = new Date(end_date);

          let left_days, hr, min, sec;
          if (date2 > date1) {
            const diff = date2 - date1;
            left_days = Math.floor(diff / (1000 * 60 * 60 * 24)) + " Days";
            hr = "";
            min = "";
            sec = "";
          } else if (
            date2 < date1 &&
            ((date3.getTime() === date1.getTime() && latestTime <= end_time) ||
              date3 > date1)
          ) {
            left_days = "live";
            hr = "";
            min = "";
            sec = "";
          } else if (
            date2.getTime() === date1.getTime() &&
            latestTime <= start_time
          ) {
            left_days = "24";
            const st_expl = start_time.split(":");
            const sthr = parseInt(st_expl[0]) * 3600;
            const stmin = parseInt(st_expl[1]) * 60;
            const total_start_time_in_sec = sthr + stmin;
            const lt_expl = latestTime.split(":");
            const lthr = parseInt(lt_expl[0]) * 3600;
            const ltmin = parseInt(lt_expl[1]) * 60;
            const total_latest_time_in_sec = lthr + ltmin;
            const remaining_sec =
              total_start_time_in_sec - total_latest_time_in_sec;
            hr = (remaining_sec / 3600).toString().padStart(2, "0");
            min = ((remaining_sec / 60) % 60).toString().padStart(2, "0");
            sec = "60";
          } else if (
            date2.getTime() === date1.getTime() &&
            latestTime >= start_time
          ) {
            left_days = "live";
            hr = "";
            min = "";
            sec = "";
          } else if (date3 >= date1 && latestTime >= start_time) {
            left_days = "live";
            hr = "";
            min = "";
            sec = "";
          } else {
            left_days = "expire";
            hr = "";
            min = "";
            sec = "";
          }

          live_ar.push({
            test_title: test_title,
            paper_code: paper_code,
            start_date: start_date,
            start_time: start_time,
            expiry_date: end_date,
            expiry_time: end_time,
            TotalQuestions: questions,
            TotalTime: time,
            TotalMarks: marks,
            test_series_id: test_series_data
              ? test_series_data.test_series_id
              : "",
            exam_mode_id: exam_mode_id,
            paperStatus: 2,
            left_days: left_days,
            hours: hr,
            minutes: min,
            seconds: sec,
            registered_std: registered_std,
            registered_user: check_user ? "1" : "0",
            attempt: attempt_count ? attempt_count.attempt : "0",
          });
        }
      }
    } else {
      const live = await PaperCodeMasterTable.findOne({
        test_type: "live",
        start_date: ldate,
        start_time: { $lte: latestTime },
        end_date: { $gte: ldate },
      });

      if (!live) {
        const live = await PaperCodeMasterTable.findOne({
          test_type: "live",
          start_date: ldate,
          start_time: { $gte: latestTime },
        });

        if (!live) {
          const nolive = await PaperCodeMasterTable.findOne({
            test_type: "live",
            start_date: { $gt: ldate },
          });

          if (nolive) {
            const {
              paper_code,
              questions,
              time,
              test_title,
              marks,
              exam_mode_id,
              start_date,
              start_time,
              end_date,
              end_time,
            } = nolive;

            const test_series_data = await TestSeriesPackageTable.findOne({
              exam_mode_id: exam_mode_id,
              paper_code: paper_code,
            });

            const check_user = await RegisteredUser.findOne({
              email_id: email_id,
              paper_code: paper_code,
            });

            const attempt_count = await LiveTestCountMasterTable.findOne({
              paper_code: paper_code,
            });

            const date1 = new Date(ldate);
            const date2 = new Date(start_date);
            const date3 = new Date(end_date);

            let left_days, hr, min, sec;
            if (date2 > date1) {
              const diff = date2 - date1;
              left_days = Math.floor(diff / (1000 * 60 * 60 * 24)) + " Days";
              hr = "";
              min = "";
              sec = "";
            } else if (
              date2 < date1 &&
              ((date3.getTime() === date1.getTime() &&
                latestTime <= end_time) ||
                date3 > date1)
            ) {
              left_days = "live";
              hr = "";
              min = "";
              sec = "";
            } else if (
              date2.getTime() === date1.getTime() &&
              latestTime <= start_time
            ) {
              left_days = "24";
              const st_expl = start_time.split(":");
              const sthr = parseInt(st_expl[0]) * 3600;
              const stmin = parseInt(st_expl[1]) * 60;
              const total_start_time_in_sec = sthr + stmin;
              const lt_expl = latestTime.split(":");
              const lthr = parseInt(lt_expl[0]) * 3600;
              const ltmin = parseInt(lt_expl[1]) * 60;
              const total_latest_time_in_sec = lthr + ltmin;
              const remaining_sec =
                total_start_time_in_sec - total_latest_time_in_sec;
              hr = (remaining_sec / 3600).toString().padStart(2, "0");
              min = ((remaining_sec / 60) % 60).toString().padStart(2, "0");
              sec = "60";
            } else if (
              date2.getTime() === date1.getTime() &&
              latestTime >= start_time
            ) {
              left_days = "live";
              hr = "";
              min = "";
              sec = "";
            } else if (date3 >= date1 && latestTime >= start_time) {
              left_days = "live";
              hr = "";
              min = "";
              sec = "";
            } else {
              left_days = "expire";
              hr = "";
              min = "";
              sec = "";
            }

            live_ar.push({
              test_title: test_title,
              paper_code: paper_code,
              start_date: start_date,
              start_time: start_time,
              expiry_date: end_date,
              expiry_time: end_time,
              TotalQuestions: questions,
              TotalTime: time,
              TotalMarks: marks,
              test_series_id: test_series_data
                ? test_series_data.test_series_id
                : "",
              exam_mode_id: exam_mode_id,
              paperStatus: 2,
              left_days: left_days,
              hours: hr,
              minutes: min,
              seconds: sec,
              registered_std: registered_std,
              registered_user: check_user ? "1" : "0",
              attempt: attempt_count ? attempt_count.attempt : "0",
            });
          }
        }
      }
    }

    const match = {
      LiveTests: live_ar,
      UpcomingTests: upcoming_ar,
      ExpiredTests: exp_ar,
      AttemptedTests: attempted_ar,
    };

    res.json(match);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Internal server error" });
  }
};

exports.MegaMockChallengeTest = async (req, res) => {
  try {
    const emailId = req.query.email_id || "";

    // Set the Asia/Kolkata timezone
    moment.tz.setDefault("Asia/Kolkata");
    const currentDateTime = moment();

    // Check if the student is registered
    const checkStudent = await StudentRegister.findOne({ email_id: emailId });
    const registeredStd = checkStudent ? "1" : "0";

    // Fetch the logo_exam data (assuming it's a single document)
    const logoExam = await ExamMasterTable.findOne({ id: 1 });
    const examLogo = logoExam ? logoExam.logo : "";

    const liveTests = [];
    const upcomingTests = [];
    const expiredTests = [];
    const attemptedTests = [];

    // Fetch live tests
    const liveTestCursor = PaperCodeMasterTable.find({ test_type: "live" });
    await liveTestCursor.forEach(async (test) => {
      const {
        paper_code,
        exam_mode_id,
        start_date,
        start_time,
        end_date,
        end_time,
        questions,
        time,
        marks,
        test_title,
      } = test;

      // Check if the user is registered for this test
      const checkUser = await RegisteredUser.findOne({
        email_id: emailId,
        paper_code: paper_code,
      });
      const registeredUser = checkUser ? "1" : "0";

      // Get the attempt count
      const attemptCount = await LiveTestCountMasterTable.findOne({
        paper_code: paper_code,
      });
      const attempt = attemptCount ? attemptCount.attempt : "0";

      if (
        start_date.isSame(currentDateTime, "day") &&
        start_time <= currentDateTime.format("HH:mm:ss") &&
        end_time >= currentDateTime.format("HH:mm:ss")
      ) {
        // Test is live
        const testSeriesData = await TestSeriesPackageTable.findOne({
          exam_mode_id: exam_mode_id,
          paper_code: paper_code,
        });

        const attemptedData = await PaperStatusTable.findOne({
          exam_mode_id: exam_mode_id,
          paper_code: paper_code,
          email_id: emailId,
        });

        const tStatus = attemptedData ? attemptedData.status : 2;

        if (tStatus !== 1) {
          liveTests.push({
            test_title: test_title,
            paper_code: paper_code,
            start_date: start_date,
            start_time: start_time,
            expiry_date: end_date,
            expiry_time: end_time,
            TotalQuestions: questions,
            TotalTime: time,
            TotalMarks: marks,
            test_series_id: testSeriesData ? testSeriesData.test_series_id : "",
            exam_mode_id: exam_mode_id,
            paperStatus: tStatus,
            left_days: "live",
            hours: "",
            minutes: "",
            seconds: "",
            exam_logo: examLogo,
            registered_std: registeredStd,
            registered_user: registeredUser,
            attempt: attempt,
            TotalRegistered: regCount,
          });
        }
      }
      // Check other conditions and populate upcomingTests, expiredTests, and attemptedTests arrays accordingly.
    });

    // Construct the response JSON
    const response = {
      registered_std: registeredStd,
      LiveTests: liveTests,
      UpcomingTests: upcomingTests,
      ExpiredTests: expiredTests,
      AttemptedTests: attemptedTests,
    };

    res.json(response);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Internal Server Error" });
  }
};

// exports.testMarkDetails = async (req, res) => {
//   try {
//     //
//     // const paperCode = req.body.paper_code || "";
//     let paperCode = req.body.paper_code || "";
//     paperCode = paperCode.trim();
//     //

//     const aggregationPipeline = [
//       {
//         $addFields: {
//           lowerPaperCode: { $toLower: "$paper_code" },
//         },
//       },
//       {
//         $match: {
//           lowerPaperCode: paperCode.toLowerCase(),
//         },
//       },
//       {
//         $project: {
//           lowerPaperCode: 0,
//         },
//       },
//     ];

//     // Fetch data from MongoDB based on the paper_code
//     // const paperCodeDetails = await PaperCodeMasterTable
//     //   .findOne

//     //   // paper_code: { $regex: `^${paperCode}$`, $options: "i" },
//     //   // paper_code: { $regex: paperCode, $options: "i" },
//     //   ();
//     //
//     const paperCodeDetails = await PaperCodeMasterTable.aggregate(
//       aggregationPipeline
//     );
//

//     if (!paperCodeDetails) {
//       res.status(404).json({ error: "Paper code not found" });
//       return;
//     }

//     const {
//       exam_mode_id,
//       questions,
//       time,
//       marks,
//       test_title,
//     } = paperCodeDetails[0];

//     let match = [];

//     let table;

//     switch (exam_mode_id) {
//       case 1:
//         table = "full_test_table";
//         break;
//       case 2:
//         table = "subject_test_table";
//         break;
//       case 3:
//         table = "chapter_test_table";
//         break;
//       case 4:
//         table = "previous_test_table";
//         break;
//       default:
//         table = "";
//         break;
//     }

//     //

//     if (!table) {
//       res.status(500).json({ error: "Invalid exam mode ID" });
//       return;
//     }

//     const singleMarksAggregationPipeline = [
//       {
//         $addFields: {
//           lowerPaperCode: { $toLower: "$paper_code" },
//         },
//       },
//       {
//         $match: {
//           lowerPaperCode: paperCode.toLowerCase(),
//         },
//       },
//       {
//         $project: {
//           lowerPaperCode: 0,
//         },
//       },
//     ];

//

//     const paperCodeSingleMarksDetails = await mongoose
//       .model(table)
//       .aggregate(singleMarksAggregationPipeline);

//     // Fetch data from the appropriate table
//     // const paperCodeSingleMarksDetails = await mongoose
//     //   .model(table)
//     //   // .findOne({ paper_code: { $regex: paperCode, $options: "i" } });
//     //   .findOne({ paper_code: paperCode });
//

//     if (!paperCodeSingleMarksDetails) {
//       res.status(404).json({ error: "Paper code details not found" });
//       return;
//     }

//     const {
//       marks: singleMarks,
//       minus_marking: minusMarking,
//     } = paperCodeSingleMarksDetails[0];

//     match.push({
//       title: test_title,
//       questions,
//       time,
//       total_marks: marks,
//       marks: singleMarks,
//       minus_marking: minusMarking,
//     });

//     res.json(match);
//
//   } catch (error) {
//     console.error(error);
//     res.status(500).json({ error: "Internal Server Error" });
//   }
// };

// exports.testMarkDetails = async (req, res) => {
//   try {
//     //
//     // const paperCode = req.body.paper_code || "";
//     let paperCode = req.body.paper_code || "";
//     paperCode = paperCode.trim();
//     //
//     let exam_mode_id;
//     let questions;
//     let time;
//     let marks;
//     let test_title;
//     let match = [];

//     let table;

//     const paperCodeDetails = await PaperCodeMasterTable.findOne({paper_code: paperCode});

//     if(!paperCodeDetails){
//       const paperCodeDetails2 = await PaperCodeMasterTableCgltier2.findOne({paper_code: paperCode});
//       if(!paperCodeDetails2){
//         return res.status(200).json({status: "Fail", message: "Invalid Paper Code", match: []});
//       }
//       {exam_mode_id, total_questions: questions, total_time: time, total_marks: marks, test_title } = paperCodeDetails2;

//       switch (exam_mode_id) {
//         case 1:
//           table = "full_test_table";
//           break;
//         case 2:
//           table = "subject_test_table";
//           break;
//         case 3:
//           table = "chapter_test_table";
//           break;
//         case 4:
//           table = "previous_test_table";
//           break;
//         default:
//           table = "";
//           break;
//       }
//     } else {
//            {
//       exam_mode_id,
//       questions,
//       time,
//       marks,
//       test_title,
//     } = paperCodeDetails;

//     switch (exam_mode_id) {
//       case 1:
//         table = "full_test_table_cgltier2";
//         break;
//       case 2:
//         table = "subject_test_table";
//         break;
//       case 3:
//         table = "chapter_test_table";
//         break;
//       case 4:
//         table = "previous_test_table";
//         break;
//       case 4:
//         table = "previous_test_table_cgltier2";
//         break;
//       default:
//         table = "";
//         break;
//     }
//     }

//     const paperCodeSingleMarksDetails = await mongoose
//     .model(table).findOne({ paper_code: paperCode})

//     if (!table) {
//       res.status(200).json({ status: "Fail", error: "Invalid exam mode ID" , message: "Invalid exam mode ID" });
//       return;
//     }

//     const {
//       marks: singleMarks,
//       minus_marking: minusMarking,
//     } = paperCodeSingleMarksDetails;

//     // const aggregationPipeline = [
//     //   {
//     //     $addFields: {
//     //       lowerPaperCode: { $toLower: "$paper_code" },
//     //     },
//     //   },
//     //   {
//     //     $match: {
//     //       lowerPaperCode: paperCode.toLowerCase(),
//     //     },
//     //   },
//     //   {
//     //     $project: {
//     //       lowerPaperCode: 0,
//     //     },
//     //   },
//     // ];

//     // Fetch data from MongoDB based on the paper_code
//     // const paperCodeDetails = await PaperCodeMasterTable
//     //   .findOne

//     //   // paper_code: { $regex: `^${paperCode}$`, $options: "i" },
//     //   // paper_code: { $regex: paperCode, $options: "i" },
//     //   ();
//     //
//     // const paperCodeDetails = await PaperCodeMasterTable.aggregate(
//     //   aggregationPipeline
//     // );
//     //

//     // if (!paperCodeDetails) {
//     //   res.status(404).json({ error: "Paper code not found" });
//     //   return;
//     // }

//     // const {
//     //   exam_mode_id,
//     //   questions,
//     //   time,
//     //   marks,
//     //   test_title,
//     // } = paperCodeDetails[0];

//     //

//     // if (!table) {
//     //   res.status(500).json({ error: "Invalid exam mode ID" });
//     //   return;
//     // }

//     // const singleMarksAggregationPipeline = [
//     //   {
//     //     $addFields: {
//     //       lowerPaperCode: { $toLower: "$paper_code" },
//     //     },
//     //   },
//     //   {
//     //     $match: {
//     //       lowerPaperCode: paperCode.toLowerCase(),
//     //     },
//     //   },
//     //   {
//     //     $project: {
//     //       lowerPaperCode: 0,
//     //     },
//     //   },
//     // ];

//     //

//     // const paperCodeSingleMarksDetails = await mongoose
//     //   .model(table)
//     //   .aggregate(singleMarksAggregationPipeline);

//     // Fetch data from the appropriate table
//     // const paperCodeSingleMarksDetails = await mongoose
//     //   .model(table)
//     //   // .findOne({ paper_code: { $regex: paperCode, $options: "i" } });
//     //   .findOne({ paper_code: paperCode });
//     //

//     // if (!paperCodeSingleMarksDetails) {
//     //   res.status(404).json({ error: "Paper code details not found" });
//     //   return;
//     // }

//     // const {
//     //   marks: singleMarks,
//     //   minus_marking: minusMarking,
//     // } = paperCodeSingleMarksDetails[0];

//     match.push({
//       title: test_title,
//       questions,
//       time,
//       total_marks: marks,
//       marks: singleMarks,
//       minus_marking: minusMarking,
//     });

//     res.json(match);
//
//   } catch (error) {
//     console.error(error);
//     res.status(500).json({ error: "Internal Server Error" });
//   }
// };

exports.testMarkDetails = async (req, res) => {
  try {
    let paperCode = (req.body.paper_code || "").trim();
    let match = [];
    let table;

    // Try to find paper code details in the first table
    let paperCodeDetails = await PaperCodeMasterTable.findOne({
      paper_code: paperCode,
    });

    // If not found, check in the second table
    if (!paperCodeDetails) {
      paperCodeDetails = await PaperCodeMasterTableCgltier2.findOne({
        paper_code: paperCode,
      });

      if (!paperCodeDetails) {
        return res
          .status(200)
          .json({ status: "Fail", message: "Invalid Paper Code", match: [] });
      }

      // Determine table based on exam_mode_id
      var {
        exam_mode_id,
        total_questions: questions,
        total_time: time,
        total_marks: marks,
        test_title,
      } = paperCodeDetails;
      table = getTableForExamMode(exam_mode_id, true);
    } else {
      var {
        exam_mode_id,
        total_questions: questions,
        total_time: time,
        total_marks: marks,
        test_title,
      } = paperCodeDetails;
      table = getTableForExamMode(exam_mode_id, false);
    }

    if (!table) {
      return res.status(200).json({
        status: "Fail",
        error: "Invalid exam mode ID",
        message: "Invalid exam mode ID",
      });
    }

    const paperCodeSingleMarksDetails = await mongoose
      .model(table)
      .findOne({ paper_code: paperCode });

    if (!paperCodeSingleMarksDetails) {
      return res
        .status(404)
        .json({ status: "Fail", message: "Paper code details not found" });
    }

    const {
      marks: singleMarks,
      minus_marking: minusMarking,
    } = paperCodeSingleMarksDetails;

    match.push({
      title: test_title,
      questions,
      time,
      total_marks: marks,
      marks: singleMarks,
      minus_marking: minusMarking,
    });

    res.json(match);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Internal Server Error" });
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

exports.testMarkDetailsSection = async (req, res) => {
  try {
    //
    // const paperCode = req.query.paper_code || "";
    const paperCode = req.body[0].paper_code;

    // Fetch data from MongoDB based on the paper_code
    // const paperCodeDetails = await PaperCodeMasterTableCgltier2.findOne({
    //   paper_code: { $regex: paperCode, $options: "i" },
    // });
    const paperCodeDetails = await PaperCodeMasterTableCgltier2.findOne({
      // paper_code: { $regex: paperCode, $options: "i" },
      paper_code: paperCode,
    });

    if (!paperCodeDetails) {
      res.status(404).json({ error: "Paper code not found" });
      return;
    }

    const {
      total_questions: questions,
      total_time: time,
      total_marks: totalMarks,
      exam_mode_id,
      test_title,
    } = paperCodeDetails;

    let table;

    if (exam_mode_id === 1) {
      table = "full_test_table_cgltier2";
    } else {
      table = "previous_test_table_cgltier2";
    }

    if (!table) {
      res.status(500).json({ error: "Invalid exam mode ID" });
      return;
    }

    // Fetch data from the appropriate table
    const paperCodeSingleMarksDetails = await mongoose.model(table).findOne({
      // paper_code: { $regex: paperCode, $options: "i" }
      paper_code: paperCode,
    });

    if (!paperCodeSingleMarksDetails) {
      res.status(404).json({ error: "Paper code details not found" });
      return;
    }

    const {
      marks: singleMarks,
      minus_marking: minusMarking,
    } = paperCodeSingleMarksDetails;

    let match = [];

    match.push({
      title: test_title,
      questions,
      time,
      total_marks: totalMarks,
      marks: singleMarks,
      minus_marking: minusMarking,
    });

    //

    res.status(200).json(match);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Internal Server Error" });
  }
};

exports.Trending = async (req, res) => {
  try {
    const oneMonthAgo = new Date();
    oneMonthAgo.setMonth(oneMonthAgo.getMonth() - 1);

    // Fetch data from MongoDB based on the timestamp
    const data = await PaperStatusTable.aggregate([
      {
        $match: {
          ts: { $gt: oneMonthAgo },
        },
      },
      {
        $group: {
          _id: "$paper_code",
          count: { $sum: 1 },
        },
      },
    ]);

    const papers = [];

    for (const row of data) {
      const paperCode = row._id;
      const paperCount = row.count;

      if (paperCount > 20) {
        const p_data = await PaperCodeMasterTable.findOne({
          paper_code: paperCode,
        });

        if (p_data) {
          const { questions, time, test_title, marks } = p_data;

          papers.push({
            paper_code: paperCode,
            paper_title: test_title,
            TotalQuestions: questions,
            TotalMarks: marks,
            TotalTimes: time,
          });
        }
      } else {
        papers.push({ status: 0 });
      }
    }

    res.json(papers);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Internal Server Error" });
  }
};

exports.testName = async (req, res) => {
  try {
    // const email_id = req.query.email_id || '';
    const email_id = req.body[0].email_id || "";
    //

    // Fetch the student data from MongoDB based on the email_id
    const full = await StudentRegister.findOne({ email_id });

    //
    let full_name = "Student";

    if (full !== null) {
      full_name = full.full_name;
    }

    const match = [{ full_name }];

    res.json(match);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Internal Server Error" });
  }
};

exports.studentInfo = async (req, res) => {
  try {
    const {
      mobile,
      Otp: otp,
      EmailID: email_id,
      paper_code,
      exam_mode_id,
      test_series_id,
      FullName: full_name,
    } = req.body;

    // Get the current date
    const ldate = new Date().toISOString().split("T")[0];

    // Update or create a new document in the 'StudentRegisterModel' collection
    const studentRegister = await StudentRegister.findOneAndUpdate(
      { email_id },
      { full_name, email_id, mobile_number: mobile, otp, ts: ldate },
      { upsert: true, new: true }
    );

    // If 'paper_code' is provided, update or create a document in the 'RegisteredUser' collection
    if (paper_code) {
      await RegisteredUser.findOneAndUpdate(
        {
          email_id,
          paper_code,
          exam_mode_id,
          test_series_id,
        },
        {
          email_id,
          paper_code,
          exam_mode_id,
          test_series_id,
          ts: ldate,
        },
        { upsert: true }
      );
    }

    const match = [studentRegister];
    res.json(match);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Internal Server Error" });
  }
};

exports.checkregistration = async (req, res) => {
  try {
    const { email_id } = req.body;

    // Check if a document with the provided email_id exists in the 'StudentRegisterModel' collection
    const data = await StudentRegister.findOne({ email_id });

    const registered = data ? "1" : "0";

    const match = { registered };

    res.json(match);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Internal Server Error" });
  }
};

exports.LiveTestCount = async (req, res) => {
  try {
    const { paper_code } = req.body;

    // Get the current date in the 'asia/kolkata' timezone
    const ldate = new Date().toLocaleString("en-US", {
      timeZone: "Asia/Kolkata",
    });

    // Find the live test count document for the provided paper_code
    const liveTestCount = await LiveTestCountMasterTable.findOne({
      paper_code,
    });

    if (liveTestCount === null) {
      // Create a new document if it doesn't exist
      const attempt_count = new LiveTestCountMasterTable({
        paper_code,
        attempt: 1,
        ts: ldate,
      });

      // Save the new document to the database
      await attempt_count.save();

      const match = { Attempt: attempt_count.attempt };
      res.json(match);
    } else {
      // Update the existing document
      liveTestCount.attempt += 1;
      liveTestCount.ts = ldate;
      await liveTestCount.save();

      const match = { Attempt: liveTestCount.attempt };
      res.json(match);
    }
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Internal Server Error" });
  }
};

exports.TestPassDetails = async (req, res) => {
  try {
    const productId = 42; // Replace with the desired product ID

    // Find the product with the specified ID
    const testPassDetails = await Product.findOne({ id: productId });

    if (!testPassDetails) {
      return res.status(404).json({ error: "Product not found" });
    }

    const {
      id,
      product_title,
      product_price,
      product_max_price,
      product_mobile_image,
      product_description,
    } = testPassDetails;

    const match = {
      product_id: id,
      product_title,
      product_image: product_mobile_image,
      price: product_price,
      mrp: product_max_price,
      description: product_description,
    };

    res.json(match);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Internal Server Error" });
  }
};

exports.ExamInfoWeb = async (req, res) => {
  try {
    // Retrieve the first exam from 'exam_master_table'
    const exam = await ExamMasterTable.findOne().limit(1);

    if (!exam) {
      return res.status(404).json({ error: "Exam not found" });
    }

    const { exam_name, id: exam_id, logo } = exam;

    // Find all 'exam_post_tier' records related to the exam
    const examPostTiers = await ExamPostTierTable.find({ exam_id, status: 1 });

    const examPostTiersData = await Promise.all(
      examPostTiers.map(async (exPost) => {
        const { id: post_tier_id, post_tier_name } = exPost;

        // Find 'test_series_name' records related to the 'post_tier_id'
        const testSeriesNames = await TestSeriesName.find({ post_tier_id });
        const testSeriesIds = testSeriesNames.map((row) => row.id);

        // Count 'test_series_package_table' records using the 'test_series_ids'
        const testCount = await TestSeriesPackageTable.countDocuments({
          test_series_id: { $in: testSeriesIds },
        });

        return {
          exam_post_tier: post_tier_name,
          exam_post_tier_id: post_tier_id,
          test_count: testCount,
        };
      })
    );

    const examData = {
      exam_id,
      exam_name,
      logo,
      exam_post: examPostTiersData,
    };

    res.json([examData]);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Internal Server Error" });
  }
};

exports.SpecificExamWeb = async (req, res) => {
  try {
    const { exam_id } = req.query;

    // Retrieve the specific exam using 'exam_id'
    const exam = await ExamMasterTable.findOne({ id: exam_id });

    if (!exam) {
      return res.status(404).json({ error: "Exam not found" });
    }

    const { exam_name, id: examId, logo } = exam;

    // Find all 'exam_post_tier' records related to the exam
    const examPostTiers = await ExamPostTierTable.find({ exam_id, status: 1 });

    const examPostTiersData = await Promise.all(
      examPostTiers.map(async (expost) => {
        const { id: post_tier_id, post_tier_name } = expost;

        // Find 'test_series_name' records related to the 'post_tier_id'
        const testSeriesNames = await TestSeriesName.find({ post_tier_id });
        const testSeriesIds = testSeriesNames.map((row) => row.id);

        // Count 'test_series_package_table' records using the 'test_series_ids'
        const testCount = await TestSeriesPackageTable.countDocuments({
          test_series_id: { $in: testSeriesIds },
        });

        return {
          exam_post_tier: post_tier_name,
          exam_post_tier_id: post_tier_id,
          test_count: testCount,
        };
      })
    );

    const examData = {
      exam_id: examId,
      exam_name,
      logo,
      exam_post: examPostTiersData,
    };

    res.json([examData]);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Internal Server Error" });
  }
};
