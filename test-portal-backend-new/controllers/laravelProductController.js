const TestSeriesProductList = require("../models/TestSeriesProductList");
const {ExamMasterTable} = require("../models/ExamMasterTable");
const {ExamModeTable} = require("../models/ExamModeTable");
const {ExamPostTable} = require("../models/ExamPostTable");
const {ExamPostTier} = require("../models/ExamPostTier");
const Product = require("../models/Product");

exports.fetchDataToAddTestSeriesInProduct = async (req, res) => {
    try {
        const [products, exams, posts, tiers, modes] = await Promise.all([
            Product.find({}).select({product_title: 1, id: 1}).sort({id: -1}),
            ExamMasterTable.find({}).sort({id: 1}),
            ExamPostTable.find({}).sort({id: 1}),
            ExamPostTier.find({}).sort({id: 1}),
            ExamModeTable.find({}).sort({id: 1})
        ]);

        console.log(            
            products.length,
            exams.length,
            posts.length,
            tiers.length,
            modes.length,)

        res.status(200).json({
            products,
            exams,
            posts,
            tiers,
            modes,
        });

    } catch (error) {
        console.error('Error fetching data:', error);
        res.status(500).json({ message: "An internal server error occurred" });
    }
};

exports.fetchTestSeriesListData = async (req, res) => {
    try {
        const [products, exams, posts, tiers, modes] = await Promise.all([
            Product.find({}).select({product_title: 1, id: 1}).sort({id: -1}),
            ExamMasterTable.find({}).sort({id: 1}),
            ExamPostTable.find({}).sort({id: 1}),
            ExamPostTier.find({}).sort({id: 1}),
            ExamModeTable.find({}).sort({id: 1})
        ]);

        console.log(            
            products.length,
            exams.length,
            posts.length,
            tiers.length,
            modes.length,)

        res.status(200).json({
            products,
            exams,
            posts,
            tiers,
            modes,
        });

    } catch (error) {
        console.error('Error fetching data:', error);
        res.status(500).json({ message: "An internal server error occurred" });
    }
};



exports.AddTestSeriesInProduct = async(req, res) => {
    try{ 
        const ts = new Date();
        const maxIdObj = await TestSeriesProductList.find({}).sort({id: -1}).limit(1).select({id: 1});

        let maxId = maxIdObj[0].id;

        const newTestSeriesInProductAdded = new TestSeriesProductList({
            id: max_id_value + 1,
            product_id: req.body.product_id,
            exam_id: req.body.exam_id,
            post_id: req.body.post_id,
            tier_id: req.body.tier_id,
            mode_id: req.body.mode_id,
            test_series_id: req.body.test_series_id,
            ts 
        })

        await newTestSeriesInProductAdded.save();

        
        res.status(201).json({message: "TestSeries added successfully"})


    } catch(error){
        
        res.status(500).json({ message: "an internal server error" });    
    }
}