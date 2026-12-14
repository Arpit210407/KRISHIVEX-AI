import {
  Mail,
  Phone,
  Globe,
  MapPin,
  Clock,
} from "lucide-react";

function ContactCard({ seller }) {
  return (
    <div className="profile-card">

      <div className="card-header">
        <Phone size={22} />
        <h3>Contact Information</h3>
      </div>

      <div className="info-list">

        <div className="info-item">
          <Mail size={18} />
          <div>
            <span>Email</span>
            <strong>{seller.email || "Not Added"}</strong>
          </div>
        </div>

        <div className="info-item">
          <Phone size={18} />
          <div>
            <span>Mobile Number</span>
            <strong>{seller.phone || "Not Added"}</strong>
          </div>
        </div>

        <div className="info-item">
          <Globe size={18} />
          <div>
            <span>Website</span>
            <strong>{seller.website || "Not Added"}</strong>
          </div>
        </div>

        <div className="info-item">
          <MapPin size={18} />
          <div>
            <span>Business Address</span>
            <strong>{seller.address || "Not Added"}</strong>
          </div>
        </div>

        <div className="info-item">
          <Clock size={18} />
          <div>
            <span>Business Hours</span>
            <strong>{seller.businessHours || "09:00 AM - 06:00 PM"}</strong>
          </div>
        </div>

      </div>

    </div>
  );
}

export default ContactCard;