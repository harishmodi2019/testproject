const { ReportTable } = require("../models/ReportTable");

exports.report = async (req, res) => {
  try {
    const ts = new Date();

    console.log(
      "REPORT TABLE",
      req.body.exam_mode_id,
      req.body.test_series_id,
      req.body.paper_code,
      req.body.question_id,
      req.body.email_id,
      req.body.reportID,
      req.body.reportdata,
      ts
    );

    const updatedReportTable = await ReportTable.updateOne(
      {
        email_id: req.body.email_id,
        paper_code: req.body.paper_code,
        question_no: req.body.question_id,
        exam_mode_id: req.body.exam_mode_id,
        test_series_id: req.body.test_series_id,
      },
      {
        exam_mode_id: req.body.exam_mode_id,
        test_series_id: req.body.test_series_id,
        paper_code: req.body.paper_code,
        question_no: req.body.question_id,
        email_id: req.body.email_id,
        reports_type: req.body.reportID,
        reports: req.body.reportdata,
        ts: ts,
      },
      { upsert: true }
    );

    

    res.json({ status: "success" });
  } catch (error) {
    console.error("Error:", error);
    res.status(500).json({ error: "An error occurred" });
  }
};
