const axios = require("axios");
const FormData = require("form-data");
const fs = require("fs");

const DiseaseHistory =
  require("../models/DiseaseHistory");

const Activity =
  require("../models/Activity");

// ==========================================
// DETECT DISEASE
// POST /api/disease
// LOGGED-IN FARMER ONLY
// ==========================================
exports.detectDisease =
  async (req, res) => {
    try {
      // ======================================
      // CHECK LOGGED-IN FARMER
      // ======================================
      if (!req.user?.id) {
        return res
          .status(401)
          .json({
            success: false,
            message:
              "Authentication required.",
          });
      }

      // ======================================
      // CHECK IMAGE
      // ======================================
      if (!req.file) {
        return res
          .status(400)
          .json({
            success: false,
            message:
              "No image uploaded.",
          });
      }

      // ======================================
      // CHECK UPLOADED FILE EXISTS
      // ======================================
      if (
        !fs.existsSync(
          req.file.path
        )
      ) {
        return res
          .status(400)
          .json({
            success: false,
            message:
              "Uploaded image file could not be found.",
          });
      }

      // ======================================
      // PREPARE IMAGE FOR AI SERVER
      // ======================================
      const formData =
        new FormData();

      formData.append(
        "image",
        fs.createReadStream(
          req.file.path
        ),
        {
          filename:
            req.file.originalname,

          contentType:
            req.file.mimetype,
        }
      );

      // ======================================
      // SEND IMAGE TO PYTHON AI SERVER
      // ======================================
      const response =
        await axios.post(
          "http://127.0.0.1:8000/predict",

          formData,

          {
            headers: {
              ...formData.getHeaders(),
            },

            timeout:
              60000,

            maxContentLength:
              Infinity,

            maxBodyLength:
              Infinity,
          }
        );

      // ======================================
      // AI PREDICTION RESULT
      // ======================================
      const prediction =
        response.data;

      console.log(
        "AI PREDICTION:",
        prediction
      );

      // ======================================
      // VALIDATE AI RESPONSE
      // ======================================
      if (
        !prediction ||
        !prediction.disease
      ) {
        return res
          .status(502)
          .json({
            success: false,

            message:
              "Invalid response received from AI server.",
          });
      }

      // ======================================
      // SAVE DISEASE HISTORY
      // FOR LOGGED-IN FARMER
      // ======================================
      const history =
        await DiseaseHistory.create({
          user:
            req.user.id,

          image:
            req.file.filename,

          disease:
            prediction.disease,

          confidence:
            prediction.confidence ||
            "",

          treatment:
            prediction.treatment ||
            "",

          pesticide:
            prediction.pesticide ||
            "",

          prevention:
            prediction.prevention ||
            "",
        });

      // ======================================
      // SAVE ACTIVITY FOR SAME FARMER
      // ======================================
      await Activity.create({
        user:
          req.user.id,

        type:
          "Disease Detection",

        icon:
          "🦠",

        message:
          `Detected ${prediction.disease}`,

        referenceId:
          history._id,
      });

      // ======================================
      // SEND RESULT TO FRONTEND
      // ======================================
      return res
        .status(200)
        .json({
          success: true,

          ...prediction,

          historyId:
            history._id,
        });
    } catch (error) {
      // ======================================
      // LOG FULL ERROR
      // ======================================
      console.error(
        "DISEASE DETECTION ERROR:"
      );

      console.error(
        "Message:",
        error.message
      );

      console.error(
        "Code:",
        error.code
      );

      console.error(
        "AI Response:",
        error.response?.data
      );

      // ======================================
      // AI SERVER NOT RUNNING
      // ======================================
      if (
        error.code ===
        "ECONNREFUSED"
      ) {
        return res
          .status(503)
          .json({
            success: false,

            message:
              "AI disease detection server is not running. Start the Python AI server.",
          });
      }

      // ======================================
      // AI SERVER TIMEOUT
      // ======================================
      if (
        error.code ===
        "ECONNABORTED"
      ) {
        return res
          .status(504)
          .json({
            success: false,

            message:
              "AI disease detection server took too long to respond.",
          });
      }

      // ======================================
      // AI SERVER RETURNED ERROR
      // ======================================
      if (
        error.response
      ) {
        return res
          .status(502)
          .json({
            success: false,

            message:
              error.response
                ?.data
                ?.message ||

              error.response
                ?.data
                ?.error ||

              "AI server failed to process the image.",

            aiError:
              error.response
                ?.data ||
              null,
          });
      }

      // ======================================
      // GENERAL SERVER ERROR
      // ======================================
      return res
        .status(500)
        .json({
          success: false,

          message:
            error.message ||
            "Failed to detect crop disease.",
        });
    }
  };