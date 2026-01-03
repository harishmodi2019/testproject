const { TestSeriesName } = require("../models/TestSeriesName");
const { ExamPostTierTable } = require("../models/ExamPostTierTable");
exports.addTestSeriesName = async (req, res) => {
  try {
    const {
      id,
      category_id,
      post_tier_id,
      test_type_id,
      test_series_name,
      price,
      max_price,
      test_series_start_date,
      test_series_start_time,
      test_series_end_date,
      test_series_end_time,
      content,
      orderList,
      status,
    } = req.body;

    const data = new TestSeriesName({
      id,
      category_id,
      post_tier_id,
      test_type_id,
      test_series_name,
      price,
      max_price,
      test_series_start_date,
      test_series_start_time,
      test_series_end_date,
      test_series_end_time,
      content,
      orderList,
      status,
    });
    const response = await data.save();

    // 
    res.status(200).json(response);
  } catch (error) {
    
  }
};

exports.getTestSeriesName = async (req, res) => {
  try {
    // let count_id=0;
    const data = await TestSeriesName.find().sort({ id: -1 });
    // 
    res.status(200).json(data);
  } catch (error) {
    
  }
};

exports.getPostTierTable = async (req, res) => {
  const exam_id = req.body.exam_id;
  let post_tier_name_array = [{ post_tier_name: "Select Post Tier Name" }];
  // 
  try {
    const data = await ExamPostTierTable.find({ exam_id: exam_id });
    for (let i = 0; i < data.length; i++) {
      post_tier_name_array.push({
        post_tier_name: data[i].post_tier_name,
        post_tier_id: data[i].id,
      });
    }
    res.json(post_tier_name_array);
    // res.send("fetching....")
  } catch (error) {
    
  }
};

exports.updateTestSeries = async (req, res) => {
  // const { id } = req.params; // Get the ID from the URL parameters
  const id = "" + req.body.id;
  
  const updateData = req.body; // The new data for the test series
  // console.log(updateData)

  const cleanData = Object.entries(updateData)
    .filter(([key, value]) => value !== "")
    .reduce((acc, [key, value]) => {
      acc[key] = value;
      return acc;
    }, {});

  // 

  try {
    // const data = await TestSeriesName.findOne(id);

    const updatedTestSeries = await TestSeriesName.findOneAndUpdate(
      { id: id },
      cleanData,
      { new: true }
    );
    // console.log(data)
    // res.json(updatedTestSeries);
    //   if (!updatedTestSeries) {
    //     return res.status(404).send({ message: "Test series not found" });
    //   }
    // console.log(updatedTestSeries)
    res.status(200).send(updatedTestSeries);
  } catch (error) {
    console.error("Failed to update test series:", error);
    res.status(500).send({ message: "Error updating test series" });
  }
};
