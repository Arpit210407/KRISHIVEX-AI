import { useEffect, useState } from "react";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Tooltip,
  Legend,
} from "chart.js";
import { Bar } from "react-chartjs-2";
import api from "../services/api";

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Tooltip,
  Legend
);

const emptyForm = {
  crop: "",
  state: "",
  district: "",
  season: "",
  area: "",
  predictedYield: "",
};

function Charts() {
  const [analysis, setAnalysis] = useState([]);
  const [records, setRecords] = useState([]);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState(null);

  const [editingId, setEditingId] = useState(null);

  const [formData, setFormData] = useState(emptyForm);

  // ==========================================
  // LOAD CROP ANALYSIS
  // ==========================================
  const loadAnalysis = async () => {
    try {
      const response = await api.get(
        "/yield/crop-analysis"
      );

      setAnalysis(
        Array.isArray(response.data)
          ? response.data
          : []
      );
    } catch (error) {
      console.error(
        "Analysis loading error:",
        error.response?.data || error.message
      );
    }
  };

  // ==========================================
  // LOAD INDIVIDUAL RECORDS
  // ==========================================
  const loadRecords = async () => {
    try {
      const response = await api.get(
        "/yield/records"
      );

      setRecords(
        Array.isArray(response.data)
          ? response.data
          : []
      );
    } catch (error) {
      console.error(
        "Records loading error:",
        error.response?.data || error.message
      );
    }
  };

  // ==========================================
  // INITIAL LOAD
  // ==========================================
  const loadAllData = async () => {
    try {
      setLoading(true);

      await Promise.all([
        loadAnalysis(),
        loadRecords(),
      ]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAllData();
  }, []);

  // ==========================================
  // INPUT CHANGE
  // ==========================================
  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((previousData) => ({
      ...previousData,
      [name]: value,
    }));
  };

  // ==========================================
  // RESET FORM
  // ==========================================
  const resetForm = () => {
    setFormData(emptyForm);
    setEditingId(null);
  };

  // ==========================================
  // ADD OR UPDATE RECORD
  // ==========================================
  const handleSubmit = async (event) => {
    event.preventDefault();

    if (
      !formData.crop ||
      !formData.season ||
      !formData.area ||
      !formData.predictedYield
    ) {
      alert("Please fill all required fields.");
      return;
    }

    const payload = {
      crop: formData.crop,
      state: formData.state,
      district: formData.district,
      season: formData.season,
      area: Number(formData.area),
      predictedYield: Number(
        formData.predictedYield
      ),
      unit: "quintal/hectare",
    };

    try {
      setSaving(true);

      if (editingId) {
        // UPDATE EXISTING RECORD
        await api.put(
          `/yield/${editingId}`,
          payload
        );
      } else {
        // CREATE NEW RECORD
        await api.post(
          "/yield",
          payload
        );
      }

      resetForm();

      // Refresh chart and table
      await Promise.all([
        loadAnalysis(),
        loadRecords(),
      ]);
    } catch (error) {
      console.error(
        "Save/update yield error:",
        error.response?.data || error.message
      );

      alert(
        error.response?.data?.message ||
          "Failed to save crop yield data."
      );
    } finally {
      setSaving(false);
    }
  };

  // ==========================================
  // EDIT RECORD
  // ==========================================
  const handleEdit = (record) => {
    setEditingId(record._id);

    setFormData({
      crop: record.crop || "",
      state: record.state || "",
      district: record.district || "",
      season: record.season || "",
      area: record.area ?? "",
      predictedYield:
        record.predictedYield ?? "",
    });

    // Scroll to the form
    const section = document.querySelector(
      ".yield-analysis-section"
    );

    if (section) {
      section.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    }
  };

  // ==========================================
  // DELETE RECORD
  // ==========================================
  const handleDelete = async (record) => {
    const confirmed = window.confirm(
      `Delete ${record.crop} yield record?`
    );

    if (!confirmed) {
      return;
    }

    try {
      setDeletingId(record._id);

      await api.delete(
        `/yield/${record._id}`
      );

      // Remove immediately from table
      setRecords((previousRecords) =>
        previousRecords.filter(
          (item) =>
            item._id !== record._id
        )
      );

      // If deleted record is being edited
      if (editingId === record._id) {
        resetForm();
      }

      // Recalculate chart
      await loadAnalysis();
    } catch (error) {
      console.error(
        "Delete yield error:",
        error.response?.data || error.message
      );

      alert(
        error.response?.data?.message ||
          "Failed to delete yield record."
      );
    } finally {
      setDeletingId(null);
    }
  };

  // ==========================================
  // CHART DATA
  // ==========================================
  const chartData = {
    labels: analysis.map(
      (item) => item._id
    ),

    datasets: [
      {
        label:
          "Average Yield (Quintal/Hectare)",

        data: analysis.map((item) =>
          Number(
            Number(
              item.averageYield || 0
            ).toFixed(2)
          )
        ),

        borderWidth: 1,
      },
    ],
  };

  // ==========================================
  // CHART OPTIONS
  // ==========================================
  const options = {
    responsive: true,

    maintainAspectRatio: false,

    plugins: {
      legend: {
        position: "top",
      },

      tooltip: {
        callbacks: {
          label: (context) =>
            `${context.raw} Quintal/Hectare`,
        },
      },
    },

    scales: {
      y: {
        beginAtZero: true,

        title: {
          display: true,
          text: "Yield (Quintal/Hectare)",
        },
      },

      x: {
        title: {
          display: true,
          text: "Crop",
        },
      },
    },
  };

  return (
    <div className="yield-analysis-section">

      {/* ==========================
          HEADER
      ========================== */}
      <div className="yield-header">
        <h2>🌾 Crop Yield Analysis</h2>

        <p>
          Enter your crop details to generate
          yield analysis.
        </p>
      </div>

      {/* ==========================
          FARMER INPUT FORM
      ========================== */}
      <form
        className="yield-form"
        onSubmit={handleSubmit}
      >

        {editingId && (
          <div className="yield-editing-notice">
            ✏️ Editing existing yield record
          </div>
        )}

        <div className="yield-form-grid">

          {/* Crop */}
          <div className="yield-field">
            <label>Crop *</label>

            <select
              name="crop"
              value={formData.crop}
              onChange={handleChange}
              required
            >
              <option value="">
                Select Crop
              </option>

              <option value="Wheat">
                Wheat
              </option>

              <option value="Rice">
                Rice
              </option>

              <option value="Maize">
                Maize
              </option>

              <option value="Sugarcane">
                Sugarcane
              </option>

              <option value="Potato">
                Potato
              </option>

              <option value="Mustard">
                Mustard
              </option>

              <option value="Cotton">
                Cotton
              </option>
            </select>
          </div>

          {/* Season */}
          <div className="yield-field">
            <label>Season *</label>

            <select
              name="season"
              value={formData.season}
              onChange={handleChange}
              required
            >
              <option value="">
                Select Season
              </option>

              <option value="Rabi">
                Rabi
              </option>

              <option value="Kharif">
                Kharif
              </option>

              <option value="Zaid">
                Zaid
              </option>
            </select>
          </div>

          {/* State */}
          <div className="yield-field">
            <label>State</label>

            <input
              type="text"
              name="state"
              placeholder="Uttar Pradesh"
              value={formData.state}
              onChange={handleChange}
            />
          </div>

          {/* District */}
          <div className="yield-field">
            <label>District</label>

            <input
              type="text"
              name="district"
              placeholder="Kanpur Nagar"
              value={formData.district}
              onChange={handleChange}
            />
          </div>

          {/* Area */}
          <div className="yield-field">
            <label>
              Farm Area (Hectare) *
            </label>

            <input
              type="number"
              name="area"
              min="0.01"
              step="0.01"
              placeholder="2"
              value={formData.area}
              onChange={handleChange}
              required
            />
          </div>

          {/* Expected Yield */}
          <div className="yield-field">
            <label>
              Expected Yield (q/ha) *
            </label>

            <input
              type="number"
              name="predictedYield"
              min="0"
              step="0.01"
              placeholder="42.5"
              value={
                formData.predictedYield
              }
              onChange={handleChange}
              required
            />
          </div>

        </div>

        {/* Form Buttons */}
        <div className="yield-form-actions">

          <button
            type="submit"
            className="yield-submit-btn"
            disabled={saving}
          >
            {saving
              ? "Saving..."
              : editingId
                ? "💾 Update Analysis"
                : "📊 Add to Analysis"}
          </button>

          {editingId && (
            <button
              type="button"
              className="yield-cancel-btn"
              onClick={resetForm}
              disabled={saving}
            >
              ✖ Cancel Edit
            </button>
          )}

        </div>

      </form>

      {/* ==========================
          CHART
      ========================== */}
      <div className="yield-chart-area">

        {loading ? (

          <p>Loading crop analysis...</p>

        ) : analysis.length === 0 ? (

          <div className="yield-empty">
            <h3>No Yield Data Yet</h3>

            <p>
              Fill the form above and click
              "Add to Analysis".
            </p>
          </div>

        ) : (

          <div className="yield-chart">
            <Bar
              data={chartData}
              options={options}
            />
          </div>

        )}

      </div>

      {/* ==========================
          SAVED RECORDS
      ========================== */}
      <div className="yield-records-section">

        <div className="yield-records-header">

          <h3>📋 Saved Yield Records</h3>

          <span className="yield-record-count">
            {records.length}{" "}
            {records.length === 1
              ? "Record"
              : "Records"}
          </span>

        </div>

        {records.length === 0 ? (

          <div className="yield-records-empty">
            No saved yield records.
          </div>

        ) : (

          <div className="yield-table-wrapper">

            <table className="yield-records-table">

              <thead>
                <tr>
                  <th>Crop</th>
                  <th>Season</th>
                  <th>State</th>
                  <th>District</th>
                  <th>Area</th>
                  <th>Yield</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>

                {records.map((record) => (

                  <tr key={record._id}>

                    <td>
                      <strong>
                        {record.crop}
                      </strong>
                    </td>

                    <td>
                      {record.season}
                    </td>

                    <td>
                      {record.state || "-"}
                    </td>

                    <td>
                      {record.district || "-"}
                    </td>

                    <td>
                      {record.area} ha
                    </td>

                    <td>
                      {record.predictedYield}{" "}
                      q/ha
                    </td>

                    <td>

                      <div className="yield-table-actions">

                        <button
                          type="button"
                          className="yield-edit-btn"
                          onClick={() =>
                            handleEdit(record)
                          }
                        >
                          ✏️ Edit
                        </button>

                        <button
                          type="button"
                          className="yield-delete-btn"
                          disabled={
                            deletingId ===
                            record._id
                          }
                          onClick={() =>
                            handleDelete(record)
                          }
                        >
                          {deletingId ===
                          record._id
                            ? "Deleting..."
                            : "🗑️ Delete"}
                        </button>

                      </div>

                    </td>

                  </tr>

                ))}

              </tbody>

            </table>

          </div>

        )}

      </div>

    </div>
  );
}

export default Charts;