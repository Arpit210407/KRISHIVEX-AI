import { Link } from "react-router-dom";
import "./productcard.css";

function ProductCard({
  product,
  onEdit,
  onDelete,
  onView,
}) {
  if (!product) return null;

  const {
    id,
    name,
    category,
    price,
    discount = 0,
    stock = 0,
    image,
    status,
    brand,
  } = product;

  const finalPrice =
    discount > 0
      ? price - (price * discount) / 100
      : price;

  const getStatusClass = () => {
    switch (status) {
      case "In Stock":
        return "in-stock";

      case "Low Stock":
        return "low-stock";

      case "Out of Stock":
        return "out-stock";

      default:
        return "";
    }
  };

  return (
    <div className="seller-product-card">
      <div className="product-image-box">
        {image ? (
          typeof image === "string" &&
          image.startsWith("http") ? (
            <img src={image} alt={name} />
          ) : (
            <div className="emoji-image">{image}</div>
          )
        ) : (
          <div className="emoji-image">🌾</div>
        )}

        <span className={`status ${getStatusClass()}`}>
          {status}
        </span>
      </div>

      <div className="product-content">
        <h3>{name}</h3>

        <p className="brand">
          {brand || "No Brand"}
        </p>

        <p className="category">
          {category}
        </p>

        <div className="price-section">
          {discount > 0 ? (
            <>
              <span className="old-price">
                ₹{price}
              </span>

              <span className="new-price">
                ₹{finalPrice.toFixed(0)}
              </span>

              <span className="discount">
                {discount}% OFF
              </span>
            </>
          ) : (
            <span className="new-price">
              ₹{price}
            </span>
          )}
        </div>

        <div className="stock">
          Stock : <strong>{stock}</strong>
        </div>

        <div className="card-actions">
          <button
            onClick={() => onView?.(product)}
            className="view-btn"
          >
            View
          </button>

          <button
            onClick={() => onEdit?.(product)}
            className="edit-btn"
          >
            Edit
          </button>

          <button
            onClick={() => onDelete?.(product)}
            className="delete-btn"
          >
            Delete
          </button>
        </div>

        <Link
          to={`/product/${id}`}
          className="details-link"
        >
          View Details →
        </Link>
      </div>
    </div>
  );
}

export default ProductCard;