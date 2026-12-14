"""
============================================================
KRISHIVEX-AI
INDIVIDUAL CROP YIELD MODEL TRAINING
============================================================

Purpose:
    Train separate yield models for crops that have enough
    historical data.

Architecture:

    User selects crop
            |
            v
      Crop-specific model
            |
       enough data?
        /       \
      YES        NO
       |          |
       v          v
 Individual    Global
   model       fallback

Target:
    log1p(yield)

Prediction:
    expm1(prediction)

Models:
    Random Forest
    HistGradientBoosting

Model selection:
    Highest chronological test Log R²

Input:
    ml/district/district_historical_ml_dataset.csv

Outputs:
    ml/models/crop_models/*.joblib
    ml/models/crop_model_results.csv
    ml/models/crop_model_metadata.joblib
============================================================
"""

from pathlib import Path
import warnings

import joblib
import numpy as np
import pandas as pd

from sklearn.compose import ColumnTransformer
from sklearn.preprocessing import OneHotEncoder
from sklearn.impute import SimpleImputer
from sklearn.pipeline import Pipeline

from sklearn.ensemble import (
    RandomForestRegressor,
    HistGradientBoostingRegressor
)

from sklearn.metrics import (
    mean_absolute_error,
    mean_squared_error,
    r2_score
)

warnings.filterwarnings("ignore")


# ============================================================
# PROJECT PATHS
# ============================================================

PROJECT_ROOT = Path(__file__).resolve().parents[2]

DATA_FILE = (
    PROJECT_ROOT
    / "ml"
    / "district"
    / "district_historical_ml_dataset.csv"
)

MODEL_DIR = (
    PROJECT_ROOT
    / "ml"
    / "models"
    / "crop_models"
)

RESULT_FILE = (
    PROJECT_ROOT
    / "ml"
    / "models"
    / "crop_model_results.csv"
)

METADATA_FILE = (
    PROJECT_ROOT
    / "ml"
    / "models"
    / "crop_model_metadata.joblib"
)


# ============================================================
# MODEL ELIGIBILITY
# ============================================================

MIN_RECORDS = 500
MIN_YEARS = 5
MIN_DISTRICTS = 3


# ============================================================
# TARGET
# ============================================================

TARGET = "yield"


# ============================================================
# LEAKAGE COLUMNS
# ============================================================

LEAKAGE_COLUMNS = [
    "yield",
    "production",
    "calculated_yield",
    "yield_kg_ha"
]


# ============================================================
# LOAD DATA
# ============================================================

def load_data():

    print()
    print("=" * 70)
    print("KRISHIVEX-AI")
    print("INDIVIDUAL CROP YIELD MODEL TRAINING")
    print("=" * 70)

    print()
    print("Loading historical dataset...")

    if not DATA_FILE.exists():

        raise FileNotFoundError(
            f"""
Dataset not found.

Expected:
{DATA_FILE}

Please make sure the historical dataset exists.
"""
        )

    df = pd.read_csv(
        DATA_FILE,
        low_memory=False
    )

    print()
    print(
        f"Rows    : {len(df)}"
    )

    print(
        f"Columns : {len(df.columns)}"
    )

    return df


# ============================================================
# CLEAN DATA
# ============================================================

