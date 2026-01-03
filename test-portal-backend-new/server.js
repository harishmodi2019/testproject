// require("dotenv").config();

// // Load environment variables based on NODE_ENV
// if (process.env.NODE_ENV === 'production') {
//   require('dotenv').config({ path: `.env.production` });
// } else {
//   require('dotenv').config({ path: `.env.development` });
// }

require("dotenv").config();

const express = require("express");
const http = require("http");
const WebSocket = require("ws");
const server = http.createServer();
const wss = new WebSocket.Server({ server });
const cors = require("cors"); // Import cors package
const mongoose = require("mongoose");
const multer = require("multer");
const upload = multer({ dest: "uploads/" }); // Destination directory for uploaded files
const bodyParser = require("body-parser");
const axios = require("axios");
const router = express.Router();

const {
  PaperCodeMasterTableCgltier2,
} = require("./models/PaperCodeMasterTableCgltier2");
// const {
//   authMiddleware,
//    ,
// } = require("./middleware/authMiddleware");
//const productRoutes = require("./routes/productRoutes");

const productController = require("./controllers/productController");
// const createpapercodeController = require('./controllers/createpapercodeController');
const papercodeController = require("./controllers/papercodeController");
const testseriesController = require("./controllers/testseriesController");
const testpassController = require("./controllers/testpassController");
const laravelTestSeriesInfoController = require("./controllers/laravelTestSeriesInfoController");
const laravelTestSeriesController = require("./controllers/laravelTestSeriesController");
const laravelTestSeriesTierController = require("./controllers/laravelTestSeriesTierController");
const laravelPaperCodeDetailsController = require("./controllers/laravelPaperCodeDetailsController"); // TEST
const laravelAttemptedController = require("./controllers/laravelAttemptedController");
const laravelSubmitTestController = require("./controllers/laravelSubmitTestController");
const laravelReportController = require("./controllers/laravelReportController");
const laravelSolutionController = require("./controllers/laravelSolutionController");
const laravelTypingPerformanceController = require("./controllers/laravelTypingPerformanceController");
const mobileApiController = require("./controllers/mobileApiController");
const laravelProductController = require("./controllers/laravelProductController");

const testSeriesName = require("./controllers/testSeriesNameController");
const paperCodeDetails = require("./controllers/createPaperDetailsController");

const adminController = require("./controllers/adminController");
const { url } = require("./common/mongo-url");

const loginController = require("./controllers/loginController");
const { mobileLogin } = require("./login-api/login-mobile");
const { loginWithMobile } = require("./login-api/login-with-mobile");
const { loginWithEmail } = require("./login-api/login-with-email");
const { loginEmailPass } = require("./login-api/login-with-email-pass");
const adminRoutes = require("./routes/adminRoutes");
// const paymentRoutes = require("./routes/payment");

const cookieParser = require("cookie-parser");
const userRouter = require("./routes/userRoutes");
const paymentRoutes = require("./routes/paymentRoutes");
const tokenCleanup = require("./schedules/tokenCleanup");
const { Footer } = require("./models/footer");
const productRoutes = require("./routes/productRoutes");

// const { TestSeriesName } = require('./models/TestSeriesName');
// console.log(process.env)

const app = express();
const PORT = process.env.PORT || 5000;
//const dbURI = 'mongodb://127.0.0.1:27017/pinnacle'

// const isDevelopment = process.env.NODE_ENV === 'development';
// const pinnacleBaseUrl = isDevelopment
//   ? process.env.PINNACLE_BASE_URL_DEV
//   : process.env.PINNACLE_BASE_URL_PROD;

//

// Use cors middleware to allow requests from different origins
// app.use(cors()); // Use cors middleware to allow requests from different origins

