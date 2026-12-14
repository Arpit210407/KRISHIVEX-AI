import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
  ArrowLeft,
  Package,
  Info,
  Tag,
  Truck,
  Image as ImageIcon,
  Upload,
  X,
  Send,
  CheckCircle,
} from "lucide-react";

import Sidebar from "../../components/seller/Sidebar";
import Navbar from "../../components/seller/Navbar";

import api from "../../services/api";

import "../../Styles/seller/UploadProduct.css";

function UploadProduct() {
  const navigate = useNavigate();

  /* =========================================================
     FORM DATA
     ========================================================= */

  const [formData, setFormData] = useState({
    name: "",
    category: "",
    subcategory: "",
    brand: "",
    unit: "piece",
    description: "",

    price: "",
    originalPrice: "",
    stock: "",
    location: "",

    deliveryAvailable: true,
    deliveryCharge: "0",
    estimatedDelivery: "3-5 days",
  });

  /* =========================================================
     STATES
     ========================================================= */

  const [images, setImages] = useState([]);
  const [imagePreviews, setImagePreviews] = useState([]);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  /* =========================================================
     CREATE IMAGE PREVIEWS
     ========================================================= */

  useEffect(() => {
    const urls = images.map((file) =>
      URL.createObjectURL(file)
    );

    setImagePreviews(urls);

    return () => {
      urls.forEach((url) => URL.revokeObjectURL(url));
    };
  }, [images]);

  /* =========================================================
     INPUT CHANGE
     ========================================================= */

  const handleChange = (e) => {
    const {
      name,
      value,
      type,
      checked,
    } = e.target;

    setFormData((previous) => ({
      ...previous,
      [name]:
        type === "checkbox"
          ? checked
          : value,
    }));
  };

  /* =========================================================
     IMAGE CHANGE
     ========================================================= */

  const handleImageChange = (e) => {
    const selectedFiles = Array.from(
      e.target.files || []
    );

    if (!selectedFiles.length) {
      return;
    }

    setError("");
    setSuccess("");

    if (
      images.length +
        selectedFiles.length >
      5
    ) {
      setError(
        "You can upload a maximum of 5 images."
      );

      e.target.value = "";
      return;
    }

    const validFiles = selectedFiles.filter(
      (file) => {
        const validType =
          file.type === "image/png" ||
          file.type === "image/jpeg" ||
          file.type === "image/jpg";

        const validSize =
          file.size <=
          5 * 1024 * 1024;

        return (
          validType &&
          validSize
        );
      }
    );

    if (
      validFiles.length !==
      selectedFiles.length
    ) {
      setError(
        "Only PNG, JPG and JPEG images up to 5 MB are allowed."
      );

      e.target.value = "";
      return;
    }

    setImages((previous) => [
      ...previous,
      ...validFiles,
    ]);

    e.target.value = "";
  };

  /* =========================================================
     REMOVE IMAGE
     ========================================================= */

  const removeImage = (index) => {
    setImages((previous) =>
      previous.filter(
        (_, imageIndex) =>
          imageIndex !== index
      )
    );
  };

  /* =========================================================
     SUBMIT PRODUCT
     ========================================================= */

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    /* ---------------- VALIDATION ---------------- */

    if (!formData.name.trim()) {
      setError(
        "Please enter the product name."
      );
      return;
    }

    if (!formData.category) {
      setError(
        "Please select a category."
      );
      return;
    }

    if (!formData.description.trim()) {
      setError(
        "Please enter the product description."
      );
      return;
    }

    if (
      !formData.price ||
      Number(formData.price) <= 0
    ) {
      setError(
        "Please enter a valid selling price."
      );
      return;
    }

    if (
      formData.stock === "" ||
      Number(formData.stock) < 0
    ) {
      setError(
        "Please enter a valid stock quantity."
      );
      return;
    }

    if (!images.length) {
      setError(
        "Please upload at least one product image."
      );
      return;
    }

    /* ---------------- FORMDATA ---------------- */

    const productData = new FormData();

    productData.append(
      "name",
      formData.name.trim()
    );

    productData.append(
      "category",
      formData.category
    );

    productData.append(
      "subcategory",
      formData.subcategory
    );

    productData.append(
      "brand",
      formData.brand
    );

    productData.append(
      "unit",
      formData.unit
    );

    productData.append(
      "description",
      formData.description.trim()
    );

    productData.append(
      "price",
      formData.price
    );

    productData.append(
      "originalPrice",
      formData.originalPrice || ""
    );

    productData.append(
      "stock",
      formData.stock
    );

    productData.append(
      "location",
      formData.location
    );

    productData.append(
      "deliveryAvailable",
      formData.deliveryAvailable
    );

    productData.append(
      "deliveryCharge",
      formData.deliveryCharge || "0"
    );

    productData.append(
      "estimatedDelivery",
      formData.estimatedDelivery
    );

    /* ---------------- IMAGES ---------------- */

    images.forEach((image) => {
      productData.append(
        "images",
        image
      );
    });

    /* ---------------- API ---------------- */

    try {
      setLoading(true);

      const response = await api.post(
        "/products",
        productData,
        {
          headers: {
            "Content-Type":
              "multipart/form-data",
          },
        }
      );

      if (response.data?.success) {
        setSuccess(
          "Product submitted successfully for admin approval."
        );

        setTimeout(() => {
          navigate(
            "/seller/products"
          );
        }, 1500);
      } else {
        setError(
          response.data?.message ||
            "Product submission failed."
        );
      }
    } catch (err) {
      console.error(
        "PRODUCT UPLOAD ERROR:",
        err
      );

      setError(
        err.response?.data?.message ||
          "Unable to submit product. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  /* =========================================================
     PAGE
     ========================================================= */

  return (
    <div className="seller-upload-layout">

      {/* =====================================================
          FIXED SIDEBAR
          ===================================================== */}

      <aside className="seller-upload-sidebar">
        <Sidebar />
      </aside>


      {/* =====================================================
          RIGHT CONTENT
          ===================================================== */}

      <div className="seller-upload-main">

        {/* ===================================================
            NAVBAR
            =================================================== */}

        <div className="seller-upload-navbar">
          <Navbar />
        </div>


        {/* ===================================================
            PAGE
            =================================================== */}

        <main className="upload-product-page">

          {/* =================================================
              HEADER
              ================================================= */}

          <div className="upload-header">

            <button
              type="button"
              className="upload-back-btn"
              onClick={() =>
                navigate(
                  "/seller/products"
                )
              }
            >
              <ArrowLeft size={17} />

              <span>
                Back to Products
              </span>
            </button>


            <div className="upload-heading">

              <div className="upload-heading-icon">
                <Package size={26} />
              </div>

              <div>
                <h1>
                  Add New Product
                </h1>

                <p>
                  Add your agricultural
                  product to the marketplace.
                </p>
              </div>

            </div>

          </div>


          {/* =================================================
              APPROVAL NOTICE
              ================================================= */}

          <div className="approval-box">

            <div className="approval-box-icon">
              <CheckCircle size={20} />
            </div>

            <div>
              <h3>
                Admin Approval Required
              </h3>

              <p>
                After you submit this product,
                it will be reviewed by the
                administrator. It will become
                visible to farmers only after
                approval.
              </p>
            </div>

          </div>


          {/* =================================================
              ERROR
              ================================================= */}

          {error && (
            <div className="upload-error">
              <X size={17} />

              <span>
                {error}
              </span>
            </div>
          )}


          {/* =================================================
              SUCCESS
              ================================================= */}

          {success && (
            <div className="upload-success">

              <CheckCircle size={18} />

              <span>
                {success}
              </span>

            </div>
          )}


          {/* =================================================
              FORM
              ================================================= */}

          <form
            className="product-upload-form"
            onSubmit={handleSubmit}
          >

            {/* ===============================================
                PRODUCT INFORMATION
                =============================================== */}

            <section className="upload-section">

              <div className="upload-section-title">

                <div className="section-icon">
                  <Info size={18} />
                </div>

                <div>
                  <h2>
                    Product Information
                  </h2>

                  <p>
                    Enter the basic details
                    of your product.
                  </p>
                </div>

              </div>


              <div className="product-form-grid">

                {/* PRODUCT NAME */}

                <div className="upload-field">

                  <label>
                    Product Name
                    <span>*</span>
                  </label>

                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    placeholder="e.g. Premium Wheat Seeds"
                  />

                </div>


                {/* CATEGORY */}

                <div className="upload-field">

                  <label>
                    Category
                    <span>*</span>
                  </label>

                  <select
                    name="category"
                    value={formData.category}
                    onChange={handleChange}
                  >

                    <option value="">
                      Select Category
                    </option>

                    <option value="Seeds">
                      Seeds
                    </option>

                    <option value="Fertilizer">
                      Fertilizer
                    </option>

                    <option value="Pesticides">
                      Pesticides
                    </option>

                    <option value="Machinery">
                      Machinery
                    </option>

                    <option value="Tools">
                      Tools
                    </option>

                    <option value="Irrigation">
                      Irrigation
                    </option>

                    <option value="Organic">
                      Organic
                    </option>

                    <option value="Other">
                      Other
                    </option>

                  </select>

                </div>


                {/* SUBCATEGORY */}

                <div className="upload-field">

                  <label>
                    Subcategory
                  </label>

                  <input
                    type="text"
                    name="subcategory"
                    value={
                      formData.subcategory
                    }
                    onChange={handleChange}
                    placeholder="e.g. Wheat"
                  />

                </div>


                {/* BRAND */}

                <div className="upload-field">

                  <label>
                    Brand
                  </label>

                  <input
                    type="text"
                    name="brand"
                    value={formData.brand}
                    onChange={handleChange}
                    placeholder="Brand name"
                  />

                </div>


                {/* UNIT */}

                <div className="upload-field">

                  <label>
                    Unit
                    <span>*</span>
                  </label>

                  <select
                    name="unit"
                    value={formData.unit}
                    onChange={handleChange}
                  >

                    <option value="piece">
                      piece
                    </option>

                    <option value="kg">
                      kg
                    </option>

                    <option value="gram">
                      gram
                    </option>

                    <option value="liter">
                      liter
                    </option>

                    <option value="packet">
                      packet
                    </option>

                    <option value="bag">
                      bag
                    </option>

                    <option value="quintal">
                      quintal
                    </option>

                  </select>

                </div>


                {/* DESCRIPTION */}

                <div className="upload-field upload-field-full">

                  <label>
                    Description
                    <span>*</span>
                  </label>

                  <textarea
                    name="description"
                    value={
                      formData.description
                    }
                    onChange={handleChange}
                    placeholder="Describe the product, quality, usage, benefits, etc."
                    maxLength={500}
                  />

                  <small>
                    {
                      formData.description.length
                    }
                    /500
                  </small>

                </div>

              </div>

            </section>


            {/* ===============================================
                PRICE & INVENTORY
                =============================================== */}

            <section className="upload-section">

              <div className="upload-section-title">

                <div className="section-icon">
                  <Tag size={18} />
                </div>

                <div>
                  <h2>
                    Price & Inventory
                  </h2>

                  <p>
                    Set your selling price
                    and available stock.
                  </p>
                </div>

              </div>


              <div className="inventory-form-grid">

                {/* SELLING PRICE */}

                <div className="upload-field">

                  <label>
                    Selling Price
                    <span>*</span>
                  </label>

                  <div className="rupee-input">

                    <span>
                      ₹
                    </span>

                    <input
                      type="number"
                      name="price"
                      value={formData.price}
                      onChange={handleChange}
                      min="0"
                      step="0.01"
                      placeholder="0.00"
                    />

                  </div>

                </div>


                {/* ORIGINAL PRICE */}

                <div className="upload-field">

                  <label>
                    Original Price
                  </label>

                  <div className="rupee-input">

                    <span>
                      ₹
                    </span>

                    <input
                      type="number"
                      name="originalPrice"
                      value={
                        formData.originalPrice
                      }
                      onChange={handleChange}
                      min="0"
                      step="0.01"
                      placeholder="Optional"
                    />

                  </div>

                </div>


                {/* STOCK */}

                <div className="upload-field">

                  <label>
                    Stock Quantity
                    <span>*</span>
                  </label>

                  <input
                    type="number"
                    name="stock"
                    value={formData.stock}
                    onChange={handleChange}
                    min="0"
                    placeholder="Available quantity"
                  />

                </div>


                {/* LOCATION */}

                <div className="upload-field">

                  <label>
                    Product Location
                  </label>

                  <input
                    type="text"
                    name="location"
                    value={formData.location}
                    onChange={handleChange}
                    placeholder="e.g. Lucknow, Uttar Pradesh"
                  />

                </div>

              </div>

            </section>


            {/* ===============================================
                DELIVERY
                =============================================== */}

            <section className="upload-section">

              <div className="upload-section-title">

                <div className="section-icon">
                  <Truck size={18} />
                </div>

                <div>
                  <h2>
                    Delivery
                  </h2>

                  <p>
                    Configure delivery
                    information.
                  </p>
                </div>

              </div>


              <label className="delivery-check">

                <input
                  type="checkbox"
                  name="deliveryAvailable"
                  checked={
                    formData.deliveryAvailable
                  }
                  onChange={handleChange}
                />

                <span>
                  Delivery available
                </span>

              </label>


              <div className="delivery-grid">

                {/* DELIVERY CHARGE */}

                <div className="upload-field">

                  <label>
                    Delivery Charge
                  </label>

                  <div className="rupee-input">

                    <span>
                      ₹
                    </span>

                    <input
                      type="number"
                      name="deliveryCharge"
                      value={
                        formData.deliveryCharge
                      }
                      onChange={handleChange}
                      min="0"
                      step="0.01"
                    />

                  </div>

                </div>


                {/* ESTIMATED DELIVERY */}

                <div className="upload-field">

                  <label>
                    Estimated Delivery
                  </label>

                  <select
                    name="estimatedDelivery"
                    value={
                      formData.estimatedDelivery
                    }
                    onChange={handleChange}
                  >

                    <option value="1-2 days">
                      1-2 days
                    </option>

                    <option value="3-5 days">
                      3-5 days
                    </option>

                    <option value="5-7 days">
                      5-7 days
                    </option>

                    <option value="7-10 days">
                      7-10 days
                    </option>

                    <option value="10-15 days">
                      10-15 days
                    </option>

                  </select>

                </div>

              </div>

            </section>


            {/* ===============================================
                PRODUCT IMAGES
                =============================================== */}

            <section className="upload-section">

              <div className="upload-section-title">

                <div className="section-icon">
                  <ImageIcon size={18} />
                </div>

                <div>
                  <h2>
                    Product Images
                  </h2>

                  <p>
                    Upload up to 5 clear
                    product images.
                  </p>
                </div>

              </div>


              <div className="image-upload-area">

                {/* UPLOAD BOX */}

                <div className="image-upload-left">

                  <label
                    htmlFor="product-images"
                    className="image-upload-box"
                  >

                    <Upload size={28} />

                    <strong>
                      Click to upload images
                    </strong>

                    <span>
                      PNG, JPG, JPEG up to
                      5 MB each
                    </span>

                    <span>
                      Maximum 5 images
                    </span>

                  </label>


                  <input
                    id="product-images"
                    type="file"
                    className="hidden-file"
                    accept="image/png,image/jpeg,image/jpg"
                    multiple
                    onChange={
                      handleImageChange
                    }
                  />

                </div>


                {/* PREVIEW */}

                <div className="image-preview-container">

                  {images.length === 0 ? (

                    <div className="empty-images">
                      <ImageIcon size={30} />

                      <span>
                        No images selected
                      </span>
                    </div>

                  ) : (

                    <div className="image-grid">

                      {images.map(
                        (image, index) => (
                          <div
                            className="image-card"
                            key={
                              image.name +
                              index
                            }
                          >

                            <img
                              src={
                                imagePreviews[
                                  index
                                ]
                              }
                              alt={
                                `Product ${
                                  index + 1
                                }`
                              }
                            />

                            <button
                              type="button"
                              className="remove-image-btn"
                              onClick={() =>
                                removeImage(
                                  index
                                )
                              }
                              aria-label="Remove image"
                            >

                              <X size={14} />

                            </button>

                          </div>
                        )
                      )}

                    </div>

                  )}

                </div>

              </div>

            </section>


            {/* ===============================================
                ACTIONS
                =============================================== */}

            <div className="upload-actions">

              <button
                type="button"
                className="upload-cancel-btn"
                onClick={() =>
                  navigate(
                    "/seller/products"
                  )
                }
                disabled={loading}
              >

                <X size={17} />

                Cancel

              </button>


              <button
                type="submit"
                className="upload-submit-btn"
                disabled={loading}
              >

                {loading ? (

                  <>
                    <span className="upload-spinner" />

                    Submitting...
                  </>

                ) : (

                  <>
                    <Send size={16} />

                    Submit for Approval
                  </>

                )}

              </button>

            </div>

          </form>

        </main>

      </div>

    </div>
  );
}

export default UploadProduct;