const mongoose=require("mongoose");

const scheduledReportSchema=new mongoose.Schema({

    reportType:{
        type:String,
        required:true
    },

    format:{
        type:String,
        default:"pdf"
    },

    frequency:{
        type:String,
        enum:[
            "daily",
            "weekly",
            "monthly"
        ],
        default:"daily"
    },

    time:{
        type:String,
        default:"09:00"
    },

    enabled:{
        type:Boolean,
        default:true
    },

    createdBy:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"User"
    }

},{
    timestamps:true
});

module.exports=mongoose.model(
    "ScheduledReport",
    scheduledReportSchema
);