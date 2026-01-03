const {mongoose} = require('mongoose');
const validator = require('validator');

const TempUserSchema = new mongoose.Schema({
    email_id: String,
    verified_email: Boolean,
    mobile_number: Number,
    otp: Number,
    verified_mobile_number: Boolean,
    full_name: String,
    photo: String,
})

const TempUser = mongoose.model('temp_user', TempUserSchema);

module.exports = TempUser;