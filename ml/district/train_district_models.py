"""
============================================================
KRISHIVEX-AI
DISTRICT MODEL COMPARISON - UPDATED VERSION
============================================================

Purpose:
    Compare multiple regression algorithms for district
    crop-yield prediction.

Models:
    1. Random Forest
    2. Extra Trees
    3. HistGradientBoosting

Target:
    yield

Leakage columns excluded:
    yield
    production
    calculated_yield
    yield_kg_ha

Outputs:
    ml/models/best_district_yield_model.joblib
    ml/models/model_comparison.csv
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
    ExtraTreesRegressor,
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
    / "district_ml_dataset.csv"
)

MODEL_DIR = (
    PROJECT_ROOT
    / "ml"
    / "models"
)

BEST_MODEL_FILE = (
    MODEL_DIR
    / "best_district_yield_model.joblib"
)

RESULT_FILE = (
    MODEL_DIR
    / "model_comparison.csv"
)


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

    print("=" * 70)
    print("LOADING DISTRICT DATA")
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

    # Target must be numeric
    df[TARGET] = pd.to_numeric(
        df[TARGET],
        errors="coerce"
    )

    # Remove missing target
    before = len(df)

    df = df.dropna(
        subset=[TARGET]
    )

    print(
        f"Removed missing target rows: "
        f"{before - len(df)}"
    )

    # Remove negative yields
    before = len(df)

    df = df[
        df[TARGET] >= 0
    ]

    print(
        f"Removed negative yield rows: "
        f"{before - len(df)}"
    )

    # Remove infinite target values
    df = df[
        np.isfinite(df[TARGET])
    ]

    # Remove duplicates
    before = len(df)

    df = df.drop_duplicates()

    print(
        f"Removed duplicate rows: "
        f"{before - len(df)}"
    )

    df = df.reset_index(
        drop=True
    )

    print()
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
    # Separate target
    # --------------------------------------------------------

    y = df[TARGET].copy()

    # --------------------------------------------------------
    # Remove leakage
    # --------------------------------------------------------

    drop_columns = [
        column
        for column in LEAKAGE_COLUMNS
        if column in df.columns
    ]

    print()
    print("Removing leakage columns:")

    for column in drop_columns:

        print(
            f"  - {column}"
        )

    X = df.drop(
        columns=drop_columns
    )

    # --------------------------------------------------------
    # Remove weather coordinates
    # --------------------------------------------------------

    coordinate_columns = [
        "weather_latitude",
        "weather_longitude"
    ]

    for column in coordinate_columns:

        if column in X.columns:

            print()
            print(
                f"Removing: {column}"
            )

            X = X.drop(
                columns=[column]
            )

    # --------------------------------------------------------
    # Categorical columns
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

    # Convert categorical values to strings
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

    return (
        X,
        y,
        categorical_columns,
        numeric_columns
    )


# ============================================================
# CHRONOLOGICAL SPLIT
# ============================================================

def split_data(X, y):

    print()
    print("=" * 70)
    print("CREATING CHRONOLOGICAL TRAIN / TEST SPLIT")
    print("=" * 70)

    if "year" not in X.columns:

        raise ValueError(
            "Year column is required."
        )

    years = pd.to_numeric(
        X["year"],
        errors="coerce"
    )

    unique_years = sorted(
        years.dropna().unique()
    )

    if len(unique_years) < 5:

        raise ValueError(
            "Not enough unique years."
        )

    # 80% historical years for training
    split_index = int(
        len(unique_years) * 0.80
    )

    train_years = unique_years[
        :split_index
    ]

    test_years = unique_years[
        split_index:
    ]

    train_mask = X["year"].isin(
        train_years
    )

    test_mask = X["year"].isin(
        test_years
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


# ============================================================
# PREPROCESSOR
# ============================================================

def create_preprocessor(
    categorical_columns,
    numeric_columns
):

    # --------------------------------------------------------
    # Categorical pipeline
    #
    # sparse_output=False is IMPORTANT because
    # HistGradientBoosting requires dense input.
    # --------------------------------------------------------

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

    # --------------------------------------------------------
    # Numeric pipeline
    # --------------------------------------------------------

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

    # --------------------------------------------------------
    # Column transformer
    # --------------------------------------------------------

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

        # Force dense output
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
        n_estimators=200,
        max_depth=30,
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
# EXTRA TREES
# ============================================================

def create_extra_trees(
    categorical_columns,
    numeric_columns
):

    preprocessor = create_preprocessor(
        categorical_columns,
        numeric_columns
    )

    model = ExtraTreesRegressor(
        n_estimators=200,
        max_depth=30,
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
        learning_rate=0.08,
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
# EVALUATE MODEL
# ============================================================

def evaluate_model(
    name,
    model,
    X_train,
    y_train,
    X_test,
    y_test
):

    print()
    print("=" * 70)
    print(
        f"TRAINING: {name}"
    )
    print("=" * 70)

    try:

        model.fit(
            X_train,
            y_train
        )

        print(
            "Training completed."
        )

        # ----------------------------------------------------
        # Predictions
        # ----------------------------------------------------

        train_prediction = model.predict(
            X_train
        )

        test_prediction = model.predict(
            X_test
        )

        # ----------------------------------------------------
        # Metrics
        # ----------------------------------------------------

        train_mae = mean_absolute_error(
            y_train,
            train_prediction
        )

        train_rmse = np.sqrt(
            mean_squared_error(
                y_train,
                train_prediction
            )
        )

        train_r2 = r2_score(
            y_train,
            train_prediction
        )

        test_mae = mean_absolute_error(
            y_test,
            test_prediction
        )

        test_rmse = np.sqrt(
            mean_squared_error(
                y_test,
                test_prediction
            )
        )

        test_r2 = r2_score(
            y_test,
            test_prediction
        )

        print()
        print(
            "TRAIN PERFORMANCE"
        )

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
        print(
            "TEST PERFORMANCE"
        )

        print(
            f"MAE  : {test_mae:.4f}"
        )

        print(
            f"RMSE : {test_rmse:.4f}"
        )

        print(
            f"R²   : {test_r2:.4f}"
        )

        return {
            "model": name,
            "train_mae": train_mae,
            "train_rmse": train_rmse,
            "train_r2": train_r2,
            "test_mae": test_mae,
            "test_rmse": test_rmse,
            "test_r2": test_r2,
            "status": "success"
        }, model

    except Exception as error:

        print()
        print(
            f"ERROR while training {name}:"
        )

        print(
            str(error)
        )

        return {
            "model": name,
            "train_mae": np.nan,
            "train_rmse": np.nan,
            "train_r2": np.nan,
            "test_mae": np.nan,
            "test_rmse": np.nan,
            "test_r2": np.nan,
            "status": "failed"
        }, None


# ============================================================
# SAVE RESULTS
# ============================================================

def save_results(
    results_df,
    best_model
):

    MODEL_DIR.mkdir(
        parents=True,
        exist_ok=True
    )

    # --------------------------------------------------------
    # Save comparison
    # --------------------------------------------------------

    results_df.to_csv(
        RESULT_FILE,
        index=False
    )

    print()
    print(
        f"Comparison saved:"
    )

    print(
        RESULT_FILE
    )

    # --------------------------------------------------------
    # Save best model
    # --------------------------------------------------------

    if best_model is not None:

        joblib.dump(
            best_model,
            BEST_MODEL_FILE
        )

        print()
        print(
            "Best model saved:"
        )

        print(
            BEST_MODEL_FILE
        )


# ============================================================
# MAIN
# ============================================================

def main():

    print()
    print("=" * 70)
    print("KRISHIVEX-AI")
    print("DISTRICT MODEL COMPARISON")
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
    # Models
    # --------------------------------------------------------

    models = {

        "Random Forest":
            create_random_forest(
                categorical_columns,
                numeric_columns
            ),

        "Extra Trees":
            create_extra_trees(
                categorical_columns,
                numeric_columns
            ),

        "HistGradientBoosting":
            create_hist_gradient_boosting(
                categorical_columns,
                numeric_columns
            )
    }

    # --------------------------------------------------------
    # Train
    # --------------------------------------------------------

    results = []

    trained_models = {}

    for name, model in models.items():

        result, trained_model = evaluate_model(
            name,
            model,
            X_train,
            y_train,
            X_test,
            y_test
        )

        results.append(
            result
        )

        if trained_model is not None:

            trained_models[name] = (
                trained_model
            )

    # --------------------------------------------------------
    # Results dataframe
    # --------------------------------------------------------

    results_df = pd.DataFrame(
        results
    )

    successful_results = results_df[
        results_df["status"] == "success"
    ].copy()

    if successful_results.empty:

        raise RuntimeError(
            "All models failed."
        )

    # --------------------------------------------------------
    # Sort by test R²
    # --------------------------------------------------------

    successful_results = (
        successful_results
        .sort_values(
            by="test_r2",
            ascending=False
        )
        .reset_index(
            drop=True
        )
    )

    # --------------------------------------------------------
    # Display comparison
    # --------------------------------------------------------

    print()
    print("=" * 70)
    print("MODEL COMPARISON")
    print("=" * 70)

    print()

    print(
        successful_results.to_string(
            index=False
        )
    )

    # --------------------------------------------------------
    # Best model
    # --------------------------------------------------------

    best_model_name = (
        successful_results
        .iloc[0]["model"]
    )

    best_model = trained_models[
        best_model_name
    ]

    best_r2 = (
        successful_results
        .iloc[0]["test_r2"]
    )

    best_mae = (
        successful_results
        .iloc[0]["test_mae"]
    )

    best_rmse = (
        successful_results
        .iloc[0]["test_rmse"]
    )

    print()
    print("=" * 70)
    print("BEST MODEL")
    print("=" * 70)

    print()
    print(
        f"Model    : {best_model_name}"
    )

    print(
        f"Test R²  : {best_r2:.4f}"
    )

    print(
        f"Test MAE : {best_mae:.4f}"
    )

    print(
        f"Test RMSE: {best_rmse:.4f}"
    )

    # --------------------------------------------------------
    # Save
    # --------------------------------------------------------

    save_results(
        successful_results,
        best_model
    )

    # --------------------------------------------------------
    # Quality warning
    # --------------------------------------------------------

    print()
    print("=" * 70)

    if best_r2 < 0.20:

        print(
            "WARNING:"
        )

        print(
            "The best model has weak predictive performance."
        )

        print(
            "Do NOT deploy it yet."
        )

        print(
            "The next step should be historical "
            "district/crop feature engineering."
        )

    elif best_r2 < 0.50:

        print(
            "MODEL STATUS:"
        )

        print(
            "Moderate predictive performance."
        )

        print(
            "Feature engineering can still improve it."
        )

    else:

        print(
            "MODEL STATUS:"
        )

        print(
            "Promising predictive performance."
        )

    print("=" * 70)

    print()
    print(
        "MODEL COMPARISON COMPLETED."
    )


# ============================================================
# RUN
# ============================================================

if __name__ == "__main__":

    main()