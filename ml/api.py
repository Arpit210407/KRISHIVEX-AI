from pathlib import Path
import sys
import traceback

import joblib
import pandas as pd

from flask import Flask, jsonify, request
from flask_cors import CORS


# ============================================================
# PATHS
# ============================================================

PROJECT_ROOT = Path(__file__).resolve().parents[1]
ML_DIR = PROJECT_ROOT / "ml"

if str(ML_DIR) not in sys.path:
    sys.path.insert(0, str(ML_DIR))


# ============================================================
# YIELD ML ENGINE
# ============================================================

PREDICTOR_AVAILABLE = False
PREDICTOR_ERROR = None

predict_yield = None
load_historical_data = None
load_crop_results = None
CROP_MODEL_DIR = None
GLOBAL_MODEL = None

try:
    from predict_crop_yield import (
        predict_yield,
        load_historical_data,
        load_crop_results,
        CROP_MODEL_DIR,
        GLOBAL_MODEL,
    )

    PREDICTOR_AVAILABLE = True

except Exception as error:
    PREDICTOR_ERROR = str(error)


# ============================================================
# CROP RECOMMENDATION MODEL
# ============================================================

CROP_MODEL_PATH = (
    ML_DIR
    / "crop_recommendation"
    / "crop_model.pkl"
)

CROP_MODEL_AVAILABLE = False
CROP_MODEL_ERROR = None

crop_model = None
crop_label_encoder = None
crop_features = None
crop_model_package = None


try:

    if not CROP_MODEL_PATH.exists():
        raise FileNotFoundError(
            f"Crop model not found: {CROP_MODEL_PATH}"
        )

    crop_model_package = joblib.load(
        CROP_MODEL_PATH
    )

    if not isinstance(crop_model_package, dict):
        raise ValueError(
            "crop_model.pkl must contain a dictionary."
        )

    crop_model = crop_model_package["model"]

    crop_label_encoder = (
        crop_model_package["label_encoder"]
    )

    crop_features = list(
        crop_model_package["features"]
    )

    expected_features = [
        "N",
        "P",
        "K",
        "temperature",
        "humidity",
        "ph",
        "rainfall",
    ]

    if crop_features != expected_features:
        raise ValueError(
            f"Invalid model features.\n"
            f"Expected: {expected_features}\n"
            f"Found: {crop_features}"
        )

    CROP_MODEL_AVAILABLE = True

except Exception as error:

    CROP_MODEL_ERROR = str(error)

    print()
    print("CROP MODEL ERROR:")
    print(CROP_MODEL_ERROR)


# ============================================================
# FLASK APP
# ============================================================

app = Flask(__name__)


# ============================================================
# CORS
# ============================================================

CORS(
    app,
    origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
    ],
    methods=[
        "GET",
        "POST",
        "PUT",
        "PATCH",
        "DELETE",
        "OPTIONS",
    ],
    allow_headers=[
        "Content-Type",
        "Authorization",
    ],
)


# ============================================================
# AFTER REQUEST CORS HEADERS
# ============================================================

@app.after_request
def add_cors_headers(response):

    origin = request.headers.get("Origin")

    allowed_origins = [
        "http://localhost:5173",
        "http://127.0.0.1:5173",
    ]

    if origin in allowed_origins:

        response.headers[
            "Access-Control-Allow-Origin"
        ] = origin

        response.headers[
            "Access-Control-Allow-Headers"
        ] = "Content-Type, Authorization"

        response.headers[
            "Access-Control-Allow-Methods"
        ] = (
            "GET, POST, PUT, PATCH, DELETE, OPTIONS"
        )

    return response


# ============================================================
# HELPERS
# ============================================================

def success_response(data, status=200):

    return jsonify({
        "success": True,
        "data": data
    }), status


def error_response(
    message,
    status=400,
    details=None
):

    response = {
        "success": False,
        "error": message
    }

    if details is not None:
        response["details"] = details

    return jsonify(response), status


# ============================================================
# HOME
# ============================================================

@app.route("/", methods=["GET"])
def home():

    return success_response({

        "project": "Krishivex-AI",

        "service": "ML Prediction API",

        "status": "running",

        "yield_ml":
            PREDICTOR_AVAILABLE,

        "crop_ml":
            CROP_MODEL_AVAILABLE,

        "endpoints": [

            "GET /api/health",

            "GET /api/crops",

            "GET /api/model-info",

            "POST /api/predict/yield",

            "POST /api/predict/crop",

        ]

    })


# ============================================================
# HEALTH
# ============================================================

@app.route(
    "/api/health",
    methods=["GET", "OPTIONS"]
)
def health():

    if request.method == "OPTIONS":
        return "", 204

    return success_response({

        "status": "running",

        "yield_ml":
            PREDICTOR_AVAILABLE,

        "yield_ml_error":
            PREDICTOR_ERROR,

        "crop_ml":
            CROP_MODEL_AVAILABLE,

        "crop_ml_error":
            CROP_MODEL_ERROR,

        "crop_model":
            str(CROP_MODEL_PATH),

    })


