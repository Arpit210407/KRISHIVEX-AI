import joblib
import pandas as pd
from pathlib import Path


# ============================================================
# KRISHIVEX AI - WEATHER MODEL V2
# CROP YIELD PREDICTION
# ============================================================

BASE_DIR = Path(__file__).resolve().parent.parent

MODEL_FILE = (
    BASE_DIR
    / "yield_prediction"
    / "weather_yield_v2_model.pkl"
)


print("=" * 75)
print("KRISHIVEX AI - WEATHER-AWARE YIELD PREDICTION V2")
print("=" * 75)


# ============================================================
# LOAD MODEL
# ============================================================

if not MODEL_FILE.exists():

    print("\nERROR: Weather V2 model not found.")

    print("\nExpected model:")
    print(MODEL_FILE)

    raise SystemExit


try:

    package = joblib.load(
        MODEL_FILE
    )

except Exception as error:

    print("\nERROR: Could not load model.")

    print(error)

    raise SystemExit


model = package["model"]

features = package["features"]


print("\nWeather-aware V2 model loaded successfully.")

print(
    "Model:",
    package["model_name"]
)


# ============================================================
# MODEL INFORMATION
# ============================================================

print("\nModel performance:")
print("-" * 75)

print(
    f"MAE : "
    f"{package['mae']:,.2f} kg/ha"
)

print(
    f"RMSE: "
    f"{package['rmse']:,.2f} kg/ha"
)

print(
    f"R²  : "
    f"{package['r2']:.4f}"
)


# ============================================================
# USER INPUT
# ============================================================

print("\nEnter crop and weather information:")
print("-" * 75)


crop = input(
    "Crop name: "
).strip()


if not crop:

    print(
        "\nERROR: Crop name cannot be empty."
    )

    raise SystemExit


try:

    year = int(
        input(
            "Year: "
        )
    )

except ValueError:

    print(
        "\nERROR: Year must be a number."
    )

    raise SystemExit


try:

    temperature = float(
        input(
            "Average temperature (°C): "
        )
    )

except ValueError:

    print(
        "\nERROR: Temperature must be a number."
    )

    raise SystemExit


try:

    max_temperature = float(
        input(
            "Maximum temperature (°C): "
        )
    )

except ValueError:

    print(
        "\nERROR: Maximum temperature must be a number."
    )

    raise SystemExit


try:

    min_temperature = float(
        input(
            "Minimum temperature (°C): "
        )
    )

except ValueError:

    print(
        "\nERROR: Minimum temperature must be a number."
    )

    raise SystemExit


try:

    rainfall = float(
        input(
            "Total annual rainfall (mm): "
        )
    )

except ValueError:

    print(
        "\nERROR: Rainfall must be a number."
    )

    raise SystemExit


try:

    humidity = float(
        input(
            "Average humidity (%): "
        )
    )

except ValueError:

    print(
        "\nERROR: Humidity must be a number."
    )

    raise SystemExit


try:

    solar = float(
        input(
            "Average solar radiation (kWh/m²/day): "
        )
    )

except ValueError:

    print(
        "\nERROR: Solar radiation must be a number."
    )

    raise SystemExit


# ============================================================
# DERIVED WEATHER VALUES
# ============================================================

temperature_range = (
    max_temperature -
    min_temperature
)


# These values are approximate user-provided
# agricultural features for interactive prediction.

temperature_std = (
    abs(max_temperature - temperature)
    +
    abs(temperature - min_temperature)
) / 2


avg_daily_rainfall = (
    rainfall / 365
)


# Approximate rainy-day estimate.

if rainfall <= 500:

    rainy_days = 60

elif rainfall <= 1000:

    rainy_days = 100

elif rainfall <= 1500:

    rainy_days = 130

else:

    rainy_days = 160


heavy_rain_days = max(
    1,
    int(rainy_days * 0.15)
)


very_heavy_rain_days = max(
    0,
    int(rainy_days * 0.04)
)


# Temperature day estimates

hot_days = 0

very_hot_days = 0

cold_days = 0


if temperature >= 30:

    hot_days = 120

elif temperature >= 28:

    hot_days = 70

else:

    hot_days = 30


if max_temperature >= 38:

    very_hot_days = 30

elif max_temperature >= 35:

    very_hot_days = 15

else:

    very_hot_days = 5


if min_temperature < 15:

    cold_days = 30

elif min_temperature < 18:

    cold_days = 15

else:

    cold_days = 5