const allowedOrigins = [
  "https://ssccglpinnacle.com",
  "https://onlineexam.ssccglpinnacle.com",
  "https://testportal.ssccglpinnacle.com",
  "http://localhost:3000",
  "http://localhost:5000/api/v1/payment",
  "https://onlineexam.ssccglpinnacle.com/api/v1/payment/webhook",
  "https://2d79-103-87-59-84.ngrok-free.app/api/v1/payment/webhook",
  "https://home.ssccglpinnacle.com",
  "https://ssccglpinnacle.com",
  "http://localhost:5000",
  "http://13.202.48.126:8080",
  "http://videos.ssccglpinnacle.com",
  "https://videos.ssccglpinnacle.com",
  "http://13.200.144.207:5000",
];

const corsMiddleware = (req, res, next) => {
  const origin = req.headers.origin;
  if (allowedOrigins.includes(origin)) {
    res.setHeader("Access-Control-Allow-Origin", origin);
    res.setHeader(
      "Access-Control-Allow-Methods",
      "GET,HEAD,PUT,PATCH,POST,DELETE"
    );
    res.setHeader(
      "Access-Control-Allow-Headers",
      "Origin, Content-Type, Accept, Authorization"
    );
    res.setHeader("Access-Control-Allow-Credentials", "true");
  }
  // Handle preflight requests
  if (req.method === "OPTIONS") {
    res.setHeader("Access-Control-Allow-Origin", origin);
    res.setHeader(
      "Access-Control-Allow-Methods",
      "GET,HEAD,PUT,PATCH,POST,DELETE"
    );
    res.setHeader(
      "Access-Control-Allow-Headers",
      "Origin, Content-Type, Accept, Authorization"
    );
    res.setHeader("Access-Control-Allow-Credentials", "true");
    return res.sendStatus(204);
  }
  next();
};

app.use(corsMiddleware);

function rawBodyCapture(req, res, buf, encoding) {
  if (buf && buf.length) {
    req.rawBody = buf.toString(encoding || "utf8");
  }
}

// app.use((req, res, next) => {
//   req.rawBody = "";
//   req.on("data", (chunk) => {
//     req.rawBody += chunk.toString();
//   });
//   next();
// });
app.use(express.json({ limit: "10mb", verify: rawBodyCapture }));
app.set("trust proxy", true);
app.use(bodyParser.urlencoded({ extended: false }));
app.use(bodyParser.json());

// app.use(express.urlencoded({ limit: '1000mb', extended: true }));
app.use(cookieParser());

// Trust first proxy, adjust this if your setup involves multiple proxies

// Increase payload size limit to 10MB (for example)

// Middleware

// function rawBodyCapture(req, res, buf, encoding) {
//   if (buf && buf.length) {
//     req.rawBody = buf.toString(encoding || "utf8");
//   }
// }

// app.use(express.json({ limit: "10mb", verify: rawBodyCapture }));

// app.set("trust proxy", true);

// app.use(bodyParser.urlencoded({ extended: false }));
// app.use(bodyParser.json());
// app.use(cookieParser());
// Replace with your Cashfree API credentials
const APP_ID = "525548c5802522ef616779d7e45525";
const SECRET_KEY = "3bed5dce0a3876c177ff5b1120dbff0a5f535b9a";

app.post("/api/payment/initiate", async (req, res) => {
  // Define payment data
  const paymentData = {
    appId: APP_ID,
    // Include other payment details here
  };

  try {
    // Send a request to Cashfree to initiate the payment
    const response = await axios.post(
      "https://api.cashfree.com/api/v1/order/create",
      paymentData,
      {
        headers: {
          "x-client-id": APP_ID,
          "x-client-secret": SECRET_KEY,
          // Add other headers as needed
        },
      }
    );

    // Return the Cashfree response to the frontend
    res.json(response.data);
  } catch (error) {
    // Handle errors and return an error response
    res.status(500).json({ error: "Payment initiation failed" });
  }
});

const mongoURI = process.env.CONNECTION_STRING;

mongoose
  .connect(url, {
    serverSelectionTimeoutMS: 5000, // 5 seconds timeout
    useNewUrlParser: true,
    useUnifiedTopology: true,
  })
  .then(() => {})
  .catch((err) => {
    console.error("Error connecting to the database", err);
  });

