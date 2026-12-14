require("dotenv").config();

const mongoose =
  require("mongoose");

const Scheme =
  require("../models/Scheme");

const schemes = [
  {
    name:
      "PM-KISAN Samman Nidhi",

    description:
      "Income support scheme for eligible landholding farmer families.",

    ministry:
      "Ministry of Agriculture and Farmers Welfare",

    category:
      "Financial Support",

    state:
      "All India",

    eligibility:
      "Eligible farmer families subject to scheme guidelines.",

    benefits:
      "Financial assistance provided through Direct Benefit Transfer.",

    applicationUrl:
      "https://pmkisan.gov.in/",

    officialWebsite:
      "https://pmkisan.gov.in/",

    deadline:
      "Ongoing",

    status:
      "Active",

    isFeatured:
      true,
  },

  {
    name:
      "Pradhan Mantri Fasal Bima Yojana",

    description:
      "Crop insurance support for farmers against specified crop losses.",

    ministry:
      "Ministry of Agriculture and Farmers Welfare",

    category:
      "Crop Insurance",

    state:
      "All India",

    eligibility:
      "Farmers growing notified crops in notified areas, subject to current scheme rules.",

    benefits:
      "Insurance protection against eligible crop losses.",

    applicationUrl:
      "https://pmfby.gov.in/",

    officialWebsite:
      "https://pmfby.gov.in/",

    deadline:
      "Season Based",

    status:
      "Active",

    isFeatured:
      true,
  },

  {
    name:
      "Kisan Credit Card",

    description:
      "Credit facility designed to support farmers' agricultural and related financial requirements.",

    ministry:
      "Government of India",

    category:
      "Agricultural Credit",

    state:
      "All India",

    eligibility:
      "Eligible farmers subject to participating bank and scheme guidelines.",

    benefits:
      "Access to agricultural credit through participating financial institutions.",

    applicationUrl:
      "https://www.myscheme.gov.in/",

    officialWebsite:
      "https://www.myscheme.gov.in/",

    deadline:
      "Ongoing",

    status:
      "Active",
  },

  {
    name:
      "Soil Health Card Scheme",

    description:
      "Provides soil health information and nutrient recommendations to farmers.",

    ministry:
      "Ministry of Agriculture and Farmers Welfare",

    category:
      "Soil Health",

    state:
      "All India",

    eligibility:
      "Farmers seeking soil health assessment and nutrient recommendations.",

    benefits:
      "Soil analysis and fertilizer recommendations.",

    applicationUrl:
      "https://soilhealth.dac.gov.in/",

    officialWebsite:
      "https://soilhealth.dac.gov.in/",

    deadline:
      "Ongoing",

    status:
      "Active",
  },

  {
    name:
      "Agriculture Infrastructure Fund",

    description:
      "Financing support for eligible agriculture infrastructure projects.",

    ministry:
      "Ministry of Agriculture and Farmers Welfare",

    category:
      "Infrastructure",

    state:
      "All India",

    eligibility:
      "Eligible beneficiaries and projects under current scheme guidelines.",

    benefits:
      "Financing support for eligible agricultural infrastructure.",

    applicationUrl:
      "https://agriinfra.dac.gov.in/",

    officialWebsite:
      "https://agriinfra.dac.gov.in/",

    deadline:
      "As per current guidelines",

    status:
      "Active",
  },
];

const seedSchemes =
  async () => {
    try {
      await mongoose.connect(
        process.env.MONGO_URI
      );

      console.log(
        "✅ MongoDB Connected"
      );

      await Scheme.deleteMany(
        {}
      );

      await Scheme.insertMany(
        schemes
      );

      console.log(
        "✅ Government schemes added successfully"
      );

      process.exit(0);
    } catch (error) {
      console.error(
        "❌ SEED ERROR:",
        error
      );

      process.exit(1);
    }
  };

seedSchemes();