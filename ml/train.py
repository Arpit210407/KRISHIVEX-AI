"""
============================================================
KRISHIVEX-AI
DISTRICT CROP YIELD PREDICTION - MODEL TRAINING
============================================================

Target:
    yield

Input:
    district
    state
    crop
    season
    year
    weather features
    area

Important:
    production, calculated_yield and yield_kg_ha are
    deliberately excluded to prevent target leakage.

Output:
    ml/models/district_yield_model.joblib
    ml/models/model_metadata.joblib
    ml/models/training_metrics.txt
============================================================
"""

from pathlib import Path
import json
import warnings

import joblib
import numpy as np
import pandas as pd

from sklearn.compose import ColumnTransformer
from sklearn.preprocessing import OneHotEncoder
from sklearn.impute import SimpleImputer
from sklearn.pipeline import Pipeline
from sklearn.ensemble import RandomForestRegressor
from sklearn.metrics import (
    mean_absolute_error,
    mean_squared_error,
    r2_score
)

warnings.filterwarnings("ignore")


# ============================================================
# PROJECT PATHS
# ============================================================

PROJECT_ROOT = Path(__file__).resolve().parents[1]

DATA_FILE = (
    PROJECT_ROOT
    / "ml"
    / "district"
    / "district_ml_dataset.csv"
)

MODEL_DIR = (
    PROJECT_ROOT
    / "ml"
    / "models"
)

MODEL_FILE = (
    MODEL_DIR
    / "district_yield_model.joblib"
)

METADATA_FILE = (
    MODEL_DIR
    / "model_metadata.joblib"
)

METRICS_FILE = (
    MODEL_DIR
    / "training_metrics.txt"
)


# ============================================================
# TARGET
# ============================================================

TARGET = "yield"


# ============================================================
# COLUMNS THAT MUST NOT BE USED AS FEATURES
# ============================================================

# These columns create target leakage.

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

    print("=" * 70)
    print("LOADING DISTRICT ML DATASET")
    print("=" * 70)

    if not DATA_FILE.exists():

        raise FileNotFoundError(
            f"Dataset not found:\n{DATA_FILE}"
        )

    df = pd.read_csv(
        DATA_FILE,
        low_memory=False
    )

    print()
    print(
        f"Dataset: {DATA_FILE}"
    )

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

    # --------------------------------------------------------
    # Target must exist
    # --------------------------------------------------------

    if TARGET not in df.columns:

        raise ValueError(
            f"Target column '{TARGET}' not found."
        )

    # --------------------------------------------------------
    # Convert target to numeric
    # --------------------------------------------------------

    df[TARGET] = pd.to_numeric(
        df[TARGET],
        errors="coerce"
    )

    # --------------------------------------------------------
    # Remove invalid target rows
    # --------------------------------------------------------

    before = len(df)

    df = df.dropna(
        subset=[TARGET]
    )

    after = len(df)

    print(
        f"Removed rows with missing target: "
        f"{before - after}"
    )

    # --------------------------------------------------------
    # Remove impossible target values
    # --------------------------------------------------------

    before = len(df)

    df = df[
        df[TARGET] >= 0
    ]

    after = len(df)

    print(
        f"Removed negative yield rows: "
        f"{before - after}"
    )

    # --------------------------------------------------------
    # Remove duplicate rows
    # --------------------------------------------------------

    before = len(df)

    df = df.drop_duplicates()

    after = len(df)

    print(
        f"Removed duplicate rows: "
        f"{before - after}"
    )

    # --------------------------------------------------------
    # Reset index
    # --------------------------------------------------------

    df = df.reset_index(
        drop=True
    )

    print(
        f"Final training rows: {len(df)}"
    )

    return df


# ============================================================
# PREPARE FEATURES
# ============================================================