// async function connectToDatabase() {
//   try {
//     await mongoose.connect(url, {
//       useNewUrlParser: true,
//       useUnifiedTopology: true,
//       connectTimeoutMS: 50000,
//       socketTimeoutMS: 45000,
//     });
//
//   } catch (error) {
//     console.error("Error connecting to MongoDB:", error.message);
//   }
// }

// connectToDatabase();

app.use((req, res, next) => {
  req.requestTime = new Date().toISOString();
  //
  next();
});

wss.on("connection", (ws) => {
  //

  ws.on("message", (message) => {
    //
  });
  ws.send("Welcome");
});

// Routes

//app.use('/api/payment/initiate', paymentRoutes);

// Initialize token cleanup schedule
tokenCleanup;

app.use("/api/v1/users", userRouter);
app.use("/api/v1", paymentRoutes);
app.use("/api/v1/admin", adminRoutes);
app.use("/api/v1/products", productRoutes);
// app.get("/api/v1/products/offers", async (req, res) => {
//   try {
//     const offers = await OfferCarousel.find();
//     res.status(200).json(offers);
//   } catch (error) {
//     res.status(500).json({ message: "Error fetching offers", error });
//   }
// });

// <--AUTHENTICATION-->
app.get("/mobile-login", (req, res) => mobileLogin(req, res));
app.post("/login-with-mobile", (req, res) => loginWithMobile(req, res));
app.post("/whatsapp-otp", loginController.whatsAppOtp);
app.post("/login-with-email", loginController.loginWithEmail);
app.post("/login-with-email-pass", loginController.loginEmailPass);
app.post("/send-email", loginController.sentEmail);
app.post("/update-pass", loginController.setPassword);
app.post("/token-details", loginController.tokenDetails);
app.post("/update-goal", loginController.updateGoal);
app.post("/update-goal-mobile", loginController.updateGoalMobile);
app.post("/update-mobile-otp", loginController.updateMobileOtp);
app.post("/update-mobile-otp-email", loginController.updateMobileOtpEmail);
app.post(
  "/email-verification-mobile-fullname",
  loginController.emailVerificationMobileFullName
);
app.post(
  "/mobile-verification-email-fullname",
  loginController.mobileVerificationEmailFullName
);
app.post("/terms-conditions", loginController.termsConditions);
app.post("/login-gmail", loginController.loginGmail);
//PAYMENT
app.post("/payment", loginController.payment);
app.get("/payment", loginController.payment);

//app.use('/api/payment/initiate', paymentRoutes);

// app.get("/student-boi-data/:email_id", loginController.studentBoiData);

//TestSeriesName
// app.post("/addtestseriesname", testSeriesName.addTestSeriesName);
// app.get("/gettestseriesname", testSeriesName.getTestSeriesName);
// app.post("/getposttiertable", testSeriesName.getPostTierTable);
// app.put("/updatetesttiername", testSeriesName.updateTestSeries);
//PRODUCT
// app.post(
//   "/products/add",
//   upload.single("productImage"),
//   productController.addProduct
// );
// app.get("/products", productController.getProducts);
// app.post("/allproducts", productController.allProducts);

//TESTPASS
// app.post("/testpass", testpassController.getTestPassExam);
// app.post("/testpasscategory", testpassController.getTestPassCategory);
// app.get("/getTestPasses", testpassController.getTestPasses);
// app.get("/getMainTestPasses", testpassController.getMainTestPasses);

// PAPERCODES
// app.post("/papercode/add", papercodeController.addPaperCode);
// app.post(
//   "/saveimageandgeturl",
//   papercodeController.addImagesOnS3andGenereateCloudfrontUrl
// );
// app.put(
//   "/papercodes/:paperCode/questions/:questionIndex",
//   papercodeController.updatePaperCode
// );

// http://localhost:5000/papercodes/${papercode}/${exam_mode_id}/delete/${_idData}

app.delete(
  "/papercodes/:paperCode/:examMode/delete/:questionIndex",
  papercodeController.deleteQuestionIndex
);

