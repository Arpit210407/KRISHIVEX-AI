"""
============================================================
KRISHIVEX-AI
HISTORICAL DISTRICT YIELD MODEL
============================================================

Input:
    district_historical_ml_dataset.csv

Target:
    yield

Historical features:
    yield_lag_1
    yield_lag_2
    yield_lag_3
    yield_lag_5
    yield_rolling_mean_3
    yield_rolling_mean_5
    yield_rolling_std_3
    historical_crop_district_yield
    historical_district_crop_yield
    historical_district_yield
    historical_crop_yield
    yield_change_1_year
    yield_change_2_year
    recent_vs_historical_ratio

Models:
    Random Forest
    Extra Trees
    HistGradientBoosting

Important:
    Current-year target information is excluded.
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
# PATHS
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
)

BEST_MODEL_FILE = (
    MODEL_DIR
    / "best_historical_yield_model.joblib"
)

RESULT_FILE = (
    MODEL_DIR
    / "historical_model_comparison.csv"
)

METADATA_FILE = (
    MODEL_DIR
    / "historical_model_metadata.joblib"
)


# ============================================================
# TARGET
# ============================================================

TARGET = "yield"


# ============================================================
# CURRENT-YEAR LEAKAGE COLUMNS
# ============================================================

LEAKAGE_COLUMNS = [
    "yield",
    "production",
    "calculated_yield",
    "yield_kg_ha"
]


# ============================================================
# LOAD
# ============================================================

def load_data():

    print("=" * 70)
    print("LOADING HISTORICAL ML DATASET")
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
        f"Rows    : {len(df)}"
    )

    print(
        f"Columns : {len(df.columns)}"
    )

    return df


# ============================================================
# CLEAN
# ============================================================

def clean_data(df):

    print()
    print("=" * 70)
    print("CLEANING DATA")
    print("=" * 70)

    df = df.copy()

    # Target numeric
    df[TARGET] = pd.to_numeric(
        df[TARGET],
        errors="coerce"
    )

    # Year numeric
    df["year"] = pd.to_numeric(
        df["year"],
        errors="coerce"
    )

    # Remove invalid target
    before = len(df)

    df = df.dropna(
        subset=[
            TARGET,
            "year",
            "state",
            "district",
            "crop",
            "season"
        ]
    )

    print(
        f"Removed invalid rows: "
        f"{before - len(df)}"
    )

    # Non-negative target
    before = len(df)

    df = df[
        df[TARGET] >= 0
    ]

    print(
        f"Removed negative yield rows: "
        f"{before - len(df)}"
    )

    # Sort chronologically
    df = df.sort_values(
        by=[
            "state",
            "district",
            "crop",
            "season",
            "year"
        ]
    )

    # Remove duplicate rows
    before = len(df)

    df = df.drop_duplicates()

    print(
        f"Removed duplicates: "
        f"{before - len(df)}"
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
# PREPARE FEATURES
# ============================================================

def prepare_features(df):

    print()
    print("=" * 70)
    print("PREPARING HISTORICAL FEATURES")
    print("=" * 70)

    # --------------------------------------------------------
    # Separate target
    # --------------------------------------------------------

    y = df[TARGET].copy()

    # --------------------------------------------------------
    # Remove current-year leakage
    # --------------------------------------------------------

    drop_columns = [
        column
        for column in LEAKAGE_COLUMNS
        if column in df.columns
    ]

    print()
    print("Removing target/current-year leakage:")

    for column in drop_columns:

        print(
            f"  - {column}"
        )

    X = df.drop(
        columns=drop_columns
    )

    # --------------------------------------------------------
    # Remove non-predictive IDs / coordinates
    # --------------------------------------------------------

    remove_columns = [
        "id",
        "sno",
        "weather_latitude",
        "weather_longitude",
        "country",
        "unit",
        "flag",
        "flag_description",
        "weather_scope"
    ]

    for column in remove_columns:

        if column in X.columns:

            X = X.drop(
                columns=[column]
            )

    # --------------------------------------------------------
    # Categorical features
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
    # Numeric features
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
    print("CHRONOLOGICAL TRAIN / TEST SPLIT")
    print("=" * 70)

    years = sorted(
        X["year"]
        .dropna()
        .unique()
    )

    if len(years) < 5:

        raise ValueError(
            "Not enough years for chronological split."
        )

    split_index = int(
        len(years) * 0.80
    )

    train_years = years[
        :split_index
    ]

    test_years = years[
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

    return ColumnTransformer(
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


# ============================================================
# RANDOM FOREST
# ============================================================

def random_forest(
    categorical_columns,
    numeric_columns
):

    preprocessor = create_preprocessor(
        categorical_columns,
        numeric_columns
    )

    model = RandomForestRegressor(
        n_estimators=250,
        max_depth=30,
        min_samples_split=5,
        min_samples_leaf=2,
        max_features="sqrt",
        random_state=42,
        n_jobs=-1
    )

    return Pipeline(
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


# ============================================================
# EXTRA TREES
# ============================================================

def extra_trees(
    categorical_columns,
    numeric_columns
):

    preprocessor = create_preprocessor(
        categorical_columns,
        numeric_columns
    )

    model = ExtraTreesRegressor(
        n_estimators=250,
        max_depth=30,
        min_samples_split=5,
        min_samples_leaf=2,
        max_features="sqrt",
        random_state=42,
        n_jobs=-1
    )

    return Pipeline(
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


# ============================================================
# HISTOGRAM GRADIENT BOOSTING
# ============================================================

def hist_gradient_boosting(
    categorical_columns,
    numeric_columns
):

    preprocessor = create_preprocessor(
        categorical_columns,
        numeric_columns
    )

    model = HistGradientBoostingRegressor(
        max_iter=300,
        learning_rate=0.05,
        max_leaf_nodes=31,
        min_samples_leaf=20,
        l2_regularization=1.0,
        random_state=42
    )

    return Pipeline(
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


# ============================================================
# EVALUATE
# ============================================================

def evaluate(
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

        train_prediction = model.predict(
            X_train
        )

        test_prediction = model.predict(
            X_test
        )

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
        print("TRAIN PERFORMANCE")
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
            f"ERROR: {error}"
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
# SAVE
# ============================================================

def save_outputs(
    results_df,
    best_model,
    best_model_name,
    categorical_columns,
    numeric_columns
):

    MODEL_DIR.mkdir(
        parents=True,
        exist_ok=True
    )

    # --------------------------------------------------------
    # Comparison
    # --------------------------------------------------------

    results_df.to_csv(
        RESULT_FILE,
        index=False
    )

    # --------------------------------------------------------
    # Best model
    # --------------------------------------------------------

    joblib.dump(
        best_model,
        BEST_MODEL_FILE
    )

    # --------------------------------------------------------
    # Metadata
    # --------------------------------------------------------

    metadata = {
        "model_name": best_model_name,
        "target": TARGET,
        "categorical_features":
            categorical_columns,
        "numeric_features":
            numeric_columns,
        "leakage_columns":
            LEAKAGE_COLUMNS
    }

    joblib.dump(
        metadata,
        METADATA_FILE
    )

    print()
    print(
        f"Comparison saved:"
    )

    print(
        RESULT_FILE
    )

    print()
    print(
        f"Best model saved:"
    )

    print(
        BEST_MODEL_FILE
    )

    print()
    print(
        f"Metadata saved:"
    )

    print(
        METADATA_FILE
    )


# ============================================================
# MAIN
# ============================================================

def main():

    print()
    print("=" * 70)
    print("KRISHIVEX-AI")
    print("IMPROVED HISTORICAL DISTRICT YIELD MODEL")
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
            random_forest(
                categorical_columns,
                numeric_columns
            ),

        "Extra Trees":
            extra_trees(
                categorical_columns,
                numeric_columns
            ),

        "HistGradientBoosting":
            hist_gradient_boosting(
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

        result, trained_model = evaluate(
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
    # Results
    # --------------------------------------------------------

    results_df = pd.DataFrame(
        results
    )

    results_df = results_df[
        results_df["status"] == "success"
    ]

    if results_df.empty:

        raise RuntimeError(
            "No model trained successfully."
        )

    results_df = (
        results_df
        .sort_values(
            by="test_r2",
            ascending=False
        )
        .reset_index(
            drop=True
        )
    )

    # --------------------------------------------------------
    # Display
    # --------------------------------------------------------

    print()
    print("=" * 70)
    print("HISTORICAL MODEL COMPARISON")
    print("=" * 70)

    print()

    print(
        results_df.to_string(
            index=False
        )
    )

    # --------------------------------------------------------
    # Best model
    # --------------------------------------------------------

    best_model_name = (
        results_df
        .iloc[0]["model"]
    )

    best_model = trained_models[
        best_model_name
    ]

    best_r2 = (
        results_df
        .iloc[0]["test_r2"]
    )

    best_mae = (
        results_df
        .iloc[0]["test_mae"]
    )

    best_rmse = (
        results_df
        .iloc[0]["test_rmse"]
    )

    print()
    print("=" * 70)
    print("BEST HISTORICAL MODEL")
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

    save_outputs(
        results_df,
        best_model,
        best_model_name,
        categorical_columns,
        numeric_columns
    )

    # --------------------------------------------------------
    # Status
    # --------------------------------------------------------

    print()
    print("=" * 70)

    if best_r2 < 0.20:

        print(
            "STATUS: MODEL STILL NEEDS IMPROVEMENT"
        )

        print()
        print(
            "The historical features were added, but "
            "the test R² is still below 0.20."
        )

        print(
            "Do not deploy yet."
        )

    elif best_r2 < 0.50:

        print(
            "STATUS: MODERATE MODEL"
        )

        print()
        print(
            "Further feature engineering is recommended."
        )

    else:

        print(
            "STATUS: PROMISING MODEL"
        )

        print()
        print(
            "The model has reached a useful "
            "predictive level."
        )

    print("=" * 70)

    print()
    print(
        "HISTORICAL MODEL TRAINING COMPLETED."
    )


# ============================================================
# RUN
# ============================================================

if __name__ == "__main__":

    main()