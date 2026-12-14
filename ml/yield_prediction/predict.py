import joblib
import numpy as np
import pandas as pd

from pathlib import Path


# ============================================================
# KRISHIVEX AI - YIELD PREDICTION
# ============================================================

MODEL_PATH = (
    Path(__file__).resolve().parent
    / "yield_model.pkl"
)


print("=" * 65)
print("KRISHIVEX AI - CROP YIELD PREDICTION")
print("=" * 65)


# ============================================================
# LOAD TRAINED MODEL
# ============================================================

if not MODEL_PATH.exists():

    print("\nERROR: Yield model not found.")
    print(MODEL_PATH)

    raise SystemExit


package = joblib.load(MODEL_PATH)

model = package["model"]

features = package["features"]


print("\nTrained model loaded successfully.")

print(
    "Model:",
    package["model_name"]
)


# ============================================================
# USER INPUT
# ============================================================

print("\nEnter crop information:")
print("-" * 65)


crop = input(
    "Crop name: "
).strip()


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

if year < 1961 or year > 2024:

    print(
        "\nWARNING: The training dataset contains years "
        "from 1961 to 2024."
    )

    print(
        "For the most reliable prediction, "
        "use a year between 1961 and 2024."
    )


# ============================================================
# CREATE INPUT DATAFRAME
# ============================================================

input_data = pd.DataFrame(
    [[
        crop,
        year
    ]],
    columns=features
)


# ============================================================
# MODEL PREDICTION
# ============================================================

# IMPORTANT:
#
# During training we used:
#
#     np.log1p(y_train)
#
# Therefore the model output is in LOG SCALE.
#
# We must convert it back to the original
# yield scale using:
#
#     np.expm1()
#
# ============================================================


predicted_yield_log = model.predict(
    input_data
)[0]


# Convert log prediction back to kg/ha

predicted_yield = np.expm1(
    predicted_yield_log
)


# Prevent negative prediction

predicted_yield = max(
    0,
    predicted_yield
)


# ============================================================
# RESULT
# ============================================================

print("\n")

print("=" * 65)

print(
    "KRISHIVEX AI - YIELD PREDICTION RESULT"
)

print("=" * 65)


print(
    f"\nCrop: {crop}"
)

print(
    f"Year: {year}"
)


print("\n🌾 Predicted Yield")
print("-" * 65)

print(
    f"{predicted_yield:,.2f} kg/ha"
)


# ============================================================
# CONVERT TO TONNES / HECTARE
# ============================================================

predicted_tonnes = (
    predicted_yield / 1000
)


print(
    f"{predicted_tonnes:,.2f} tonnes/ha"
)


# ============================================================
# MODEL INFORMATION
# ============================================================

print("\n🤖 MODEL INFORMATION")
print("-" * 65)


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
# MODEL INPUT INFORMATION
# ============================================================

print("\n📊 MODEL INPUTS")
print("-" * 65)

print(
    f"Crop: {crop}"
)

print(
    f"Year: {year}"
)


# ============================================================
# COMPLETED
# ============================================================

print("\n" + "=" * 65)

print(
    "KRISHIVEX AI YIELD PREDICTION COMPLETED"
)

print("=" * 65)