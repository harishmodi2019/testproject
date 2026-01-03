const mongoose = require("mongoose");

const userSchema = new mongoose.Schema({
    full_name:{
        type:String,
        required:true,

    },

    emai_id:{
        type:String,
        required:true,

    },
    mobile_number:{
        type:String,
        required:true,
    },
    

})