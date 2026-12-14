import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Layout from "../components/Layout";
import api from "../services/api";

function MandiPrices() {
  const navigate = useNavigate();

  const [prices, setPrices] = useState([]);
  const [filteredPrices, setFilteredPrices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [stateFilter, setStateFilter] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    loadPrices();
  }, []);

  useEffect(() => {
    filterData();
  }, [prices, search, stateFilter]);

  const loadPrices = async () => {
    try {
      const res = await api.get("/mandi");

      console.log("API Response:", res.data[0]);

      setPrices(res.data);
      setFilteredPrices(res.data);
    } catch (err) {
      console.error(err);
      setError("Unable to load Government Mandi Prices");
    } finally {
      setLoading(false);
    }
  };

  const filterData = () => {
    let data = [...prices];

    if (search.trim()) {
      data = data.filter((item) =>
        (item.commodity ?? "")
          .toLowerCase()
          .includes(search.toLowerCase())
      );
    }

    if (stateFilter) {
      data = data.filter((item) => item.state === stateFilter);
    }

    setFilteredPrices(data);
  };

  const states = [...new Set(prices.map((item) => item.state).filter(Boolean))];

  return (
    <Layout>
      <div className="dashboard">

        <div className="page-header">
          <h1>🌾 Live Government Mandi Prices</h1>
          
        </div>
<div className="filters">

  <div className="search-wrapper">

    <span className="search-icon">🔍</span>

    <input
      type="text"
      placeholder="Search crop (Wheat, Rice, Tomato...)"
      value={search}
      onChange={(e) => setSearch(e.target.value)}
    />

  </div>

  <select
    value={stateFilter}
    onChange={(e) => setStateFilter(e.target.value)}
  >
    <option value="">🌍 All States</option>

    {states.map((state) => (
      <option key={state} value={state}>
        {state}
      </option>
    ))}

  </select>

</div>

        {loading && (
          <div className="loading">
            <h2>Loading Government Data...</h2>
          </div>
        )}

        {!loading && error && (
          <div className="loading">
            <h2>{error}</h2>
          </div>
        )}

        {!loading && !error && filteredPrices.length === 0 && (
          <div className="loading">
            <h2>No Crop Found</h2>
          </div>
        )}

        {!loading && !error && filteredPrices.length > 0 && (
<div className="mandi-table-container">

  <table className="mandi-table">

    <thead>

      <tr>
        <th>Crop</th>
        <th>Market</th>
        <th>State</th>
        <th>Price (₹)</th>
        <th>Action</th>
      </tr>

    </thead>

    <tbody>

      {filteredPrices.map((item) => (

        <tr key={item._id}>

          <td>🌾 {item.commodity}</td>

          <td>{item.market}</td>

          <td>{item.state}</td>

          <td>
            <strong>
              ₹ {item.modal_price}
            </strong>
          </td>

          <td>

            <button
              className="view-btn"
              onClick={() =>
                navigate("/mandi/details", {
                  state: item,
                })
              }
            >
              View
            </button>

          </td>

        </tr>

      ))}

    </tbody>

  </table>

</div>

        )}

      </div>
    </Layout>
  );
}

export default MandiPrices;