def prepare_features(df):

    print()
    print("=" * 70)
    print("PREPARING FEATURES")
    print("=" * 70)

    # --------------------------------------------------------
    # Remove target leakage columns
    # --------------------------------------------------------

    columns_to_drop = [
        column
        for column in LEAKAGE_COLUMNS
        if column in df.columns
    ]

    print()
    print("Removing leakage columns:")

    for column in columns_to_drop:

        print(
            f"  - {column}"
        )

    X = df.drop(
        columns=columns_to_drop
    )

    y = df[TARGET].copy()

    # --------------------------------------------------------
    # Remove unnecessary weather location
    # --------------------------------------------------------

    # Latitude / longitude in this dataset are national /
    # weather-source values rather than actual district
    # coordinates, so we don't use them as predictors.

    location_columns = [
        "weather_latitude",
        "weather_longitude"
    ]

    existing_location_columns = [
        column
        for column in location_columns
        if column in X.columns
    ]

    if existing_location_columns:

        print()
        print(
            "Removing non-district weather coordinates:"
        )

        for column in existing_location_columns:

            print(
                f"  - {column}"
            )

        X = X.drop(
            columns=existing_location_columns
        )

    # --------------------------------------------------------
    # Convert categorical categories to strings
    # --------------------------------------------------------

    categorical_candidates = [
        "state",
        "district",
        "crop",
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
    # Numeric columns
    # --------------------------------------------------------

    numeric_columns = [
        column
        for column in X.columns
        if column not in categorical_columns
    ]

    print()
    print(
        f"Categorical features: "
        f"{len(categorical_columns)}"
    )

    for column in categorical_columns:

        print(
            f"  - {column}"
        )

    print()
    print(
        f"Numeric features: "
        f"{len(numeric_columns)}"
    )

    for column in numeric_columns:

        print(
            f"  - {column}"
        )

    print()

    return X, y, categorical_columns, numeric_columns


# ============================================================
# TIME-AWARE TRAIN/TEST SPLIT
# ============================================================

def split_data(X, y):

    print("=" * 70)
    print("CREATING TRAIN / TEST SPLIT")
    print("=" * 70)

    # --------------------------------------------------------
    # Prefer chronological split
    # --------------------------------------------------------

    if "year" in X.columns:

        years = pd.to_numeric(
            X["year"],
            errors="coerce"
        )

        unique_years = sorted(
            years.dropna().unique()
        )

        if len(unique_years) >= 5:

            split_index = int(
                len(unique_years) * 0.80
            )

            train_years = unique_years[
                :split_index
            ]

            test_years = unique_years[
                split_index:
            ]

            train_mask = (
                X["year"].isin(
                    train_years
                )
            )

            test_mask = (
                X["year"].isin(
                    test_years
                )
            )

            X_train = X.loc[
                train_mask
            ].copy()

            X_test = X.loc[
                test_mask
            ].copy()

            y_train = y.loc[
                train_mask
            ].copy()

            y_test = y.loc[
                test_mask
            ].copy()

            print()
            print(
                "Using chronological split."
            )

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
                f"Training rows: {len(X_train)}"
            )

            print(
                f"Testing rows : {len(X_test)}"
            )

            return (
                X_train,
                X_test,
                y_train,
                y_test
            )

    # --------------------------------------------------------
    # Fallback
    # --------------------------------------------------------

    print()
    print(
        "Chronological split unavailable."
    )

    print(
        "Using random 80/20 split."
    )

    from sklearn.model_selection import train_test_split

    return train_test_split(
        X,
        y,
        test_size=0.20,
        random_state=42
    )


# ============================================================
# BUILD PREPROCESSOR
# ============================================================

def build_preprocessor(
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
                    handle_unknown="ignore"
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
        remainder="drop"
    )

    return preprocessor


# ============================================================
# BUILD MODEL
# ============================================================

