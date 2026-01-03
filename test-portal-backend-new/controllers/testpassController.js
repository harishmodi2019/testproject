// controllers / productController.js;
const { ExamModeTable } = require("../models/ExamModeTable");
// const { ExamPostTierTable } = require("../models/ExamPostTierTable");
const TestPass = require("../models/TestPass");
const { TestSeriesName } = require("../models/TestSeriesName");
const { TestSeriesPackageTable } = require("../models/TestSeriesPackageTable");
const { ExamPostTierTable } = require("../models/ExamPostTierTable");
const { ExamPostTable } = require("../models/ExamPostTable");
const { ExamPostTier } = require("../models/ExamPostTier");
const Product = require("../models/Product");
const DummyProduct = require("../models/DummyProduct");
const { ProductBuy } = require("../models/ProductBuy");
const { ExamMasterTable } = require("../models/ExamMasterTable");

// exports.getTestPassExam = async (req, res) => {
//   try {
//
//     const paperCodes = await TestPass.find({ exam: req.body.selectExam });
//
//     res.status(200).json(paperCodes);
//   } catch (error) {
//     console.error(error);
//     res
//       .status(500)
//       .json({
//         message: "An error occurred while fetching paper codes.",
//         error,
//       });
//   }
// };

// exports.getTestPassCategory = async (req, res) => {
//   try {
//
//     const paperCodes = await TestPass.find({
//       category: req.params.selectCategories,
//     });
//     res.status(200).json(paperCodes);
//   } catch (error) {
//     console.error(error);
//     res
//       .status(500)
//       .json({
//         message: "An error occurred while fetching paper codes.",
//         error,
//       });
//   }
// };

// exports.getTestPasses = async (req, res) => {
//   try {
//     const query = { exam: { $nin: ["SSC", "Railway"] } };
//
//     const testPasses = await TestPass.find(query);
//     res.status(200).json(testPasses);
//   } catch (error) {
//     console.error(error);
//     res.status(500).json({ message: "error " + error });
//   }
// };

// exports.getMainTestPasses = async (req, res) => {
//   try {
//     const testPasses = await TestPass.find({});
//     const response = [];
//     for (const testPass of testPasses) {
//       const exam = testPass.exam;
//       const price = testPass.price;
//       const exam_id = testPass.exam_id;
//       const max_price = testPass.max_price;
//       const name = testPass.name;
//       const exam_mode_id = testPass.exam_mode_id;
//       const post_tier_id = testPass.post_tier_id;
//       let test_type = "";
//       if (exam === undefined) {
//         const test_type_r = await ExamModeTable.findOne(
//           { id: exam_mode_id },
//           { exam_mode_name: 1, _id: 0 }
//         );
//         test_type = test_type_r.exam_mode_name;
//       } else {
//         const test_type_r2 = await ExamPostTierTable.find(
//           { exam_id, status: 1 },
//           { post_tier_name: 1, _id: 0 }
//         );
//         let flag = 1;
//         for (const test_type_r3 of test_type_r2) {
//           const test_type4 = test_type_r3.post_tier_name;
//           if (flag == 1) {
//             test_type = test_type4;
//             flag = 0;
//           } else {
//             test_type += ", " + test_type4;
//           }
//         }
//       }
//       response.push({
//         exam,
//         price,
//         exam_id,
//         max_price,
//         name,
//         exam_mode_id,
//         post_tier_id,
//         test_type,
//       });
//     }
//     res.status(200).json(response);
//   } catch (error) {
//     console.error(error);
//     res.status(500).json({ message: "error " + error });
//   }
// };

