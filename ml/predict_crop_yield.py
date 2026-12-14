"""
======================================================================
KRISHIVEX-AI
CROP YIELD PREDICTION ENGINE
======================================================================

Uses:
    - Crop-specific trained models
    - Global fallback model
    - Historical district dataset
    - log1p / expm1 transformation

======================================================================
"""

from pathlib import Path
import argparse
import json
import warnings

import joblib
import numpy as np
import pandas as pd

warnings.filterwarnings("ignore")


# ====================================================================
# PROJECT PATH
# ====================================================================

PROJECT_ROOT = Path(__file__).resolve().parents[1]


# ====================================================================
# CORRECT PATHS
# ====================================================================

# Historical dataset is inside:
# ml/district/

HISTORICAL_DATASET = (
    PROJECT_ROOT
    / "ml"
    / "district"
    / "district_historical_ml_dataset.csv"
)


# Crop-specific models:
# ml/models/crop_models/

CROP_MODEL_DIR = (
    PROJECT_ROOT
    / "ml"
    / "models"
    / "crop_models"
)


# Global fallback model:
# ml/models/

GLOBAL_MODEL = (
    PROJECT_ROOT
    / "ml"
    / "models"
    / "best_log_yield_model.joblib"
)


# Crop model training results

CROP_RESULTS = (
    PROJECT_ROOT
    / "ml"
    / "models"
    / "crop_model_results.csv"
)


# Output prediction

OUTPUT_FILE = (
    PROJECT_ROOT
    / "ml"
    / "prediction_result.json"
)


# ====================================================================
# CONSTANTS
# ====================================================================

TARGET = "yield"


LEAKAGE_COLUMNS = [
    "yield",
    "production",
    "calculated_yield",
    "yield_kg_ha"
]


METADATA_COLUMNS = [
    "id",
    "sno",
    "country",
    "unit",
    "flag",
    "flag_description",
    "weather_scope",
    "weather_latitude",
    "weather_longitude"
]


CATEGORICAL_COLUMNS = [
    "state",
    "district",
    "crop",
    "season",
    "rainfall_category",
    "temperature_category"
]


# ====================================================================
# SAFE FILE NAME
# ====================================================================

def safe_filename(name):

    value = str(name).strip().lower()

    replacements = {
        "&": "and",
        "/": "_",
        "\\": "_",
        " ": "_",
        "(": "",
        ")": "",
        ".": "_",
        ",": "_",
        "-": "_"
    }

    for old, new in replacements.items():

        value = value.replace(
            old,
            new
        )

    return value


# ====================================================================
# CHECK PATHS
# ====================================================================

def check_paths():

    print()
    print("=" * 70)
    print("CHECKING KRISHIVEX-AI MODEL FILES")
    print("=" * 70)

    print()

    print(
        "Project root:"
    )

    print(
        PROJECT_ROOT
    )

    print()

    print(
        "Historical dataset:"
    )

    print(
        HISTORICAL_DATASET
    )

    if HISTORICAL_DATASET.exists():

        print(
            "  [OK] Dataset found"
        )

    else:

        print(
            "  [ERROR] Dataset NOT found"
        )

    print()

    print(
        "Crop model directory:"
    )

    print(
        CROP_MODEL_DIR
    )

    if CROP_MODEL_DIR.exists():

        print(
            "  [OK] Crop model directory found"
        )

    else:

        print(
            "  [WARNING] Crop model directory not found"
        )

    print()

    print(
        "Global model:"
    )

    print(
        GLOBAL_MODEL
    )

    if GLOBAL_MODEL.exists():

        print(
            "  [OK] Global model found"
        )

    else:

        print(
            "  [ERROR] Global model NOT found"
        )

    print()


# ====================================================================
# LOAD HISTORICAL DATA
# ====================================================================

def load_historical_data():

    if not HISTORICAL_DATASET.exists():

        raise FileNotFoundError(
            f"""
Historical dataset not found.

Expected location:

{HISTORICAL_DATASET}

Please verify that:

ml\\district\\district_historical_ml_dataset.csv

exists.
"""
        )

    df = pd.read_csv(
        HISTORICAL_DATASET,
        low_memory=False
    )

    print(
        f"Historical rows loaded: {len(df)}"
    )

    print(
        f"Historical columns: {len(df.columns)}"
    )

    # ---------------------------------------------------------------
    # Standardize categorical columns
    # ---------------------------------------------------------------

    for column in [
        "state",
        "district",
        "crop",
        "season"
    ]:

        if column in df.columns:

            df[column] = (
                df[column]
                .astype(str)
                .str.strip()
                .str.upper()
            )

    return df


