import { Globe } from "lucide-react";

import {
  FaFacebook,
  FaInstagram,
  FaLinkedin,
  FaYoutube,
  FaGlobe,
} from "react-icons/fa";

function SocialCard({ seller }) {
  const socialLinks = [
    {
      name: "Website",
      icon: <FaGlobe size={28} />,
      link: seller.website,
    },
    {
      name: "Facebook",
      icon: <FaFacebook size={28} />,
      link: seller.facebook,
    },
    {
      name: "Instagram",
      icon: <FaInstagram size={28} />,
      link: seller.instagram,
    },
    {
      name: "LinkedIn",
      icon: <FaLinkedin size={28} />,
      link: seller.linkedin,
    },
    {
      name: "YouTube",
      icon: <FaYoutube size={28} />,
      link: seller.youtube,
    },
  ];

  return (
    <div className="profile-card social-card">
      <div className="card-header">
        <Globe size={22} />
        <h3>Social Links</h3>
      </div>

      <div className="social-grid">
        {socialLinks.map((item) => (
          <a
            key={item.name}
            href={item.link || "#"}
            target="_blank"
            rel="noreferrer"
            className="social-item"
          >
            {item.icon}
            <span>{item.name}</span>
          </a>
        ))}
      </div>
    </div>
  );
}

export default SocialCard;