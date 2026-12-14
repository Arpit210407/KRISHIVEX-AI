import "./productfilters.css";

function ProductFilters({
  search = "",
  setSearch = () => {},
  category = "All",
  setCategory = () => {},
  stockFilter = "All",
  setStockFilter = () => {},
  sortBy = "Newest",
  setSortBy = () => {},
  categories = [
    "All",
    "Seeds",
    "Fertilizer",
    "Pesticide",
    "Equipment",
  ],
}) {
  return (
    <div className="product-filters">
      <div className="filter-group search-box">
        <label>Search</label>

        <input
          type="text"
          placeholder="Search product..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <div className="filter-group">
        <label>Category</label>

        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
        >
          {categories.map((item) => (
            <option key={item} value={item}>
              {item}
            </option>
          ))}
        </select>
      </div>

      <div className="filter-group">
        <label>Stock</label>

        <select
          value={stockFilter}
          onChange={(e) => setStockFilter(e.target.value)}
        >
          <option value="All">All</option>
          <option value="In Stock">In Stock</option>
          <option value="Low Stock">Low Stock</option>
          <option value="Out of Stock">Out of Stock</option>
        </select>
      </div>

      <div className="filter-group">
        <label>Sort By</label>

        <select
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value)}
        >
          <option value="Newest">Newest</option>
          <option value="Price Low">Price Low</option>
          <option value="Price High">Price High</option>
          <option value="Stock">Stock</option>
          <option value="A-Z">A - Z</option>
          <option value="Z-A">Z - A</option>
        </select>
      </div>
    </div>
  );
}

export default ProductFilters;