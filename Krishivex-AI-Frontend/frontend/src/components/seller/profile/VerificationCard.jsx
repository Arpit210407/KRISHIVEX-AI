import {
  BadgeCheck,
  Mail,
  Phone,
  Receipt,
  CreditCard,
  Landmark,
} from "lucide-react";

function VerificationCard({ seller }) {

  const Item = ({ icon, title, verified }) => (
    <div className="verify-item">

      {icon}

      <span>{title}</span>

      <BadgeCheck
        size={18}
        className={verified ? "verify-success" : "verify-pending"}
      />

    </div>
  );

  return (
    <div className="profile-card">

      <div className="card-header">
        <BadgeCheck size={22} />
        <h3>Verification</h3>
      </div>

      <div className="verify-list">

        <Item
          icon={<Mail size={18} />}
          title="Email Verified"
          verified={seller.emailVerified}
        />

        <Item
          icon={<Phone size={18} />}
          title="Phone Verified"
          verified={seller.phoneVerified}
        />

        <Item
          icon={<Receipt size={18} />}
          title="GST Verified"
          verified={seller.gstVerified}
        />

        <Item
          icon={<CreditCard size={18} />}
          title="PAN Verified"
          verified={seller.panVerified}
        />

        <Item
          icon={<Landmark size={18} />}
          title="Bank Verified"
          verified={seller.bankVerified}
        />

      </div>

    </div>
  );
}

export default VerificationCard;