exports.getTestPassExam = async (req, res) => {
  //
  // const query = req.query.q ? req.query.q.toLowerCase() : '';
  //
  //
  try {
    // const data = await TestPass.find();
    // const data = await Product.find();
    const data = await DummyProduct.find({
      id: {
        // $in: ["121", "124", "129", "130", "131", "128", "133", "134", "122"],
        $nin: ["132", "123", "127", "126"],
      },
    }).sort({ order_list: 1 }); // Sort by 'order_list' in ascending order; use -1 for descending

    const exams = await ExamMasterTable.find();
    //

    const results = [];

    for (const item of data) {
      const {
        exam_id,
        exam_mode_id,
        exam_post_id,
        exam_post_tier_id,
        Product_title,
        product_price,
        product_max_price,
        product_validation_period,
        description,
        slug,
      } = item;

      //

      // Find the exam by id
      const selectedExam = exams.find((exam) => exam.id === exam_id[0]);

      // Check if an exam was found
      const examName = selectedExam ? selectedExam.exam_name : "Exam not found";
      //

      //
      //
      //
      //
      //
      //
      // console.log(
      //   "line 138 , Product validation period:",
      //   product_validation_period
      // );

      // const examPostTierResults = await ExamPostTierTable.find({
      //   id: exam_post_tier_id,
      //   exam_id: exam_id,
      //   exam_post_id: exam_post_id,
      // });

      //

      // const counttests = await TestSeriesName.find(
      //   {
      //     post_tier_id: exam_post_tier_id,
      //     category_id: exam_id,
      //   },
      //   "id test_type_id"
      // );

      //

      const testSeries = await TestSeriesName.find({
        category_id: exam_id,
        post_tier_id: exam_post_tier_id,
        test_type_id: exam_mode_id,
      })
        .select("id")
        .lean();

      const testSeriesIds = testSeries.map((ts) => ts.id);

      const testCounts = await TestSeriesPackageTable.aggregate([
        {
          $match: {
            test_series_id: { $in: testSeriesIds },
          },
        },

        {
          $group: {
            _id: null,
            totalTests: { $sum: 1 },
          },
        },
        // Total number of tests
      ]);

      const counts =
        testCounts.length > 0
          ? testCounts[0]
          : {
              totalMockTest: 0,
              totalChapterwiseTests: 0,
              totalSectionalTests: 0,
              totalPreviousYearTests: 0,
              totalTests: 0,
            };

      //

      //

      results.push({
        Product_title,
        _id: item._id,
        id: item.id,
        // totalTestSeries,
        product_price: item.product_price,
        product_max_price: item.product_max_price,
        product_validation_period: item.product_validation_period,
        description: item.description,
        // totalTestSeries: testSeries.length,  // Total number of test series
        totalTests: counts.totalTests,
        examName,
        slug,
        // totalTestSeries: 53,
      });

      //
    }

    //
    res.status(200).json(results);

    //
  } catch (error) {
    res.status(500).json({ message: "an internal server error occured" });
  }
};

exports.IndividualExamTestPassBuy = async (req, res) => {
  try {
    // const product_id = parseInt(req.params.product_id);
    const slug = req.params.product_id;

    const data = await DummyProduct.find({ slug }).lean();

    const exam_id = data[0].exam_id;

    const exam_name = await ExamMasterTable.find({ id: exam_id }).lean();
    const exam_name_list = exam_name.map((name) => name.exam_name);
    const exam_post_ids = data[0].exam_post_id; // Assuming this is an array of IDs
    const exam_post_names = await ExamPostTable.find({
      id: { $in: exam_post_ids },
    }).lean();
    const exam_post_names_list = exam_post_names.map(
      (post) => post.exam_post_name
    );
    const exam_post_tier_id = data[0].exam_post_tier_id;
    const exam_post_tier_name = await ExamPostTierTable.find({
      id: { $in: exam_post_tier_id },
    }).lean();
    const exam_post_tier_list = exam_post_tier_name.map(
      (tier) => tier.post_tier_name
    );
    const exam_mode_id = data[0].exam_mode_id;
    const exam_mode_name = await ExamModeTable.find({
      id: { $in: exam_mode_id },
    }).lean();
    const exam_mode_list = exam_mode_name.map((mode) => mode.exam_mode_name);
    //
    res.status(200).json({
      data,
      exam_name_list,
      exam_post_names_list,
      exam_post_tier_list,
      exam_mode_list,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "error " + error });
  }
};

