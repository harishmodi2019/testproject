const AWS = require("aws-sdk"); // Import AWS SDK

// // Configure AWS SDK with your credentials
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

const s3 = new AWS.S3(); // Create an S3 object

export const saveImageOnS3 = async (imageData, imageName) => {
  try {
    if (!imageData || imageName) return null;
    const uploadParams = {
      Bucket: "docxreader-image-v1",
      Key: imageName,
      Body: Buffer.from(imageData, "base64"),
      ContentType: "image/png", // Adjust the content type based on your image type
      // Body: req.body.questionsData.buffer,
      // ACL: "public-read",
    };

    const data = await s3.upload(uploadParams).promise();
    // 
    return data.Location;
  } catch (error) {
    // fs.unlinkSync(localFilePath); // remove the locally saved temporary file as the upload operation got failed 
    console.error("Error uploading file:", error);
    throw error;
  }
};


