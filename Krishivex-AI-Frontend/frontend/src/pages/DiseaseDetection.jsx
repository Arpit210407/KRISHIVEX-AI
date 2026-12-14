import { useState } from "react";
import Layout from "../components/Layout";
import axios from "axios";

const DISEASE_ML_API = "http://127.0.0.1:9000";

function DiseaseDetection() {
  const [image, setImage] = useState(null);
  const [preview, setPreview] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");

  const handleImage = (e) => {
    const file = e.target.files?.[0];

    if (!file) return;

    setImage(file);
    setPreview(URL.createObjectURL(file));
    setResult(null);
    setError("");
  };

  const detectDisease = async () => {
    if (!image) {
      setError("Please upload a crop leaf image first.");
      return;
    }

    try {
      setLoading(true);
      setResult(null);
      setError("");

      const formData = new FormData();
      formData.append("image", image);

      const response = await axios.post(
        `${DISEASE_ML_API}/predict`,
        formData
      );

      if (!response.data?.success) {
        throw new Error(
          response.data?.message || "Disease prediction failed."
        );
      }

      setResult(response.data.data.prediction);
    } catch (err) {
      console.error("Disease detection error:", err);

      if (err.response?.data?.message) {
        setError(err.response.data.message);
      } else if (err.message) {
        setError(err.message);
      } else {
        setError(
          "Unable to connect to the Disease ML server. Make sure port 9000 is running."
        );
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <Layout>
      <div className="dashboard">
        <div className="upload-card">
          <h1>🦠 AI Disease Detection</h1>

          <p className="upload-text">
            Upload a crop leaf image and let the trained ResNet18 ML model
            identify the disease.
          </p>

          <label className="upload-box">
            <input
              type="file"
              accept="image/png,image/jpeg,image/jpg"
              onChange={handleImage}
            />

            <div className="upload-content">
              <div className="upload-icon">📷</div>

              <h3>
                {image ? image.name : "Click to Upload"}
              </h3>

              <span>PNG • JPG • JPEG</span>
            </div>
          </label>

          {preview && (
            <div className="preview-container">
              <img
                src={preview}
                alt="Crop leaf preview"
                className="preview-image"
              />
            </div>
          )}

          <button
            className="detect-btn"
            onClick={detectDisease}
            disabled={loading || !image}
          >
            {loading ? "🤖 Analyzing..." : "🔍 Detect Disease"}
          </button>

          {error && (
            <div className="error-message">
              ❌ {error}
            </div>
          )}
        </div>

        {result && (
          <div className="result-card">
            <h2>🌱 ML Prediction Result</h2>

            <div className="main-prediction">
              <h3>{result.className}</h3>

              <p>
                <strong>Confidence:</strong>{" "}
                {result.confidence}%
              </p>
            </div>

            <div className="prediction-info">
              <p>
                <strong>Model:</strong> {result.model}
              </p>

              <p>
                <strong>Class Index:</strong> {result.classIndex}
              </p>
            </div>

            <h3>Top Predictions</h3>

            <div className="top-predictions">
              {result.topPredictions?.map((prediction, index) => (
                <div
                  className="prediction-row"
                  key={prediction.classIndex}
                >
                  <span>
                    #{index + 1} {prediction.className}
                  </span>

                  <strong>
                    {prediction.confidence}%
                  </strong>
                </div>
              ))}
            </div>

            
          </div>
        )}
      </div>
    </Layout>
  );
}

export default DiseaseDetection;