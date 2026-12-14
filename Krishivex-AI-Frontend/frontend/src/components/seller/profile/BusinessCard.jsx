import {
  Store,
  Building2,
  Receipt,
  CreditCard,
  Briefcase,
  Hash,
} from "lucide-react";

function BusinessCard({ seller }) {
  return (
    <div className="profile-card">

      <div className="card-header">
        <Building2 size={22} />
        <h3>Business Details</h3>
      </div>

      <div className="info-list">

        <div className="info-item">
          <Store size={18} />
          <div>
            <span>Shop Name</span>
            <strong>{seller.shopName || "Not Added"}</strong>
          </div>
        </div>

        <div className="info-item">
          <Briefcase size={18} />
          <div>
            <span>Business Type</span>
            <strong>{seller.businessType || "Retail Seller"}</strong>
          </div>
        </div>

        <div className="info-item">
          <Receipt size={18} />
          <div>
            <span>GST Number</span>
            <strong>{seller.gstNumber || "Not Added"}</strong>
          </div>
        </div>

        <div className="info-item">
          <CreditCard size={18} />
          <div>
            <span>PAN Number</span>
            <strong>{seller.panNumber || "Not Added"}</strong>
          </div>
        </div>

        <div className="info-item">
          <Hash size={18} />
          <div>
            <span>Registration No.</span>
            <strong>{seller.registrationNo || "Not Added"}</strong>
          </div>
        </div>

      </div>

    </div>
  );
}

export default BusinessCard;