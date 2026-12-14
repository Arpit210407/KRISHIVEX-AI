const Order = require("../models/Order");
exports.getOrders = async(req,res)=>{

try{

const orders = await Order.find()
  .populate("user", "name email phone")
  .populate("seller", "name shopName phone")
  .populate("products.product", "name images price")
  .sort({ createdAt: -1 })
  .lean();
  
res.json({
success:true,
count:orders.length,
orders
});
} catch (err) {
    console.error(err);

    res.status(500).json({
        success: false,
        message: err.message,
    });
}

};
exports.getOrderById = async(req,res)=>{

try{

const order = await Order.findById(req.params.id)

.populate("user")

.populate("seller")

.populate("products.product");

if(!order){

return res.status(404).json({

success:false,

message:"Order not found"

});

}

res.json({

success:true,

order

});

} catch (err) {
    console.error(err);

    res.status(500).json({
        success: false,
        message: err.message,
    });
}

};
exports.updateOrderStatus = async(req,res)=>{

try{

const {status,courier,trackingNumber}=req.body;

const order = await Order.findById(req.params.id);

if(!order){

return res.status(404).json({

success:false,

message:"Order not found"

});

}

const validStatuses = [
  "Pending",
  "Confirmed",
  "Packed",
  "Shipped",
  "Delivered",
  "Cancelled",
];

if (status) {
  if (!validStatuses.includes(status)) {
    return res.status(400).json({
      success: false,
      message: "Invalid order status",
    });
  }
  order.status = status;
}

if(courier!==undefined)
order.courier=courier;

if(trackingNumber!==undefined)
order.trackingNumber=trackingNumber;

await order.save();

res.json({

success:true,

message:"Order Updated",

order

});
} catch (err) {
    console.error(err);

    res.status(500).json({
        success: false,
        message: err.message,
    });
}

};
exports.deleteOrder = async(req,res)=>{

try{

const order = await Order.findById(req.params.id);

if (!order) {
  return res.status(404).json({
    success: false,
    message: "Order not found",
  });
}

await order.deleteOne();

res.json({

success:true,

message:"Order Deleted"

});

}catch (err) {
  console.error(err);

  res.status(500).json({
    success: false,
    message: err.message,
  });
}

};
exports.getOrderStats = async(req,res)=>{

try{

const totalOrders = await Order.countDocuments();

const pending = await Order.countDocuments({
status:"Pending"
});

const confirmed = await Order.countDocuments({
status:"Confirmed"
});

const packed = await Order.countDocuments({
status:"Packed"
});

const shipped = await Order.countDocuments({
status:"Shipped"
});

const delivered = await Order.countDocuments({
status:"Delivered"
});

const cancelled = await Order.countDocuments({
status:"Cancelled"
});

const revenueData = await Order.aggregate([
{
$match:{
status:"Delivered"
}
},
{
$group:{
_id:null,
revenue:{
$sum:"$totalAmount"
}
}
}
]);

const revenue =
revenueData.length>0
? revenueData[0].revenue
:0;

res.json({

success:true,

stats:{

totalOrders,

pending,

confirmed,

packed,

shipped,

delivered,

cancelled,

revenue

}

});
} catch (err) {
    console.error(err);

    res.status(500).json({
        success: false,
        message: err.message,
    });
}

};