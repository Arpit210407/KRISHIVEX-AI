import {
  Calendar,
  Clock3,
  Languages,
  ShieldCheck,
  Fingerprint,
} from "lucide-react";

function AccountCard({ seller }) {
  return (
    <div className="profile-card">

      <div className="card-header">
        <ShieldCheck size={22} />
        <h3>Account Information</h3>
      </div>

      <div className="info-list">

        <div className="info-item">
          <Calendar size={18} />
          <div>
            <span>Member Since</span>
            <strong>
              {seller.createdAt
                ? new Date(seller.createdAt).toLocaleDateString()
                : "Not Available"}
            </strong>
          </div>
        </div>

        <div className="info-item">
          <Clock3 size={18} />
          <div>
            <span>Last Login</span>
            <strong>{seller.lastLogin || "Today"}</strong>
          </div>
        </div>

        <div className="info-item">
          <Languages size={18} />
          <div>
            <span>Language</span>
            <strong>{seller.language || "English"}</strong>
          </div>
        </div>

        <div className="info-item">
          <ShieldCheck size={18} />
          <div>
            <span>Account Status</span>
            <strong>{seller.status || "Active"}</strong>
          </div>
        </div>

        <div className="info-item">
          <Fingerprint size={18} />
          <div>
            <span>Seller ID</span>
            <strong>{seller.sellerId || "KRM-10001"}</strong>
          </div>
        </div>

      </div>

    </div>
  );
}

export default AccountCard;