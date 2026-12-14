const mongoose = require("mongoose");

const reviewSchema = new mongoose.Schema(

{

  product:{

    type:mongoose.Schema.Types.ObjectId,

    ref:"Product",

    required:true,

  },

  user:{

    type:mongoose.Schema.Types.ObjectId,

    ref:"User",

    required:true,

  },

  seller:{

    type:mongoose.Schema.Types.ObjectId,

    ref:"User",

    required:true,

  },

  order:{

    type:mongoose.Schema.Types.ObjectId,

    ref:"Order",

  },

  rating:{

    type:Number,

    required:true,

    min:1,

    max:5,

  },

  review:{

    type:String,

    trim:true,

    maxlength:1000,

  },

  images:[

    {

      type:String,

    }

  ],

  verifiedPurchase:{

    type:Boolean,

    default:false,

  },

  helpful:{

    type:Number,

    default:0,

  },

  reported:{

    type:Boolean,

    default:false,

  },

  status:{

    type:String,

    enum:[

      "Published",

      "Hidden",

      "Pending",

    ],

    default:"Published",

  },

},

{

  timestamps:true,

}

);

// One review per user per product
reviewSchema.index(

{

  product:1,

  user:1,

},

{

  unique:true,

}

);

module.exports = mongoose.model(

"Review",

reviewSchema

);