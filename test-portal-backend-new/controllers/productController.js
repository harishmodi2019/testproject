// controllers/productController.js
const Product = require("../models/Product");
const ProductMetaKey = require("../models/ProductMetaKey");
const AWS = require("aws-sdk");
const axios = require("axios");
const { addTestSeriesName } = require("./testSeriesNameController");
const { TestSeriesName } = require("../models/TestSeriesName");
const TestSeriesProductList = require("../models/TestSeriesProductList");
const { ExamMasterTable } = require("../models/ExamMasterTable");
const { ExamModeTable } = require("../models/ExamModeTable");
const { ExamPostTier } = require("../models/ExamPostTier");
const ExamStandardTable = require("../models/ExamStandard");
const { ExamPostTierTable } = require("../models/ExamPostTierTable");
const { ExamPostTable } = require("../models/ExamPostTable");
const { ProductBuy } = require("../models/ProductBuy");
const DummyProduct = require("../models/DummyProduct");

AWS.config.update({
  accessKeyId: process.env.AWS_ACCESS_KEY,
  secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
  region: process.env.AWS_REGION,
});
//
// console.log(
//   "process.env.AWS_SECRET_ACCESS_KEY",
//   process.env.AWS_SECRET_ACCESS_KEY
// );
// console.log(
//   "process.env.CLOUDFRONT_DOMAIN_NAME",
//   process.env.CLOUDFRONT_DOMAIN_NAME
// );

const s3 = new AWS.S3();

// exports.addProduct = async (req, res) => {
//   try {
//     const {
//       productTitle,
//       seoTitle,
//       seoKeyword,
//       productMRP,
//       productPrice,
//       productImage,
//       productDescription,
//     } = req.body;

//

//     const newProduct = new Product({
//       productTitle,
//       seoTitle,
//       seoKeyword,
//       productMRP,
//       productPrice,
//       productImage,
//       productDescription,
//     });

//     const savedProduct = await newProduct.save();

//     res.status(201).json(savedProduct);
//   } catch (error) {
//     console.error(error);
//     res
//       .status(500)
//       .json({ message: "An error occurred while adding the product.", error });
//   }
// };

exports.getProducts = async (req, res) => {
  try {
    const products = await Product.find();
    res.status(200).json(products);
  } catch (error) {
    console.error(error);
    res
      .status(500)
      .json({ message: "An error occurred while fetching products.", error });
  }
};

exports.addNewProducts = async (req, res) => {
  //

  try {
    //max value of id counting section
    const max_id = await Product.aggregate([
      {
        $group: {
          _id: null,
          maxId: { $max: "$id" },
        },
      },
    ]);
    let maxValueOfId = max_id[0].maxId;
    // if (max_product.length > 0) {
    //   maxValueOfId = parseInt(max_product[0].maxId);
    // }

    // const response = await axios.get(req.body.productimage, {
    //   responseType: "arrayBuffer",
    // });

    // const response = await fetch(req.body.product_image);
    // const fileBuffer = await response.buffer();

    // const fileBuffer = Buffer.from(await ImageData.arrayBuffer());
    // responseType: "arraybuffer",

    // const fileBuffer = Buffer.from(response.data, "binary");

    // const imageData = Buffer.from(req.body.product_image, "base64");
    // const base64Data = req.body.product_image.replace(
    //   /^data:image\/\w+;base64,/,
    //   ""
    // );
    let cloudFrontImageUrl = null;
    if (req.body.product_image) {
      const imageData = Buffer.from(req.body.product_image, "base64");
      // const imageName = `image_${Date.now()}.png`;
      const imageName = req.body.product_image;

      const uploadParams = {
        Bucket: "docxreader-image-v1",
        Key: imageName,
        Body: imageData,
        // Body: Buffer.from(imageData, "base64"),
        ContentType: "image/png", // Adjust the content type based on your image type
      };

      const s3UploadResult = await s3.upload(uploadParams).promise();
      // const imageUrl = s3UploadResult.Location;

      cloudFrontImageUrl = process.env.CLOUDFRONT_DOMAIN_NAME + imageName;
    }

    const examIdArray = JSON.parse(req.body.exam_id);
    const examPostIdArray = JSON.parse(req.body.exam_post_id);
    const examPostTierIdArray = JSON.parse(req.body.exam_post_tier_id);

    const examModeIdArray = JSON.parse(req.body.exam_mode_id);

    const newProduct = new Product({
      id: maxValueOfId + 1,
      product_title: req.body.product_title,
      upload_id: req.body.upload_id,
      orderList: 0,
      seo_title: req.body.seo_title,
      product_permalink: req.body.product_permalink,
      product_price: parseFloat(req.body.product_price),
      product_max_price: parseFloat(req.body.product_max_price),
      product_validation_period: parseInt(
        req.body.product_validation_period,
        10
      ),
      product_image: cloudFrontImageUrl,
      product_mobile_image: req.body.product_mobile_image,
      product_pdf: req.body.product_pdf,
      product_description: req.body.product_description,
      status: parseInt(req.body.status, 10),
      exam_id: examIdArray,
      exam_post_id: examPostIdArray,
      exam_post_tier_id: examPostTierIdArray,
      exam_mode_id: examModeIdArray,
      // variety_id: parseInt(req.body.variety_id),
      // selected_variety_id: parseInt(req.body.selected_variety_id, 10),
    });

    // Attempt to save the new product
    await newProduct.save();
    // const lastId = newProduct.id;
    // res.status(201).json({ message: "product added successfully", lastId });

    //
    res.status(201).json({
      success: true,
      message: "Product added successfully",
      newProduct,
    });
  } catch (error) {
    // Log the error to the console
    console.error("Error saving product:", error);

    // Respond with an error status and message
    res
      .status(500)
      .json({ message: "An error occurred while saving the product", error });
  }
};

