import joblib
import pandas as pd
import numpy as np

from pathlib import Path


# ============================================================
# KRISHIVEX AI - AUTOMATIC WEATHER V2 PREDICTION
# ============================================================

BASE_DIR = Path(__file__).resolve().parent.parent

MODEL_FILE = (
    BASE_DIR
    / "yield_prediction"
    / "weather_yield_v2_model.pkl"
)

WEATHER_FILE = (
    BASE_DIR
    / "datasets"
    / "agricultural_weather_features_1981_2024.csv"
)


print("=" * 75)
print("KRISHIVEX AI - AUTOMATIC WEATHER-AWARE YIELD PREDICTION")
print("=" * 75)


# ============================================================
# LOAD MODEL
# ============================================================

if not MODEL_FILE.exists():

    print("\nERROR: Model not found:")
    print(MODEL_FILE)
    raise SystemExit


package = joblib.load(
    MODEL_FILE
)


model = package["model"]
features = package["features"]


print("\nModel loaded successfully.")
print("Algorithm:", package["model_name"])


# ============================================================
# LOAD WEATHER FEATURES
# ============================================================

if not WEATHER_FILE.exists():

    print("\nERROR: Weather feature dataset not found:")
    print(WEATHER_FILE)
    raise SystemExit


weather = pd.read_csv(
    WEATHER_FILE
)


print(
    "\nWeather feature dataset loaded."
)

print(
    f"Available years: "
    f"{weather['year'].min()} - "
    f"{weather['year'].max()}"
)


# ============================================================
# USER INPUT
# ============================================================

print("\nEnter prediction information:")
print("-" * 75)


crop = input(
    "Crop name: "
).strip()


if not crop:

    print("\nERROR: Crop name cannot be empty.")
    raise SystemExit


try:

    year = int(
        input("Year: ")
    )

except ValueError:

    print("\nERROR: Year must be a number.")
    raise SystemExit


# ============================================================
# CHECK YEAR
# ============================================================

available_years = weather["year"].tolist()


if year not in available_years:

    print(
        f"\nERROR: Weather data for {year} is not available."
    )

    print(
        f"Available range: "
        f"{weather['year'].min()} - "
        f"{weather['year'].max()}"
    )

    raise SystemExit


# ============================================================
# FIND WEATHER RECORD
# ============================================================

weather_row = weather[
    weather["year"] == year
]


if weather_row.empty:

    print(
        "\nERROR: Weather record not found."
    )

    raise SystemExit


weather_row = weather_row.iloc[0]


# ============================================================
# CREATE INPUT
# ============================================================

input_values = {}


# Crop

input_values["crop"] = crop


# Year

input_values["year"] = year


# Weather features

for feature in features:

    if feature in [
        "crop",
        "year"
    ]:

        continue

    if feature not in weather_row.index:

        print(
            f"\nERROR: Required weather feature missing:"
        )

        print(feature)

        raise SystemExit

    input_values[feature] = (
        weather_row[feature]
    )


# ============================================================
# DATAFRAME
# ============================================================

input_data = pd.DataFrame(
    [
        [
            input_values[feature]
            for feature in features
        ]
    ],
    columns=features
)


# ============================================================
# PREDICTION
# ============================================================

try:

    prediction = model.predict(
        input_data
    )[0]

except Exception as error:

    print(
        "\nERROR during prediction:"
    )

    print(error)

    raise SystemExit


prediction = max(
    0,
    float(prediction)
)


tonnes = (
    prediction / 1000
)


# ============================================================
# RESULT
# ============================================================

print("\n")
print("=" * 75)
print("KRISHIVEX AI - AUTOMATIC YIELD PREDICTION")
print("=" * 75)


print(
    f"\nCrop : {crop}"
)


print(
    f"Year : {year}"
)


print("\n🌦️ AUTOMATIC WEATHER FEATURES")
print("-" * 75)


print(
    f"Average Temperature : "
    f"{weather_row['avg_temperature_c']:.2f} °C"
)


print(
    f"Maximum Temperature : "
    f"{weather_row['max_temperature_c']:.2f} °C"
)


print(
    f"Minimum Temperature : "
    f"{weather_row['min_temperature_c']:.2f} °C"
)


print(
    f"Total Rainfall      : "
    f"{weather_row['total_rainfall_mm']:,.2f} mm"
)


print(
    f"Average Humidity    : "
    f"{weather_row['avg_humidity_percent']:.2f} %"
)


print(
    f"Solar Radiation     : "
    f"{weather_row['avg_solar_radiation']:.2f} "
    f"kWh/m²/day"
)


print("\n🌾 PREDICTED CROP YIELD")
print("-" * 75)


print(
    f"{prediction:,.2f} kg/ha"
)


print(
    f"{tonnes:.2f} tonnes/ha"
)


# ============================================================
# MODEL INFORMATION
# ============================================================

print("\n🤖 MODEL INFORMATION")
print("-" * 75)


print(
    f"Algorithm : "
    f"{package['model_name']}"
)


print(
    f"MAE       : "
    f"{package['mae']:,.2f} kg/ha"
)


print(
    f"RMSE      : "
    f"{package['rmse']:,.2f} kg/ha"
)


print(
    f"R²        : "
    f"{package['r2']:.4f}"
)


# ============================================================
# WEATHER SOURCE
# ============================================================

print("\n📡 WEATHER SOURCE")
print("-" * 75)


print(
    "NASA POWER"
)


print(
    "India reference location"
)


print(
    f"Latitude : "
    f"{package['weather_latitude']}"
)


print(
    f"Longitude: "
    f"{package['weather_longitude']}"
)


# ============================================================
# MODEL SCOPE
# ============================================================

print("\n🌱 MODEL SCOPE")
print("-" * 75)


print(
    "India-level weather-aware yield model"
)


print(
    "Weather reference: Central India"
)


print(
    "Not district/state specific."
)


print("\n" + "=" * 75)


print(
    "KRISHIVEX AI AUTOMATIC PREDICTION COMPLETED"
)


print("=" * 75)