def clean_data(df):

    print()
    print("=" * 70)
    print("CLEANING DATA")
    print("=" * 70)

    df = df.copy()

    required_columns = [
        "state",
        "district",
        "year",
        "crop",
        "season",
        "yield"
    ]

    missing_columns = [
        column
        for column in required_columns
        if column not in df.columns
    ]

    if missing_columns:

        raise ValueError(
            "Missing required columns: "
            + ", ".join(missing_columns)
        )

    # --------------------------------------------------------
    # Standardize categorical columns
    # --------------------------------------------------------

    text_columns = [
        "state",
        "district",
        "crop",
        "season"
    ]

    for column in text_columns:

        df[column] = (
            df[column]
            .astype(str)
            .str.strip()
            .str.upper()
        )

    # --------------------------------------------------------
    # Numeric conversion
    # --------------------------------------------------------

    df["year"] = pd.to_numeric(
        df["year"],
        errors="coerce"
    )

    df[TARGET] = pd.to_numeric(
        df[TARGET],
        errors="coerce"
    )

    # --------------------------------------------------------
    # Remove missing
    # --------------------------------------------------------

    before = len(df)

    df = df.dropna(
        subset=required_columns
    )

    print(
        f"Removed missing rows: "
        f"{before - len(df)}"
    )

    # --------------------------------------------------------
    # Remove negative yield
    # --------------------------------------------------------

    before = len(df)

    df = df[
        df[TARGET] >= 0
    ]

    print(
        f"Removed negative yields: "
        f"{before - len(df)}"
    )

    # --------------------------------------------------------
    # Remove infinite values
    # --------------------------------------------------------

    df = df[
        np.isfinite(
            df[TARGET]
        )
    ]

    # --------------------------------------------------------
    # Remove duplicates
    # --------------------------------------------------------

    before = len(df)

    df = df.drop_duplicates()

    print(
        f"Removed duplicates: "
        f"{before - len(df)}"
    )

    # --------------------------------------------------------
    # Sort
    # --------------------------------------------------------

    df = df.sort_values(
        by=[
            "crop",
            "state",
            "district",
            "season",
            "year"
        ]
    )

    df = df.reset_index(
        drop=True
    )

    print()
    print(
        f"Final rows: {len(df)}"
    )

    return df


# ============================================================
# FIND ELIGIBLE CROPS
# ============================================================

def find_eligible_crops(df):

    print()
    print("=" * 70)
    print("CROP MODEL ELIGIBILITY")
    print("=" * 70)

    crop_records = []

    grouped = df.groupby(
        "crop",
        sort=True
    )

    for crop, group in grouped:

        records = len(group)

        years = group[
            "year"
        ].nunique()

        districts = group[
            "district"
        ].nunique()

        states = group[
            "state"
        ].nunique()

        eligible = (
            records >= MIN_RECORDS
            and years >= MIN_YEARS
            and districts >= MIN_DISTRICTS
        )

        crop_records.append({

            "crop": crop,

            "records": records,

            "years": years,

            "districts": districts,

            "states": states,

            "eligible": eligible
        })

    crop_info = pd.DataFrame(
        crop_records
    )

    eligible_crops = (
        crop_info[
            crop_info["eligible"] == True
        ]["crop"]
        .tolist()
    )

    fallback_crops = (
        crop_info[
            crop_info["eligible"] == False
        ]["crop"]
        .tolist()
    )

    print()
    print(
        f"Total crops       : "
        f"{len(crop_info)}"
    )

    print(
        f"Eligible crops    : "
        f"{len(eligible_crops)}"
    )

    print(
        f"Fallback crops    : "
        f"{len(fallback_crops)}"
    )

    print()
    print(
        "Eligibility rules:"
    )

    print(
        f"  Records   >= {MIN_RECORDS}"
    )

    print(
        f"  Years     >= {MIN_YEARS}"
    )

    print(
        f"  Districts >= {MIN_DISTRICTS}"
    )

    print()

    if fallback_crops:

        print(
            "Crops using global fallback:"
        )

        for crop in fallback_crops:

            print(
                f"  - {crop}"
            )

    return (
        eligible_crops,
        fallback_crops,
        crop_info
    )


# ============================================================
# PREPARE FEATURES
# ============================================================