# ====================================================================
# LOAD CROP RESULTS
# ====================================================================

def load_crop_results():

    if not CROP_RESULTS.exists():

        return pd.DataFrame()

    try:

        return pd.read_csv(
            CROP_RESULTS
        )

    except Exception:

        return pd.DataFrame()


# ====================================================================
# LOAD CROP MODEL
# ====================================================================

def get_crop_model(crop):

    filename = safe_filename(
        crop
    )

    model_file = (
        CROP_MODEL_DIR
        / f"{filename}.joblib"
    )

    if model_file.exists():

        try:

            model = joblib.load(
                model_file
            )

            return (
                model,
                "crop_specific",
                model_file
            )

        except Exception as error:

            print()
            print(
                "WARNING: Crop model could not be loaded."
            )

            print(
                str(error)
            )

    return (
        None,
        "global_fallback",
        None
    )


# ====================================================================
# LOAD GLOBAL MODEL
# ====================================================================

def get_global_model():

    if not GLOBAL_MODEL.exists():

        raise FileNotFoundError(
            f"""
Global fallback model not found:

{GLOBAL_MODEL}
"""
        )

    return joblib.load(
        GLOBAL_MODEL
    )


# ====================================================================
# PREPARE INPUT
# ====================================================================

def prepare_input(
    input_data,
    historical_df,
    crop
):

    data = dict(
        input_data
    )

    crop = (
        crop
        .strip()
        .upper()
    )

    data["crop"] = crop

    # ---------------------------------------------------------------
    # Standardize text
    # ---------------------------------------------------------------

    for column in [
        "state",
        "district",
        "crop",
        "season",
        "rainfall_category",
        "temperature_category"
    ]:

        if column in data:

            if data[column] is not None:

                data[column] = (
                    str(data[column])
                    .strip()
                    .upper()
                )

    # ---------------------------------------------------------------
    # Feature columns
    # ---------------------------------------------------------------

    feature_columns = [
        column
        for column in historical_df.columns
        if column not in LEAKAGE_COLUMNS
        and column not in METADATA_COLUMNS
    ]

    # ---------------------------------------------------------------
    # Crop-specific history
    # ---------------------------------------------------------------

    crop_history = historical_df[
        historical_df["crop"] == crop
    ].copy()

    if crop_history.empty:

        crop_history = historical_df.copy()

    # ---------------------------------------------------------------
    # Build input
    # ---------------------------------------------------------------

    result = {}

    for column in feature_columns:

        # User supplied value
        if column in data:

            value = data[column]

            if value is not None:

                result[column] = value

                continue

        # -----------------------------------------------------------
        # Missing categorical value
        # -----------------------------------------------------------

        if column in CATEGORICAL_COLUMNS:

            if column in crop_history.columns:

                values = (
                    crop_history[column]
                    .dropna()
                    .astype(str)
                )

                if not values.empty:

                    result[column] = (
                        values.mode().iloc[0]
                    )

                else:

                    result[column] = "UNKNOWN"

            else:

                result[column] = "UNKNOWN"

        # -----------------------------------------------------------
        # Missing numeric value
        # -----------------------------------------------------------

        else:

            if column in crop_history.columns:

                numeric_values = pd.to_numeric(
                    crop_history[column],
                    errors="coerce"
                )

                median_value = (
                    numeric_values.median()
                )

                if pd.isna(
                    median_value
                ):

                    median_value = 0.0

                result[column] = float(
                    median_value
                )

            else:

                result[column] = 0.0

    X = pd.DataFrame(
        [result]
    )

    # ---------------------------------------------------------------
    # Ensure correct types
    # ---------------------------------------------------------------

    for column in X.columns:

        if column in CATEGORICAL_COLUMNS:

            X[column] = (
                X[column]
                .astype(str)
            )

        else:

            X[column] = pd.to_numeric(
                X[column],
                errors="coerce"
            )

    return X


# ====================================================================
# GET MODEL QUALITY
# ====================================================================

