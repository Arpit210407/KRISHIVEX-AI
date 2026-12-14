import { useEffect, useMemo, useState } from "react";
import AdminLayout from "../../components/admin/AdminLayout";
import api from "../../services/api";
import "../../Styles/admin/Orders.css";

function Orders() {

const [loading,setLoading]=useState(true);

const [orders,setOrders]=useState([]);

const [stats,setStats]=useState({});

const [selectedOrder,setSelectedOrder]=useState(null);

const [search,setSearch]=useState("");

const [statusFilter,setStatusFilter]=useState("all");

const [currentPage,setCurrentPage]=useState(1);

const ordersPerPage=10;
const fetchOrders = async()=>{

try{

const res = await api.get("/admin/orders");

setOrders(res.data.orders||[]);

}catch(err){

console.log(err);

}

};
const fetchStats = async()=>{

try{

const res = await api.get("/admin/orders/stats");

setStats(res.data.stats||{});

}catch(err){

console.log(err);

}

};
useEffect(()=>{

const load=async()=>{

setLoading(true);

await Promise.all([

fetchOrders(),

fetchStats()

]);

setLoading(false);

};

load();

},[]);
const updateStatus = async(id,status)=>{

try{

await api.put(`/admin/orders/${id}/status`,{

status

});

fetchOrders();

fetchStats();

}catch(err){

console.log(err);

}

};
const deleteOrder = async(id)=>{

if(!window.confirm("Delete this order?"))

return;

try{

await api.delete(`/admin/orders/${id}`);

fetchOrders();

fetchStats();

}catch(err){

console.log(err);

}

};
const filteredOrders = useMemo(()=>{

return orders.filter(order=>{

const matchesSearch=

(order.orderNumber||"")

.toLowerCase()

.includes(search.toLowerCase())

||

(order.user?.name||"")

.toLowerCase()

.includes(search.toLowerCase())

||

(order.seller?.shopName||"")

.toLowerCase()

.includes(search.toLowerCase());

const matchesStatus=

statusFilter==="all"

||

order.status===statusFilter;

return matchesSearch && matchesStatus;

});

},[orders,search,statusFilter]);
const indexOfLast=currentPage*ordersPerPage;

const indexOfFirst=indexOfLast-ordersPerPage;

const currentOrders=

filteredOrders.slice(

indexOfFirst,

indexOfLast

);

const totalPages=Math.ceil(

filteredOrders.length/ordersPerPage

);
if(loading){

return(

<AdminLayout>

<div className="loading-screen">

Loading Orders...

</div>

</AdminLayout>

);

}
return(

<AdminLayout>

<div className="orders-page">

<div className="page-header">

<div>

<h1>

📦 Order Management

</h1>

<p>

Manage all marketplace orders

</p>

</div>

<button

className="refresh-btn"

onClick={()=>{

fetchOrders();

fetchStats();

}}

>

Refresh

</button>

</div>
<div className="stats-grid">

<div className="stat-card">

<h4>Total Orders</h4>

<h2>{stats.totalOrders||0}</h2>

</div>

<div className="stat-card pending">

<h4>Pending</h4>

<h2>{stats.pending||0}</h2>

</div>

<div className="stat-card confirmed">

<h4>Confirmed</h4>

<h2>{stats.confirmed||0}</h2>

</div>

<div className="stat-card packed">

<h4>Packed</h4>

<h2>{stats.packed||0}</h2>

</div>

<div className="stat-card shipped">

<h4>Shipped</h4>

<h2>{stats.shipped||0}</h2>

</div>

<div className="stat-card delivered">

<h4>Delivered</h4>

<h2>{stats.delivered||0}</h2>

</div>

<div className="stat-card cancelled">

<h4>Cancelled</h4>

<h2>{stats.cancelled||0}</h2>

</div>

<div className="stat-card revenue">

<h4>Total Revenue</h4>

<h2>

₹{Number(stats.revenue||0).toLocaleString()}

</h2>

</div>

</div>
{/* ================= Toolbar ================= */}

<div className="toolbar">

  <input
    type="text"
    placeholder="Search by Order ID, Customer or Seller..."
    value={search}
    onChange={(e)=>setSearch(e.target.value)}
  />

  <select
    value={statusFilter}
    onChange={(e)=>setStatusFilter(e.target.value)}
  >
    <option value="all">All Orders</option>
    <option value="Pending">Pending</option>
    <option value="Confirmed">Confirmed</option>
    <option value="Packed">Packed</option>
    <option value="Shipped">Shipped</option>
    <option value="Delivered">Delivered</option>
    <option value="Cancelled">Cancelled</option>
  </select>

</div>

{/* ================= Orders Table ================= */}

<div className="table-container">

<table className="orders-table">

<thead>

<tr>

<th>Order</th>

<th>Customer</th>

<th>Seller</th>

<th>Products</th>

<th>Amount</th>

<th>Payment</th>

<th>Status</th>

<th>Date</th>

<th>Actions</th>

</tr>

</thead>

<tbody>

{currentOrders.length===0 && (

<tr>

<td colSpan="9" className="empty-row">

No Orders Found

</td>

</tr>

)}

{currentOrders.map((order)=>(

<tr key={order._id}>

<td>

<strong>

{order.orderNumber}

</strong>

</td>

<td>

<div>

<strong>

{order.user?.name||"N/A"}

</strong>

<br/>

<small>

{order.user?.email}

</small>

</div>

</td>

<td>

<div>

<strong>

{order.seller?.shopName||

order.seller?.name||

"N/A"}

</strong>

</div>

</td>

<td>

{order.products?.length||0}

</td>

<td>

₹{Number(order.totalAmount||0).toLocaleString()}

</td>

<td>

{order.payment?.status||"Pending"}

</td>

<td>

<span

className={`status-badge ${order.status.toLowerCase()}`}

>

{order.status}

</span>

</td>

<td>

{new Date(

order.createdAt

).toLocaleDateString()}

</td>

<td>

<div className="action-buttons">

<button

className="view-btn"

onClick={()=>setSelectedOrder(order)}

>

View

</button>

<select

className="status-select"

value={order.status}

onChange={(e)=>

updateStatus(

order._id,

e.target.value

)

}

>

<option>

Pending

</option>

<option>

Confirmed

</option>

<option>

Packed

</option>

<option>

Shipped

</option>

<option>

Delivered

</option>

<option>

Cancelled

</option>

</select>

<button

className="delete-btn"

onClick={()=>

deleteOrder(order._id)

}

>

Delete

</button>

</div>

</td>

</tr>

))}

</tbody>

</table>

</div>
<div className="pagination">

<button
disabled={currentPage===1}
onClick={()=>setCurrentPage(currentPage-1)}
>
Previous
</button>

<span>

Page {currentPage} of {totalPages||1}

</span>

<button
disabled={
currentPage===totalPages||
totalPages===0
}
onClick={()=>setCurrentPage(currentPage+1)}
>
Next
</button>

</div>
{/* ================= ORDER DETAILS MODAL ================= */}

{selectedOrder && (

<div
className="modal-overlay"
onClick={()=>setSelectedOrder(null)}
>

<div
className="order-modal"
onClick={(e)=>e.stopPropagation()}
>

<div className="modal-header">

<h2>

📦 Order Details

</h2>

<button

className="close-btn"

onClick={()=>setSelectedOrder(null)}

>

✕

</button>

</div>

<div className="modal-content">

{/* ================= Order ================= */}

<div className="detail-section">

<h3>Order Information</h3>

<p>

<strong>Order ID:</strong>

{selectedOrder.orderNumber}

</p>

<p>

<strong>Status:</strong>

<span className={`status-badge ${selectedOrder.status.toLowerCase()}`}>

{selectedOrder.status}

</span>

</p>

<p>

<strong>Date:</strong>

{new Date(selectedOrder.createdAt).toLocaleString()}

</p>

</div>

{/* ================= Customer ================= */}

<div className="detail-section">

<h3>Customer</h3>

<p>

<strong>Name:</strong>

{selectedOrder.user?.name}

</p>

<p>

<strong>Email:</strong>

{selectedOrder.user?.email}

</p>

<p>

<strong>Phone:</strong>

{selectedOrder.user?.phone}

</p>

</div>

{/* ================= Seller ================= */}

<div className="detail-section">

<h3>Seller</h3>

<p>

<strong>Shop:</strong>

{selectedOrder.seller?.shopName||

selectedOrder.seller?.name}

</p>

<p>

<strong>Email:</strong>

{selectedOrder.seller?.email}

</p>

<p>

<strong>Phone:</strong>

{selectedOrder.seller?.phone}

</p>

</div>

{/* ================= Shipping ================= */}

<div className="detail-section">

<h3>Shipping Address</h3>

<p>

{selectedOrder.shippingAddress?.name}

</p>

<p>

{selectedOrder.shippingAddress?.phone}

</p>

<p>

{selectedOrder.shippingAddress?.address}

</p>

<p>

{selectedOrder.shippingAddress?.city},

{" "}

{selectedOrder.shippingAddress?.state}

</p>

<p>

{selectedOrder.shippingAddress?.pincode}

</p>

</div>

{/* ================= Payment ================= */}

<div className="detail-section">

<h3>Payment</h3>

<p>

<strong>Method:</strong>

{selectedOrder.payment?.method}

</p>

<p>

<strong>Status:</strong>

{selectedOrder.payment?.status}

</p>

<p>

<strong>Transaction:</strong>

{selectedOrder.payment?.transactionId||

"N/A"}

</p>

</div>

{/* ================= Courier ================= */}

<div className="detail-section">

<h3>Shipping</h3>

<p>

<strong>Courier:</strong>

{selectedOrder.courier||

"Not Assigned"}

</p>

<p>

<strong>Tracking:</strong>

{selectedOrder.trackingNumber||

"Not Available"}

</p>

</div>

{/* ================= Products ================= */}

<div className="detail-section">

<h3>

Products

</h3>

<table className="products-table">

<thead>

<tr>

<th>Image</th>

<th>Name</th>

<th>Qty</th>

<th>Price</th>

<th>Total</th>

</tr>

</thead>

<tbody>

{selectedOrder.products?.map((item,index)=>(

<tr key={index}>

<td>

<img

src={

item.product?.images?.[0]

||

"/placeholder.png"

}

alt=""

className="product-image"

/>

</td>

<td>

{item.product?.name}

</td>

<td>

{item.quantity}

</td>

<td>

₹{item.price}

</td>

<td>

₹{item.price*item.quantity}

</td>

</tr>

))}

</tbody>

</table>

</div>

{/* ================= Summary ================= */}

<div className="detail-section">

<h3>

Order Summary

</h3>

<p>

Subtotal :

₹{selectedOrder.subtotal}

</p>

<p>

Shipping :

₹{selectedOrder.shippingCharge}

</p>

<p>

Tax :

₹{selectedOrder.tax}

</p>

<h2>

Grand Total :

₹{selectedOrder.totalAmount}

</h2>

</div>

</div>

<div className="modal-footer">

<button

className="close-btn"

onClick={()=>setSelectedOrder(null)}

>

Close

</button>

</div>

</div>

</div>

)}
</div>

</AdminLayout>

);

}

export default Orders;