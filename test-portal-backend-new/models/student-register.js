// const { mongoose } = require('mongoose');

// const StudentRegisterSchema = new mongoose.Schema({
//     device_id: String,
//     email_id: String,
//     exam_name: String,
//     exam_post_name: String,
//     exam_post_tier: String,
//     full_name: String,
//     id: String,
//     mobile_number: String,
//     otp: String,
//     otp_status: String,
//     password: String,
//     register_type: String,
//     residence_state: String,
//     status: String,
//     ts: { type: Date, default: Date.now },
//     token: String,
//     token_status: String,
//     goal: [{ type: String }],
//     updated_ts: { type: Date, default: Date.now }
// }, {collection: 'student_register', timestamps: true});

// const StudentRegister = mongoose.model('student_register', StudentRegisterSchema);

// module.exports = {
//     StudentRegister
// };

const { mongoose } = require("mongoose");
const crypto = require("crypto");
const validator = require("validator");
// const bcrypt = require('bcrypt');
const bcrypt = require("bcrypt");

const StudentRegisterSchema = new mongoose.Schema(
  {
    id: {
      // type: String,
      type: Number,
      // required: [true, "please provide us Your id!"],
    },
    full_name: String,
    email_id: {
      type: String,
      required: [true, "please provide your email address"],
      unique: true,
      lowercase: true,
      validate: [validator.isEmail, "Please provide a valid email address"],
    },
    mobile_number: {
      type: String,
      required: [true, "Please provide your mobile number"],
      unique: true,
      validate: {
        validator: function (v) {
          // Regular expression to validate Indian mobile numbers
          return /^[6-9]\d{9}$/.test(v);
        },
        message: (props) => `${props.value} is not a valid mobile number!`,
      },
    },
    device_id: String,
    password: {
      type: String,
      required: [true, "please provide a password"],
      minlength: 4,
      select: false,
    },
    role: {
      type: String,
      enum: ["student", "manager", "employee"],
      default: "student",
    },
    passwordConfirm: {
      type: String,
      required: [true, "Please confirm your passwordConfirm"],
      validate: {
        // "this"only works on CREATE & SAVE
        validator: function (el) {
          return el === this.password;
        },
        message: "Passwords are not same",
      },
    },
    passwordChangedAt: Date,
    passwordResetToken: String,
    passwordResetExpires: Date,
    photo: String,
    active: {
      type: Boolean,
      default: true,
      select: false,
    },
    exam_name: String,
    exam_post_name: String,
    exam_post_tier: String,
    register_type: String,
    residence_state: String,
    goal: [{ type: String }],

    // otp: String,
    // otp_status: String,
    // status: String,
    // token: String,
    // token_status: String,
    ts: { type: Date, default: Date.now },
    // updated_ts: { type: Date, default: Date.now }
  },
  { collection: "student_register", timestamps: true }
);

// PASSWORD ENCRYPTION MIDDLEWARE
StudentRegisterSchema.pre("save", async function (next) {
  // Run this function Only if password is actually modified
  // Imagine the user updating the email so at that time we dont need to envrypt the password again
  if (!this.isModified("password")) return next();

  //Hash the password with the cost of 12// encrypted the password // Here 12 is SALT the password before hashing
  this.password = await bcrypt.hash(this.password, 12);

  // Delete passwordConfirm field
  this.passwordConfirm = undefined;
  next();
});

// ADD PASSWORD CHANGED AT FEILD IN THE COLLECTION
StudentRegisterSchema.pre("save", function (next) {
  if (!this.isModified("password") || this.isNew) return next();

  this.passwordChangedAt = Date.now() - 1000;
  next();
});

// SHOW ONLY USERS WHO ARE ACTIVE --> ELEMINATE ALL THE USERS WHO ARE DEACTIVATED
StudentRegisterSchema.pre(/^find/, function (next) {
  // "this" points to current query
  this.find({ active: { $ne: false } });
  next();
});

// VERIFICATION OF THE PASSWORD DURING LOGIN
StudentRegisterSchema.methods.correctPassword = async function (
  candidatePassword,
  userPassord
) {
  return await bcrypt.compare(candidatePassword, userPassord);
};

// CREATE PASSWORD RESET TOKEN AND PASSWORD EXPIRATION
StudentRegisterSchema.methods.createPasswordResetToken = function () {
  // if (this.passwordResetExpires >= Date.now() + 8 * 60 * 1000) {
  //     return false;
  // }

  //Generating a random 32 character string in hex code // RANDOM HEXADECIMAL STRING
  // const resetToken = crypto.randomBytes(32).toString('hex');
  const resetToken = Math.floor(100000 + Math.random() * 900000).toString();

  //Encrypting the resetToken by hashing and converting it in hex code
  this.passwordResetToken = crypto
    .createHash("sha256")
    .update(resetToken)
    .digest("hex");
  

  //resetToken Expires within 10 min
  this.passwordResetExpires = Date.now() + 10 * 60 * 1000;
  // console.log(this.passwordResetExpires.toLocaleString())

  return resetToken;
};

// CHECK TOKEN EXPIRATION AFTER PASSWORD ARE RESET
StudentRegisterSchema.methods.changedPasswordAfter = function (JWTTimeStamp) {
  // Compairing JWTTimeStamp with Password set at time of creation
  if (this.passwordChangedAt) {
    // Converting passwordChangedAt into time (form) that matched the JWTTimeStamp
    const changedTimestamp = parseInt(
      this.passwordChangedAt.getTime() / 1000,
      10
    );
    
    
    return JWTTimeStamp < changedTimestamp;
  }
  // False means NOT changed
  return false;
};

const StudentRegister = mongoose.model( "student_register", StudentRegisterSchema );

module.exports = { StudentRegister };
