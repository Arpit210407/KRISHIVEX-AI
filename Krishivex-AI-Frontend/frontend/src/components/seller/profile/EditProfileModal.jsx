import { X, Save, Camera } from "lucide-react";

function EditProfileModal({
  open,
  seller,
  setSeller,
  onClose,
  onSave,
}) {

  if (!open) return null;

  const handleChange = (e) => {

    const { name, value } = e.target;

    setSeller((prev) => ({
      ...prev,
      [name]: value,
    }));

  };

  const changeProfile = (e) => {

    const file = e.target.files[0];

    if (!file) return;

    setSeller((prev) => ({
      ...prev,
      profileImage: URL.createObjectURL(file),
    }));

  };

  const changeBanner = (e) => {

    const file = e.target.files[0];

    if (!file) return;

    setSeller((prev) => ({
      ...prev,
      coverImage: URL.createObjectURL(file),
    }));

  };

  return (

    <div className="modal-overlay">

      <div className="profile-modal">

        {/* Header */}

        <div className="modal-header">

          <h2>Edit Seller Profile</h2>

          <button onClick={onClose}>

            <X />

          </button>

        </div>

        {/* Images */}

        <div className="modal-images">

          {/* Banner */}

          <div className="banner-preview">

            <img
              src={seller.coverImage}
              alt=""
            />

            <label className="change-banner">

              <Camera size={18} />

              Change Cover

              <input
                hidden
                type="file"
                accept="image/*"
                onChange={changeBanner}
              />

            </label>

          </div>

          {/* Profile */}

          <div className="profile-preview">

            <img
              src={seller.profileImage}
              alt=""
            />

            <label className="change-profile">

              <Camera size={18} />

              Change Photo

              <input
                hidden
                type="file"
                accept="image/*"
                onChange={changeProfile}
              />

            </label>

          </div>

        </div>

        {/* Form */}

        <div className="edit-grid">

          <div>

            <label>Name</label>

            <input
              name="name"
              value={seller.name}
              onChange={handleChange}
            />

          </div>

          <div>

            <label>Store Name</label>

            <input
              name="shopName"
              value={seller.shopName}
              onChange={handleChange}
            />

          </div>

          <div>

            <label>Email</label>

            <input
              name="email"
              value={seller.email}
              onChange={handleChange}
            />

          </div>

          <div>

            <label>Phone</label>

            <input
              name="phone"
              value={seller.phone}
              onChange={handleChange}
            />

          </div>

          <div>

            <label>Business Type</label>

            <input
              name="businessType"
              value={seller.businessType}
              onChange={handleChange}
            />

          </div>

          <div>

            <label>GST Number</label>

            <input
              name="gstNumber"
              value={seller.gstNumber}
              onChange={handleChange}
            />

          </div>

          <div className="full-width">

            <label>Address</label>

            <input
              name="address"
              value={seller.address}
              onChange={handleChange}
            />

          </div>

          <div className="full-width">

            <label>About Store</label>

            <textarea
              rows="5"
              name="description"
              value={seller.description}
              onChange={handleChange}
            />

          </div>

        </div>

        {/* Footer */}

        <div className="modal-footer">

          <button
            className="cancel-btn"
            onClick={onClose}
          >

            Cancel

          </button>

          <button
            className="save-btn"
            onClick={onSave}
          >

            <Save size={18} />

            Save Changes

          </button>

        </div>

      </div>

    </div>

  );

}

export default EditProfileModal;