def build_model(
    categorical_columns,
    numeric_columns
):

    print()
    print("=" * 70)
    print("BUILDING RANDOM FOREST MODEL")
    print("=" * 70)

    preprocessor = build_preprocessor(
        categorical_columns,
        numeric_columns
    )

    model = RandomForestRegressor(
        n_estimators=150,
        max_depth=25,
        min_samples_split=4,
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
# TRAIN MODEL
# ============================================================

def train_model(
    pipeline,
    X_train,
    y_train
):

    print()
    print("=" * 70)
    print("TRAINING MODEL")
    print("=" * 70)

    print()
    print(
        "Training Random Forest..."
    )

    pipeline.fit(
        X_train,
        y_train
    )

    print()
    print(
        "Model training completed."
    )

    return pipeline


# ============================================================
# EVALUATE
# ============================================================

def evaluate_model(
    pipeline,
    X_train,
    y_train,
    X_test,
    y_test
):

    print()
    print("=" * 70)
    print("MODEL EVALUATION")
    print("=" * 70)

    # --------------------------------------------------------
    # Predictions
    # --------------------------------------------------------

    train_predictions = pipeline.predict(
        X_train
    )

    test_predictions = pipeline.predict(
        X_test
    )

    # --------------------------------------------------------
    # Training metrics
    # --------------------------------------------------------

    train_mae = mean_absolute_error(
        y_train,
        train_predictions
    )

    train_rmse = np.sqrt(
        mean_squared_error(
            y_train,
            train_predictions
        )
    )

    train_r2 = r2_score(
        y_train,
        train_predictions
    )

    # --------------------------------------------------------
    # Testing metrics
    # --------------------------------------------------------

    test_mae = mean_absolute_error(
        y_test,
        test_predictions
    )

    test_rmse = np.sqrt(
        mean_squared_error(
            y_test,
            test_predictions
        )
    )

    test_r2 = r2_score(
        y_test,
        test_predictions
    )

    # --------------------------------------------------------
    # Print
    # --------------------------------------------------------

    print()
    print("TRAINING PERFORMANCE")
    print("-" * 50)

    print(
        f"MAE  : {train_mae:.4f}"
    )

    print(
        f"RMSE : {train_rmse:.4f}"
    )

    print(
        f"R²   : {train_r2:.4f}"
    )

    print()
    print("TEST PERFORMANCE")
    print("-" * 50)

    print(
        f"MAE  : {test_mae:.4f}"
    )

    print(
        f"RMSE : {test_rmse:.4f}"
    )

    print(
        f"R²   : {test_r2:.4f}"
    )

    metrics = {
        "train_mae": float(train_mae),
        "train_rmse": float(train_rmse),
        "train_r2": float(train_r2),
        "test_mae": float(test_mae),
        "test_rmse": float(test_rmse),
        "test_r2": float(test_r2),
        "training_rows": int(len(X_train)),
        "testing_rows": int(len(X_test)),
        "target": TARGET
    }

    return metrics


# ============================================================
# SAVE MODEL
# ============================================================

def save_model(
    pipeline,
    metrics,
    categorical_columns,
    numeric_columns
):

    print()
    print("=" * 70)
    print("SAVING MODEL")
    print("=" * 70)

    MODEL_DIR.mkdir(
        parents=True,
        exist_ok=True
    )

    # --------------------------------------------------------
    # Model
    # --------------------------------------------------------

    joblib.dump(
        pipeline,
        MODEL_FILE
    )

    print()
    print(
        f"Model saved:"
    )

    print(
        MODEL_FILE
    )

    # --------------------------------------------------------
    # Metadata
    # --------------------------------------------------------

    metadata = {
        "model_type": "RandomForestRegressor",
        "target": TARGET,
        "categorical_features": categorical_columns,
        "numeric_features": numeric_columns,
        "leakage_columns_removed": LEAKAGE_COLUMNS,
        "metrics": metrics
    }

    joblib.dump(
        metadata,
        METADATA_FILE
    )

    print()
    print(
        f"Metadata saved:"
    )

    print(
        METADATA_FILE
    )

    # --------------------------------------------------------
    # Text metrics
    # --------------------------------------------------------

    with open(
        METRICS_FILE,
        "w",
        encoding="utf-8"
    ) as file:

        file.write(
            "KRISHIVEX-AI DISTRICT YIELD MODEL\n"
        )

        file.write(
            "=" * 60
        )

        file.write("\n\n")

        file.write(
            f"Model: RandomForestRegressor\n"
        )

        file.write(
            f"Target: {TARGET}\n\n"
        )

        file.write(
            "PERFORMANCE\n"
        )

        file.write(
            "-" * 60
        )

        file.write("\n")

        for key, value in metrics.items():

            file.write(
                f"{key}: {value}\n"
            )

    print()
    print(
        f"Metrics saved:"
    )

    print(
        METRICS_FILE
    )


# ============================================================
# MAIN
# ============================================================

def main():

    print()
    print("=" * 70)
    print("KRISHIVEX-AI")
    print("DISTRICT YIELD PREDICTION MODEL")
    print("=" * 70)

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
    # Features
    # --------------------------------------------------------

    (
        X,
        y,
        categorical_columns,
        numeric_columns
    ) = prepare_features(
        df
    )

    # --------------------------------------------------------
    # Split
    # --------------------------------------------------------

    (
        X_train,
        X_test,
        y_train,
        y_test
    ) = split_data(
        X,
        y
    )

    # --------------------------------------------------------
    # Build
    # --------------------------------------------------------

    pipeline = build_model(
        categorical_columns,
        numeric_columns
    )

    # --------------------------------------------------------
    # Train
    # --------------------------------------------------------

    pipeline = train_model(
        pipeline,
        X_train,
        y_train
    )

    # --------------------------------------------------------
    # Evaluate
    # --------------------------------------------------------

    metrics = evaluate_model(
        pipeline,
        X_train,
        y_train,
        X_test,
        y_test
    )

    # --------------------------------------------------------
    # Save
    # --------------------------------------------------------

    save_model(
        pipeline,
        metrics,
        categorical_columns,
        numeric_columns
    )

    # --------------------------------------------------------
    # Complete
    # --------------------------------------------------------

    print()
    print("=" * 70)
    print("TRAINING COMPLETED SUCCESSFULLY")
    print("=" * 70)

    print()
    print(
        "Model location:"
    )

    print(
        MODEL_FILE
    )

    print()
    print(
        "Next step: create predict.py"
    )

    print("=" * 70)


# ============================================================
# RUN
# ============================================================

if __name__ == "__main__":

    main()