# ============================================================
# MONSOON / SUMMER APPROXIMATION
# ============================================================

# For interactive prediction, we approximate
# seasonal features from the annual inputs.

monsoon_avg_temperature = (
    temperature - 1.0
)


monsoon_max_temperature = (
    max_temperature - 1.0
)


monsoon_min_temperature = (
    min_temperature - 1.0
)


monsoon_rainfall = (
    rainfall * 0.65
)


monsoon_rainy_days = (
    int(rainy_days * 0.65)
)


monsoon_heavy_rain_days = (
    int(heavy_rain_days * 0.70)
)


monsoon_avg_humidity = min(
    95,
    humidity + 15
)


monsoon_avg_solar = max(
    0,
    solar * 0.75
)


summer_avg_temperature = (
    temperature + 4.0
)


summer_max_temperature = (
    max_temperature + 2.0
)


summer_rainfall = (
    rainfall * 0.08
)


summer_avg_humidity = max(
    10,
    humidity - 8
)


# ============================================================
# BUILD INPUT DATA
# ============================================================

input_values = {

    "crop":
        crop,

    "year":
        year,

    "avg_temperature_c":
        temperature,

    "max_temperature_c":
        max_temperature,

    "min_temperature_c":
        min_temperature,

    "temperature_std_c":
        temperature_std,

    "avg_temperature_range_c":
        temperature_range,

    "total_rainfall_mm":
        rainfall,

    "avg_daily_rainfall_mm":
        avg_daily_rainfall,

    "rainfall_std_mm":
        rainfall * 0.8,

    "rainy_days":
        rainy_days,

    "heavy_rain_days":
        heavy_rain_days,

    "very_heavy_rain_days":
        very_heavy_rain_days,

    "avg_humidity_percent":
        humidity,

    "max_humidity_percent":
        min(100, humidity + 20),

    "min_humidity_percent":
        max(0, humidity - 20),

    "avg_solar_radiation":
        solar,

    "hot_days":
        hot_days,

    "very_hot_days":
        very_hot_days,

    "cold_days":
        cold_days,

    "monsoon_avg_temperature_c":
        monsoon_avg_temperature,

    "monsoon_max_temperature_c":
        monsoon_max_temperature,

    "monsoon_min_temperature_c":
        monsoon_min_temperature,

    "monsoon_rainfall_mm":
        monsoon_rainfall,

    "monsoon_rainy_days":
        monsoon_rainy_days,

    "monsoon_heavy_rain_days":
        monsoon_heavy_rain_days,

    "monsoon_avg_humidity_percent":
        monsoon_avg_humidity,

    "monsoon_avg_solar_radiation":
        monsoon_avg_solar,

    "summer_avg_temperature_c":
        summer_avg_temperature,

    "summer_max_temperature_c":
        summer_max_temperature,

    "summer_rainfall_mm":
        summer_rainfall,

    "summer_avg_humidity_percent":
        summer_avg_humidity
}


# Ensure exact feature order used during training.

input_data = pd.DataFrame(
    [[
        input_values[feature]
        for feature in features
    ]],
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

    print("\nERROR during prediction:")
    print(error)

    raise SystemExit


prediction = max(
    0,
    float(prediction)
)


tonnes_per_hectare = (
    prediction / 1000
)


# ============================================================
# RESULT
# ============================================================

print("\n")
print("=" * 75)
print("KRISHIVEX AI - WEATHER-AWARE YIELD RESULT")
print("=" * 75)


print(
    f"\nCrop       : {crop}"
)


print(
    f"Year       : {year}"
)


print(
    f"Temperature: {temperature:.2f} °C"
)


print(
    f"Max Temp   : {max_temperature:.2f} °C"
)


print(
    f"Min Temp   : {min_temperature:.2f} °C"
)


print(
    f"Rainfall   : {rainfall:,.2f} mm"
)


print(
    f"Humidity   : {humidity:.2f} %"
)


print(
    f"Solar      : {solar:.2f} kWh/m²/day"
)


print("\n🌾 PREDICTED CROP YIELD")
print("-" * 75)


print(
    f"{prediction:,.2f} kg/ha"
)


print(
    f"{tonnes_per_hectare:.2f} tonnes/ha"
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

print("\n📡 WEATHER DATA SOURCE")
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
    "This prediction is not district/state specific."
)


print("\n" + "=" * 75)


print(
    "KRISHIVEX AI WEATHER V2 PREDICTION COMPLETED"
)


print("=" * 75)