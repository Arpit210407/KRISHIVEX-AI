"""
============================================================
KRISHIVEX-AI
LOG-TARGET DISTRICT YIELD MODEL
============================================================

Purpose:
    Train district crop-yield models using log1p(yield).

Why:
    The original yield target is extremely right-skewed.

    Original skewness  : ~72
    log1p skewness     : ~2

Target transformation:

    training_target = log1p(yield)

Prediction:

    predicted_yield = expm1(predicted_log_yield)

Models:
    Random Forest
    Extra Trees
    HistGradientBoosting

Evaluation:
    Overall test metrics
    Year-wise test metrics

Input:
    ml/district/district_historical_ml_dataset.csv

Outputs:
    ml/models/best_log_yield_model.joblib
    ml/models/log_yield_model_comparison.csv
    ml/models/log_yield_model_metadata.joblib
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
    / "best_log_yield_model.joblib"
)

RESULT_FILE = (
    MODEL_DIR
    / "log_yield_model_comparison.csv"
)

METADATA_FILE = (
    MODEL_DIR
    / "log_yield_model_metadata.joblib"
)


# ============================================================
# TARGET
# ============================================================

TARGET = "yield"


# ============================================================
# LEAKAGE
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
    print("LOADING HISTORICAL DATASET")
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
# CLEAN DATA
# ============================================================

def clean_data(df):

    print()
    print("=" * 70)
    print("CLEANING DATA")
    print("=" * 70)

    df = df.copy()

    # --------------------------------------------------------
    # Numeric target
    # --------------------------------------------------------

    df[TARGET] = pd.to_numeric(
        df[TARGET],
        errors="coerce"
    )

    # --------------------------------------------------------
    # Numeric year
    # --------------------------------------------------------

    df["year"] = pd.to_numeric(
        df["year"],
        errors="coerce"
    )

    # --------------------------------------------------------
    # Remove invalid
    # --------------------------------------------------------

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
    # Remove infinity
    # --------------------------------------------------------

    df = df[
        np.isfinite(df[TARGET])
    ]

    # --------------------------------------------------------
    # Sort
    # --------------------------------------------------------

    df = df.sort_values(
        by=[
            "state",
            "district",
            "crop",
            "season",
            "year"
        ]
    )

    # --------------------------------------------------------
    # Duplicates
    # --------------------------------------------------------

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
    print("PREPARING FEATURES")
    print("=" * 70)

    # --------------------------------------------------------
    # Target
    # --------------------------------------------------------

    y_original = df[TARGET].copy()

    # --------------------------------------------------------
    # Log target
    # --------------------------------------------------------

    y_log = np.log1p(
        y_original
    )

    print()
    print(
        "Target transformation:"
    )

    print(
        "Original target : yield"
    )

    print(
        "Training target : log1p(yield)"
    )

    # --------------------------------------------------------
    # Remove leakage
    # --------------------------------------------------------

    drop_columns = [
        column
        for column in LEAKAGE_COLUMNS
        if column in df.columns
    ]

    X = df.drop(
        columns=drop_columns
    )

    # --------------------------------------------------------
    # Remove identifiers / unsuitable fields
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
    # Categorical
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
    # Numeric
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

    print(
        f"Numeric features    : "
        f"{len(numeric_columns)}"
    )

    return (
        X,
        y_original,
        y_log,
        categorical_columns,
        numeric_columns
    )


# ============================================================
# CHRONOLOGICAL SPLIT
# ============================================================

def split_data(
    X,
    y_original,
    y_log
):

    print()
    print("=" * 70)
    print("CHRONOLOGICAL TRAIN / TEST SPLIT")
    print("=" * 70)

    years = sorted(
        X["year"]
        .dropna()
        .unique()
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

    y_train_original = y_original.loc[
        train_mask
    ].copy()

    y_test_original = y_original.loc[
        test_mask
    ].copy()

    y_train_log = y_log.loc[
        train_mask
    ].copy()

    y_test_log = y_log.loc[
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

    for year in test_years:

        count = (
            X_test["year"] == year
        ).sum()

        print(
            f"Test year {year}: "
            f"{count} rows"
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
        y_train_original,
        y_test_original,
        y_train_log,
        y_test_log,
        test_years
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

def create_random_forest(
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

def create_extra_trees(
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
# HIST GRADIENT BOOSTING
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

def evaluate_model(
    name,
    model,
    X_train,
    y_train_log,
    X_test,
    y_test_original
):

    print()
    print("=" * 70)
    print(
        f"TRAINING: {name}"
    )
    print("=" * 70)

    try:

        # ----------------------------------------------------
        # Train on log target
        # ----------------------------------------------------

        model.fit(
            X_train,
            y_train_log
        )

        print(
            "Training completed."
        )

        # ----------------------------------------------------
        # Log predictions
        # ----------------------------------------------------

        train_log_prediction = (
            model.predict(
                X_train
            )
        )

        test_log_prediction = (
            model.predict(
                X_test
            )
        )

        # ----------------------------------------------------
        # Convert back to original scale
        # ----------------------------------------------------

        train_prediction = np.expm1(
            train_log_prediction
        )

        test_prediction = np.expm1(
            test_log_prediction
        )

        # ----------------------------------------------------
        # Prevent negative floating values
        # ----------------------------------------------------

        train_prediction = np.maximum(
            train_prediction,
            0
        )

        test_prediction = np.maximum(
            test_prediction,
            0
        )

        # ----------------------------------------------------
        # Original scale metrics
        # ----------------------------------------------------

        train_mae = mean_absolute_error(
            np.expm1(y_train_log),
            train_prediction
        )

        train_rmse = np.sqrt(
            mean_squared_error(
                np.expm1(y_train_log),
                train_prediction
            )
        )

        train_r2 = r2_score(
            np.expm1(y_train_log),
            train_prediction
        )

        test_mae = mean_absolute_error(
            y_test_original,
            test_prediction
        )

        test_rmse = np.sqrt(
            mean_squared_error(
                y_test_original,
                test_prediction
            )
        )

        test_r2 = r2_score(
            y_test_original,
            test_prediction
        )

        # ----------------------------------------------------
        # Log scale metrics
        # ----------------------------------------------------

        test_log_mae = mean_absolute_error(
            np.log1p(y_test_original),
            test_log_prediction
        )

        test_log_rmse = np.sqrt(
            mean_squared_error(
                np.log1p(y_test_original),
                test_log_prediction
            )
        )

        test_log_r2 = r2_score(
            np.log1p(y_test_original),
            test_log_prediction
        )

        print()
        print("ORIGINAL SCALE TEST PERFORMANCE")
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

        print()
        print("LOG SCALE TEST PERFORMANCE")
        print("-" * 50)

        print(
            f"MAE  : {test_log_mae:.4f}"
        )

        print(
            f"RMSE : {test_log_rmse:.4f}"
        )

        print(
            f"R²   : {test_log_r2:.4f}"
        )

        return {
            "model": name,
            "train_mae": train_mae,
            "train_rmse": train_rmse,
            "train_r2": train_r2,
            "test_mae": test_mae,
            "test_rmse": test_rmse,
            "test_r2": test_r2,
            "test_log_mae": test_log_mae,
            "test_log_rmse": test_log_rmse,
            "test_log_r2": test_log_r2,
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
            "test_log_mae": np.nan,
            "test_log_rmse": np.nan,
            "test_log_r2": np.nan,
            "status": "failed"
        }, None


# ============================================================
# YEAR-WISE EVALUATION
# ============================================================

def evaluate_by_year(
    model,
    X_test,
    y_test_original
):

    print()
    print("=" * 70)
    print("YEAR-WISE TEST PERFORMANCE")
    print("=" * 70)

    log_prediction = model.predict(
        X_test
    )

    prediction = np.expm1(
        log_prediction
    )

    prediction = np.maximum(
        prediction,
        0
    )

    evaluation = X_test[
        ["year"]
    ].copy()

    evaluation["actual"] = (
        y_test_original.values
    )

    evaluation["predicted"] = (
        prediction
    )

    results = []

    for year in sorted(
        evaluation["year"].unique()
    ):

        subset = evaluation[
            evaluation["year"] == year
        ]

        if len(subset) < 2:

            continue

        actual = subset[
            "actual"
        ].values

        predicted = subset[
            "predicted"
        ].values

        mae = mean_absolute_error(
            actual,
            predicted
        )

        rmse = np.sqrt(
            mean_squared_error(
                actual,
                predicted
            )
        )

        r2 = r2_score(
            actual,
            predicted
        )

        results.append({
            "year": year,
            "rows": len(subset),
            "actual_mean": np.mean(
                actual
            ),
            "predicted_mean": np.mean(
                predicted
            ),
            "mae": mae,
            "rmse": rmse,
            "r2": r2
        })

    year_df = pd.DataFrame(
        results
    )

    print()

    print(
        year_df.to_string(
            index=False
        )
    )

    return year_df


# ============================================================
# SAVE
# ============================================================

def save_outputs(
    results_df,
    year_df,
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
        "model_name":
            best_model_name,

        "target":
            TARGET,

        "target_transformation":
            "log1p",

        "prediction_inverse":
            "expm1",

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

    # --------------------------------------------------------
    # Year metrics
    # --------------------------------------------------------

    year_file = (
        MODEL_DIR
        / "log_yield_year_metrics.csv"
    )

    year_df.to_csv(
        year_file,
        index=False
    )

    print()
    print(
        "Outputs saved:"
    )

    print(
        BEST_MODEL_FILE
    )

    print(
        RESULT_FILE
    )

    print(
        METADATA_FILE
    )

    print(
        year_file
    )


# ============================================================
# MAIN
# ============================================================

def main():

    print()
    print("=" * 70)
    print("KRISHIVEX-AI")
    print("LOG-TARGET DISTRICT YIELD MODEL")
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
        y_original,
        y_log,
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
        y_train_original,
        y_test_original,
        y_train_log,
        y_test_log,
        test_years
    ) = split_data(
        X,
        y_original,
        y_log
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

        result, trained_model = (
            evaluate_model(
                name,
                model,
                X_train,
                y_train_log,
                X_test,
                y_test_original
            )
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
            "All models failed."
        )

    # --------------------------------------------------------
    # Select best based on LOG R²
    #
    # This is more appropriate for the transformed target.
    # --------------------------------------------------------

    results_df = (
        results_df
        .sort_values(
            by="test_log_r2",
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
    print("LOG-TARGET MODEL COMPARISON")
    print("=" * 70)

    print()

    print(
        results_df.to_string(
            index=False
        )
    )

    # --------------------------------------------------------
    # Best
    # --------------------------------------------------------

    best_model_name = (
        results_df
        .iloc[0]["model"]
    )

    best_model = trained_models[
        best_model_name
    ]

    print()
    print("=" * 70)
    print("BEST LOG-TARGET MODEL")
    print("=" * 70)

    print()

    print(
        f"Model          : "
        f"{best_model_name}"
    )

    print(
        f"Original R²    : "
        f"{results_df.iloc[0]['test_r2']:.4f}"
    )

    print(
        f"Original MAE   : "
        f"{results_df.iloc[0]['test_mae']:.4f}"
    )

    print(
        f"Original RMSE  : "
        f"{results_df.iloc[0]['test_rmse']:.4f}"
    )

    print(
        f"Log R²         : "
        f"{results_df.iloc[0]['test_log_r2']:.4f}"
    )

    print(
        f"Log MAE        : "
        f"{results_df.iloc[0]['test_log_mae']:.4f}"
    )

    print(
        f"Log RMSE       : "
        f"{results_df.iloc[0]['test_log_rmse']:.4f}"
    )

    # --------------------------------------------------------
    # Year-wise
    # --------------------------------------------------------

    year_df = evaluate_by_year(
        best_model,
        X_test,
        y_test_original
    )

    # --------------------------------------------------------
    # Save
    # --------------------------------------------------------

    save_outputs(
        results_df,
        year_df,
        best_model,
        best_model_name,
        categorical_columns,
        numeric_columns
    )

    # --------------------------------------------------------
    # Final status
    # --------------------------------------------------------

    best_original_r2 = (
        results_df
        .iloc[0]["test_r2"]
    )

    best_log_r2 = (
        results_df
        .iloc[0]["test_log_r2"]
    )

    print()
    print("=" * 70)

    print(
        "MODEL STATUS"
    )

    print("=" * 70)

    print()

    if best_log_r2 >= 0.50:

        print(
            "GOOD: Log-scale predictive performance "
            "is promising."
        )

    elif best_log_r2 >= 0.20:

        print(
            "MODERATE: Model has useful signal, "
            "but more validation is recommended."
        )

    else:

        print(
            "WEAK: More feature engineering/data "
            "improvement is required."
        )

    print()

    print(
        f"Original-scale R²: "
        f"{best_original_r2:.4f}"
    )

    print(
        f"Log-scale R²: "
        f"{best_log_r2:.4f}"
    )

    print()
    print(
        "LOG-TARGET MODEL TRAINING COMPLETED."
    )


# ============================================================
# RUN
# ============================================================

if __name__ == "__main__":

    main()