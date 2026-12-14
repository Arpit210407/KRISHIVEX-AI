import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import api from "../services/api";
import "./ProductDetails.css";

function ProductDetails() {

const navigate=useNavigate();

const {id}=useParams();

const [product,setProduct]=useState(null);

const [loading,setLoading]=useState(true);

const [qty,setQty]=useState(1);

useEffect(()=>{

loadProduct();

},[id]);

const loadProduct=async()=>{

try{

const res=await api.get(`/products/${id}`);

setProduct(res.data.product);

}
catch{

setProduct({

_id:id,

name:"Premium Wheat Seeds",

category:"Seeds",

price:450,

rating:4.8,

seller:"Green Agro",

stock:120,

image:"🌾",

description:

"High quality hybrid wheat seeds suitable for all climatic conditions with excellent yield and disease resistance.",

features:[

"High Germination",

"Disease Resistant",

"Certified Quality",

"Suitable for Rabi Season"

],

});

}
finally{

setLoading(false);

}

};

const addToCart=()=>{

alert(

`${qty} item(s) added to cart`

);

};

if(loading){

return(

<div className="loading">

Loading...

</div>

);

}

return(

<div className="product-details">

<div className="details-left">

<div className="main-image">

<h1>

{product.image}

</h1>

</div>

</div>

<div className="details-right">

<h1>

{product.name}

</h1>

<p>

🏪 Seller :

<strong>

 {product.seller}

</strong>

</p>

<p>

📂 {product.category}

</p>

<h2>

₹{product.price}

</h2>

<div className="rating">

⭐ {product.rating}

</div>

<p>

{product.description}

</p>

<h3>

Features

</h3>

<ul>

{product.features.map((item,index)=>(

<li key={index}>

✅ {item}

</li>

))}

</ul>

<p>

Available Stock :

<strong>

{product.stock}

</strong>

</p>

<div className="quantity-box">

<button

onClick={()=>

setQty(

Math.max(1,qty-1)

)

}

>

-

</button>

<span>

{qty}

</span>

<button

onClick={()=>

setQty(qty+1)

}

>

+

</button>
</div>

<div className="action-buttons">

<button
className="wishlist-btn"
onClick={()=>
alert("Added to Wishlist ❤️")
}
>

❤️ Add to Wishlist

</button>

<button
className="cart-btn"
onClick={addToCart}
>

🛒 Add to Cart

</button>

<button
className="buy-btn"
onClick={()=>
navigate("/checkout",{
state:{
product,
quantity:qty
}
})
}
>

⚡ Buy Now

</button>

</div>

<div className="delivery-card">

<h3>

🚚 Delivery Information

</h3>

<p>

✅ Delivery within 2-5 days

</p>

<p>

📦 Secure Packaging

</p>

<p>

💰 Cash on Delivery Available

</p>

<p>

🔄 7 Days Return Policy

</p>

</div>

<div className="seller-card">

<h3>

🏪 Seller Information

</h3>

<p>

Seller :

<strong>

{product.seller}

</strong>

</p>

<p>

⭐ Rating : 4.8 / 5

</p>

<p>

✔ Verified Seller

</p>

<p>

📞 Customer Support Available

</p>

</div>

<div className="ai-card">

<h3>

🤖 Krishivex AI Recommendation

</h3>

<p>

This product is highly suitable for wheat cultivation during the Rabi season. Based on farmer reviews and previous purchases, it performs well in loamy and alluvial soils and provides excellent germination.

</p>

</div>

<div className="related-products">

<h3>

🌾 Related Products

</h3>

<div className="related-grid">

<div className="related-card">

🌱

<h4>

Rice Seeds

</h4>

<p>

₹520

</p>

</div>

<div className="related-card">

🧪

<h4>

Organic Fertilizer

</h4>

<p>

₹780

</p>

</div>

<div className="related-card">

🚜

<h4>

Power Sprayer

</h4>

<p>

₹5200

</p>

</div>

</div>

</div>

</div>

</div>

);

}

export default ProductDetails;