// app.get(
//   "/papercodes/:paperCode/:exam_mode_id",
//   papercodeController.getPaperCodeByCode
// );
// app.get("/getpapercodes", papercodeController.getPaperCodes);
// app.get("/getAllPaperCodes", papercodeController.getAllPaperCodes);
// app.post(
//   "/addpapercodesintestseries",
//   papercodeController.addPaperCodesinTestSeries
// );
// app.post(
//   "/getpapercodesoftestseries",
//   papercodeController.showTestInTestSeries
// );
// app.post("/postselectedexamid", papercodeController.PostSelectedExamID);

// app.post("/deletetest", papercodeController.SetDeleteTest);
// app.put("/update_test", papercodeController.SetEditPaper);
// app.put("/papercodes/:papercode", papercodeController.PaperCode);

//TESTSERIES
app.post("/testseries/add", testseriesController.addTestSeries);
app.get("/testseries", testseriesController.getTestSeries);

//PAPERCODES ROUTES
// app.post("/papercode/add", papercodeController.addPaperCode);
app.get("/papercodes", papercodeController.getPaperCodes);
app.get("/papercodes/:paperCode", papercodeController.getPaperCodeByCode);
app.put(
  "/papercodes/:paperCode/questions/:questionIndex",
  papercodeController.updatePaperCode
);

app.delete(
  "/delete/:paperCode/:exam_mode_id",
  papercodeController.deletePaperCode
);

app.delete(
  "/delete/fulldelete/:paperCode/:exam_mode_id",
  papercodeController.deleteFullPaperCode
);

// app.delete("/delete/:paperCode/:exam_mode_id", papercodeController.deletePaperCode);

// app.post("/updatepapercodestatus", papercodeController.UpdatePaperCodeStatus);

// app.get("/getParamsByPapercode/:paperCode", papercodeController.getParamsByPapercode);

//PRODUCT ROUTES
// app.post(
//   "/products/add",
//   upload.single("productImage"),
//   productController.addProduct
// );
app.get("/products", productController.getProducts);
// app.post("/addnewproduct", productController.addNewProducts);
// app.post("/addproductmetakeyvalue", productController.addMetakeyProduct);
// app.post("/productdetails", productController.GetProductData);
// app.post("/allproducts", productController.allProducts);
// app.post(
//   "/fetchindividualproductdetail",
//   productController.FetchIndividualProductDetail
// );
app.post("/updateproductdata", productController.UpdateProductData);
app.post("/deleteproductdata", productController.DeleteProductData);
app.get(
  "/gettestseriesproductdata",
  productController.GetTestSeriesProductData
);
app.post("/addedtestseriesinproduct", productController.TestSeriesInProduct);
// app.get(
//   "/gettestseriesdatainproduct",
//   productController.GetTestSeriesDataInProduct
// );
app.post(
  "/updatetestseriesinproductoverlay",
  productController.UpdateTestSeriesInProductOverlay
);

app.post("/findoutproductprice", productController.FindOutProductPrice);

app.post(
  "/deletetestseriesnamefromproduct",
  productController.DeleteTestSeriesFromProductData
);

app.post("/purchaseorders", productController.PurchaseOrders);
app.post("/userpostexamdata", productController.GetUserExamIdData);
app.post("/userexamposttierdata", productController.GetUserPostTierData);

// app.post("/addnewproduct", productController.addNewProducts);
// app.get("/chooseyourexamdata", productController.ChooseYourExamData);
// app.get("/selectyourexampost", productController.SelectYourExamPost);
// app.get("/selectyourposttierdata", productController.SelectYourPostTierData);
// app.get("/getyourexammodedata", productController.GetYourExamModeData);
app.post("/postexamiddata", productController.GetPostExamIDData);
app.post(
  "/submitproductinformationdata",
  productController.SubmitProductInformationData
);

//TEST SERIES ROUTES
app.post("/testseries/add", testseriesController.addTestSeries);
app.get("/testseries", testseriesController.getTestSeries);