exports.addMetakeyProduct = async (req, res) => {
  //
  try {
    const meta_key_max_id = await ProductMetaKey.aggregate([
      {
        $group: {
          _id: null,
          maxId: { $max: "$id" },
        },
      },
    ]);
    let max_value_meta_key_id = meta_key_max_id[0].maxId;

    const newMetaKeyProduct = new ProductMetaKey({
      id: max_value_meta_key_id + 1,
      product_id: req.body.product_id,
      meta_key: req.body.meta_key,
      meta_keywords: req.body.meta_keywords,
    });

    await newMetaKeyProduct.save();
    //
    res.status(201).json({
      message: "Meta key product added successfully",
      newMetaKeyProduct,
    });
  } catch (error) {
    //
    res
      .status(500)
      .json({ message: "An error occurred while saving the product", error });
  }
};

exports.allProducts = async (req, res) => {
  console.log("i got called");
  //
  try {
    const allProductData = await Product.find().sort({ id: -1 });
    console.log("allproductData", allProductData);

    res.status(200).json(allProductData);
  } catch (error) {
    console.error("Error fetching product data:", error);
    res.status(500).json({ message: "internal server error" });
  }
};

// exports.GetProductData = async (req, res) => {
//   // const { id } = req.body;
//   //

//   try {
//     const product = await Product
//       .find

//       // "id product_title product_permalink seo_title product_price product_max_price productimage product_mobile_image product_description"
//       ();
//

//     res.status(200).json(product);
//   } catch (error) {
//
//   }
// };

exports.FetchIndividualProductDetail = async (req, res) => {
  //
  try {
    const { product_id } = req.body;
    //
    const IndividualProduct = await ProductMetaKey.find(
      { product_id: product_id },
      "product_id meta_key meta_keywords"
    );
    res.status(200).json(IndividualProduct);
  } catch (error) {
    res.status(500).json({ message: "An internal server error occured" });
  }
};

exports.UpdateProductData = async (req, res) => {
  try {
    const data = await Product.findOneAndUpdate(
      { id: req.body.id },
      { $set: req.body.changedFields },
      { new: true }
    );
    const metadata = await ProductMetaKey.findOneAndUpdate(
      { product_id: req.body.id },
      { $set: req.body.changedFields },
      { new: true }
    );

    res
      .status(200)
      .json({ message: "Product data and metadata updated successfully" });
  } catch (error) {
    console.error("Error in updateProductData:", error);
    res.status(500).json({ message: "an internal server error" });
  }
};

exports.DeleteProductData = async (req, res) => {
  //
  try {
    const { id } = req.body;
    const data = await Product.findOneAndDelete({ id: id });
    const metaData = await ProductMetaKey.findOneAndDelete({ product_id: id });
    res.status(200).json({ message: "Product deleted successfully", data });
  } catch (error) {
    res.status(500).json({ message: "an internal server error " });
  }
};

exports.GetTestSeriesProductData = async (req, res) => {
  try {
    const productData = await Product.find({}, "id product_title");
    const testSeriesData = await TestSeriesName.find({}, "id test_series_name");
    const combinedData = {
      productData,
      testSeriesData,
    };
    res.status(200).json(combinedData);
  } catch (error) {
    console.error("Error fetching data:", error);
    res.status(500).json({ message: "an internal server error" });
  }
};

