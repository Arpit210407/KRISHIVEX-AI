import { useState } from "react";
import { Link } from "react-router-dom";
import Sidebar from "../../components/seller/Sidebar";
import Navbar from "../../components/seller/Navbar";
import "../../Styles/seller/addProduct.css";

function AddProduct() {

  const [formData, setFormData] = useState({
    name: "",
    category: "",
    cropType: "",
    brand: "",
    description: "",
    price: "",
    discount: "",
    gst: "",
    stock: "",
    sku: "",
    weight: "",
    unit: "Kg",
    minOrder: 1,
    status: "In Stock",
  });

  const [images, setImages] = useState([]);

  const handleChange = (e) => {

    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

  };

  return (

    <div className="seller-layout">

      <Sidebar />

      <div className="seller-main">

        <Navbar />

        <div className="add-product-page">

          <div className="page-header">

            <div>

              <h1>Add Product</h1>

              <p>
                Create a new product for your KrishiMitra marketplace.
              </p>

            </div>

            <Link
              to="/seller/products"
              className="back-btn"
            >
              ← Back to Products
            </Link>

          </div>

          <form className="product-form">

            {/* BASIC INFORMATION */}

            <div className="form-card">

              <h2>Basic Information</h2>

              <div className="form-grid">

                <div className="form-group">

                  <label>Product Name *</label>

                  <input
                    type="text"
                    name="name"
                    placeholder="Premium Wheat Seeds"
                    value={formData.name}
                    onChange={handleChange}
                  />

                </div>

                <div className="form-group">

                  <label>Category *</label>

                  <select
                    name="category"
                    value={formData.category}
                    onChange={handleChange}
                  >

                    <option value="">
                      Select Category
                    </option>

                    <option>
                      Seeds
                    </option>

                    <option>
                      Fertilizer
                    </option>

                    <option>
                      Pesticide
                    </option>

                    <option>
                      Equipment
                    </option>

                    <option>
                      Tools
                    </option>

                  </select>

                </div>

                <div className="form-group">

                  <label>Crop Type</label>

                  <input
                    type="text"
                    name="cropType"
                    placeholder="Wheat"
                    value={formData.cropType}
                    onChange={handleChange}
                  />

                </div>

                <div className="form-group">

                  <label>Brand</label>

                  <input
                    type="text"
                    name="brand"
                    placeholder="KrishiMitra"
                    value={formData.brand}
                    onChange={handleChange}
                  />

                </div>

              </div>

              <div className="form-group">

                <label>Description</label>

                <textarea
                  rows="6"
                  name="description"
                  placeholder="Write product description..."
                  value={formData.description}
                  onChange={handleChange}
                />

              </div>

            </div>

            {/* PRICE & INVENTORY */}

<div className="form-card">

  <h2>Pricing & Inventory</h2>

  <div className="form-grid">

    <div className="form-group">

      <label>Price (₹)</label>

      <input
        type="number"
        name="price"
        placeholder="1000"
        value={formData.price}
        onChange={handleChange}
      />

    </div>

    <div className="form-group">

      <label>Discount (%)</label>

      <input
        type="number"
        name="discount"
        placeholder="10"
        value={formData.discount}
        onChange={handleChange}
      />

    </div>

    <div className="form-group">

      <label>GST (%)</label>

      <input
        type="number"
        name="gst"
        placeholder="18"
        value={formData.gst}
        onChange={handleChange}
      />

    </div>

    <div className="form-group">

      <label>Stock Quantity</label>

      <input
        type="number"
        name="stock"
        placeholder="100"
        value={formData.stock}
        onChange={handleChange}
      />

    </div>

    <div className="form-group">

      <label>SKU</label>

      <input
        type="text"
        name="sku"
        placeholder="SKU-1001"
        value={formData.sku}
        onChange={handleChange}
      />

    </div>

    <div className="form-group">

      <label>Weight</label>

      <input
        type="number"
        name="weight"
        placeholder="25"
        value={formData.weight}
        onChange={handleChange}
      />

    </div>

    <div className="form-group">

      <label>Unit</label>

      <select
        name="unit"
        value={formData.unit}
        onChange={handleChange}
      >

        <option>Kg</option>
        <option>Gram</option>
        <option>Litre</option>
        <option>ML</option>
        <option>Packet</option>
        <option>Piece</option>

      </select>

    </div>

    <div className="form-group">

      <label>Minimum Order</label>

      <input
        type="number"
        name="minOrder"
        value={formData.minOrder}
        onChange={handleChange}
      />

    </div>

    <div className="form-group">

      <label>Status</label>

      <select
        name="status"
        value={formData.status}
        onChange={handleChange}
      >

        <option>In Stock</option>
        <option>Low Stock</option>
        <option>Out of Stock</option>

      </select>

    </div>

  </div>

</div>

{/* PRODUCT IMAGES */}

<div className="form-card">

  <h2>Product Images</h2>

  <div className="image-upload-area">

    <input
      type="file"
      multiple
      accept="image/*"
      onChange={(e) =>
        setImages(Array.from(e.target.files))
      }
    />

    <p>
      Drag & Drop images here
    </p>

    <small>
      JPG, PNG, WEBP (Max 5 Images)
    </small>

  </div>

  {images.length > 0 && (

    <div className="preview-grid">

      {images.map((file, index) => (

        <div
          className="preview-card"
          key={index}
        >

          <img
            src={URL.createObjectURL(file)}
            alt=""
          />

          <span>
            {file.name}
          </span>

        </div>

      ))}

    </div>

  )}

</div>

{/* PRODUCT PREVIEW */}

<div className="form-card">

  <h2>Live Preview</h2>

  <div className="preview-product">

    <div className="preview-icon">

      🌾

    </div>

    <h3>

      {formData.name || "Product Name"}

    </h3>

    <p>

      {formData.category || "Category"}

    </p>

    <h2>

      ₹{formData.price || "0"}

    </h2>

    <span>

      {formData.status}

    </span>

  </div>

</div>

{/* SHIPPING INFORMATION */}

<div className="form-card">

  <h2>Shipping Information</h2>

  <div className="form-grid">

    <div className="form-group">

      <label>Shipping Cost (₹)</label>

      <input
        type="number"
        name="shippingCost"
        placeholder="50"
      />

    </div>

    <div className="form-group">

      <label>Estimated Delivery</label>

      <input
        type="text"
        name="deliveryTime"
        placeholder="3-5 Days"
      />

    </div>

    <div className="form-group">

      <label>Return Policy</label>

      <select>

        <option>7 Days</option>
        <option>10 Days</option>
        <option>15 Days</option>
        <option>No Return</option>

      </select>

    </div>

    <div className="form-group">

      <label>Shipping Type</label>

      <select>

        <option>Free Shipping</option>
        <option>Paid Shipping</option>
        <option>Express Delivery</option>

      </select>

    </div>

  </div>

</div>

{/* PRODUCT TAGS */}

<div className="form-card">

  <h2>Product Tags</h2>

  <div className="form-group">

    <label>Tags</label>

    <input
      type="text"
      placeholder="organic, wheat, seed, premium"
    />

    <small>
      Separate multiple tags with commas.
    </small>

  </div>

</div>

{/* SEO */}

<div className="form-card">

  <h2>SEO Information</h2>

  <div className="form-group">

    <label>Meta Title</label>

    <input
      type="text"
      placeholder="SEO Title"
    />

  </div>

  <div className="form-group">

    <label>Meta Description</label>

    <textarea
      rows="4"
      placeholder="SEO Description"
    />

  </div>

</div>

{/* ACTION BUTTONS */}

<div className="submit-actions">

  <button
    type="button"
    className="draft-btn"
  >
    Save Draft
  </button>

  <button
    type="reset"
    className="cancel-btn"
  >
    Reset
  </button>

  <button
    type="submit"
    className="publish-btn"
    onClick={(e) => {

      e.preventDefault();

      if (
        !formData.name ||
        !formData.category ||
        !formData.price
      ) {

        alert(
          "Please fill all required fields."
        );

        return;

      }

      console.log(formData);
      console.log(images);

      alert(
        "Product Published Successfully!"
      );

    }}
  >
    Publish Product
  </button>

</div>

</form>

</div>

</div>

</div>

         

  );

}

export default AddProduct;