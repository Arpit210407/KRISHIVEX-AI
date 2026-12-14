const mongoose=require("mongoose");

const reportExportSchema=new mongoose.Schema({

    reportType:String,

    format:String,

    path:String,

    exportedBy:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"User"
    },

    downloads:{
        type:Number,
        default:0
    }

},{
    timestamps:true
});

module.exports=mongoose.model(
    "ReportExport",
    reportExportSchema
);