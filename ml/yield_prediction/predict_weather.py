import joblib
import pandas as pd

from pathlib import Path


# ============================================================
# KRISHIVEX AI - WEATHER-AWARE YIELD PREDICTION
# ============================================================

MODEL_PATH = (
    Path(__file__).resolve().parent
    / "weather_yield_model.pkl"
)


print("=" * 70)
print("KRISHIVEX AI - WEATHER-AWARE YIELD PREDICTION")
print("=" * 70)


# ============================================================
# LOAD MODEL
# ============================================================

if not MODEL_PATH.exists():

    print("\nERROR: Weather-aware model not found.")

    print(MODEL_PATH)

    raise SystemExit


package = joblib.load(
    MODEL_PATH
)


model = package["model"]

features = package["features"]


print("\nWeather-aware model loaded successfully.")

print(
    "Model:",
    package["model_name"]
)


# ============================================================
# USER INPUT
# ============================================================

print("\nEnter crop and weather information:")
print("-" * 70)


crop = input(
    "Crop name: "
).strip()


try:

    year = int(
        input(
            "Year: "
        )
    )

except ValueError:

    print("\nERROR: Year must be a number.")

    raise SystemExit


try:

    temperature = float(
        input(
            "Annual average temperature (°C): "
        )
    )

    precipitation = float(
        input(
            "Annual precipitation (mm): "
        )
    )

    humidity = float(
        input(
            "Annual average humidity (%): "
        )
    )

except ValueError:

    print(
        "\nERROR: Weather values must be numbers."
    )

    raise SystemExit


# ============================================================
# CREATE INPUT
# ============================================================

input_data = pd.DataFrame(
    [[
        crop,
        year,
        temperature,
        precipitation,
        humidity
    ]],
    columns=features
)


# ============================================================
# PREDICTION
# ============================================================

predicted_yield = model.predict(
    input_data
)[0]


predicted_yield = max(
    0,
    predicted_yield
)


predicted_tonnes = (
    predicted_yield / 1000
)


# ============================================================
# RESULT
# ============================================================

print("\n")
print("=" * 70)
print("KRISHIVEX AI - WEATHER-AWARE YIELD RESULT")
print("=" * 70)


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
    f"Rainfall   : {precipitation:.2f} mm"
)

print(
    f"Humidity   : {humidity:.2f} %"
)


print("\n🌾 PREDICTED CROP YIELD")
print("-" * 70)


print(
    f"{predicted_yield:,.2f} kg/ha"
)

print(
    f"{predicted_tonnes:,.2f} tonnes/ha"
)


# ============================================================
# MODEL INFORMATION
# ============================================================

print("\n🤖 MODEL INFORMATION")
print("-" * 70)


print(
    f"Algorithm : {package['model_name']}"
)

print(
    f"MAE       : {package['mae']:,.2f} kg/ha"
)

print(
    f"RMSE      : {package['rmse']:,.2f} kg/ha"
)

print(
    f"R²        : {package['r2']:.4f}"
)


print("\n📡 WEATHER DATA SOURCE")
print("-" * 70)

print(
    "NASA POWER"
)

print(
    "India reference location"
)


print("\n" + "=" * 70)

print(
    "KRISHIVEX AI WEATHER PREDICTION COMPLETED"
)

print("=" * 70)