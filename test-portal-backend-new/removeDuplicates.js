const fs = require('fs');
const outputPath = "duplicate2.json";

const cursor = db.ranking_table.aggregate([
  {
    $group: {
      _id: {
        email_id: "$email_id",
        exam_mode_id: "$exam_mode_id",
        test_series_id: "$test_series_id",
        paper_code: "$paper_code"
      },
      uniqueIds: { $addToSet: "$_id" },
      count: { $sum: 1 }
    }
  },
  {
    $match: {
      count: { $gt: 1 }
    }
  }
]);

const duplicatesToRemove = [];

cursor.forEach(doc => {
  const idsToRemove = doc.uniqueIds.slice(1); // Keep one document, remove the rest
  const duplicates = db.ranking_table.find({ _id: { $in: idsToRemove } }).toArray();
  duplicatesToRemove.push(...duplicates);
  // Uncomment the next line to actually remove the duplicates after verifying
  // db.myCollection.remove({ _id: { $in: idsToRemove } });
});

// Write duplicates to a file
fs.writeFile(outputPath, JSON.stringify(duplicatesToRemove, null, 2), (err) => {
  if (err) {
    print("Error writing to file:", err);
  } else {
    print("Duplicate documents written to", outputPath);
  }
});











//   const fs = require('fs');
// const outputPath = "duplicates.json";
// const collectionName = "ranking_table";  // Change this to your collection name

// try {
//   const cursor = db[collectionName].aggregate([
//     {
//       $group: {
//         _id: {
//           email_id: "$email_id",
//           exam_mode_id: "$exam_mode_id",
//           test_series_id: "$test_series_id",
//           paper_code: "$paper_code"
//         },
//         uniqueIds: { $addToSet: "$_id" },
//         count: { $sum: 1 }
//       }
//     },
//     {
//       $match: {
//         count: { $gt: 1 }
//       }
//     }
//   ]);

//   const duplicatesToRemove = [];

//   cursor.forEach(doc => {
//     const idsToRemove = doc.uniqueIds.slice(1); // Keep one document, remove the rest
//     const duplicates = db[collectionName].find({ _id: { $in: idsToRemove } }).toArray();
//     duplicatesToRemove.push(...duplicates);
    
//     // Use deleteMany to remove the duplicates
//     db[collectionName].deleteMany({ _id: { $in: idsToRemove } }, (err, res) => {
//       if (err) {
//         print("Error deleting documents:", err);
//       } else {
//         print("Deleted documents count:", res.deletedCount);
//       }
//     });
//   });

//   // Write duplicates to a file
//   fs.writeFile(outputPath, JSON.stringify(duplicatesToRemove, null, 2), (err) => {
//     if (err) {
//       print("Error writing to file:", err);
//     } else {
//       print("Duplicate documents written to", outputPath);
//     }
//   });

// } catch (e) {
//   print("An error occurred:", e);
// } finally {
//   print("Script execution completed.");
// }



//   mongo "mongodb+srv://Testportal:nJQ0JhEPxWiLzYsd@cluster1.gecwg.mongodb.net/ssccglpinnacle?retryWrites=true" removeDuplicates.js


// mongosh "mongodb+srv://Testportal:nJQ0JhEPxWiLzYsd@cluster1.gecwg.mongodb.net/ssccglpinnacle?retryWrites=true" --file removeDuplicates.js



// const fs = require('fs');
// const outputPath = "duplicates.json";

// const cursor = db.ranking_table.aggregate([
//   {
//     $group: {
//       _id: {
//         email_id: "$email_id",
//         exam_mode_id: "$exam_mode_id",
//         test_series_id: "$test_series_id",
//         paper_code: "$paper_code"
//       },
//       uniqueIds: { $addToSet: "$_id" },
//       count: { $sum: 1 }
//     }
//   },
//   {
//     $match: {
//       count: { $gt: 1 }
//     }
//   }
// ]);

// const duplicatesToRemove = [];

// cursor.forEach(doc => {
//   const idsToRemove = doc.uniqueIds.slice(1); // Keep one document, remove the rest
//   const duplicates = db.ranking_table.find({ _id: { $in: idsToRemove } }).toArray();
//   duplicatesToRemove.push(...duplicates);
//   // Uncomment the next line to actually remove the duplicates after verifying
//   db.ranking_table.deleteMany({ _id: { $in: idsToRemove } });
// });

// // Write duplicates to a file
// fs.writeFile(outputPath, JSON.stringify(duplicatesToRemove, null, 2), (err) => {
//   if (err) {
//     print("Error writing to file:", err);
//   } else {
//     print("Duplicate documents written to", outputPath);
//   }
// });