exports.TestSeriesInProduct = async (req, res) => {
  try {
    const max_id = await TestSeriesProductList.aggregate([
      {
        $group: {
          _id: null,
          maxId: { $max: "$id" },
        },
      },
    ]);

    let max_id_value = max_id[0].maxId;

    const newTestSeriesAdd = new TestSeriesProductList({
      id: max_id_value + 1,
      product_id: req.body.product_id.value,
      test_series_id: req.body.test_series_id.value,
    });

    await newTestSeriesAdd.save();

    res
      .status(200)
      .json({ message: "Test series added successfully", newTestSeriesAdd });
  } catch (error) {
    res.status(500).json({ message: "an internal server error" });
  }
};

exports.GetTestSeriesDataInProduct = async (req, res) => {
  try {
    // const totalDocuments = await TestSeriesProductList.countDocuments();
    //
    const TestSeriesData = await TestSeriesProductList.aggregate([
      {
        $lookup: {
          from: "products",
          localField: "product_id",
          foreignField: "id",
          as: "product_details",
        },
      },
      {
        $lookup: {
          from: "test_series_name",
          localField: "test_series_id",
          foreignField: "id",
          as: "test_series_details",
        },
      },
      {
        $addFields: {
          product_details: { $arrayElemAt: ["$product_details", 0] },
          test_series_details: { $arrayElemAt: ["$test_series_details", 0] },
        },
      },
      // {
      //   $unwind: "$product_details",
      // },
      // {
      //   $unwind: "$test_series_details",
      // },
      // {
      //   $project: {
      //     _id: null,
      //     id: "$id",
      //     productName: "$product_details.product_title",
      //     date: "$ts",
      //     testSeriesName: "$test_series_details.test_series_name",
      //   },
      // },
      // {
      //   $sort: { id: -1 },
      // },
      // {
      //   $project: {
      //     id: 1,
      //     product_id: 1,
      //     test_series_id: 1,
      //     product_details_size: { $size: "$product_details" },
      //     test_series_details_size: { $size: "$test_series_details" },
      //   },
      // },

      {
        $project: {
          _id: null,
          id: "$id",
          productName: "$product_details.product_title",
          product_id: "$product_id",
          test_series_id: "$test_series_id",
          date: "$ts",
          testSeriesName: "$test_series_details.test_series_name",
        },
      },
      {
        $sort: { id: -1 },
      },
    ]);

    //  // Should print 185
    //

    res.status(200).json({ fetcheddatasuccessfully: TestSeriesData });
  } catch (error) {
    res.status(500).json({ message: "an internal server error occur" });
  }
};

exports.UpdateTestSeriesInProductOverlay = async (req, res) => {
  const { id: id, test_series_id: test_series_id } = req.body;
  //
  try {
    const updateData = await TestSeriesProductList.findOne({ id });
    // const updateData = await TestSeriesProductList.findByIdAndUpdate(
    //   { id },
    //   { test_series_id: test_series_id },
    //   { new: true }
    // );
    //
    if (updateData) {
      // console.log(`updateData.test_series_id: ${updateData.test_series_id}
      // test_series_id: ${test_series_id}`);

      updateData.test_series_id = parseInt(test_series_id);
      updateData.save();
    } else {
      //
      return res
        .status(200)
        .json({ message: "Product not available", updateData });
    }

    res
      .status(200)
      .json({ message: "Product updated successfully", updateData });
  } catch (error) {
    res.status(500).json({ message: "an internal server error occur" });
  }
};

exports.DeleteTestSeriesFromProductData = async (req, res) => {
  try {
    const { id } = req.body;
    const deleteData = await TestSeriesProductList.findOneAndDelete({ id });

    res.status(200).json({ message: "test series Deleted successfully" });
  } catch (error) {
    res.status(400).json({ message: "an error occured" });
  }
};