//TEST PASS ROUTE
app.get("/testpass", testpassController.getTestPassExam);
app.post("/individualexamtestpass", testpassController.IndividualExamTestPass);
app.post(
  "/getindividualexampostdata",
  testpassController.GetIndividualExamPostData
);

app.get(
  "/individualexamtestpassbuy/:product_id",
  testpassController.IndividualExamTestPassBuy
);

app.post("/gettierdata", productController.GetTestTierData);
app.post("/getexammodedata", productController.GetExamModeData);
// app.post(
//   "/postindividualexamposttiertestseries",
//   testpassController.PostIndividualExamPostTierTestSeriesData
// );
// app.post("/testpasscategory", testpassController.getTestPassCategory);
// app.get("/getTestPasses", testpassController.getTestPasses);
// app.get("/getMainTestPasse", testpassController.getMainTestPasses);

//laravel TestSeriesController
app.post("/index", laravelTestSeriesController.index);
app.post("/indexSection", laravelTestSeriesController.indexSection);
app.post("/save_next", laravelTestSeriesController.save_next);
app.post("/save_nextsection", laravelTestSeriesController.save_nextsection);
app.post("/answerDetails", laravelTestSeriesController.answerDetails); // SOLUTION,
app.post(
  "/answerDetailsSection",
  laravelTestSeriesController.answerDetailsSection
);
app.post("/save_single_time", laravelTestSeriesController.save_single_time);
app.post("/clearResponse", laravelTestSeriesController.clearResponse);
app.post("/testSeriesName", laravelTestSeriesController.testSeriesName);
app.post("/LiveTestResult", laravelTestSeriesController.LiveTestResult);

// app.get(
//   "/fetchDataToAddTestSeriesInProduct",
//   laravelProductController.fetchDataToAddTestSeriesInProduct
// );

//laravel SubmitTestController
app.post("/submit", laravelSubmitTestController.submit);
app.post("/submitSectionTest", laravelSubmitTestController.submitSectionTest);
app.post(
  "/submitMtsSectionTest",
  laravelSubmitTestController.submitMtsSectionTest
);
app.post("/pauseTest", laravelSubmitTestController.pauseTest);
app.post("/pauseSectionTest", laravelSubmitTestController.pauseSectionTest);
app.post("/pauseQuestion", laravelSubmitTestController.pauseQuestion); // TestSeriesUnlock
app.post(
  "/pauseQuestionSection",
  laravelSubmitTestController.pauseQuestionSection
);
app.post(
  "/pauseQuestionChoosedAnswer",
  laravelSubmitTestController.pauseQuestionChoosedAnswer
);
app.post(
  "/pauseQuestionChoosedAnswerSection",
  laravelSubmitTestController.pauseQuestionChoosedAnswerSection
);

//laravel ReportController
app.post("/report", laravelReportController.report);

//laravel SolutionController
app.post("/solution", laravelSolutionController.solution); // SOLUTION,
app.post("/solutionTest", laravelSolutionController.solutionTest);
app.post("/solutionSection", laravelSolutionController.solutionSection);
app.post(
  "/solutionSectionTesting",
  laravelSolutionController.solutionSectionTesting
);
app.post("/bookmark", laravelSolutionController.bookmark); // SOLUTION,
app.get(
  "/allbookmarkquestions",
  laravelSolutionController.allbookmarkquestions
); // SOLUTION,
app.post(
  "/allbookmarkquestionsshow",
  laravelSolutionController.allbookmarkquestionsshow
); // SOLUTION,
app.post(
  "/deletebookmarkedquestion",
  laravelSolutionController.deletebookmarkedquestion
); // SOLUTION
app.post("/next", laravelSolutionController.next);
app.post("/rating", laravelSolutionController.rating); // SOLUTION, ATTEMPTED,
app.post("/ratingSection", laravelSolutionController.ratingSection);

// carousel Api *****

