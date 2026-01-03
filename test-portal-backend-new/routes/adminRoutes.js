const express = require("express");
const { restrictTo, protect } = require("../controllers/authController");
const adminController = require("../controllers/adminController");
const papercodeController = require("../controllers/papercodeController");
const paperCodeDetails = require("../controllers/createPaperDetailsController");
const testSeriesName = require("../controllers/testSeriesNameController");
const productController = require("../controllers/productController");
const laravelProductController = require("../controllers/laravelProductController");
// const papercodeController = require("../controllers/papercodeController");

const router = express.Router();

router.use(protect);

router.use(restrictTo("manager", "employee"));

//Define your admin routes here
router.get("/getSubjects", restrictTo("manager"), adminController.getSubjects);
router.get(
  "/getupdatesubjectname",
  restrictTo("manager", "employee"),
  adminController.GetUpdateSubjectName
);
router.post(
  "/updatesubjectrange",
  restrictTo("manager", "employee"),
  adminController.UpdateQuestionPaper
);
router.get(
  "/getExamMode",
  restrictTo("manager", "employee"),
  adminController.getExamMode
);
router.post(
  "/addPaperCode",
  restrictTo("manager", "employee"),
  adminController.addPaperCode
);
router.post(
  "/addPaperCodeCglTier2",
  restrictTo("manager", "employee"),
  adminController.addPaperCodeCglTier2
);

router.get("/getpapercodes", papercodeController.getPaperCodes);
router.post(
  "/updatepapercodestatus",
  papercodeController.UpdatePaperCodeStatus
);

router.get("/subjectmastertable", paperCodeDetails.getSubjectMasterTable);
router.post(
  "/papercode/PaperCodeMasterTable",
  adminController.PaperCodeMasterTableController
);

// router.post(
//   "/papercode/PaperCodeMasterTableCgltier2",
//   adminController.PaperCodeMasterTableCgltier2Controller
// );

router.get("/gettestseriesname", testSeriesName.getTestSeriesName);
router.post("/addtestseriesname", testSeriesName.addTestSeriesName);
router.post("/papercode/add", papercodeController.addPaperCode);
router.post("/papercode/addCglTier2", papercodeController.addPaperCodeCglTier2);
router.post("/postselectedexamid", papercodeController.PostSelectedExamID);
router.post(
  "/getpapercodesoftestseries",
  papercodeController.showTestInTestSeries
);
router.get(
  "/papercodes/:paperCode/:exam_mode_id",
  papercodeController.getPaperCodeByCode
);
router.get(
  "/papercode/PaperCodeMasterTable",
  adminController.getPaperByCodeAndTitle
);
router.get("/chooseyourexamdata", productController.ChooseYourExamData);
router.get("/selectyourexampost", productController.SelectYourExamPost);
router.get("/selectyourposttierdata", productController.SelectYourPostTierData);
router.get("/getyourexammodedata", productController.GetYourExamModeData);
router.post("/addproductmetakeyvalue", productController.addMetakeyProduct);
router.post("/allproducts", productController.allProducts);
router.post(
  "/fetchindividualproductdetail",
  productController.FetchIndividualProductDetail
);
router.get(
  "/fetchDataToAddTestSeriesInProduct",
  laravelProductController.fetchDataToAddTestSeriesInProduct
);
router.get(
  "/gettestseriesdatainproduct",
  productController.GetTestSeriesDataInProduct
);
router.post("/addnewproduct", productController.addNewProducts);
router.put(
  "/papercodes/:paperCode/questions/:questionIndex",
  papercodeController.updatePaperCode
);
router.post(
  "/deletetestseriesnamefromproduct",
  productController.DeleteTestSeriesFromProductData
);
router.get("/getAllPaperCodes", papercodeController.getAllPaperCodes);
router.post(
  "/saveimageandgeturl",
  papercodeController.addImagesOnS3andGenereateCloudfrontUrl
);
router.delete(
  "/papercodes/:paperCode/:examMode/delete/:questionIndex/:exam_tier_id",
  papercodeController.deleteQuestionIndex
);

router.put("/updatetesttiername", testSeriesName.updateTestSeries);
router.post("/getposttiertable", testSeriesName.getPostTierTable);
router.post(
  "/addpapercodesintestseries",
  papercodeController.addPaperCodesinTestSeries
);
router.post("/deletetest", papercodeController.SetDeleteTest);
router.put("/update_test", papercodeController.SetEditPaper);

router.delete(
  "/delete/:paperCode/:exam_mode_id",
  papercodeController.deletePaperCode
);

router.delete(
  "/delete/fulldelete/:paperCode/:exam_mode_id",
  papercodeController.deleteFullPaperCode
);

// app.put("/updatetesttiername", testSeriesName.updateTestSeries);
router.delete(
  "/delete/fulldelete/:paperCode/:exam_mode_id",
  papercodeController.deleteFullPaperCode
);

router.get(
  "/getParamsByPapercode/:paperCode",
  papercodeController.getParamsByPapercode
);
router.put("/updatetest", adminController.updatePaperByCodeAndTitle);

// app.get("/transactions", adminController.GetAllTransactions);

router.get("/transactions", restrictTo("manager"), adminController.GetAllTransactions);
router.get("/errorRecord", restrictTo("manager", "employee"), adminController.GetAllErrorRecordStudents);

router.get(
  "/register-students",
  restrictTo("manager"),
  adminController.GetAllRegisteredStudent
);
router.get(
  "/register-student/search/:searchTerm",
  restrictTo("manager"),
  adminController.SearchFromAllStudent
);
router.get(
  "/register-student/:studentEmailId",
  restrictTo("manager"),
  adminController.GetStudentByStudentEmailId
);
router.post(
  "/register-student",
  restrictTo("manager"),
  adminController.createStudent
);
router.delete(
  "/delete-student",
  restrictTo("manager"),
  adminController.deleteStudent
);
router.put(
  "/update-student",
  restrictTo("manager"),
  adminController.updateStudent
);
router.post(
  "/add-product",
  restrictTo("manager"),
  adminController.AddedNewProduct
);
router.delete(
  "/delete-product",
  restrictTo("manager"),
  adminController.DeleteProduct
);
router.post(
  "/update-marks",
  restrictTo("manager"),
  adminController.UpdateMarks
);
router.delete(
  "/delete-take-test-data",
  restrictTo("manager"),
  adminController.DeleteTakeTestData
);

module.exports = router;
