import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import Sidebar from "../../components/seller/Sidebar";
import Navbar from "../../components/seller/Navbar";
import api from "../../services/api";

import "../../Styles/seller/inventory.css";

function Inventory() {

  const navigate = useNavigate();

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [status, setStatus] = useState("All");
  const [sortBy, setSortBy] = useState("Newest");

  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    try {

      setLoading(true);

      const { data } =
        await api.get("/products/seller/my-products");

      setProducts(data.products || []);

    } catch (err) {

      console.error(err);

    } finally {

      setLoading(false);

    }
  };

  const updateStock = async (product, amount) => {

    try {

      const newStock = Math.max(
        0,
        Number(product.stock) + amount
      );

      await api.put(`/products/${product._id}/stock`, {
  stock: newStock,
});
      fetchProducts();

    } catch (err) {

      alert(
        err.response?.data?.message ||
        "Unable to update stock."
      );

    }

  };

  const deleteProduct = async (id) => {

    const ok = window.confirm(
      "Delete this product?"
    );

    if (!ok) return;

    try {

      await api.delete(`/products/${id}`);

      fetchProducts();

    } catch (err) {

      alert(
        err.response?.data?.message ||
        "Delete failed."
      );

    }

  };

  const exportCSV = () => {

    const rows = [
      [
        "Product",
        "Category",
        "Price",
        "Stock"
      ]
    ];

    products.forEach((p) => {

      rows.push([
        p.name,
        p.category,
        p.price,
        p.stock
      ]);

    });

    const csv =
      rows
        .map(r => r.join(","))
        .join("\n");

    const blob = new Blob(
      [csv],
      {
        type: "text/csv"
      }
    );

    const url =
      URL.createObjectURL(blob);

    const a =
      document.createElement("a");

    a.href = url;
    a.download = "Inventory.csv";
    a.click();

    URL.revokeObjectURL(url);

  };

  const stats = useMemo(() => {

    const total = products.length;

    const inStock =
      products.filter(
        p => p.stock > 10
      ).length;

    const lowStock =
      products.filter(
        p =>
          p.stock > 0 &&
          p.stock <= 10
      ).length;

    const outStock =
      products.filter(
        p => p.stock === 0
      ).length;

    const value =
      products.reduce(
        (sum, p) =>
          sum +
          Number(p.price) *
          Number(p.stock),
        0
      );

    return {
      total,
      inStock,
      lowStock,
      outStock,
      value
    };

  }, [products]);

  const filteredProducts = useMemo(() => {

    let data = [...products];

    if (search) {

      data = data.filter((p) =>
        p.name
          .toLowerCase()
          .includes(
            search.toLowerCase()
          )
      );

    }

    if (category !== "All") {

      data = data.filter(
        p =>
          p.category === category
      );

    }

    if (status !== "All") {

      data = data.filter((p) => {

        if (status === "In Stock")
          return p.stock > 10;

        if (status === "Low Stock")
          return (
            p.stock > 0 &&
            p.stock <= 10
          );

        if (status === "Out of Stock")
          return p.stock === 0;

        return true;

      });

    }

    switch (sortBy) {

      case "Price Low":

        data.sort(
          (a, b) =>
            a.price - b.price
        );

        break;

      case "Price High":

        data.sort(
          (a, b) =>
            b.price - a.price
        );

        break;

      case "Stock":

        data.sort(
          (a, b) =>
            b.stock - a.stock
        );

        break;

      default:

        data.sort(
          (a, b) =>
            new Date(b.createdAt) -
            new Date(a.createdAt)
        );

    }

    return data;

  }, [
    products,
    search,
    category,
    status,
    sortBy
  ]);

  return (

<div className="seller-layout">

<Sidebar />

<div className="seller-main">

<Navbar />

<div className="inventory-page">

<div className="inventory-header">

<div>

<h1>Inventory Management</h1>

<p>
Manage products, stock and pricing.
</p>

</div>

<div>

<Link
to="/seller/upload"
className="add-product-btn"
>

+ Add Product

</Link>

<button
className="export-btn"
onClick={exportCSV}
>

ðŸ“¥ Export

</button>

</div>

</div>

<div className="inventory-cards">

<div className="inventory-card">
<h2>{stats.total}</h2>
<p>Total Products</p>
</div>

<div className="inventory-card">
<h2>{stats.inStock}</h2>
<p>In Stock</p>
</div>

<div className="inventory-card">
<h2>{stats.lowStock}</h2>
<p>Low Stock</p>
</div>

<div className="inventory-card">
<h2>{stats.outStock}</h2>
<p>Out of Stock</p>
</div>

<div className="inventory-card">
<h2>â‚¹{stats.value.toLocaleString()}</h2>
<p>Inventory Value</p>
</div>

</div>

<div className="inventory-toolbar">

<input
type="text"
placeholder="Search products..."
value={search}
onChange={(e) =>
setSearch(e.target.value)}
/>

<select
value={category}
onChange={(e) =>
setCategory(e.target.value)}
>

<option>All</option>
<option>Seeds</option>
<option>Fertilizer</option>
<option>Pesticide</option>
<option>Equipment</option>

</select>

<select
value={status}
onChange={(e) =>
setStatus(e.target.value)}
>

<option>All</option>
<option>In Stock</option>
<option>Low Stock</option>
<option>Out of Stock</option>

</select>

<select
value={sortBy}
onChange={(e) =>
setSortBy(e.target.value)}
>

<option>Newest</option>
<option>Price Low</option>
<option>Price High</option>
<option>Stock</option>

</select>
</div>

{loading ? (

<div className="loading-container">

<h2>Loading Inventory...</h2>

</div>

) : filteredProducts.length === 0 ? (

<div className="empty-container">

<h2>No Products Found</h2>

<p>

Start by uploading your first product.

</p>

<Link
to="/seller/upload"
className="add-product-btn"
>

+ Upload Product

</Link>

</div>

) : (

<div className="inventory-table-container">

<table className="inventory-table">

<thead>

<tr>

<th>Image</th>

<th>Product</th>

<th>Category</th>

<th>Price</th>

<th>Stock</th>

<th>Status</th>

<th>Manage Stock</th>

<th>Actions</th>

</tr>

</thead>

<tbody>

{filteredProducts.map((product) => (

<tr key={product._id}>

<td>

<img
className="inventory-image"
src={
product.images?.length
? `http://localhost:5000${product.images[0]}`
: product.image
? `http://localhost:5000${product.image}`
: "https://placehold.co/80x80?text=No+Image"
}
alt={product.name}
/>

</td>

<td>

<div className="product-info">

<h4>{product.name}</h4>

<p>

ID : {product._id.slice(-6)}

</p>

</div>

</td>

<td>

{product.category}

</td>

<td>

â‚¹{Number(product.price).toLocaleString()}

</td>

<td>

<strong>

{product.stock}

</strong>

</td>

<td>

{product.stock > 10 ? (

<span className="status in-stock">

In Stock

</span>

) : product.stock > 0 ? (

<span className="status low-stock">

Low Stock

</span>

) : (

<span className="status out-stock">

Out of Stock

</span>

)}

</td>

<td>

<div className="stock-control">

<button
className="minus-btn"
onClick={() =>
updateStock(product,-1)
}
>

âˆ’

</button>

<span>

{product.stock}

</span>

<button
className="plus-btn"
onClick={() =>
updateStock(product,1)
}
>

+

</button>

</div>

</td>

<td>

<div className="action-buttons">

<button
className="view-btn"
title="View"
onClick={() =>
navigate(`/product/${product._id}`)
}
>

ðŸ‘

</button>

<button
className="edit-btn"
title="Edit"
onClick={() =>
navigate(`/seller/edit-product/${product._id}`)
}
>

âœ

</button>

<button
className="delete-btn"
title="Delete"
onClick={() =>
deleteProduct(product._id)
}
>

ðŸ—‘

</button>

</div>

</td>

</tr>

))}

</tbody>

</table>

</div>

)}

</div>

</div>

</div>

);

}

export default Inventory;

