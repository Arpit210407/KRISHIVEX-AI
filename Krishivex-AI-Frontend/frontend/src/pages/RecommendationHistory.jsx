import { useEffect, useState } from "react";
import Layout from "../components/Layout";
import api from "../services/api";

function RecommendationHistory() {
  const [history, setHistory] = useState([]);
  const [keyword, setKeyword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // ============================================================
  // FETCH ALL HISTORY
  // ============================================================

  const fetchHistory = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/crop/history");

      // Backend response:
      // {
      //   success: true,
      //   data: [...]
      // }

      const result = response?.data?.data;

      if (Array.isArray(result)) {
        setHistory(result);
      } else if (Array.isArray(response?.data)) {
        // Fallback for old backend response
        setHistory(response.data);
      } else {
        setHistory([]);
      }
    } catch (err) {
      console.error(
        "Failed to fetch recommendation history:",
        err
      );

      setError(
        err?.response?.data?.error ||
        "Failed to load recommendation history."
      );

      setHistory([]);
    } finally {
      setLoading(false);
    }
  };

  // ============================================================
  // LOAD HISTORY
  // ============================================================

  useEffect(() => {
    fetchHistory();
  }, []);

  // ============================================================
  // DELETE RECOMMENDATION
  // ============================================================

  const deleteRecommendation = async (id) => {
    if (!id) {
      return;
    }

    const confirmed = window.confirm(
      "Are you sure you want to delete this recommendation?"
    );

    if (!confirmed) {
      return;
    }

    try {
      setError("");

      await api.delete(`/crop/${id}`);

      // Refresh after deletion
      await fetchHistory();

    } catch (err) {
      console.error(
        "Failed to delete recommendation:",
        err
      );

      setError(
        err?.response?.data?.error ||
        "Failed to delete recommendation."
      );
    }
  };

  // ============================================================
  // SEARCH RECOMMENDATIONS
  // ============================================================

  const searchRecommendation = async () => {
    const searchText = keyword.trim();

    // If search box is empty, show all
    if (!searchText) {
      await fetchHistory();
      return;
    }

    try {
      setLoading(true);
      setError("");

      const response = await api.get(
        "/crop/search",
        {
          params: {
            keyword: searchText,
          },
        }
      );

      const result = response?.data?.data;

      if (Array.isArray(result)) {
        setHistory(result);
      } else if (Array.isArray(response?.data)) {
        // Fallback for old backend response
        setHistory(response.data);
      } else {
        setHistory([]);
      }

    } catch (err) {
      console.error(
        "Failed to search recommendations:",
        err
      );

      setError(
        err?.response?.data?.error ||
        "Failed to search recommendations."
      );

      setHistory([]);

    } finally {
      setLoading(false);
    }
  };

  // ============================================================
  // ENTER KEY SEARCH
  // ============================================================

  const handleSearchKeyDown = (event) => {
    if (event.key === "Enter") {
      searchRecommendation();
    }
  };

  // ============================================================
  // UI
  // ============================================================

  return (
    <Layout>
      <div className="dashboard">

        <h1>
          📋 Recommendation History
        </h1>

        {/* ====================================================
            SEARCH
        ==================================================== */}

        <div className="search-box">

          <input
            type="text"
            placeholder="Search crop, soil, state..."
            value={keyword}
            onChange={(event) =>
              setKeyword(event.target.value)
            }
            onKeyDown={handleSearchKeyDown}
          />

          <button
            onClick={searchRecommendation}
            disabled={loading}
          >
            🔍 Search
          </button>

          <button
            onClick={fetchHistory}
            disabled={loading}
          >
            📋 Show All
          </button>

        </div>

        {/* ====================================================
            ERROR
        ==================================================== */}

        {error && (
          <div className="error-message">
            {error}
          </div>
        )}

        {/* ====================================================
            LOADING
        ==================================================== */}

        {loading && (
          <p>
            Loading recommendations...
          </p>
        )}

        {/* ====================================================
            TABLE
        ==================================================== */}

        {!loading && (
          <table className="history-table">

            <thead>
              <tr>
                <th>Crop</th>
                <th>Soil</th>
                <th>Season</th>
                <th>State</th>
                <th>District</th>
                <th>Profit</th>
                <th>Action</th>
              </tr>
            </thead>

            <tbody>

              {history.length > 0 ? (

                history.map((item) => (

                  <tr key={item._id}>

                    <td>
                      {item.crop || "-"}
                    </td>

                    <td>
                      {item.soil || "-"}
                    </td>

                    <td>
                      {item.season || "-"}
                    </td>

                    <td>
                      {item.state || "-"}
                    </td>

                    <td>
                      {item.district || "-"}
                    </td>

                    <td>
                      {item.profit !== undefined &&
                      item.profit !== null
                        ? item.profit
                        : "-"}
                    </td>

                    <td>

                      <button
                        className="delete-btn"
                        onClick={() =>
                          deleteRecommendation(
                            item._id
                          )
                        }
                      >
                        🗑 Delete
                      </button>

                    </td>

                  </tr>

                ))

              ) : (

                <tr>
                  <td
                    colSpan="7"
                    style={{
                      textAlign: "center",
                      padding: "20px"
                    }}
                  >
                    No recommendations found.
                  </td>
                </tr>

              )}

            </tbody>

          </table>
        )}

      </div>
    </Layout>
  );
}

export default RecommendationHistory;