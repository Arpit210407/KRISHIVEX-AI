const axios = require("axios");
const fs = require("fs");
const path = require("path");
require("dotenv").config();

const API_KEY = process.env.DATA_GOV_API_KEY;

const RESOURCE_ID = "9ef84268-d588-465a-a308-a864a43d0070";

async function download() {
  try {
    console.log("⬇ Downloading Government Mandi Data...");

    const response = await axios.get(
      `https://api.data.gov.in/resource/${RESOURCE_ID}`,
      {
        params: {
          "api-key": API_KEY,
          format: "json",
          limit: 10000
        }
      }
    );

    const records = response.data.records || [];

    const dataFolder = path.join(__dirname, "../data");

    if (!fs.existsSync(dataFolder)) {
      fs.mkdirSync(dataFolder);
    }

    fs.writeFileSync(
      path.join(dataFolder, "mandi.json"),
      JSON.stringify(records, null, 2)
    );

    console.log("✅ Download Complete");
    console.log("📦 Records:", records.length);

  } catch (err) {
    console.log("❌ Download Failed");
    console.log(err.response?.status);
    console.log(err.response?.data || err.message);
  }
}

download();