import {
  MapPin,
  Mail,
  Crown,
  BadgeCheck,
  Pencil,
} from "lucide-react";

function ProfileHero({
  seller,
  onEdit,
}) {
  return (
    <section className="profile-hero">

      {/* Cover Banner */}

      <div className="hero-cover">

        <img
          src={seller.coverImage}
          alt="Cover"
          className="cover-image"
        />

        <div className="cover-overlay"></div>

      </div>

      {/* Main Hero */}

      <div className="hero-body">

        {/* Profile */}

        <div className="hero-profile">

          <div className="avatar-box">

            <img
              src={
                seller.profileImage ||
                "/images/default-farmer.png"
              }
              alt="Seller"
              className="profile-avatar"
            />

          </div>

          <div className="hero-info">

            <h1>{seller.name}</h1>

            <h3>{seller.shopName}</h3>

            <div className="seller-badges">

              <span className="gold-badge">

                <Crown size={15} />

                Gold Seller

              </span>

              {seller.verified && (

                <span className="verify-badge">

                  <BadgeCheck size={15} />

                  Verified Seller

                </span>

              )}

            </div>

            <div className="seller-meta">

              <span>

                <MapPin size={16} />

                {seller.city}, {seller.state}

              </span>

              <span>

                <Mail size={16} />

                {seller.email}

              </span>

            </div>

          </div>

        </div>

        {/* Button */}

        <button
          className="edit-btn"
          onClick={onEdit}
        >

          <Pencil size={18} />

          Edit Profile

        </button>

      </div>

    </section>
  );
}

export default ProfileHero;