import joblib
import pandas as pd
from pathlib import Path


# ============================================================
# KRISHIVEX AI - SMART CROP RECOMMENDATION
# ============================================================

MODEL_PATH = Path(__file__).resolve().parent / "crop_model.pkl"


print("=" * 65)
print("KRISHIVEX AI - SMART CROP RECOMMENDATION")
print("=" * 65)


# ============================================================
# LOAD MODEL
# ============================================================

if not MODEL_PATH.exists():
    print("\nERROR: Trained model not found.")
    print(MODEL_PATH)
    raise SystemExit


package = joblib.load(MODEL_PATH)

model = package["model"]
label_encoder = package["label_encoder"]
features = package["features"]


print("\nTrained model loaded successfully.")
print("Model:", package["model_name"])


# ============================================================
# INPUT VALIDATION FUNCTION
# ============================================================

def get_number(prompt, minimum, maximum):

    while True:

        try:

            value = float(input(prompt))

            if value < minimum or value > maximum:

                print(
                    f"Please enter a value between "
                    f"{minimum} and {maximum}."
                )

                continue

            return value

        except ValueError:

            print("Please enter a valid number.")


# ============================================================
# FARM INPUT
# ============================================================

print("\nEnter your farm and environmental information:")
print("-" * 65)

nitrogen = get_number(
    "Nitrogen (N): ",
    0,
    200
)

phosphorus = get_number(
    "Phosphorus (P): ",
    0,
    200
)

potassium = get_number(
    "Potassium (K): ",
    0,
    200
)

temperature = get_number(
    "Temperature (°C): ",
    -20,
    60
)

humidity = get_number(
    "Humidity (%): ",
    0,
    100
)

ph = get_number(
    "Soil pH: ",
    0,
    14
)

rainfall = get_number(
    "Rainfall (mm): ",
    0,
    1000
)


# ============================================================
# CREATE INPUT DATAFRAME
# ============================================================

input_data = pd.DataFrame(
    [[
        nitrogen,
        phosphorus,
        potassium,
        temperature,
        humidity,
        ph,
        rainfall
    ]],
    columns=features
)


# ============================================================
# PREDICT
# ============================================================

prediction_encoded = model.predict(input_data)[0]

prediction = label_encoder.inverse_transform(
    [prediction_encoded]
)[0]


# ============================================================
# TOP 3
# ============================================================

top_predictions = []

if hasattr(model, "predict_proba"):

    probabilities = model.predict_proba(input_data)[0]

    top_indices = probabilities.argsort()[::-1][:3]

    for index in top_indices:

        crop_name = label_encoder.inverse_transform(
            [index]
        )[0]

        probability = probabilities[index] * 100

        top_predictions.append(
            (crop_name, probability)
        )


# ============================================================
# RESULT
# ============================================================

print("\n")
print("=" * 65)
print("KRISHIVEX AI - PREDICTION RESULT")
print("=" * 65)


print("\n🌾 RECOMMENDED CROP")
print("-" * 65)

print(
    f"Crop: {prediction.upper()}"
)

if top_predictions:

    print(
        f"Confidence: {top_predictions[0][1]:.2f}%"
    )


# ============================================================
# TOP 3 RECOMMENDATIONS
# ============================================================

print("\n🌱 TOP 3 CROP RECOMMENDATIONS")
print("-" * 65)

medals = ["🥇", "🥈", "🥉"]

for position, (crop, probability) in enumerate(
    top_predictions
):

    print(
        f"{medals[position]} "
        f"{position + 1}. "
        f"{crop.upper():15} "
        f"{probability:6.2f}%"
    )


# ============================================================
# INPUT SUMMARY
# ============================================================

print("\n📊 FARM INPUT SUMMARY")
print("-" * 65)

for feature, value in input_data.iloc[0].items():

    print(
        f"{feature:15}: {value}"
    )


# ============================================================
# MODEL INFORMATION
# ============================================================

print("\n🤖 MODEL INFORMATION")
print("-" * 65)

print(
    f"Algorithm       : "
    f"{package['model_name']}"
)

print(
    f"Test Accuracy   : "
    f"{package['test_accuracy'] * 100:.2f}%"
)

print(
    f"Test F1 Score   : "
    f"{package['test_f1'] * 100:.2f}%"
)

print(
    f"Cross-Val F1    : "
    f"{package['cv_f1_mean'] * 100:.2f}%"
)


print("\n" + "=" * 65)
print("KRISHIVEX AI PREDICTION COMPLETED")
print("=" * 65)