exports.GetTestTierData = async (req, res) => {
  try {
    const value = parseInt(req.body.value, 10);

    let filter = {};
    let regexPattern;

    if (value === 1) {
      regexPattern = /Tier[- ]?1|tier[- ]?1|CBT[- ]?1|cbt[- ]?1/i;
    } else if (value === 2) {
      regexPattern = /Tier[- ]?2|tier[- ]?2|CBT[- ]?2|cbt[- ]?2/i;
    } else {
      throw new Error("value is not aviable");
    }

    filter.post_tier_name = { $regex: regexPattern };

    const postTierData = await ExamPostTierTable.aggregate([
      { $match: filter },
      {
        $group: {
          _id: null,
          ids: { $push: "$id" },
        },
      },
    ]);

    const postTierIds = postTierData.length > 0 ? postTierData[0].ids : [];
    let testSeriesData = [];

    for (const id of postTierIds) {
      const data = await TestSeriesName.findOne({ post_tier_id: id });
      if (data) {
        testSeriesData.push(data);
      }
    }

    res.status(200).json(testSeriesData);
  } catch (error) {
    res
      .status(500)
      .json({ message: "An internal server error occurred", error });
  }
};

exports.GetExamModeData = async (req, res) => {
  //
  //
  try {
    //
    const exam_mode_id = parseInt(req.body.exam_mode_id);
    //
    const data = await TestSeriesName.find(
      { test_type_id: exam_mode_id },
      " id test_series_name max_price price"
    );
    res.status(200).json(data);
  } catch (error) {
    res.status(500).json({ message: "an internal server error occurs" });
  }
};

exports.FindOutProductPrice = async (req, res) => {
  //
  // const { variety_id, selectedVarietyId } = req.body;
  // const parsedVariety_id = parseInt(variety_id);
  // const parsed_selected_variety_id = parseInt(selectedVarietyId);
  //
  //

  try {
    const data = await Product.find(
      {
        variety_id: parsedVariety_id,
        selected_variety_id: parsed_selected_variety_id,
      },
      "id product_price product_validation_period product_max_price"
    );
    res.status(200).json(data);
  } catch (error) {
    res.status(500).json({ message: "an internal server error occurs" });
  }
};

exports.ChooseYourExamData = async (req, res) => {
  try {
    const data = await ExamMasterTable.find({}, " id exam_name");
    res.status(200).json(data);
  } catch (error) {
    res.status(500).json({ message: "an internal server error occur" });
  }
};

exports.SelectYourExamPost = async (req, res) => {
  //
  // const exam_id = parseInt(req.body.exam_id, 10);

  //
  try {
    const data = await ExamPostTable.find({}, "id exam_post_name");
    res.status(200).json(data);
  } catch (error) {
    res.status(500).json({ message: "an internal server error occur" });
  }
};

exports.SelectYourPostTierData = async (req, res) => {
  //
  try {
    // const exam_post_id = parseInt(req.body.exam_post_id, 10);
    //
    const data = await ExamPostTierTable.find({}, " id post_tier_name");
    res.status(200).json(data);
    //
  } catch (error) {
    res.status(200).json({ message: "an internal server error occurs" });
  }
};

exports.GetYourExamModeData = async (req, res) => {
  try {
    const data = await ExamModeTable.find();
    res.status(200).json(data);
  } catch (error) {
    res.status(200).json({ message: "an internal server error occurs" });
  }
};

exports.GetPostExamIDData = async (req, res) => {
  //
  //
  const exam_id = req.body.exam_id;
  try {
    const data = await Product.find({ exam_id: { $in: [exam_id] } });
    res.status(200).json(data);
  } catch (error) {
    res.status(200).json({ message: "an internal server error occur" });
  }
};

exports.GetUserExamIdData = async (req, res) => {
  try {
    const exam_id = req.body.exam_id;
    const data = await ExamPostTable.find({ exam_id: exam_id });
    res.status(200).json(data);
  } catch (error) {
    res.status(200).json({ message: "an internal server error occur" });
  }
};

exports.GetUserPostTierData = async (req, res) => {
  try {
    const exam_id = req.body.exam_id;
    const data = await ExamPostTierTable.find({ exam_id: exam_id });
    res.status(200).json(data);
  } catch (error) {
    res.status(500).json({ message: "an internal server error occurs" });
  }
};

exports.SubmitProductInformationData = async (req, res) => {
  //

  try {
    res.status(200).json({ message: "i got result successfully" });
  } catch (error) {
    res.status(200).json({ message: "an internal server error occurs" });
  }
};

//   const {
//     exam_id,
//     exam_post_id,
//     exam_post_tier_id,
//     exam_mode_id,
//   } = req.body.formData;

//   console.log(
//     "Extracted data:",
//     exam_id,
//     exam_post_id,
//     exam_post_tier_id,
//     exam_mode_id
//   );

