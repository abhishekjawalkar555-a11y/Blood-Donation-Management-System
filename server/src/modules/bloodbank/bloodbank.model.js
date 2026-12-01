const mongoose = require("mongoose");

const bloodBankSchema = new mongoose.Schema ({
    bankName : {
        type : String,
        required : [true,"bloodBank name is required!"],
        trim : true,
        minlength : 3,
        maxlength : 100
    },
    email : {  
        type : String,
        required : [true , "email is required!"],
        unique : true,
        lowercase : true,
        trim : true,
        match : [/^[^\s@]+@[^\s@]+\.[^\s@]+$/ , "please enter a valid email!"]
    },
    phone : {
        type : String,
        required : [true , "phone number is required!"],
        trim : true,
        match : [/^[6-9]\d{9}$/ , "please enter valid 10-digit indian phone number"]
    },
    address: {
        type : String,
        required : [true , "address is required!"],
        trim : true,
        maxlength : 300
    },
    city: {
        type : String,
        required : [true , "city is required!"],
        trim : true
    },
    state: {
        type : String,
        required : [true , "state is required!"],
        trim : true
    },
    pincode: {
        type : String,
        required : [true , "pincode is required!"],
        trim : true,
        match : [/^[1-9][0-9]{5}$/ , "please enter a valid 6-digit pincode!"]
    },
    licenceNumber : {
        type : String,
        required : [true , "licenceNumber is required!"],
        unique : true,
        trim : true,
        uppercase : true
    },
    isActive : {
        type : Boolean,
        default : true
    }
},{
    timestamps: true
  } 
);

const bloodBank = mongoose.model("bloodBank" , bloodBankSchema);
module.exports = bloodBank;