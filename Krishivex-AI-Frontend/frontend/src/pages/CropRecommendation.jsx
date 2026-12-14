import { useState } from "react";
import Layout from "../components/Layout";
import { cropMLAPI } from "../services/api";

function CropRecommendation() {
  const [formData, setFormData] = useState({
    soil: "",
    season: "",
    state: "",
    district: "",
    area: "",
    temperature: "",
    humidity: "",
    rainfall: "",
    ph: "",
    nitrogen: "",
    phosphorus: "",
    potassium: "",
  });

  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // ============================================================
  // HANDLE INPUT CHANGE
  // ============================================================

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  // ============================================================
  // SUBMIT ML PREDICTION
  // ============================================================

  const handleSubmit = async (event) => {
    event.preventDefault();

    setError("");
    setResult(null);

    // ----------------------------------------------------------
    // REQUIRED FIELD CHECK
    // ----------------------------------------------------------

    const requiredFields = [
      ["temperature", "Temperature"],
      ["humidity", "Humidity"],
      ["rainfall", "Rainfall"],
      ["ph", "Soil pH"],
      ["nitrogen", "Nitrogen"],
      ["phosphorus", "Phosphorus"],
      ["potassium", "Potassium"],
    ];

    for (const [field, label] of requiredFields) {
      if (
        formData[field] === "" ||
        formData[field] === null ||
        formData[field] === undefined
      ) {
        setError(`${label} is required.`);
        return;
      }
    }

    // ----------------------------------------------------------
    // CONVERT FRONTEND FIELD NAMES TO ML FIELD NAMES
    // ----------------------------------------------------------
    //
    // Frontend:
    // nitrogen
    // phosphorus
    // potassium
    //
    // ML model:
    // N
    // P
    // K
    // ----------------------------------------------------------

    const mlInput = {
      N: Number(formData.nitrogen),
      P: Number(formData.phosphorus),
      K: Number(formData.potassium),
      temperature: Number(formData.temperature),
      humidity: Number(formData.humidity),
      ph: Number(formData.ph),
      rainfall: Number(formData.rainfall),
    };

    // ----------------------------------------------------------
    // CHECK NUMBERS
    // ----------------------------------------------------------

    const numericValues = Object.values(mlInput);

    if (
      numericValues.some(
        (value) =>
          !Number.isFinite(value)
      )
    ) {
      setError(
        "Please enter valid numeric values for all soil and weather parameters."
      );
      return;
    }

    // ----------------------------------------------------------
    // FRONTEND RANGE VALIDATION
    // ----------------------------------------------------------

    if (
      mlInput.N < 0 ||
      mlInput.N > 200
    ) {
      setError("Nitrogen must be between 0 and 200.");
      return;
    }

    if (
      mlInput.P < 0 ||
      mlInput.P > 200
    ) {
      setError("Phosphorus must be between 0 and 200.");
      return;
    }

    if (
      mlInput.K < 0 ||
      mlInput.K > 200
    ) {
      setError("Potassium must be between 0 and 200.");
      return;
    }

    if (
      mlInput.temperature < -20 ||
      mlInput.temperature > 60
    ) {
      setError(
        "Temperature must be between -20°C and 60°C."
      );
      return;
    }

    if (
      mlInput.humidity < 0 ||
      mlInput.humidity > 100
    ) {
      setError(
        "Humidity must be between 0% and 100%."
      );
      return;
    }

    if (
      mlInput.ph < 0 ||
      mlInput.ph > 14
    ) {
      setError(
        "Soil pH must be between 0 and 14."
      );
      return;
    }

    if (
      mlInput.rainfall < 0 ||
      mlInput.rainfall > 1000
    ) {
      setError(
        "Rainfall must be between 0 and 1000 mm."
      );
      return;
    }

    // ----------------------------------------------------------
    // CALL REAL TRAINED ML MODEL
    // ----------------------------------------------------------

    try {
      setLoading(true);

      const response =
        await cropMLAPI.predict(mlInput);

      // ML API response:
      //
      // {
      //   success: true,
      //   data: {
      //      crop: "...",
      //      confidence: ...,
      //      top_predictions: [...]
      //   }
      // }

      const mlResult =
        response?.data?.data;

      if (!mlResult) {
        throw new Error(
          "Invalid response received from ML API."
        );
      }

      setResult({
        ...mlResult,
        input: mlInput,
        context: {
          soil: formData.soil,
          season: formData.season,
          state: formData.state,
          district: formData.district,
          area: formData.area,
        },
      });

    } catch (err) {
      console.error(
        "Crop ML Prediction Error:",
        err
      );

      const serverError =
        err?.response?.data?.error;

      const serverDetails =
        err?.response?.data?.details;

      setError(
        serverError ||
        serverDetails ||
        err?.message ||
        "Unable to get crop recommendation from ML model."
      );

    } finally {
      setLoading(false);
    }
  };

  // ============================================================
  // RENDER
  // ============================================================

  return (
    <Layout>
      <div className="crop-page">

        <h1>
          🌾 AI Crop Recommendation
        </h1>

        <form
          className="crop-form"
          onSubmit={handleSubmit}
        >

          {/* ==================================================
              SOIL
          ================================================== */}

          <div className="form-group">
            <label>Soil Type</label>

            <select
              name="soil"
              value={formData.soil}
              onChange={handleChange}
            >
              <option value="">
                Select Soil
              </option>

              <option value="Black Soil">
                Black Soil
              </option>

              <option value="Clay Soil">
                Clay Soil
              </option>

              <option value="Sandy Soil">
                Sandy Soil
              </option>

              <option value="Loamy Soil">
                Loamy Soil
              </option>
            </select>
          </div>

          {/* ==================================================
              SEASON
          ================================================== */}

          <div className="form-group">
            <label>Season</label>

            <select
              name="season"
              value={formData.season}
              onChange={handleChange}
            >
              <option value="">
                Select Season
              </option>

              <option value="Kharif">
                Kharif
              </option>

              <option value="Rabi">
                Rabi
              </option>

              <option value="Zaid">
                Zaid
              </option>
            </select>
          </div>

          {/* ==================================================
              STATE
          ================================================== */}

          <div className="form-group">
            <label>State</label>

            <select
              name="state"
              value={formData.state}
              onChange={handleChange}
            >
              <option value="">
                Select State
              </option>

              <option value="Uttar Pradesh">
                Uttar Pradesh
              </option>

              <option value="Punjab">
                Punjab
              </option>

              <option value="Haryana">
                Haryana
              </option>

              <option value="Bihar">
                Bihar
              </option>

              <option value="Maharashtra">
                Maharashtra
              </option>

              <option value="Rajasthan">
                Rajasthan
              </option>

              <option value="Madhya Pradesh">
                Madhya Pradesh
              </option>
            </select>
          </div>

          {/* ==================================================
              DISTRICT
          ================================================== */}

          <div className="form-group">
            <label>District</label>

            <input
              type="text"
              name="district"
              placeholder="Enter District"
              value={formData.district}
              onChange={handleChange}
            />
          </div>

          {/* ==================================================
              AREA
          ================================================== */}

          <div className="form-group">
            <label>
              Land Area (Acres)
            </label>

            <input
              type="number"
              min="0"
              step="0.01"
              name="area"
              placeholder="Enter Area"
              value={formData.area}
              onChange={handleChange}
            />
          </div>

          {/* ==================================================
              TEMPERATURE
          ================================================== */}

          <div className="form-group">
            <label>
              Temperature (°C)
            </label>

            <input
              type="number"
              step="0.1"
              name="temperature"
              placeholder="Enter Temperature"
              value={formData.temperature}
              onChange={handleChange}
            />
          </div>

          {/* ==================================================
              HUMIDITY
          ================================================== */}

          <div className="form-group">
            <label>
              Humidity (%)
            </label>

            <input
              type="number"
              step="0.1"
              name="humidity"
              placeholder="Enter Humidity"
              value={formData.humidity}
              onChange={handleChange}
            />
          </div>

          {/* ==================================================
              RAINFALL
          ================================================== */}

          <div className="form-group">
            <label>
              Rainfall (mm)
            </label>

            <input
              type="number"
              step="0.1"
              name="rainfall"
              placeholder="Enter Rainfall"
              value={formData.rainfall}
              onChange={handleChange}
            />
          </div>

          {/* ==================================================
              PH
          ================================================== */}

          <div className="form-group">
            <label>
              Soil pH
            </label>

            <input
              type="number"
              step="0.1"
              name="ph"
              placeholder="Enter Soil pH"
              value={formData.ph}
              onChange={handleChange}
            />
          </div>

          {/* ==================================================
              NITROGEN
          ================================================== */}

          <div className="form-group">
            <label>
              Nitrogen (N)
            </label>

            <input
              type="number"
              step="0.1"
              name="nitrogen"
              placeholder="Enter Nitrogen"
              value={formData.nitrogen}
              onChange={handleChange}
            />
          </div>

          {/* ==================================================
              PHOSPHORUS
          ================================================== */}

          <div className="form-group">
            <label>
              Phosphorus (P)
            </label>

            <input
              type="number"
              step="0.1"
              name="phosphorus"
              placeholder="Enter Phosphorus"
              value={formData.phosphorus}
              onChange={handleChange}
            />
          </div>

          {/* ==================================================
              POTASSIUM
          ================================================== */}

          <div className="form-group">
            <label>
              Potassium (K)
            </label>

            <input
              type="number"
              step="0.1"
              name="potassium"
              placeholder="Enter Potassium"
              value={formData.potassium}
              onChange={handleChange}
            />
          </div>

          {/* ==================================================
              ERROR
          ================================================== */}

          {error && (
            <div className="error-message">
              ❌ {error}
            </div>
          )}

          {/* ==================================================
              SUBMIT
          ================================================== */}

          <button
            type="submit"
            className="recommend-btn"
            disabled={loading}
          >
            {loading
              ? "🤖 ML Model Predicting..."
              : "🌱 Get AI Recommendation"}
          </button>

        </form>

        {/* ====================================================
            ML RESULT
        ==================================================== */}

        {result && (
          <div className="recommendation-card">

            <h2>
              🌱 AI Crop Recommendation
            </h2>

            <h1>
              {result.crop}
            </h1>

            {result.confidence !== null &&
              result.confidence !== undefined && (
                <p>
                  <strong>
                    ML Confidence:
                  </strong>{" "}
                  {result.confidence}%
                </p>
              )}

            <p>
              <strong>
                ML Model:
              </strong>{" "}
              {result.model || "Unknown"}
            </p>

            {/* ==================================================
                TOP 3 PREDICTIONS
            ================================================== */}

            {Array.isArray(
              result.top_predictions
            ) &&
              result.top_predictions.length > 0 && (

                <div className="top-predictions">

                  <h3>
                    🔬 Top ML Predictions
                  </h3>

                  {result.top_predictions.map(
                    (prediction, index) => (

                      <div
                        className="prediction-item"
                        key={`${prediction.crop}-${index}`}
                      >

                        <span>
                          {index + 1}.{" "}
                          {prediction.crop}
                        </span>

                        <strong>
                          {prediction.probability}%
                        </strong>

                      </div>
                    )
                  )}

                </div>
              )}

            {/* ==================================================
                MODEL METRICS
            ================================================== */}

            <div className="model-metrics">

              <h3>
                📊 Model Performance
              </h3>

              <p>
                <strong>
                  Test Accuracy:
                </strong>{" "}
                {result.test_accuracy ?? "-"}%
              </p>

              <p>
                <strong>
                  Test F1:
                </strong>{" "}
                {result.test_f1 ?? "-"}%
              </p>

              <p>
                <strong>
                  Cross Validation F1:
                </strong>{" "}
                {result.cv_f1 ?? "-"}%
              </p>

            </div>

            {/* ==================================================
                INPUT SUMMARY
            ================================================== */}

            <div className="input-summary">

              <h3>
                🧪 ML Input Used
              </h3>

              <p>
                <strong>N:</strong>{" "}
                {result.input?.N}
              </p>

              <p>
                <strong>P:</strong>{" "}
                {result.input?.P}
              </p>

              <p>
                <strong>K:</strong>{" "}
                {result.input?.K}
              </p>

              <p>
                <strong>Temperature:</strong>{" "}
                {result.input?.temperature} °C
              </p>

              <p>
                <strong>Humidity:</strong>{" "}
                {result.input?.humidity}%
              </p>

              <p>
                <strong>pH:</strong>{" "}
                {result.input?.ph}
              </p>

              <p>
                <strong>Rainfall:</strong>{" "}
                {result.input?.rainfall} mm
              </p>

            </div>

          </div>
        )}

      </div>
    </Layout>
  );
}

export default CropRecommendation;