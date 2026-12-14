import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

import Sidebar from "../../components/seller/Sidebar";
import Navbar from "../../components/seller/Navbar";
import api from "../../services/api";

import "../../Styles/seller/EditProducts.css";

function EditProducts() {

  const navigate = useNavigate();
  const { id } = useParams();

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [existingImages, setExistingImages] = useState([]);
  const [newImages, setNewImages] = useState([]);
  const [previewImages, setPreviewImages] = useState([]);

  const [product, setProduct] = useState({

    name: "",

    description: "",

    category: "",

    brand: "",

    unit: "Piece",

    price: "",

    stock: "",

    featured: false,

    status: "Pending",

  });

  useEffect(() => {

    loadProduct();

  }, []);

  // ============================
  // LOAD PRODUCT
  // ============================

  const loadProduct = async () => {

    try {

      setLoading(true);

      const { data } = await api.get(
        `/products/${id}`
      );

      const p = data.product;
      console.log("Product:", p);
console.log("Image:", p.image);
console.log("Images:", p.images);

      setProduct({

        name: p.name || "",

        description:
          p.description || "",

        category:
          p.category || "",

        brand:
          p.brand || "",

        unit:
          p.unit || "Piece",

        price:
          p.price || "",

        stock:
          p.stock || "",

        featured:
          p.featured || false,

        status:
          p.status || "Pending",

      });

      setExistingImages(
        p.images || []
      );

    } catch (err) {

      console.error(err);

      alert(
        err.response?.data?.message ||
        "Unable to load product."
      );

      navigate("/seller/inventory");

    } finally {

      setLoading(false);

    }

  };

  // ============================
  // HANDLE INPUT
  // ============================

  const handleChange = (e) => {

    const {
      name,
      value,
      type,
      checked,
    } = e.target;

    setProduct((prev) => ({

      ...prev,

      [name]:
        type === "checkbox"
          ? checked
          : value,

    }));

  };

  // ============================
  // IMAGE SELECT
  // ============================

  const handleImageChange = (e) => {

    const files =
      Array.from(e.target.files);

    setNewImages(files);

    setPreviewImages(

      files.map(file =>
        URL.createObjectURL(file)
      )

    );

  };

  // ============================
  // REMOVE NEW IMAGE
  // ============================

  const removePreviewImage = (index) => {

    const imgs = [...newImages];
    imgs.splice(index,1);

    setNewImages(imgs);

    const previews = [...previewImages];
    previews.splice(index,1);

    setPreviewImages(previews);

  };

  // ============================
  // DELETE EXISTING IMAGE
  // ============================

  const deleteExistingImage =
  async(image)=>{

    const ok = window.confirm(
      "Delete this image?"
    );

    if(!ok) return;

    try{

      await api.delete(

        `/products/${id}/image/${encodeURIComponent(image)}`

      );

      loadProduct();

    }catch(err){

      alert(

        err.response?.data?.message ||

        "Unable to delete image."

      );

    }

  };

  // ============================
  // SAVE PRODUCT
  // ============================

  const saveProduct = async (e) => {

    e.preventDefault();

    try{

      setSaving(true);

      await api.put(

        `/products/${id}`,

        product

      );

      if(newImages.length){

        const formData =
          new FormData();

        newImages.forEach(file=>{

          formData.append(
            "images",
            file
          );

        });

        await api.put(

          `/products/${id}/images`,

          formData,

          {

            headers:{
              "Content-Type":
              "multipart/form-data"
            }

          }

        );

      }

      alert(
        "Product updated successfully."
      );

      navigate(
        "/seller/inventory"
      );

    }catch(err){

      alert(

        err.response?.data?.message ||

        "Unable to update product."

      );

    }finally{

      setSaving(false);

    }

  };

  if(loading){

    return(

      <div className="edit-loading">

        Loading Product...

      </div>

    );

  }

  return(

<div className="seller-layout">

<Sidebar/>

<div className="seller-main">

<Navbar/>

<div className="edit-page">

<div className="edit-header">

<div>

<h1>

Edit Product

</h1>

<p>

Update your marketplace product.

</p>

</div>

<div className="header-buttons">

<button

type="button"

className="secondary-btn"

onClick={()=>

navigate("/seller/inventory")

}

>

Cancel

</button>

</div>

</div>

<form onSubmit={saveProduct}>{/* =========================================
    BASIC INFORMATION
========================================= */}

<div className="edit-card">

<h2>

Basic Information

</h2>

<div className="edit-grid">

<div className="form-group">

<label>

Product Name

</label>

<input
type="text"
name="name"
value={product.name}
onChange={handleChange}
required
/>

</div>

<div className="form-group">

<label>

Category

</label>

<select
name="category"
value={product.category}
onChange={handleChange}
required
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

<option value="Pesticide">
Pesticide
</option>

<option value="Equipment">
Equipment
</option>

<option value="Organic">
Organic
</option>

<option value="Tools">
Tools
</option>

</select>

</div>

<div className="form-group">

<label>

Brand

</label>

<input
type="text"
name="brand"
value={product.brand}
onChange={handleChange}
/>

</div>

<div className="form-group">

<label>

Unit

</label>

<select
name="unit"
value={product.unit}
onChange={handleChange}
>

<option>Piece</option>
<option>Kg</option>
<option>Gram</option>
<option>Litre</option>
<option>Packet</option>
<option>Bag</option>
<option>Bottle</option>

</select>

</div>

</div>

<div className="form-group">

<label>

Description

</label>

<textarea
rows="6"
name="description"
value={product.description}
onChange={handleChange}
/>

</div>

</div>

{/* =========================================
    PRICING & INVENTORY
========================================= */}

<div className="edit-card">

<h2>

Pricing & Inventory

</h2>

<div className="edit-grid">

<div className="form-group">

<label>

Price (₹)

</label>

<input
type="number"
name="price"
value={product.price}
onChange={handleChange}
required
/>

</div>

<div className="form-group">

<label>

Stock

</label>

<input
type="number"
name="stock"
value={product.stock}
onChange={handleChange}
required
/>

</div>

<div className="form-group">

<label>

Status

</label>

<select
name="status"
value={product.status}
onChange={handleChange}
>

<option value="Pending">
Pending
</option>

<option value="Active">
Active
</option>

<option value="Inactive">
Inactive
</option>

<option value="Rejected">
Rejected
</option>

</select>

</div>

<div className="form-group">

<label>

Featured Product

</label>

<div
style={{
display:"flex",
alignItems:"center",
gap:"10px",
marginTop:"10px"
}}
>

<input
type="checkbox"
name="featured"
checked={product.featured}
onChange={handleChange}
/>

<span>

Show in Featured Products

</span>

</div>

</div>

</div>

</div>

{/* =========================================
    IMAGE MANAGEMENT
========================================= */}

<div className="edit-card">

<h2>

Product Images

</h2>

<p>

Current Images

</p>

<div className="image-grid">
  {existingImages.length > 0 ? (

  existingImages.map((image, index) => (

    <div
      key={index}
      className="image-card"
    >
<img
  src={
    image.startsWith("http")
      ? image
      : `http://localhost:5000${image}`
  }
  alt={`Product ${index + 1}`}
/>
      <button
        type="button"
        className="delete-image-btn"
        onClick={() =>
          deleteExistingImage(image)
        }
      >
        Delete
      </button>

    </div>

  ))

) : (

  <div className="empty-images">

    No images available.

  </div>

)}

</div>

<div className="upload-section">

<label className="upload-label">

Upload New Images

</label>

<input
type="file"
multiple
accept="image/*"
onChange={handleImageChange}
/>

<small>

You can select multiple images.

</small>

</div>

{previewImages.length > 0 && (

<>

<h3 className="preview-title">

New Image Preview

</h3>

<div className="image-grid">

{previewImages.map((image,index)=>(

<div
key={index}
className="image-card"
>

<img
src={image}
alt="Preview"
/>

<button
type="button"
className="delete-image-btn"
onClick={()=>
removePreviewImage(index)
}
>

Remove

</button>

</div>

))}

</div>

</>

)}

</div>

{/* ===========================================
    ACTION BUTTONS
=========================================== */}

<div className="action-card">

<div className="action-buttons">

<button
type="submit"
className="save-btn"
disabled={saving}
>

{saving
? "Saving..."
: "Save Changes"}

</button>

<button
type="button"
className="secondary-btn"
onClick={()=>
navigate("/seller/inventory")
}
>

Cancel

</button>

<button
type="button"
className="danger-btn"
onClick={async()=>{

const ok=window.confirm(
"Delete this product?"
);

if(!ok) return;

try{

await api.delete(
`/products/${id}`
);

alert(
"Product deleted successfully."
);

navigate(
"/seller/inventory"
);

}catch(err){

alert(

err.response?.data?.message ||

"Unable to delete product."

);

}

}}
>

Delete Product

</button>

</div>

</div>

</form>

</div>

</div>

</div>

);

}

export default EditProducts;