def get_prediction_quality(
    crop,
    model_type,
    results_df
):

    if model_type == "global_fallback":

        return {
            "quality": "FALLBACK",
            "confidence": "LOW",
            "test_log_r2": None,
            "message": (
                "No crop-specific model was found. "
                "Global fallback model was used."
            )
        }

    if results_df.empty:

        return {
            "quality": "UNKNOWN",
            "confidence": "UNKNOWN",
            "test_log_r2": None,
            "message": (
                "Crop model loaded, but model "
                "quality information is unavailable."
            )
        }

    if "crop" not in results_df.columns:

        return {
            "quality": "UNKNOWN",
            "confidence": "UNKNOWN",
            "test_log_r2": None,
            "message": (
                "Crop model quality information "
                "is unavailable."
            )
        }

    crop_results = results_df[
        results_df["crop"]
        .astype(str)
        .str.upper()
        == crop.upper()
    ]

    if crop_results.empty:

        return {
            "quality": "UNKNOWN",
            "confidence": "UNKNOWN",
            "test_log_r2": None,
            "message": (
                "No evaluation record found "
                "for this crop."
            )
        }

    crop_results = crop_results.sort_values(
        by="test_log_r2",
        ascending=False
    )

    best = crop_results.iloc[0]

    score = float(
        best["test_log_r2"]
    )

    if score >= 0.75:

        quality = "EXCELLENT"
        confidence = "HIGH"

    elif score >= 0.50:

        quality = "GOOD"
        confidence = "MEDIUM-HIGH"

    elif score >= 0.20:

        quality = "MODERATE"
        confidence = "MEDIUM"

    else:

        quality = "WEAK"
        confidence = "LOW"

    return {
        "quality": quality,
        "confidence": confidence,
        "test_log_r2": score,
        "message": (
            f"Historical test Log R² = "
            f"{score:.4f}"
        )
    }


# ====================================================================
# PREDICT
# ====================================================================

def predict_yield(
    input_data,
    crop
):

    crop = (
        crop
        .strip()
        .upper()
    )

    print()
    print("=" * 70)
    print("KRISHIVEX-AI CROP YIELD PREDICTION")
    print("=" * 70)

    print()

    print(
        f"Crop: {crop}"
    )

    # ---------------------------------------------------------------
    # Load dataset
    # ---------------------------------------------------------------

    historical_df = (
        load_historical_data()
    )

    # ---------------------------------------------------------------
    # Select model
    # ---------------------------------------------------------------

    (
        model,
        model_type,
        model_file
    ) = get_crop_model(
        crop
    )

    if model_type == "crop_specific":

        print()
        print(
            "Model type: CROP-SPECIFIC"
        )

        print(
            f"Model: {model_file.name}"
        )

    else:

        print()
        print(
            "Model type: GLOBAL FALLBACK"
        )

        model = get_global_model()

        print(
            f"Model: {GLOBAL_MODEL.name}"
        )

    # ---------------------------------------------------------------
    # Prepare feature row
    # ---------------------------------------------------------------

    X = prepare_input(
        input_data,
        historical_df,
        crop
    )

    # ---------------------------------------------------------------
    # Predict log yield
    # ---------------------------------------------------------------

    predicted_log = model.predict(
        X
    )

    predicted_log = float(
        predicted_log[0]
    )

    # ---------------------------------------------------------------
    # Convert log yield to original yield
    # ---------------------------------------------------------------

    predicted_yield = np.expm1(
        predicted_log
    )

    predicted_yield = max(
        0.0,
        float(predicted_yield)
    )

    # ---------------------------------------------------------------
    # Quality
    # ---------------------------------------------------------------

    results_df = (
        load_crop_results()
    )

    quality = get_prediction_quality(
        crop,
        model_type,
        results_df
    )

    # ---------------------------------------------------------------
    # Result
    # ---------------------------------------------------------------

    result = {

        "project":
            "KRISHIVEX-AI",

        "crop":
            crop,

        "predicted_yield":
            round(
                predicted_yield,
                4
            ),

        "unit":
            "dataset yield unit",

        "predicted_log_yield":
            round(
                predicted_log,
                6
            ),

        "model_type":
            model_type,

        "model":
            (
                model_file.name
                if model_file is not None
                else GLOBAL_MODEL.name
            ),

        "quality":
            quality["quality"],

        "confidence":
            quality["confidence"],

        "test_log_r2":
            quality["test_log_r2"],

        "message":
            quality["message"]
    }

    # ---------------------------------------------------------------
    # Print result
    # ---------------------------------------------------------------

    print()
    print("=" * 70)
    print("PREDICTION RESULT")
    print("=" * 70)

    print()

    print(
        f"Crop              : "
        f"{result['crop']}"
    )

    print(
        f"Predicted yield   : "
        f"{result['predicted_yield']}"
    )

    print(
        f"Model type        : "
        f"{result['model_type']}"
    )

    print(
        f"Model             : "
        f"{result['model']}"
    )

    print(
        f"Quality           : "
        f"{result['quality']}"
    )

    print(
        f"Confidence        : "
        f"{result['confidence']}"
    )

    if result["test_log_r2"] is not None:

        print(
            f"Historical Log R² : "
            f"{result['test_log_r2']:.4f}"
        )

    print()

    print(
        result["message"]
    )

    print()
    print("=" * 70)

    return result