//  laravel api starts  //
// laravel TestSeriesInfoController
app.post("/examApi", laravelTestSeriesInfoController.examApi); //mobile
app.post("/examWebApi", laravelTestSeriesInfoController.examWebApi);
app.post("/resumeInfo", laravelTestSeriesInfoController.resumeInfo);
app.post("/FreeTests", laravelTestSeriesInfoController.FreeTests); //mobile
app.post("/FreeTestsTesting", laravelTestSeriesInfoController.FreeTestsTesting);
app.post("/FreeTestsWeb", laravelTestSeriesInfoController.FreeTestsWeb);
app.post("/NewTestsWeb", laravelTestSeriesInfoController.NewTestsWeb); //TestSeriesSingle
app.post("/ExamTier", laravelTestSeriesInfoController.ExamTier); //mobile
app.post("/ExamTierTesting", laravelTestSeriesInfoController.ExamTierTesting);
app.post("/SpecificExam", laravelTestSeriesInfoController.SpecificExam);
app.post("/RelatedExam", laravelTestSeriesInfoController.RelatedExam); // TestSeriesSingle
app.post("/TestSeries", laravelTestSeriesInfoController.TestSeries);
app.post(
  "/TestSeriesDetails",
  laravelTestSeriesInfoController.TestSeriesDetails
);
app.post(
  "/TestSeriesDetails2",
  laravelTestSeriesInfoController.TestSeriesDetails2
); //mobile, TESTSERIESUNLOCK
app.post(
  "/TestSeriesDetailsSection",
  laravelTestSeriesInfoController.TestSeriesDetailsSection
); //mobile
app.post(
  "/TestSeriesDetailsSectionTest",
  laravelTestSeriesInfoController.TestSeriesDetailsSectionTest
);
app.post("/Breadcrump", laravelTestSeriesInfoController.Breadcrump); // TestSeriesUnlock, TestSeriesList
app.post("/teatDetails", laravelTestSeriesInfoController.testDetails);
app.post(
  "/TestSeriesDetailsTest",
  laravelTestSeriesInfoController.TestSeriesDetailsTest
);
app.post("/testSeriesAccess", laravelTestSeriesInfoController.testSeriesAccess); // TESTSERIESUNLOCK, TestSeriesSingle
// app.post(
//   "/testSeriesAccessCglTier2",
//   laravelTestSeriesInfoController.testSeriesAccessCglTier2
// ); //mobile, TESTSERIESUNLOCK
app.post(
  "/MegaMockChallenge",
  laravelTestSeriesInfoController.MegaMockChallenge
);
app.post(
  "/MegaMockChallengeTest",
  laravelTestSeriesInfoController.MegaMockChallengeTest
);
app.post("/testMarkDetails", laravelTestSeriesInfoController.testMarkDetails); // INSTRUCTIONNEW
app.post(
  "/testMarkDetailsSection",
  laravelTestSeriesInfoController.testMarkDetailsSection
);
app.post("/Trending", laravelTestSeriesInfoController.Trending);
app.post("/testName", laravelTestSeriesInfoController.testName); // SOLUTION, INSTRUCTIONNEW, INSTRUCTION
app.post("/studentInfo", laravelTestSeriesInfoController.studentInfo); //TestSeriesUnlock, TestSeriesSingle
app.post(
  "/checkregistration",
  laravelTestSeriesInfoController.checkregistration
);
app.post("/LiveTestCount", laravelTestSeriesInfoController.LiveTestCount);
app.post("/TestPassDetails", laravelTestSeriesInfoController.TestPassDetails); //mobile
app.post("/ExamInfoWeb", laravelTestSeriesInfoController.ExamInfoWeb);
app.post("/SpecificExamWeb", laravelTestSeriesInfoController.SpecificExamWeb);

//laravel laravelTestSeriesTierController
app.post("/sectionSubmit", laravelTestSeriesTierController.sectionSubmit);
app.post("/sectionSummary", laravelTestSeriesTierController.sectionSummary);

//laravel PaperCodeDetailsController
app.post(
  "/paperCodeDetails",
  laravelPaperCodeDetailsController.paperCodeDetails
);
app.post(
  "/paperCodeDetailsSection",
  laravelPaperCodeDetailsController.paperCodeDetailsSection
);

