import { useState } from "react";
import { useNavigate } from "react-router-dom";
import "./Wishlist.css";

function Wishlist() {

const navigate=useNavigate();

const [wishlist,setWishlist]=useState([

{

_id:"1",

name:"Premium Wheat Seeds",

price:450,

seller:"Green Agro",

image:"🌾",

rating:4.8

},

{

_id:"2",

name:"Organic Fertilizer",

price:780,

seller:"Farm India",

image:"🧪",

rating:4.7

},

{

_id:"3",

name:"Power Sprayer",

price:5200,

seller:"Agri Tools",

image:"🚜",

rating:4.9

}

]);

const removeItem=(id)=>{

setWishlist(prev=>

prev.filter(

item=>item._id!==id

)

);

};

const addToCart=(product)=>{

alert(

`${product.name} added to cart`

);

};

return(

<div className="wishlist-page">

<div className="wishlist-header">

<h1>

❤️ My Wishlist

</h1>

<p>

Save products for later purchase

</p>

</div>

<div className="wishlist-grid">

{wishlist.map(item=>(

<div

className="wishlist-card"

key={item._id}

>

<div className="wishlist-image">

{item.image}

</div>

<h2>

{item.name}

</h2>

<p>

🏪 {item.seller}

</p>

<div className="rating">

⭐ {item.rating}

</div>

<h3>

₹{item.price}

</h3>

<div className="wishlist-buttons">

<button

className="cart-btn"

onClick={()=>

addToCart(item)

}

>

🛒 Add to Cart

</button>
<button

className="buy-btn"

onClick={()=>

navigate("/checkout",{

state:{

product:item

}

})

}

>

⚡ Buy Now

</button>

<button

className="details-btn"

onClick={()=>

navigate(

`/product/${item._id}`

)

}

>

📄 View Details

</button>

<button

className="remove-btn"

onClick={()=>

removeItem(item._id)

}

>

❌ Remove

</button>

</div>

</div>

))}

</div>

{/* ===========================
      EMPTY WISHLIST
=========================== */}

{

wishlist.length===0&&(

<div className="empty-wishlist">

<h1>

❤️

</h1>

<h2>

Wishlist is Empty

</h2>

<p>

Save your favourite agricultural products here.

</p>

<button

className="market-btn"

onClick={()=>

navigate("/marketplace")

}

>

🛒 Explore Marketplace

</button>

</div>

)

}

{/* ===========================
      SUMMARY
=========================== */}

{

wishlist.length>0&&(

<div className="wishlist-summary">

<div className="summary-card">

<h3>

❤️ Saved Products

</h3>

<h1>

{wishlist.length}

</h1>

</div>

<div className="summary-card">

<h3>

💰 Estimated Value

</h3>

<h1>

₹{

wishlist.reduce(

(sum,item)=>

sum+item.price,

0

).toLocaleString()

}

</h1>

</div>

</div>

)

}

</div>

);

}

export default Wishlist;