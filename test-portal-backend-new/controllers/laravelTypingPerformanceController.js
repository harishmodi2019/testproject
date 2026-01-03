const { TypingPerformance } = require("../models/TypingPerformance");
const { TypingCategoryError } = require("../models/TypingCategoryError");
const { TypingParagraph } = require("../models/TypingParagraph");
const { ProductBuy } = require("../models/ProductBuy");

exports.typingPerformance = async (req, res) => {
    try {
        const paper_code = req.body.paper_code || '';
        const email_id = req.body.email_id || '';
        const paragraph = req.body.paragraph || '';
        const student_paragraph = req.body.student_paragraph || '';
        const accuracy = req.body.accuracy || '';
        const wrong = req.body.wrong || '';
        const grossspeed = req.body.grossspeed || '';
        const totaldepres = req.body.totaldepres || '';
        const accuratedep = req.body.accuratedep || '';
        const wrongdep = req.body.wrongdep || '';
        const actualdep = req.body.actualdep || '';
        const speed = req.body.speed || '';
        const time = req.body.time || '';
    
        // Get the current timestamp
        const ts = new Date();
    
        // Update or create typing performance entry
        await TypingPerformance.updateOne(
          { email_id, paper_code },
          {
            student_paragraph,
            paragraph,
            accuracy,
            wrong,
            gross_speed: grossspeed,
            total_depression: totaldepres,
            accurate_depression: accuratedep,
            wrong_depression: wrongdep,
            actual_depression: actualdep,
            speed,
            time,
            status: 1,
            ts,
          },
          { upsert: true }
        );
    
        res.status(200).json({ status: 'Success' });
      } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Internal server error' });
      }
}

exports.typingParagraph = async (req, res) => {
    try {
        const paper_code = req.body.paper_code || '';
        const exam = req.body.exam || '';
    
        // Fetch the typing paragraph data from MongoDB
        const data = await TypingParagraph.findOne({ paper_code, exam }).exec();
    
        if (!data) {
          return res.status(404).json({ error: 'Data not found' });
        }
    
        const paragraph = data.paragraph;
        const time = data.time;
    
        res.status(200).json({ paragraph, time });
      } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Internal server error' });
      }
}

exports.typingPerformanceStatus = async(req, res) => {
    try {
        const paper_code = req.body.paper_code || '';
        const email_id = req.body.email_id || '';
        const exam = req.body.exam || '';
        const category = req.body.category || '';
    
        // Fetch TypingPerformance data from MongoDB
        const typingPerformanceData = await TypingPerformance.findOne({ email_id, paper_code }).exec();
    
        if (!typingPerformanceData) {
          return res.status(404).json({ error: 'Data not found' });
        }
    
        const paragraph = typingPerformanceData.paragraph;
        const wrongdep = typingPerformanceData.wrong_depression;
        const grossspeed = typingPerformanceData.gross_speed;
    
        // Fetch TypingCategoryError data from MongoDB
        const typingCategoryErrorData = await TypingCategoryError.findOne({ exam, category }).exec();
    
        if (!typingCategoryErrorData) {
          return res.status(404).json({ error: 'Error data not found' });
        }
    
        const error = typingCategoryErrorData.error;
        const wpm = typingCategoryErrorData.wpm;
    
        res.status(200).json({ paragraph, wrongdep, grossspeed, wpm, error });
      } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Internal server error' });
      }
}

exports.typingPerformanceStatusTest = async (req, res) => {
    try {
        const paper_code = req.body.paper_code || '';
        const email_id = req.body.email_id || '';
        const exam = req.body.exam || '';
        const category = req.body.category || '';
    
        // Fetch TypingPerformance data from MongoDB
        const typingPerformanceData = await TypingPerformance.findOne({ email_id, paper_code }).exec();
    
        if (!typingPerformanceData) {
          return res.status(404).json({ error: 'Data not found' });
        }
    
        const paragraph = typingPerformanceData.paragraph;
        const student_paragraph = typingPerformanceData.student_paragraph;
        const wrongdep = typingPerformanceData.wrong_depression;
        const grossspeed = typingPerformanceData.gross_speed;
    
        // Fetch TypingParagraph data from MongoDB
        const typingParagraphData = await TypingParagraph.findOne({ paper_code }).exec();
    
        if (!typingParagraphData) {
          return res.status(404).json({ error: 'Paragraph data not found' });
        }
    
        const origional_paragraph = typingParagraphData.paragraph;
    
        // Fetch TypingCategoryError data from MongoDB
        const typingCategoryErrorData = await TypingCategoryError.findOne({ exam, category }).exec();
    
        if (!typingCategoryErrorData) {
          return res.status(404).json({ error: 'Error data not found' });
        }
    
        const error = typingCategoryErrorData.error;
        const wpm = typingCategoryErrorData.wpm;
    
        const match = {
          paragraph,
          student_paragraph,
          origional_paragraph,
          wrongdep,
          grossspeed,
          wpm,
          error,
        };
    
        res.status(200).json(match);
      } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Internal server error' });
      }
}

exports.typingParagraphs = async (req, res) => {
    try {
        const exam = req.query.exam || '';
    
        // Fetch TypingParagraph data from MongoDB based on the exam
        const typingParagraphData = await TypingParagraph.find({ exam }).exec();
    
        if (!typingParagraphData) {
          return res.status(404).json({ error: 'Data not found' });
        }
    
        const match = typingParagraphData.map((dat) => ({
          paragraph: dat.title,
          paper_code: dat.paper_code,
          date: dat.date,
          type: dat.type,
        }));
    
        res.status(200).json(match);
      } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Internal server error' });
      }
}

exports.checkAccess = async (req, res) => {
    try {
        const email_id = req.query.email_id || '';
    
        // Check if the user has purchased product 67 with status 'SUCCESS'
        const data = await ProductBuy.countDocuments({ email_id, product_id: 67, status: 'SUCCESS' }).exec();
    
        let access = '';
    
        if (data >= 1) {
          access = 'access';
        } else {
          // Check if the user has purchased product 42 with status 'SUCCESS' before a specific date (e.g., 2023-01-22)
          const datatest = await ProductBuy.countDocuments({
            email_id,
            product_id: 42,
            ts: { $lt: new Date('2023-01-22') },
            status: 'SUCCESS',
          }).exec();
    
          if (datatest >= 1) {
            access = 'access';
          } else {
            access = 'notaccess';
          }
        }
    
        const match = { access };
        res.status(200).json(match);
      } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Internal server error' });
      }
}