import { useState } from "react";
import {
  Search,
  RotateCcw,
  Filter,
  Calendar,
  Users,
  Store,
  Package,
  MapPin,
} from "lucide-react";

import "../../../Styles/admin/Reports.css";

function ReportFilters({ onFilter }) {

  const [filters, setFilters] = useState({
    search: "",
    reportType: "all",
    status: "all",
    paymentStatus: "all",
    state: "",
    district: "",
    category: "",
    seller: "",
    farmer: "",
    fromDate: "",
    toDate: "",
    exportFormat: "pdf",
  });

  const handleChange = (e) => {
    setFilters({
      ...filters,
      [e.target.name]: e.target.value,
    });
  };

  const applyFilters = () => {
    if (onFilter) {
      onFilter(filters);
    }
  };

  const resetFilters = () => {
    const reset = {
      search: "",
      reportType: "all",
      status: "all",
      paymentStatus: "all",
      state: "",
      district: "",
      category: "",
      seller: "",
      farmer: "",
      fromDate: "",
      toDate: "",
      exportFormat: "pdf",
    };

    setFilters(reset);

    if (onFilter) {
      onFilter(reset);
    }
  };

  return (
    <div className="report-filters">

      <div className="filters-header">

        <h2>

          <Filter size={22} />

          Report Filters

        </h2>

      </div>

      <div className="filters-grid">

        <div className="filter-input">

          <Search size={18} />

          <input
            type="text"
            name="search"
            placeholder="Search..."
            value={filters.search}
            onChange={handleChange}
          />

        </div>

        <select
          name="reportType"
          value={filters.reportType}
          onChange={handleChange}
        >
          <option value="all">All Reports</option>
          <option value="farmers">Farmers</option>
          <option value="sellers">Sellers</option>
          <option value="products">Products</option>
          <option value="orders">Orders</option>
          <option value="finance">Finance</option>
          <option value="crop">Crop Reports</option>
        </select>

        <select
          name="status"
          value={filters.status}
          onChange={handleChange}
        >
          <option value="all">Order Status</option>
          <option>Pending</option>
          <option>Confirmed</option>
          <option>Packed</option>
          <option>Shipped</option>
          <option>Delivered</option>
          <option>Cancelled</option>
        </select>

        <select
          name="paymentStatus"
          value={filters.paymentStatus}
          onChange={handleChange}
        >
          <option value="all">Payment Status</option>
          <option>Paid</option>
          <option>Pending</option>
          <option>Failed</option>
          <option>Refunded</option>
        </select>

        <div className="filter-input">

          <MapPin size={18} />

          <input
            type="text"
            name="state"
            placeholder="State"
            value={filters.state}
            onChange={handleChange}
          />

        </div>

        <input
          type="text"
          name="district"
          placeholder="District"
          value={filters.district}
          onChange={handleChange}
        />

        <div className="filter-input">

          <Package size={18} />

          <input
            type="text"
            name="category"
            placeholder="Category"
            value={filters.category}
            onChange={handleChange}
          />

        </div>

        <div className="filter-input">

          <Store size={18} />

          <input
            type="text"
            name="seller"
            placeholder="Seller"
            value={filters.seller}
            onChange={handleChange}
          />

        </div>

        <div className="filter-input">

          <Users size={18} />

          <input
            type="text"
            name="farmer"
            placeholder="Farmer"
            value={filters.farmer}
            onChange={handleChange}
          />

        </div>

        <div className="filter-input">

          <Calendar size={18} />

          <input
            type="date"
            name="fromDate"
            value={filters.fromDate}
            onChange={handleChange}
          />

        </div>

        <div className="filter-input">

          <Calendar size={18} />

          <input
            type="date"
            name="toDate"
            value={filters.toDate}
            onChange={handleChange}
          />

        </div>

        <select
          name="exportFormat"
          value={filters.exportFormat}
          onChange={handleChange}
        >
          <option value="pdf">PDF</option>
          <option value="excel">Excel</option>
          <option value="csv">CSV</option>
          <option value="json">JSON</option>
          <option value="word">Word</option>
        </select>

      </div>

      <div className="filter-buttons">

        <button
          className="apply-btn"
          onClick={applyFilters}
        >
          Apply Filters
        </button>

        <button
          className="reset-btn"
          onClick={resetFilters}
        >
          <RotateCcw size={18} />

          Reset
        </button>

      </div>

    </div>
  );

}

export default ReportFilters;