def prepare_features(df):

    # --------------------------------------------------------
    # Remove leakage
    # --------------------------------------------------------

    columns_to_drop = [
        column
        for column in LEAKAGE_COLUMNS
        if column in df.columns
    ]

    X = df.drop(
        columns=columns_to_drop
    ).copy()

    # --------------------------------------------------------
    # Remove metadata / identifiers
    # --------------------------------------------------------

    metadata_columns = [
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

    for column in metadata_columns:

        if column in X.columns:

            X = X.drop(
                columns=[column]
            )

    # --------------------------------------------------------
    # Crop is fixed for this model
    # --------------------------------------------------------

    if "crop" in X.columns:

        X = X.drop(
            columns=["crop"]
        )

    # --------------------------------------------------------
    # Categorical
    # --------------------------------------------------------

    categorical_candidates = [
        "state",
        "district",
        "season",
        "rainfall_category",
        "temperature_category"
    ]

    categorical_columns = [
        column
        for column in categorical_candidates
        if column in X.columns
    ]

    for column in categorical_columns:

        X[column] = X[column].astype(
            "string"
        )

    # --------------------------------------------------------
    # Numeric
    # --------------------------------------------------------

    numeric_columns = [
        column
        for column in X.columns
        if column not in categorical_columns
    ]

    return (
        X,
        categorical_columns,
        numeric_columns
    )


# ============================================================
# PREPROCESSOR
# ============================================================

def create_preprocessor(
    categorical_columns,
    numeric_columns
):

    categorical_pipeline = Pipeline(
        steps=[
            (
                "imputer",
                SimpleImputer(
                    strategy="most_frequent"
                )
            ),
            (
                "encoder",
                OneHotEncoder(
                    handle_unknown="ignore",
                    sparse_output=False
                )
            )
        ]
    )

    numeric_pipeline = Pipeline(
        steps=[
            (
                "imputer",
                SimpleImputer(
                    strategy="median"
                )
            )
        ]
    )

    preprocessor = ColumnTransformer(
        transformers=[
            (
                "categorical",
                categorical_pipeline,
                categorical_columns
            ),
            (
                "numeric",
                numeric_pipeline,
                numeric_columns
            )
        ],
        remainder="drop",
        sparse_threshold=0
    )

    return preprocessor


# ============================================================
# RANDOM FOREST
# ============================================================

def create_random_forest(
    categorical_columns,
    numeric_columns
):

    preprocessor = create_preprocessor(
        categorical_columns,
        numeric_columns
    )

    model = RandomForestRegressor(
        n_estimators=180,
        max_depth=28,
        min_samples_split=5,
        min_samples_leaf=2,
        max_features="sqrt",
        random_state=42,
        n_jobs=-1
    )

    pipeline = Pipeline(
        steps=[
            (
                "preprocessor",
                preprocessor
            ),
            (
                "model",
                model
            )
        ]
    )

    return pipeline


# ============================================================
# HISTOGRAM GRADIENT BOOSTING
# ============================================================

def create_hist_gradient_boosting(
    categorical_columns,
    numeric_columns
):

    preprocessor = create_preprocessor(
        categorical_columns,
        numeric_columns
    )

    model = HistGradientBoostingRegressor(
        max_iter=250,
        learning_rate=0.05,
        max_leaf_nodes=31,
        min_samples_leaf=20,
        l2_regularization=1.0,
        random_state=42
    )

    pipeline = Pipeline(
        steps=[
            (
                "preprocessor",
                preprocessor
            ),
            (
                "model",
                model
            )
        ]
    )

    return pipeline


# ============================================================
# CHRONOLOGICAL SPLIT
# ============================================================

def chronological_split(crop_df):

    years = sorted(
        crop_df["year"]
        .dropna()
        .unique()
    )

    if len(years) < MIN_YEARS:

        return None

    # --------------------------------------------------------
    # 80/20 chronological split
    # --------------------------------------------------------

    split_index = int(
        len(years) * 0.80
    )

    # Make sure at least one year is left for testing
    split_index = max(
        1,
        min(
            split_index,
            len(years) - 1
        )
    )

    train_years = years[
        :split_index
    ]

    test_years = years[
        split_index:
    ]

    train_df = crop_df[
        crop_df["year"].isin(
            train_years
        )
    ].copy()

    test_df = crop_df[
        crop_df["year"].isin(
            test_years
        )
    ].copy()

    if len(train_df) < 50:

        return None

    if len(test_df) < 10:

        return None

    return (
        train_df,
        test_df,
        train_years,
        test_years
    )


# ============================================================
# SAFE MODEL NAME
# ============================================================

def safe_filename(name):

    safe = str(name).lower()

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

        safe = safe.replace(
            old,
            new
        )

    return safe


# ============================================================
# TRAIN ONE CROP
# ============================================================

def train_one_crop(
    crop,
    crop_df
):

    print()
    print("=" * 70)
    print(
        f"CROP: {crop}"
    )
    print("=" * 70)

    split = chronological_split(
        crop_df
    )

    if split is None:

        print(
            "SKIPPED: insufficient "
            "chronological data."
        )

        return None

    (
        train_df,
        test_df,
        train_years,
        test_years
    ) = split

    print()
    print(
        f"Training years: "
        f"{min(train_years)} - "
        f"{max(train_years)}"
    )

    print(
        f"Testing years : "
        f"{min(test_years)} - "
        f"{max(test_years)}"
    )

    print()
    print(
        f"Training rows: "
        f"{len(train_df)}"
    )

    print(
        f"Testing rows : "
        f"{len(test_df)}"
    )

    # --------------------------------------------------------
    # Features
    # --------------------------------------------------------

    (
        X_train,
        categorical_columns,
        numeric_columns
    ) = prepare_features(
        train_df
    )

    (
        X_test,
        _,
        _
    ) = prepare_features(
        test_df
    )

    # --------------------------------------------------------
    # Log target
    # --------------------------------------------------------

    y_train = np.log1p(
        train_df[TARGET].values
    )

    y_test_original = (
        test_df[TARGET]
        .values
    )

    y_test_log = np.log1p(
        y_test_original
    )

    # --------------------------------------------------------
    # Models
    # --------------------------------------------------------

    models = {
        "RandomForest":
            create_random_forest(
                categorical_columns,
                numeric_columns
            ),

        "HistGradientBoosting":
            create_hist_gradient_boosting(
                categorical_columns,
                numeric_columns
            )
    }

    results = []

    trained_models = {}

    # --------------------------------------------------------
    # Train each algorithm
    # --------------------------------------------------------

    for model_name, model in models.items():

        print()
        print(
            f"Training {model_name}..."
        )

        try:

            model.fit(
                X_train,
                y_train
            )

            print(
                "Training completed."
            )

            # ------------------------------------------------
            # Predict
            # ------------------------------------------------

            predicted_log = model.predict(
                X_test
            )

            predicted = np.expm1(
                predicted_log
            )

            predicted = np.maximum(
                predicted,
                0
            )

            # ------------------------------------------------
            # Original scale
            # ------------------------------------------------

            mae = mean_absolute_error(
                y_test_original,
                predicted
            )

            rmse = np.sqrt(
                mean_squared_error(
                    y_test_original,
                    predicted
                )
            )

            r2 = r2_score(
                y_test_original,
                predicted
            )

            # ------------------------------------------------
            # Log scale
            # ------------------------------------------------

            log_mae = mean_absolute_error(
                y_test_log,
                predicted_log
            )

            log_rmse = np.sqrt(
                mean_squared_error(
                    y_test_log,
                    predicted_log
                )
            )

            log_r2 = r2_score(
                y_test_log,
                predicted_log
            )

            print()
            print(
                "Original-scale metrics:"
            )

            print(
                f"  MAE  : {mae:.4f}"
            )

            print(
                f"  RMSE : {rmse:.4f}"
            )

            print(
                f"  R²   : {r2:.4f}"
            )

            print()
            print(
                "Log-scale metrics:"
            )

            print(
                f"  MAE  : {log_mae:.4f}"
            )

            print(
                f"  RMSE : {log_rmse:.4f}"
            )

            print(
                f"  R²   : {log_r2:.4f}"
            )

            results.append({

                "crop":
                    crop,

                "model":
                    model_name,

                "train_rows":
                    len(train_df),

                "test_rows":
                    len(test_df),

                "train_start_year":
                    min(train_years),

                "train_end_year":
                    max(train_years),

                "test_start_year":
                    min(test_years),

                "test_end_year":
                    max(test_years),

                "test_mae":
                    mae,

                "test_rmse":
                    rmse,

                "test_r2":
                    r2,

                "test_log_mae":
                    log_mae,

                "test_log_rmse":
                    log_rmse,

                "test_log_r2":
                    log_r2,

                "status":
                    "success"
            })

            trained_models[
                model_name
            ] = model

        except Exception as error:

            print()
            print(
                "ERROR:"
            )

            print(
                str(error)
            )

    # --------------------------------------------------------
    # No successful model
    # --------------------------------------------------------

    if not results:

        print()
        print(
            "No model succeeded for "
            f"{crop}."
        )

        return None

    result_df = pd.DataFrame(
        results
    )

    # --------------------------------------------------------
    # Best model
    # --------------------------------------------------------

    result_df = result_df.sort_values(
        by="test_log_r2",
        ascending=False
    )

    best_row = result_df.iloc[0]

    best_model_name = (
        best_row["model"]
    )

    best_model = trained_models[
        best_model_name
    ]

    print()
    print(
        "-" * 70
    )

    print(
        f"BEST MODEL FOR {crop}"
    )

    print(
        f"Model     : "
        f"{best_model_name}"
    )

    print(
        f"Log R²    : "
        f"{best_row['test_log_r2']:.4f}"
    )

    print(
        f"Log MAE   : "
        f"{best_row['test_log_mae']:.4f}"
    )

    print(
        f"Raw MAE   : "
        f"{best_row['test_mae']:.4f}"
    )

    print(
        "-" * 70
    )

    # --------------------------------------------------------
    # Save model
    # --------------------------------------------------------

    MODEL_DIR.mkdir(
        parents=True,
        exist_ok=True
    )

    filename = safe_filename(
        crop
    )

    model_file = (
        MODEL_DIR
        / f"{filename}.joblib"
    )

    metadata_file = (
        MODEL_DIR
        / f"{filename}_metadata.joblib"
    )

    joblib.dump(
        best_model,
        model_file
    )

    metadata = {

        "crop":
            crop,

        "model":
            best_model_name,

        "target":
            TARGET,

        "target_transformation":
            "log1p",

        "prediction_inverse":
            "expm1",

        "train_years":
            list(train_years),

        "test_years":
            list(test_years),

        "train_rows":
            len(train_df),

        "test_rows":
            len(test_df),

        "categorical_features":
            categorical_columns,

        "numeric_features":
            numeric_columns,

        "model_file":
            str(model_file)
    }

    joblib.dump(
        metadata,
        metadata_file
    )

    print()
    print(
        "Model saved:"
    )

    print(
        f"  {model_file}"
    )

    return result_df


# ============================================================
# MAIN
# ============================================================

def main():

    # --------------------------------------------------------
    # Load
    # --------------------------------------------------------

    df = load_data()

    # --------------------------------------------------------
    # Clean
    # --------------------------------------------------------

    df = clean_data(
        df
    )

    # --------------------------------------------------------
    # Eligibility
    # --------------------------------------------------------

    (
        eligible_crops,
        fallback_crops,
        crop_info
    ) = find_eligible_crops(
        df
    )

    # --------------------------------------------------------
    # Start training
    # --------------------------------------------------------

    print()
    print("=" * 70)
    print("STARTING INDIVIDUAL CROP MODEL TRAINING")
    print("=" * 70)

    print()
    print(
        f"Crops to train: "
        f"{len(eligible_crops)}"
    )

    all_results = []

    total = len(
        eligible_crops
    )

    for index, crop in enumerate(
        eligible_crops,
        start=1
    ):

        print()
        print(
            "#" * 70
        )

        print(
            f"PROGRESS: "
            f"{index}/{total}"
        )

        print(
            f"CROP: {crop}"
        )

        print(
            "#" * 70
        )

        crop_df = df[
            df["crop"] == crop
        ].copy()

        result = train_one_crop(
            crop,
            crop_df
        )

        if result is not None:

            all_results.append(
                result
            )

    # --------------------------------------------------------
    # Combine results
    # --------------------------------------------------------

    if all_results:

        results_df = pd.concat(
            all_results,
            ignore_index=True
        )

    else:

        results_df = pd.DataFrame(
            columns=[
                "crop",
                "model",
                "train_rows",
                "test_rows",
                "train_start_year",
                "train_end_year",
                "test_start_year",
                "test_end_year",
                "test_mae",
                "test_rmse",
                "test_r2",
                "test_log_mae",
                "test_log_rmse",
                "test_log_r2",
                "status"
            ]
        )

    # --------------------------------------------------------
    # Create model directory
    # --------------------------------------------------------

    MODEL_DIR.mkdir(
        parents=True,
        exist_ok=True
    )

    # --------------------------------------------------------
    # Save results
    # --------------------------------------------------------

    results_df.to_csv(
        RESULT_FILE,
        index=False,
        encoding="utf-8-sig"
    )

    # --------------------------------------------------------
    # Save metadata
    # --------------------------------------------------------

    metadata = {

        "architecture":
            "crop_specific_with_global_fallback",

        "total_crops":
            int(len(crop_info)),

        "individual_model_crops":
            eligible_crops,

        "fallback_crops":
            fallback_crops,

        "min_records":
            MIN_RECORDS,

        "min_years":
            MIN_YEARS,

        "min_districts":
            MIN_DISTRICTS,

        "target":
            TARGET,

        "target_transformation":
            "log1p",

        "prediction_inverse":
            "expm1",

        "algorithms":
            [
                "RandomForest",
                "HistGradientBoosting"
            ],

        "selection_metric":
            "test_log_r2"
    }

    joblib.dump(
        metadata,
        METADATA_FILE
    )

    # ========================================================
    # FINAL SUMMARY
    # ========================================================

    print()
    print("=" * 70)
    print("CROP MODEL TRAINING SUMMARY")
    print("=" * 70)

    print()

    print(
        "Total crops analyzed : "
        f"{len(crop_info)}"
    )

    print(
        "Individual crops     : "
        f"{len(eligible_crops)}"
    )

    print(
        "Fallback crops       : "
        f"{len(fallback_crops)}"
    )

    if len(results_df) > 0:

        successful_models = (
            results_df["crop"]
            .nunique()
        )

    else:

        successful_models = 0

    print(
        "Successful models    : "
        f"{successful_models}"
    )

    # --------------------------------------------------------
    # Best model per crop
    # --------------------------------------------------------

    if len(results_df) > 0:

        best_by_crop = (
            results_df
            .sort_values(
                by="test_log_r2",
                ascending=False
            )
            .groupby(
                "crop",
                as_index=False
            )
            .first()
        )

        print()
        print(
            "BEST MODEL PER CROP"
        )

        print()

        display_columns = [
            "crop",
            "model",
            "test_log_r2",
            "test_log_mae",
            "test_mae",
            "test_rmse"
        ]

        print(
            best_by_crop[
                display_columns
            ]
            .sort_values(
                by="test_log_r2",
                ascending=False
            )
            .to_string(
                index=False
            )
        )

        # ----------------------------------------------------
        # Overall statistics
        # ----------------------------------------------------

        print()
        print(
            "=" * 70
        )

        print(
            "MODEL QUALITY SUMMARY"
        )

        print(
            "=" * 70
        )

        mean_log_r2 = (
            best_by_crop[
                "test_log_r2"
            ].mean()
        )

        median_log_r2 = (
            best_by_crop[
                "test_log_r2"
            ].median()
        )

        good_models = (
            best_by_crop[
                "test_log_r2"
            ] >= 0.50
        ).sum()

        weak_models = (
            best_by_crop[
                "test_log_r2"
            ] < 0.20
        ).sum()

        print()

        print(
            f"Mean crop Log R²   : "
            f"{mean_log_r2:.4f}"
        )

        print(
            f"Median crop Log R² : "
            f"{median_log_r2:.4f}"
        )

        print(
            f"Good models (>=0.50): "
            f"{good_models}"
        )

        print(
            f"Weak models (<0.20): "
            f"{weak_models}"
        )

    # --------------------------------------------------------
    # Output files
    # --------------------------------------------------------

    print()
    print("=" * 70)
    print("OUTPUT FILES")
    print("=" * 70)

    print()

    print(
        "Crop models directory:"
    )

    print(
        MODEL_DIR
    )

    print()

    print(
        "Comparison:"
    )

    print(
        RESULT_FILE
    )

    print()

    print(
        "Metadata:"
    )

    print(
        METADATA_FILE
    )

    print()

    print("=" * 70)
    print(
        "INDIVIDUAL CROP MODEL TRAINING COMPLETED"
    )
    print("=" * 70)


# ============================================================
# PROGRAM ENTRY
# ============================================================

if __name__ == "__main__":

    main()