// app.post(
//   "/papercode/PaperCodeMasterTable",
//   adminController.PaperCodeMasterTableController
// );

app.post(
  "/papercode/PaperCodeMasterTableCgltier2",
  adminController.PaperCodeMasterTableCgltier2Controller
);
app.get(
  "/getPaperCodestier2",
  papercodeController.GetPaperCodestier2Controller
);

app.post("/papercode/addTier2", papercodeController.addPaperCodeTier2);

app.get("/getpapercodescgltier2", papercodeController.getPaperCodesCglTier2);

// app.get(
//     "/papercodescgltier2/:paperCode/:exam_mode_id",
//     papercodeController.getPaperCodeByCodeCglTier2
//   );

// app.get(
//   "/papercode/PaperCodeMasterTable",
//   adminController.getPaperByCodeAndTitle
// );

// app.get("/subjectmastertable", paperCodeDetails.getSubjectMasterTable);

//laravel AttemptedController
app.post("/attempted", laravelAttemptedController.attempted); // ATTEMPTED
app.post("/attemptedSection", laravelAttemptedController.attemptedSection);
app.post(
  "/attemptedMtsSection",
  laravelAttemptedController.attemptedMtsSection
);
app.post("/attemptedtesting", laravelAttemptedController.attemptedtesting);
app.post("/updateAns", laravelAttemptedController.updateAns);
app.post("/AttemptedTest", laravelAttemptedController.AttemptedTest);
app.post(
  "/AttemptedTestTesting",
  laravelAttemptedController.AttemptedTestTesting
);

//laravel TypingPerformanceController
app.post(
  "/typingPerformance",
  laravelTypingPerformanceController.typingPerformance
);
app.post(
  "/typingParagraph",
  laravelTypingPerformanceController.typingParagraph
);
app.post(
  "/typingPerformanceStatus",
  laravelTypingPerformanceController.typingPerformanceStatus
);
app.post(
  "/typingPerformanceStatusTest",
  laravelTypingPerformanceController.typingPerformanceStatusTest
);
app.post(
  "/typingParagraphs",
  laravelTypingPerformanceController.typingParagraphs
);
app.post("/checkAccess", laravelTypingPerformanceController.checkAccess);

// ************ Term & condition API **********

app.get("/api/v1/terms-and-conditions", async (req, res) => {
  try {
    const termsAndConditions = await Footer.findOne();

    if (!termsAndConditions) {
      return res.status(404).json({
        status: "Fail",
        message: "Terms and Conditions not found",
      });
    }

    //

    res.status(200).json({
      status: "Success",
      data: termsAndConditions,
    });
  } catch (error) {
    console.error("Error fetching terms and conditions:", error);
    res.status(500).json({
      status: "Error",
      message: "Server error occurred while fetching terms and conditions",
    });
  }
});

//  laravel api ends  //

// mobile api php
app.post(
  "/newfullTestQuestionPaperApi",
  mobileApiController.newfullTestQuestionPaperApi
);
app.post("/newFullTestTierTwoApi", mobileApiController.newFullTestTierTwoApi);
app.post("/newpaperStatusApi1", mobileApiController.newpaperStatusApi1);
app.post("/newPaperStatusTierTwo", mobileApiController.newPaperStatusTierTwo);
app.post("/reportQuestionApi", mobileApiController.reportQuestionApi);
app.post("/saveNextApi", mobileApiController.saveNextApi);
app.post("/saveNextTierTwoApi", mobileApiController.saveNextTierTwoApi);
app.post("/newperformanceApi", mobileApiController.newperformanceApi);
app.post("/newPerformanceApi2", mobileApiController.newPerformanceApi2);
app.post("/newPerformanceApi3", mobileApiController.newPerformanceApi3);
app.post(
  "/newFullTestSolutionOptimizedApi",
  mobileApiController.newFullTestSolutionOptimizedApi
);
app.post("/getAllBookmark", mobileApiController.getAllBookmark);
app.post("/getAllLikes", mobileApiController.getAllLikes);
app.post("/solutionTier2Api", mobileApiController.solutionTier2Api);
app.post("/newbookmarkApi", mobileApiController.newbookmarkApi);
app.post("/newreportApi", mobileApiController.newreportApi);
app.post("/newlikeApi", mobileApiController.newlikeApi);
app.post("/attemptedTestApi2", mobileApiController.attemptedTestApi2);
app.post("/newsavedQuestionApi", mobileApiController.newsavedQuestionApi);
app.post("/myTests", mobileApiController.myTests);
app.post("/oneExamTests", mobileApiController.oneExamTests);
app.post("/oneExamTestsSection", mobileApiController.oneExamTestsSection);
app.get("/getSSCExam", mobileApiController.getSSCExam);
app.get("/getRailwayExam", mobileApiController.getRailwayExam);