//   try {
//     const matchingProducts = await Product.aggregate([
//       {
//         $match: {
//           exam_id: { $eq: exam_id },
//         },
//       },
//       {
//         $match: {
//           $expr: {
//             $and: [
//               { $setEquals: ["$exam_post_id", exam_post_id] },
//               { $setEquals: ["$exam_post_tier_id", exam_post_tier_id] },
//               { $setEquals: ["$exam_mode_id", exam_mode_id] },
//             ],
//           },
//         },
//       },
//       { $project: { _id: 1, id: 1 } },
//     ]);

//     if (matchingProducts.length > 0) {
//       res.status(200).json({ id: matchingProducts[0].id });
//     } else {
//       res
//         .status(404)
//         .json({ message: "No product found that matches all criteria" });
//     }
//   } catch (error) {
//     console.error("Error during aggregation:", error); // Log full error details
//     res.status(500).json({ message: "An internal server error occurred" });
//   }
// };

// exports.PurchaseOrders = async (req, res) => {
//
//   try {
//     const { email_id } = req.body;

//     const data = await ProductBuy.find({
//       email_id: email_id,
//       status: { $in: ["SUCCESS", "PAID"] },
//     });

//     if (!data.length) {
//       const emailExists = await ProductBuy.exists({ email_id: email_id });
//       if (emailExists) {
//         return res
//           .status(200)
//           .json({ message: "You have not bought any product yet." });
//       } else {
//         return res
//           .status(200)
//           .json({ message: "No purchases found for this email ID." });
//       }
//     }

//     //

//     const productIdsWithEmails = data.map((purchase) => ({
//       product_id: purchase.product_id,
//       email_id: purchase.email_id,
//     }));

//     //

//     const product_Ids = productIdsWithEmails.map((item) =>
//       parseInt(item.product_id)
//     );

//

//     const products = await DummyProduct.find(
//       { id: { $in: product_Ids } },
//       "Product_title id product_price product_validation_period"
//     );
//     //
//     //
//     //

//     const detailedPurchases = data
//       .map((purchase) => {
//         //
//         const product = products.find(
//           (prod) => prod.id === parseInt(purchase.product_id)
//         );
//         if (product) {
//           return {
//             order_id: purchase.order_id,
//             product_id: purchase.product_id,
//             product_title: product.Product_title,
//             product_price: product.product_price,
//             product_validation_period: product.product_validation_period,
//           };
//         } else {
//           return null; // Return null if no product is found
//         }
//       })
//       .filter((purchase) => purchase !== null);

//     //

//     //

//     //
//     //

//     res.status(200).json(detailedPurchases);
//   } catch (error) {
//     res.status(500).json({ message: "an internal server error occur" });
//   }
// };

exports.PurchaseOrders = async (req, res) => {
  try {
    const { email_id, id } = req.body;

    //

    const data = await ProductBuy.find({
      email_id: email_id,
      status: { $in: ["SUCCESS", "PAID"] },
    });

    if (!data.length) {
      const emailExists = await ProductBuy.exists({ email_id: email_id });
      if (emailExists) {
        return res
          .status(200)
          .json({ message: "You have not bought any product yet." });
      } else {
        return res
          .status(200)
          .json({ message: "No purchases found for this email ID." });
      }
    }

    // Filter out non-numeric product_ids at the mapping stage
    const product_Ids = data
      .map((purchase) => purchase.product_id)
      .filter((id) => !isNaN(id) && Number.isInteger(Number(id))) // Ensure the ID is numeric and an integer
      .map((id) => parseInt(id));

    const products = await DummyProduct.find(
      { id: { $in: product_Ids } },
      "Product_title id product_price product_validation_period exam_id slug"
    );

    // console.log("PRODUCTS", products);

    const exams = await ExamMasterTable.find();

    const detailedPurchases = data
      .map((purchase) => {
        const product = products.find(
          (prod) => prod.id === parseInt(purchase.product_id)
        );

        console.log("PURCHASES", purchase);

        if (product) {
          const selectedExam = exams.find(
            (exam) => exam.id === product.exam_id[0]
          );
          return {
            order_id: purchase.order_id,
            product_id: purchase.product_id,
            product_title: product.Product_title,
            product_price: product.product_price,
            product_validation_period: product.product_validation_period,
            slug: product.slug,
            examId: selectedExam.id,
            examName: selectedExam.exam_name,
          };
        } else {
          return null; // Return null if no product is found
        }
      })
      .filter((purchase) => purchase !== null);

    console.log("DETAILED PURCHASE: ", detailedPurchases);

    res.status(200).json(detailedPurchases);
  } catch (error) {
    console.error("Error occurred:", error);
    res.status(500).json({ message: "An internal server error occurred" });
  }
};