exports.IndividualExamTestPass = async (req, res) => {
  try {
    //
    let data;
    //
    if (req.body.product_id) {
      const product_id = parseInt(req.body.product_id, 10);
      data = await DummyProduct.find({ id: product_id })
        .select("exam_id exam_post_id exam_post_tier_id")
        .lean();
    } else if (req.body.product) {
      const slug = req.body.product;
      data = await DummyProduct.find({ slug })
        .select("exam_id exam_post_id exam_post_tier_id")
        .lean();
    }
    //
    // const product_id = parseInt(req.body.product_id, 10);
    // const slug = req.body.product;

    //
    // // const exam_id = req.body.exam_id;
    // const data = await DummyProduct.find({ slug }).select("exam_id exam_post_id exam_post_tier_id").lean();

    // const testDataResults = [];
    const { exam_id, exam_post_id, exam_post_tier_id } = data[0];
    // console.log(
    //   "line 137",
    //   exam_id,
    //   exam_post_id,
    //   exam_post_tier_id,
    //   exam_mode_id
    // );

    const aggregationPiepeline = [
      {
        $match: {
          category_id: { $in: exam_id },
        },
      },
      {
        $match: {
          post_tier_id: { $in: exam_post_tier_id },
        },
      },

      //
      //

      //

      //
      {
        $lookup: {
          from: "test_series_package_table",
          localField: "id",
          foreignField: "test_series_id",
          as: "testSeriesPackages",
        },
      },
      {
        $unwind: "$testSeriesPackages",
      },
      {
        $group: {
          _id: {
            post_tier_id: "$post_tier_id",
            test_type_id: "$testSeriesPackages.exam_mode_id",
          },
          count: { $sum: 1 },
        },
      },
      {
        $group: {
          _id: "$_id.post_tier_id",
          counts: {
            $push: {
              test_type_id: "$_id.test_type_id",
              count: "$count",
            },
          },
        },
      },
      {
        $project: {
          _id: 0,
          post_tier_id: "$_id",
          mockTestCount: {
            $sum: {
              $map: {
                input: "$counts",
                as: "item",
                in: {
                  $cond: [
                    { $eq: ["$$item.test_type_id", 1] },
                    "$$item.count",
                    0,
                  ],
                },
              },
            },
          },

          sectionalTestCount: {
            $sum: {
              $map: {
                input: "$counts",
                as: "item",
                in: {
                  $cond: [
                    { $eq: ["$$item.test_type_id", 2] },
                    "$$item.count",
                    0,
                  ],
                },
              },
            },
          },
          chapterwiseTestCount: {
            $sum: {
              $map: {
                input: "$counts",
                as: "item",
                in: {
                  $cond: [
                    { $eq: ["$$item.test_type_id", 3] },
                    "$$item.count",
                    0,
                  ],
                },
              },
            },
          },
          previousYearTestCount: {
            $sum: {
              $map: {
                input: "$counts",
                as: "item",
                in: {
                  $cond: [
                    { $eq: ["$$item.test_type_id", 4] },
                    "$$item.count",
                    0,
                  ],
                },
              },
            },
          },
        },
      },
    ];

    const aggregationResults = await TestSeriesName.aggregate(
      aggregationPiepeline
    );

    const testSeriesPackageCountCache = aggregationResults.reduceRight(
      (acc, item) => {
        acc[item.post_tier_id] = {
          mockTestCount: item.mockTestCount,
          sectionalTestCount: item.sectionalTestCount,
          chapterwiseTestCount: item.chapterwiseTestCount,
          previousYearTestCount: item.previousYearTestCount,
        };
        return acc;
      },
      {}
    );
    // console.log(
    //   "Test Series Package Count Cache:",
    //   testSeriesPackageCountCache
    // );

    const results = await ExamPostTierTable.find(
      {
        id: { $in: exam_post_tier_id },
        exam_id: { $in: exam_id },
        exam_post_id: { $in: exam_post_id },
      },
      "post_tier_name id exam_post_id exam_id"
    ).lean();
    //

    results.forEach(({ id }) => {
      if (!testSeriesPackageCountCache[id]) {
        testSeriesPackageCountCache[id] = {
          mockTestCount: 0,
          sectionalTestCount: 0,
          chapterwiseTestCount: 0,
          previousYearTestCount: 0,
        };
      }
    });

    //

    const testDataResults = results.map(
      ({ post_tier_name, id, exam_post_id, exam_id }) => ({
        post_tier_name,
        id,
        exam_post_id,
        exam_id,
        mockTestCount: testSeriesPackageCountCache[id].mockTestCount || 0,
        sectionalTestCount:
          testSeriesPackageCountCache[id].sectionalTestCount || 0,
        chapterwiseTestCount:
          testSeriesPackageCountCache[id].chapterwiseTestCount || 0,
        previousYearTestCount:
          testSeriesPackageCountCache[id].previousYearTestCount || 0,
      })
    );

    res.status(200).json(testDataResults);
    // res.status(200).json([]);
  } catch (error) {
    res.status(500).json({ message: "an internal server error" });
  }
};

// exports.IndividualExamTestPass = async (req, res) => {
//     try {
//         //
//         //

//         //
//         // const product_id = parseInt(req.body.product_id, 10);
//         const slug = req.body.product;

//         //
//         // // const exam_id = req.body.exam_id;
//         const data = await DummyProduct.find({ slug }).select("exam_id exam_post_id exam_post_tier_id").lean();