# ============================================================
# CROP LIST
# ============================================================

@app.route(
    "/api/crops",
    methods=["GET", "OPTIONS"]
)
def get_crops():

    if request.method == "OPTIONS":
        return "", 204

    if not PREDICTOR_AVAILABLE:

        return error_response(
            "Yield ML engine unavailable.",
            500,
            PREDICTOR_ERROR
        )

    try:

        crops = []

        if (
            CROP_MODEL_DIR
            and CROP_MODEL_DIR.exists()
        ):

            for file in sorted(
                CROP_MODEL_DIR.glob("*.joblib")
            ):

                if file.name.endswith(
                    "_metadata.joblib"
                ):
                    continue

                crops.append(
                    file.stem
                    .replace("_", " ")
                    .upper()
                )

        return success_response({
            "count": len(crops),
            "crops": crops
        })

    except Exception as error:

        traceback.print_exc()

        return error_response(
            "Unable to load crops.",
            500,
            str(error)
        )


# ============================================================
# MODEL INFO
# ============================================================

@app.route(
    "/api/model-info",
    methods=["GET", "OPTIONS"]
)
def model_info():

    if request.method == "OPTIONS":
        return "", 204

    if not PREDICTOR_AVAILABLE:

        return error_response(
            "Yield ML engine unavailable.",
            500,
            PREDICTOR_ERROR
        )

    try:

        results_df = load_crop_results()

        if results_df is None:
            results_df = pd.DataFrame()

        if results_df.empty:

            return success_response({
                "individual_models": 0,
                "results_available": False
            })

        models = []

        if "crop" in results_df.columns:

            for crop in sorted(
                results_df["crop"]
                .dropna()
                .unique()
            ):

                crop_rows = results_df[
                    results_df["crop"] == crop
                ]

                if crop_rows.empty:
                    continue

                best = crop_rows.iloc[0]

                models.append({

                    "crop":
                        str(crop),

                    "model":
                        str(
                            best.get(
                                "model",
                                "Unknown"
                            )
                        ),

                    "test_log_r2":
                        float(
                            best.get(
                                "test_log_r2",
                                0
                            )
                        ),

                })

        return success_response({

            "individual_models":
                len(models),

            "results_available":
                True,

            "models":
                models,

        })

    except Exception as error:

        traceback.print_exc()

        return error_response(
            "Unable to load model information.",
            500,
            str(error)
        )


# ============================================================
# REAL CROP ML PREDICTION
# ============================================================

