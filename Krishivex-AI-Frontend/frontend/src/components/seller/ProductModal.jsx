import "./productmodal.css";

function ProductModal({
  isOpen,
  onClose,
  product,
  onEdit,
  onDelete,
}) {
  if (!isOpen || !product) return null;

  const {
    id,
    name,
    brand,
    category,
    description,
    image,
    price,
    discount = 0,
    stock,
    status,
    unit = "Kg",
  } = product;

  const finalPrice =
    discount > 0
      ? price - (price * discount) / 100
      : price;

  return (
    <div className="modal-overlay">
      <div className="product-modal">

        <button
          className="close-btn"
          onClick={onClose}
        >
          ✕
        </button>

        <div className="modal-image">

          {image ? (
            typeof image === "string" &&
            image.startsWith("http") ? (
              <img
                src={image}
                alt={name}
              />
            ) : (
              <div className="emoji-image">
                {image}
              </div>
            )
          ) : (
            <div className="emoji-image">
              🌾
            </div>
          )}

        </div>

        <div className="modal-content">

          <h2>{name}</h2>

          <p className="brand">
            {brand || "No Brand"}
          </p>

          <span className="category">
            {category}
          </span>

          <div className="price-box">

            {discount > 0 && (
              <span className="old-price">
                ₹{price}
              </span>
            )}

            <span className="new-price">
              ₹{finalPrice.toFixed(2)}
            </span>

            {discount > 0 && (
              <span className="discount">
                {discount}% OFF
              </span>
            )}

          </div>

          <p className="stock">
            <strong>Stock:</strong> {stock} {unit}
          </p>

          <p className="status">
            <strong>Status:</strong> {status}
          </p>

          <div className="description">
            <h4>Description</h4>

            <p>
              {description ||
                "No description available."}
            </p>
          </div>

          <div className="modal-actions">

            <button
              className="edit-btn"
              onClick={() => onEdit?.(product)}
            >
              ✏ Edit
            </button>

            <button
              className="delete-btn"
              onClick={() => onDelete?.(id)}
            >
              🗑 Delete
            </button>

            <button
              className="close-action"
              onClick={onClose}
            >
              Close
            </button>

          </div>

        </div>

      </div>
    </div>
  );
}

export default ProductModal;