//         // const testDataResults = [];
//         const { exam_id, exam_post_id, exam_post_tier_id } = data[0];
//         // console.log(
//         //   "line 137",
//         //   exam_id,
//         //   exam_post_id,
//         //   exam_post_tier_id,
//         //   exam_mode_id
//         // );

//         const aggregationPiepeline = [
//             {
//                 $match: {
//                     category_id: { $in: exam_id },
//                 },
//             },
//             {
//                 $match: {
//                     post_tier_id: { $in: exam_post_tier_id },
//                 },
//             },

//             //
//             //

//             //

//             //
//             {
//                 $lookup: {
//                     from: "test_series_package_table",
//                     localField: "id",
//                     foreignField: "test_series_id",
//                     as: "testSeriesPackages",
//                 },
//             },
//             {
//                 $unwind: "$testSeriesPackages",
//             },
//             {
//                 $group: {
//                     _id: {
//                         post_tier_id: "$post_tier_id",
//                         test_type_id: "$testSeriesPackages.exam_mode_id",
//                     },
//                     count: { $sum: 1 },
//                 },
//             },
//             {
//                 $group: {
//                     _id: "$_id.post_tier_id",
//                     counts: {
//                         $push: {
//                             test_type_id: "$_id.test_type_id",
//                             count: "$count",
//                         },
//                     },
//                 },
//             },
//             {
//                 $project: {
//                     _id: 0,
//                     post_tier_id: "$_id",
//                     mockTestCount: {
//                         $sum: {
//                             $map: {
//                                 input: "$counts",
//                                 as: "item",
//                                 in: {
//                                     $cond: [{ $eq: ["$$item.test_type_id", 1] }, "$$item.count", 0],
//                                 },
//                             },
//                         },
//                     },

//                     sectionalTestCount: {
//                         $sum: {
//                             $map: {
//                                 input: "$counts",
//                                 as: "item",
//                                 in: {
//                                     $cond: [{ $eq: ["$$item.test_type_id", 2] }, "$$item.count", 0],
//                                 },
//                             },
//                         },
//                     },
//                     chapterwiseTestCount: {
//                         $sum: {
//                             $map: {
//                                 input: "$counts",
//                                 as: "item",
//                                 in: {
//                                     $cond: [{ $eq: ["$$item.test_type_id", 3] }, "$$item.count", 0],
//                                 },
//                             },
//                         },
//                     },
//                     previousYearTestCount: {
//                         $sum: {
//                             $map: {
//                                 input: "$counts",
//                                 as: "item",
//                                 in: {
//                                     $cond: [{ $eq: ["$$item.test_type_id", 4] }, "$$item.count", 0],
//                                 },
//                             },
//                         },
//                     },
//                 },
//             },
//         ];

//         const aggregationResults = await TestSeriesName.aggregate(aggregationPiepeline);

//         const testSeriesPackageCountCache = aggregationResults.reduceRight((acc, item) => {
//             acc[item.post_tier_id] = {
//                 mockTestCount: item.mockTestCount,
//                 sectionalTestCount: item.sectionalTestCount,
//                 chapterwiseTestCount: item.chapterwiseTestCount,
//                 previousYearTestCount: item.previousYearTestCount,
//             };
//             return acc;
//         }, {});
//         // console.log(
//         //   "Test Series Package Count Cache:",
//         //   testSeriesPackageCountCache
//         // );

//         const results = await ExamPostTierTable.find(
//             {
//                 id: { $in: exam_post_tier_id },
//                 exam_id: { $in: exam_id },
//                 exam_post_id: { $in: exam_post_id },
//             },
//             "post_tier_name id exam_post_id exam_id"
//         ).lean();
//         //

//         results.forEach(({ id }) => {
//             if (!testSeriesPackageCountCache[id]) {
//                 testSeriesPackageCountCache[id] = {
//                     mockTestCount: 0,
//                     sectionalTestCount: 0,
//                     chapterwiseTestCount: 0,
//                     previousYearTestCount: 0,
//                 };
//             }
//         });

//         //

//         const testDataResults = results.map(({ post_tier_name, id, exam_post_id, exam_id }) => ({
//             post_tier_name,
//             id,
//             exam_post_id,
//             exam_id,
//             mockTestCount: testSeriesPackageCountCache[id].mockTestCount || 0,
//             sectionalTestCount: testSeriesPackageCountCache[id].sectionalTestCount || 0,
//             chapterwiseTestCount: testSeriesPackageCountCache[id].chapterwiseTestCount || 0,
//             previousYearTestCount: testSeriesPackageCountCache[id].previousYearTestCount || 0,
//         }));