# ====================================================================
# SAVE RESULT
# ====================================================================

def save_result(result):

    try:

        with open(
            OUTPUT_FILE,
            "w",
            encoding="utf-8"
        ) as file:

            json.dump(
                result,
                file,
                indent=4
            )

        print()

        print(
            "Prediction saved:"
        )

        print(
            OUTPUT_FILE
        )

    except Exception as error:

        print()

        print(
            "Could not save prediction:"
        )

        print(
            str(error)
        )


# ====================================================================
# INTERACTIVE MODE
# ====================================================================

def interactive_input():

    print()
    print("=" * 70)
    print("INTERACTIVE CROP YIELD PREDICTION")
    print("=" * 70)

    print()

    crop = input(
        "Enter crop: "
    ).strip().upper()

    if not crop:

        raise ValueError(
            "Crop cannot be empty."
        )

    print()

    print(
        "Enter available information."
    )

    print(
        "Press ENTER to use historical "
        "default values."
    )

    print()

    input_data = {}

    fields = [

        "state",

        "district",

        "season",

        "year",

        "area",

        "avg_temperature_c",

        "max_temperature_c",

        "min_temperature_c",

        "total_rainfall_mm",

        "avg_daily_rainfall_mm",

        "rainy_days",

        "heavy_rain_days",

        "avg_humidity_percent",

        "avg_solar_radiation"
    ]

    for field in fields:

        value = input(
            f"{field}: "
        ).strip()

        if value == "":

            continue

        input_data[field] = value

    return (
        crop,
        input_data
    )


# ====================================================================
# LOAD JSON
# ====================================================================

def load_json_file(path):

    file_path = Path(
        path
    )

    if not file_path.exists():

        raise FileNotFoundError(
            f"""
JSON input file not found:

{file_path}
"""
        )

    with open(
        file_path,
        "r",
        encoding="utf-8"
    ) as file:

        return json.load(
            file
        )


# ====================================================================
# ARGUMENTS
# ====================================================================

def parse_arguments():

    parser = argparse.ArgumentParser(
        description=(
            "KRISHIVEX-AI "
            "Crop Yield Prediction"
        )
    )

    parser.add_argument(
        "--crop",
        type=str,
        default=None,
        help="Crop name, e.g. RICE"
    )

    parser.add_argument(
        "--json",
        type=str,
        default=None,
        help="Path to JSON input"
    )

    parser.add_argument(
        "--check",
        action="store_true",
        help="Check model and dataset paths"
    )

    return parser.parse_args()


# ====================================================================
# MAIN
# ====================================================================

def main():

    args = parse_arguments()

    try:

        # ------------------------------------------------------------
        # Check mode
        # ------------------------------------------------------------

        if args.check:

            check_paths()

            return

        # ------------------------------------------------------------
        # JSON mode
        # ------------------------------------------------------------

        if args.json:

            data = load_json_file(
                args.json
            )

            crop = (
                args.crop
                or data.get("crop")
            )

            if not crop:

                raise ValueError(
                    """
Crop is missing.

Use:

--crop RICE

or put this in JSON:

"crop": "RICE"
"""
                )

            result = predict_yield(
                data,
                crop
            )

            save_result(
                result
            )

            return

        # ------------------------------------------------------------
        # Crop-only mode
        # ------------------------------------------------------------

        if args.crop:

            crop = (
                args.crop
                .strip()
                .upper()
            )

            input_data = {
                "crop": crop
            }

            result = predict_yield(
                input_data,
                crop
            )

            save_result(
                result
            )

            return

        # ------------------------------------------------------------
        # Interactive mode
        # ------------------------------------------------------------

        (
            crop,
            input_data
        ) = interactive_input()

        result = predict_yield(
            input_data,
            crop
        )

        save_result(
            result
        )

    except KeyboardInterrupt:

        print()
        print(
            "Prediction cancelled."
        )

    except Exception as error:

        print()
        print("=" * 70)
        print("PREDICTION ERROR")
        print("=" * 70)

        print()

        print(
            str(error)
        )

        print()

        print(
            "Run this first to check all paths:"
        )

        print()

        print(
            "python .\\ml\\predict_crop_yield.py --check"
        )


# ====================================================================
# ENTRY POINT
# ====================================================================

if __name__ == "__main__":

    main()