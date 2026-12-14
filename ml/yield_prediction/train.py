import joblib
import numpy as np
import pandas as pd

from pathlib import Path

from sklearn.compose import ColumnTransformer
from sklearn.ensemble import (
    RandomForestRegressor,
    ExtraTreesRegressor,
    GradientBoostingRegressor
)
from sklearn.metrics import (
    mean_absolute_error,
    mean_squared_error,
    r2_score
)
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import OneHotEncoder


# ============================================================
# KRISHIVEX AI - YIELD PREDICTION MODEL TRAINING
# ============================================================

BASE_DIR = Path(__file__).resolve().parent.parent

DATASET_PATH = (
    BASE_DIR
    / "datasets"
    / "yield_data.csv"
)

MODEL_PATH = (
    Path(__file__).resolve().parent
    / "yield_model.pkl"
)


print("=" * 75)
print("KRISHIVEX AI - YIELD PREDICTION MODEL TRAINING")
print("=" * 75)


# ============================================================
# 1. LOAD DATASET
# ============================================================

print("\n[1/8] Loading real FAOSTAT yield dataset...")

if not DATASET_PATH.exists():

    print("\nERROR: Dataset not found.")
    print(DATASET_PATH)

    raise SystemExit


df = pd.read_csv(DATASET_PATH)

print("Dataset loaded successfully.")

print("Rows:", len(df))
print("Columns:", len(df.columns))


# ============================================================
# 2. SELECT FEATURES
# ============================================================

print("\n[2/8] Preparing features and target...")

FEATURES = [
    "crop",
    "year"
]

TARGET = "yield_kg_ha"


X = df[FEATURES].copy()

y = df[TARGET].copy()


print("\nFeatures:")
print(FEATURES)

print("\nTarget:")
print(TARGET)


# ============================================================
# 3. TIME-BASED TRAIN/TEST SPLIT
# ============================================================

print("\n[3/8] Creating time-based train/test split...")

TRAIN_END_YEAR = 2018

TEST_START_YEAR = 2019


train_mask = df["year"] <= TRAIN_END_YEAR

test_mask = df["year"] >= TEST_START_YEAR


X_train = X.loc[train_mask].copy()

X_test = X.loc[test_mask].copy()

y_train = y.loc[train_mask].copy()

y_test = y.loc[test_mask].copy()


print(
    f"\nTraining years: "
    f"{X_train['year'].min()} - "
    f"{X_train['year'].max()}"
)

print(
    f"Testing years: "
    f"{X_test['year'].min()} - "
    f"{X_test['year'].max()}"
)

print(
    "\nTraining samples:",
    len(X_train)
)

print(
    "Testing samples:",
    len(X_test)
)


# ============================================================
# 4. PREPROCESSING
# ============================================================

print("\n[4/8] Creating preprocessing pipeline...")

preprocessor = ColumnTransformer(
    transformers=[
        (
            "crop",
            OneHotEncoder(
                handle_unknown="ignore",
                sparse_output=False
            ),
            ["crop"]
        )
    ],
    remainder="passthrough"
)


# ============================================================
# 5. MODELS
# ============================================================

print("\n[5/8] Creating regression models...")

models = {

    "Random Forest": RandomForestRegressor(
        n_estimators=300,
        random_state=42,
        n_jobs=-1,
        min_samples_leaf=2
    ),

    "Extra Trees": ExtraTreesRegressor(
        n_estimators=300,
        random_state=42,
        n_jobs=-1,
        min_samples_leaf=2
    ),

    "Gradient Boosting": GradientBoostingRegressor(
        n_estimators=300,
        learning_rate=0.05,
        max_depth=3,
        random_state=42
    )
}


# ============================================================
# 6. TRAIN AND EVALUATE
# ============================================================

print("\n[6/8] Training models...")

results = []

trained_models = {}


for model_name, model in models.items():

    print("\n" + "-" * 75)

    print("Training:", model_name)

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


    # --------------------------------------------------------
    # Log-transform target
    # --------------------------------------------------------

    y_train_log = np.log1p(y_train)


    pipeline.fit(
        X_train,
        y_train_log
    )


    # --------------------------------------------------------
    # Prediction
    # --------------------------------------------------------

    predictions_log = pipeline.predict(
        X_test
    )


    predictions = np.expm1(
        predictions_log
    )


    predictions = np.maximum(
        predictions,
        0
    )


    # --------------------------------------------------------
    # Metrics
    # --------------------------------------------------------

    mae = mean_absolute_error(
        y_test,
        predictions
    )


    rmse = np.sqrt(
        mean_squared_error(
            y_test,
            predictions
        )
    )


    r2 = r2_score(
        y_test,
        predictions
    )


    print(
        f"MAE  : {mae:,.2f} kg/ha"
    )

    print(
        f"RMSE : {rmse:,.2f} kg/ha"
    )

    print(
        f"R²   : {r2:.4f}"
    )


    results.append(
        {
            "model": model_name,
            "MAE": mae,
            "RMSE": rmse,
            "R2": r2
        }
    )


    trained_models[
        model_name
    ] = pipeline


# ============================================================
# 7. MODEL COMPARISON
# ============================================================

print("\n[7/8] MODEL COMPARISON")

print("=" * 75)


results_df = pd.DataFrame(
    results
)


results_df = results_df.sort_values(
    by="R2",
    ascending=False
)


print(
    results_df.to_string(
        index=False
    )
)


# ============================================================
# BEST MODEL
# ============================================================

best_model_name = results_df.iloc[0]["model"]

best_model = trained_models[
    best_model_name
]


best_mae = results_df.iloc[0]["MAE"]

best_rmse = results_df.iloc[0]["RMSE"]

best_r2 = results_df.iloc[0]["R2"]


print("\n" + "=" * 75)

print("BEST MODEL")

print("=" * 75)

print(
    "Model:",
    best_model_name
)

print(
    f"MAE : {best_mae:,.2f} kg/ha"
)

print(
    f"RMSE: {best_rmse:,.2f} kg/ha"
)

print(
    f"R²  : {best_r2:.4f}"
)


# ============================================================
# 8. SAVE MODEL
# ============================================================

print("\n[8/8] Saving trained model...")


model_package = {

    "model": best_model,

    "model_name": best_model_name,

    "features": FEATURES,

    "target": TARGET,

    "train_end_year": TRAIN_END_YEAR,

    "test_start_year": TEST_START_YEAR,

    "mae": float(best_mae),

    "rmse": float(best_rmse),

    "r2": float(best_r2)
}


joblib.dump(
    model_package,
    MODEL_PATH
)


print("\nModel saved successfully:")

print(MODEL_PATH)


print("\n" + "=" * 75)

print(
    "KRISHIVEX AI YIELD MODEL TRAINING COMPLETED"
)

print("=" * 75)

print(
    "Best Model:",
    best_model_name
)

print(
    f"MAE : {best_mae:,.2f} kg/ha"
)

print(
    f"RMSE: {best_rmse:,.2f} kg/ha"
)

print(
    f"R²  : {best_r2:.4f}"
)

print("=" * 75)