//         res.status(200).json(testDataResults);
//         // res.status(200).json([]);
//     } catch (error) {

//         res.status(500).json({ message: "an internal server error" });
//     }
// };

exports.GetIndividualExamPostData = async (req, res) => {
  //
  //
  const { exam_post_id } = req.body;
  //
  try {
    const ExamPostData = await ExamPostTierTable.find({
      exam_post_id: exam_post_id,
    });
    //
    res.status(200).json(ExamPostData);
  } catch (error) {
    res.status(500).json({ message: "an internal server error" });
  }
};

// exports.PostIndividualExamPostTierTestSeriesData = async (req, res) => {
//
//   const { post_tier_id } = req.body;
//   try {
//     const ExamTestSeriesData = await TestSeriesName.find(
//       {
//         post_tier_id: post_tier_id,
//       },
//       "id test_series_name test_type_id"
//     );
//     res.status(200).json(ExamTestSeriesData);
//   } catch (error) {
//     res.status(500).json({ message: "an internal server error" });
//   }
// };

// exports.MyTestSeries = async (req, res) => {
//     const { email_id } = req.body;
//     try {
//         const data = await ProductBuy.find({ email_id: email_id, status: { $in: ["SUCCESS", "PAID"] } }, "product_id");

//         console.log("MY TEST SERIES ", data);
//         // Filter out non-numeric product IDs
//         const productIds = data
//             .map((pb) => pb.product_id)
//             .filter((id) => !isNaN(id) && Number.isInteger(Number(id)))
//             .map((id) => parseInt(id));

//             console.log("productIds", productIds)

//         if (!productIds.length) {
//             return res.status(400).json({
//                 message: "No successful or paid purchases found for this email ID",
//             });
//         }
//         const exams = ExamMasterTable.find();
//         console.log("EXAMS", exams);
//         const  enrichedProducts = await DummyProduct.find({ id: { $in: productIds } });

//         // console.log("ENRICHED PRODUCTS", enrichedProducts);
//         // Map products to include their exam details
//         const products = enrichedProducts.map((product) => {
//             const exam = exams.find((exam) => exam.id === product.exam_id[0]);
//             console.log("EXAM", exam);
//             return {
//                 ...product.toObject(), // Convert Mongoose object to plain JavaScript object
//                 examName: exam.exam_name || null, // Add exam details or null if not found
//             };
//         });

//         console.log("PRODUCTS", products);
//         res.status(200).json(products);
//     } catch (error) {
//         console.error(error); // Log the error to the console for debugging
//         res.status(500).json({ message: "An internal server error occurs" }); // Send a 500 status code for server errors
//     }
// };

exports.MyTestSeries = async (req, res) => {
  const { email_id } = req.body;

  try {
    // Fetch products with a successful or paid status for the given email ID
    const data = await ProductBuy.find(
      { email_id: email_id, status: { $in: ["SUCCESS", "PAID"] } },
      "product_id"
    );

    // Extract and filter product IDs to ensure they are numeric
    const productIds = data
      .map((pb) => pb.product_id)
      .filter((id) => !isNaN(id) && Number.isInteger(Number(id)))
      .map((id) => parseInt(id));

    // If no valid product IDs are found, return a 400 response
    if (!productIds.length) {
      return res.status(400).json({
        message: "No successful or paid purchases found for this email ID",
      });
    }

    // Fetch all exams from the ExamMasterTable
    const exams = await ExamMasterTable.find();
    console.log("Exams:", exams); // Debugging exams data

    // Fetch products matching the filtered product IDs
    const products = await DummyProduct.find({ id: { $in: productIds } });

    // Debugging: Check product exam_id before mapping
    console.log("Products:", products);

    // Map products to include their exam details
    const enrichedProducts = products.map((product) => {
      console.log("Processing product:", product);

      // Debugging: Check product's exam_id
      console.log("Product exam_id:", product.exam_id);

      // Find the associated exam
      const exam = exams.find((exam) => {
        console.log("Matching exam:", exam); // Log each exam being checked
        return exam.id === product.exam_id[0];
      });

      console.log("Matched Exam:", exam); // Check if the exam was found

      return {
        ...product.toObject(), // Convert Mongoose object to plain JavaScript object
        examName: exam.exam_name || null, // Add exam details or null if not found
      };
    });

    // Return the enriched products
    res.status(200).json(enrichedProducts);
  } catch (error) {
    // Log the error for debugging
    console.error("Error in MyTestSeries:", error);

    // Return a 500 response with a meaningful message
    res.status(500).json({ message: "An internal server error occurred" });
  }
};
