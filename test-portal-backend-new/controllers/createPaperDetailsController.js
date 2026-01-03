const { PaperCodeMasterTable } = require("../models/PaperCodeMasterTable");
const { SubjectMasterTable } = require("../models/SubjectMasterTable");



exports.getSubjectMasterTable = async(req, res)=>{
    
    try {
        const response = await SubjectMasterTable.find();
        // console.log(response)
        res.status(200).json(response);
    } catch (error) {
        console.log(error)
    }

}