// app.get("/errorRecord", adminController.GetAllErrorRecordStudents);
// app.post("/reportedquestion",adminController.GetAllReportedQuestion);
// app.get("/recorderrorresolve", adminController.GetAllRecordErrorResolve)
// router.get("/record-students", adminController.GetAllErrorReportStudents);

app.post("/mytestseries", testpassController.MyTestSeries);
// app.get("/transactions", adminController.GetAllTransactions);

// === admin ===

// app.get("/getSubjects", adminController.getSubjects);
// app.get("/getupdatesubjectname", adminController.GetUpdateSubjectName);
// app.post("/updatesubjectrange", adminController.UpdateQuestionPaper);
// app.get("/getExamMode", adminController.getExamMode);
// app.post("/addPaperCode", adminController.addPaperCode);
// app.post("/addPaperCodeCglTier2", adminController.addPaperCodeCglTier2);

// app.get("/register-students", adminController.GetAllRegisteredStudent);
// app.get("/register-student/:studentEmailId", adminController.GetStudentByStudentEmailId);
// app.get("/register-student/search/:searchTerm", adminController.SearchFromAllStudent);
// app.put("/update-student", adminController.updateStudent);
// app.delete("/delete-student", adminController.deleteStudent);
// app.delete("/delete-product", adminController.DeleteProduct);

// app.post("/update-marks", adminController.UpdateMarks);
// app.get("/delete-take-test-data", adminController.DeleteTakeTestData);

// // Endpoint for handling Cashfree callbacks
app.post("/notify", (req, res) => {
  try {
    //
    // Redirect to the Cashfree payment page
    //window.location.href = response.data.paymentLink;
  } catch (error) {
    console.error("Error creating order:", error.message);
  }
});

app.post("/return", (req, res) => {
  try {
    //
    // Redirect to the Cashfree payment page
    //window.location.href = response.data.paymentLink;
  } catch (error) {
    console.error("Error creating order:", error.message);
  }
});

// app.get("/getPaperCodestier2", async (req, res) => {
//   try {
//     const { exam_mode_id } = req.query;
//

//     if (!exam_mode_id) {
//       return res.status(400).json({ message: "Exam mode Id is required" });
//     }

//     const examModeIdInt = parseInt(exam_mode_id);

//     if (isNaN(examModeIdInt)) {
//       return res.status(400).json({ message: "Invalid exam mode Id" });
//     }

//     const paperCodes = await PaperCodeMasterTableCgltier2.aggregate([
//       {
//         $match: {
//           exam_mode_id: examModeIdInt,
//         },
//       },
//       {
//         $project: {
//           paper_code: 1,
//           status: 1,
//         },
//       },
//       {
//         $group: {
//           _id: { paper_code: "$paper_code", status: "$status" },
//           document: { $first: "$$ROOT" },
//         },
//       },
//       {
//         $replaceRoot: { newRoot: "$document" },
//       },
//       {
//         $project: {
//           _id: 0,
//         },
//       },
//     ]);

//     res.status(200).json(paperCodes);
//   } catch (error) {
//
//     res.status(500).json({ message: "An error occurred while fetching paper codes", error });
//   }
// });

app.listen(PORT, () => {});
