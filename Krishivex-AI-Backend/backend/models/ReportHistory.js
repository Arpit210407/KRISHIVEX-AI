const mongoose = require("mongoose");

const reportHistorySchema = new mongoose.Schema(
{
    reportType:{
        type:String,
        required:true
    },

    format:{
        type:String,
        enum:["pdf","excel","csv","json","word"],
        required:true
    },

    generatedBy:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"User",
        required:true
    },

    downloadUrl:{
        type:String,
        default:""
    },

    fileName:{
        type:String
    },

    fileSize:{
        type:Number,
        default:0
    },

    status:{
        type:String,
        enum:["Success","Failed"],
        default:"Success"
    }

},
{
    timestamps:true
});

module.exports=mongoose.model(
    "ReportHistory",
    reportHistorySchema
);