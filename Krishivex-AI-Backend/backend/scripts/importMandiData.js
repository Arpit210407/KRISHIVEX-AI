const mongoose = require("mongoose");
const fs = require("fs");
const path = require("path");
const csv = require("csv-parser");
require("dotenv").config();

const MandiPrice = require("../models/MandiPrice");

async function connectDB() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("✅ MongoDB Connected");
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
}

async function importCSV() {
  await connectDB();

  try {
    console.log("🗑 Clearing old records...");
    await MandiPrice.deleteMany({});

    const results = [];

    const csvFile = path.join(__dirname, "../data/mandi.csv");

    fs.createReadStream(csvFile)
      .pipe(csv())
      .on("data", (row) => {

        // Support multiple Government CSV formats
        const minPrice =
          row.Min_x0020_Price ??
          row["Min Price"] ??
          row.Min_Price ??
          row.min_price ??
          row["Min_x0020_Price"];

        const maxPrice =
          row.Max_x0020_Price ??
          row["Max Price"] ??
          row.Max_Price ??
          row.max_price ??
          row["Max_x0020_Price"];

        const modalPrice =
          row.Modal_x0020_Price ??
          row["Modal Price"] ??
          row.Modal_Price ??
          row.modal_price ??
          row["Modal_x0020_Price"];

        results.push({
          state:
            row.State ||
            row.state ||
            "",

          district:
            row.District ||
            row.district ||
            "",

          market:
            row.Market ||
            row.market ||
            "",

          commodity:
            row.Commodity ||
            row.commodity ||
            "",

          variety:
            row.Variety ||
            row.variety ||
            "",

          grade:
            row.Grade ||
            row.grade ||
            "",

          arrival_date:
            row.Arrival_Date ||
            row.arrival_date ||
            row["Arrival Date"] ||
            "",

          min_price: parseFloat(minPrice) || 0,

          max_price: parseFloat(maxPrice) || 0,

          modal_price: parseFloat(modalPrice) || 0,
        });

      })
      .on("end", async () => {

        console.log(`📦 Records Found: ${results.length}`);

        console.log("First Record:");
        console.log(results[0]);

        await MandiPrice.insertMany(results);

        console.log("✅ Real Government Mandi Data Imported Successfully");

        process.exit(0);

      })
      .on("error", (err) => {
        console.error(err);
        process.exit(1);
      });

  } catch (err) {
    console.error(err);
    process.exit(1);
  }
}

importCSV();