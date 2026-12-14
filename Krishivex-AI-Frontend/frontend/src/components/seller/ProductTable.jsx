import "./producttable.css";

function ProductTable({
  products = [],
  onView,
  onEdit,
  onDelete,
}) {
  if (!products.length) {
    return (
      <div className="empty-table">
        <h3>No products found.</h3>
      </div>
    );
  }

  const getStatusClass = (status) => {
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
    <div className="product-table-wrapper">
      <table className="product-table">

        <thead>
          <tr>
            <th>#</th>
            <th>Image</th>
            <th>Product</th>
            <th>Brand</th>
            <th>Category</th>
            <th>Price</th>
            <th>Discount</th>
            <th>Final Price</th>
            <th>Stock</th>
            <th>Status</th>
            <th width="180">Actions</th>
          </tr>
        </thead>

        <tbody>
          {products.map((product, index) => {

            const finalPrice =
              product.discount > 0
                ? product.price -
                  (product.price * product.discount) / 100
                : product.price;

            return (
              <tr key={product.id || index}>

                <td>{index + 1}</td>

                <td>
                  {product.image ? (
                    typeof product.image === "string" &&
                    product.image.startsWith("http") ? (
                      <img
                        src={product.image}
                        alt={product.name}
                        className="table-image"
                      />
                    ) : (
                      <div className="emoji-image">
                        {product.image}
                      </div>
                    )
                  ) : (
                    <div className="emoji-image">
                      🌾
                    </div>
                  )}
                </td>

                <td>
                  <strong>{product.name}</strong>
                </td>

                <td>
                  {product.brand || "-"}
                </td>

                <td>
                  {product.category}
                </td>

                <td>
                  ₹{Number(product.price).toLocaleString()}
                </td>

                <td>
                  {product.discount || 0}%
                </td>

                <td className="final-price">
                  ₹{finalPrice.toLocaleString()}
                </td>

                <td>
                  {product.stock}
                </td>

                <td>
                  <span
                    className={`status ${getStatusClass(
                      product.status
                    )}`}
                  >
                    {product.status}
                  </span>
                </td>

                <td>
                  <div className="table-actions">

                    <button
                      className="view-btn"
                      onClick={() => onView?.(product)}
                    >
                      👁 View
                    </button>

                    <button
                      className="edit-btn"
                      onClick={() => onEdit?.(product)}
                    >
                      ✏ Edit
                    </button>

                    <button
                      className="delete-btn"
                      onClick={() => onDelete?.(product)}
                    >
                      🗑 Delete
                    </button>

                  </div>
                </td>

              </tr>
            );
          })}
        </tbody>

      </table>
    </div>
  );
}

export default ProductTable;