@app.route(
    "/api/predict/crop",
    methods=["POST", "OPTIONS"]
)
def predict_crop():

    # --------------------------------------------------------
    # CORS PREFLIGHT
    # --------------------------------------------------------

    if request.method == "OPTIONS":
        return "", 204

    # --------------------------------------------------------
    # CHECK MODEL
    # --------------------------------------------------------

    if not CROP_MODEL_AVAILABLE:

        return error_response(
            "Crop recommendation ML model is unavailable.",
            500,
            CROP_MODEL_ERROR
        )

    # --------------------------------------------------------
    # JSON
    # --------------------------------------------------------

    data = request.get_json(
        silent=True
    )

    if not isinstance(data, dict):

        return error_response(
            "Request body must be valid JSON.",
            400
        )

    # --------------------------------------------------------
    # REQUIRED FEATURES
    # --------------------------------------------------------

    required = [
        "N",
        "P",
        "K",
        "temperature",
        "humidity",
        "ph",
        "rainfall",
    ]

    missing = [
        field
        for field in required
        if field not in data
    ]

    if missing:

        return error_response(

            "Missing ML input features.",

            400,

            {
                "missing": missing,

                "required": required
            }
        )

    # --------------------------------------------------------
    # CONVERT TO FLOAT
    # --------------------------------------------------------

    try:

        values = {

            "N":
                float(data["N"]),

            "P":
                float(data["P"]),

            "K":
                float(data["K"]),

            "temperature":
                float(data["temperature"]),

            "humidity":
                float(data["humidity"]),

            "ph":
                float(data["ph"]),

            "rainfall":
                float(data["rainfall"]),

        }

    except (
        TypeError,
        ValueError
    ):

        return error_response(
            "All ML input values must be numeric.",
            400
        )

    # --------------------------------------------------------
    # VALIDATE
    # --------------------------------------------------------

    limits = {

        "N": (0, 200),

        "P": (0, 200),

        "K": (0, 200),

        "temperature": (-20, 60),

        "humidity": (0, 100),

        "ph": (0, 14),

        "rainfall": (0, 1000),

    }

    for field, (
        minimum,
        maximum
    ) in limits.items():

        value = values[field]

        if (
            value < minimum
            or value > maximum
        ):

            return error_response(

                f"{field} is outside the valid range.",

                400,

                {
                    "field": field,

                    "value": value,

                    "minimum": minimum,

                    "maximum": maximum,
                }
            )

    # --------------------------------------------------------
    # DATAFRAME
    # --------------------------------------------------------

    input_df = pd.DataFrame(
        [values],
        columns=crop_features
    )

    # --------------------------------------------------------
    # REAL MODEL PREDICTION
    # --------------------------------------------------------

    try:

        encoded_prediction = (
            crop_model
            .predict(input_df)[0]
        )

        crop_name = (
            crop_label_encoder
            .inverse_transform(
                [encoded_prediction]
            )[0]
        )

        # ----------------------------------------------------
        # PROBABILITIES
        # ----------------------------------------------------

        top_predictions = []

        if hasattr(
            crop_model,
            "predict_proba"
        ):

            probabilities = (
                crop_model
                .predict_proba(
                    input_df
                )[0]
            )

            classes = crop_model.classes_

            indices = (
                probabilities
                .argsort()[::-1][:3]
            )

            for index in indices:

                encoded_class = (
                    classes[index]
                )

                name = (
                    crop_label_encoder
                    .inverse_transform(
                        [encoded_class]
                    )[0]
                )

                probability = (
                    float(
                        probabilities[index]
                    ) * 100
                )

                top_predictions.append({

                    "crop":
                        str(name),

                    "probability":
                        round(
                            probability,
                            2
                        )

                })

        # ----------------------------------------------------
        # CONFIDENCE
        # ----------------------------------------------------

        confidence = None

        if top_predictions:

            confidence = (
                top_predictions[0]
                ["probability"]
            )

        # ----------------------------------------------------
        # METRICS
        # ----------------------------------------------------

        test_accuracy = (
            float(
                crop_model_package.get(
                    "test_accuracy",
                    0
                )
            ) * 100
        )

        test_f1 = (
            float(
                crop_model_package.get(
                    "test_f1",
                    0
                )
            ) * 100
        )

        cv_f1 = (
            float(
                crop_model_package.get(
                    "cv_f1_mean",
                    0
                )
            ) * 100
        )

        # ----------------------------------------------------
        # RESULT
        # ----------------------------------------------------

        return success_response({

            "prediction":
                str(crop_name),

            "crop":
                str(crop_name),

            "confidence":
                round(
                    confidence,
                    2
                )
                if confidence is not None
                else None,

            "top_predictions":
                top_predictions,

            "model":
                crop_model_package.get(
                    "model_name",
                    "Unknown"
                ),

            "test_accuracy":
                round(
                    test_accuracy,
                    2
                ),

            "test_f1":
                round(
                    test_f1,
                    2
                ),

            "cv_f1":
                round(
                    cv_f1,
                    2
                ),

            "input":
                values,

            "features":
                crop_features,

        })

    except Exception as error:

        print()
        print(
            "CROP ML PREDICTION ERROR"
        )

        traceback.print_exc()

        return error_response(
            "Crop ML prediction failed.",
            500,
            str(error)
        )


# ============================================================
# YIELD PREDICTION
# ============================================================

@app.route(
    "/api/predict/yield",
    methods=["POST", "OPTIONS"]
)
def predict_yield_api():

    if request.method == "OPTIONS":
        return "", 204

    if not PREDICTOR_AVAILABLE:

        return error_response(
            "Yield ML engine unavailable.",
            500,
            PREDICTOR_ERROR
        )

    data = request.get_json(
        silent=True
    )

    if not isinstance(data, dict):

        return error_response(
            "Request body must be valid JSON.",
            400
        )

    crop = data.get("crop")

    if not crop:

        return error_response(
            "Crop is required.",
            400
        )

    try:

        result = predict_yield(
            data,
            str(crop).strip().upper()
        )

        return success_response(
            result
        )

    except Exception as error:

        traceback.print_exc()

        return error_response(
            "Yield prediction failed.",
            500,
            str(error)
        )


# ============================================================
# ERROR HANDLERS
# ============================================================

@app.errorhandler(404)
def not_found(error):

    return error_response(
        "Endpoint not found.",
        404
    )


@app.errorhandler(405)
def method_not_allowed(error):

    return error_response(
        "Method not allowed.",
        405
    )


# ============================================================
# START
# ============================================================

if __name__ == "__main__":

    print()
    print("=" * 70)
    print("KRISHIVEX-AI ML API")
    print("=" * 70)

    print()
    print(
        "Yield ML:",
        "AVAILABLE"
        if PREDICTOR_AVAILABLE
        else "UNAVAILABLE"
    )

    if not PREDICTOR_AVAILABLE:
        print(
            "Yield error:",
            PREDICTOR_ERROR
        )

    print()
    print(
        "Crop Recommendation ML:",
        "AVAILABLE"
        if CROP_MODEL_AVAILABLE
        else "UNAVAILABLE"
    )

    if CROP_MODEL_AVAILABLE:

        print(
            "Model:",
            crop_model_package.get(
                "model_name",
                "Unknown"
            )
        )

        print(
            "Features:",
            crop_features
        )

    else:

        print(
            "Crop model error:",
            CROP_MODEL_ERROR
        )

    print()
    print(
        "ML API: http://127.0.0.1:8001"
    )

    print()
    print("=" * 70)

    app.run(
        host="0.0.0.0",
        port=8001,
        debug=True
    )