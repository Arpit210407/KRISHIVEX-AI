const mongoose = require("mongoose");

const transactionSchema = new mongoose.Schema(
{
    type:{
        type:String,
        enum:["Credit","Withdrawal","Refund"],
        required:true
    },

    amount:{
        type:Number,
        required:true
    },

    netAmount:{
        type:Number,
        default:0
    },

    description:{
        type:String,
        default:""
    },

    status:{
        type:String,
        enum:["Pending","Completed","Failed"],
        default:"Completed"
    }

},
{
    timestamps:true
});

const withdrawalSchema = new mongoose.Schema(
{
    amount:Number,

    remarks:String,

    status:{
        type:String,
        enum:["Pending","Approved","Rejected"],
        default:"Pending"
    }

},
{
    timestamps:true
});

const walletSchema = new mongoose.Schema(
{

    seller:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"User",
        unique:true,
        required:true
    },

    availableBalance:{
        type:Number,
        default:0
    },

    pendingBalance:{
        type:Number,
        default:0
    },

    lifetimeEarnings:{
        type:Number,
        default:0
    },

    totalWithdrawn:{
        type:Number,
        default:0
    },

    totalOrders:{
        type:Number,
        default:0
    },

    completedOrders:{
        type:Number,
        default:0
    },

    bankDetails:{

        accountHolder:String,

        accountNumber:String,

        bankName:String,

        ifsc:String,

        upi:String

    },

    transactions:[transactionSchema],

    withdrawals:[withdrawalSchema]

},
{
    timestamps:true
});

module.exports=mongoose.model("Wallet",walletSchema);