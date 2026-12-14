import joblib
import numpy as np
import pandas as pd

from pathlib import Path

from sklearn.compose import ColumnTransformer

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

from sklearn.pipeline import Pipeline

from sklearn.preprocessing import OneHotEncoder


# ============================================================
# KRISHIVEX AI - WEATHER MODEL V2
# LEAKAGE-SAFE TIME-BASED TRAINING
# ============================================================

BASE_DIR = Path(__file__).resolve().parent.parent

DATASET_FILE = (
    BASE_DIR
    / "datasets"
    / "weather_yield_v2_data.csv"
)

MODEL_FILE = (
    BASE_DIR
    / "yield_prediction"
    / "weather_yield_v2_model.pkl"
)


print("=" * 75)
print("KRISHIVEX AI - WEATHER MODEL V2 TRAINING")
print("LEAKAGE-SAFE TIME-BASED MODEL")
print("=" * 75)


# ============================================================
# LOAD DATASET
# ============================================================

print("\n[1/9] Loading V2 dataset...")
print("-" * 60)


if not DATASET_FILE.exists():

    print("\nERROR: Dataset not found:")
    print(DATASET_FILE)

    raise SystemExit


df = pd.read_csv(DATASET_FILE)


print(
    f"Rows: {len(df)}"
)

print(
    f"Columns: {len(df.columns)}"
)


# ============================================================
# WEATHER FEATURES
# ============================================================

weather_features = [

    "avg_temperature_c",
    "max_temperature_c",
    "min_temperature_c",
    "temperature_std_c",
    "avg_temperature_range_c",

    "total_rainfall_mm",
    "avg_daily_rainfall_mm",
    "rainfall_std_mm",
    "rainy_days",
    "heavy_rain_days",
    "very_heavy_rain_days",

    "avg_humidity_percent",
    "max_humidity_percent",
    "min_humidity_percent",

    "avg_solar_radiation",

    "hot_days",
    "very_hot_days",
    "cold_days",

    "monsoon_avg_temperature_c",
    "monsoon_max_temperature_c",
    "monsoon_min_temperature_c",
    "monsoon_rainfall_mm",
    "monsoon_rainy_days",
    "monsoon_heavy_rain_days",
    "monsoon_avg_humidity_percent",
    "monsoon_avg_solar_radiation",

    "summer_avg_temperature_c",
    "summer_max_temperature_c",
    "summer_rainfall_mm",
    "summer_avg_humidity_percent"
]


# ============================================================
# FEATURES + TARGET
# ============================================================

print("\n[2/9] Preparing features and target...")
print("-" * 60)


features = [
    "crop",
    "year"
] + weather_features


target = "yield_kg_ha"


missing_columns = [
    column
    for column in features + [target]
    if column not in df.columns
]


if missing_columns:

    print("\nERROR: Missing columns:")
    print(missing_columns)

    raise SystemExit


X = df[features].copy()

y = pd.to_numeric(
    df[target],
    errors="coerce"
)


# Remove invalid target rows

valid_target = y.notna()

X = X.loc[
    valid_target
].copy()

y = y.loc[
    valid_target
].copy()


print(
    "\nNumber of input features:"
)

print(
    len(features)
)


print("\nCategorical features:")
print("- crop")


print("\nNumerical features:")

print("- year")

for feature in weather_features:

    print(
        "-",
        feature
    )


# ============================================================
# TIME-BASED SPLIT
# ============================================================

print(
    "\n[3/9] Creating time-based train/test split..."
)

print("-" * 60)


TRAIN_END_YEAR = 2018

TEST_START_YEAR = 2019


train_mask = (
    X["year"] <= TRAIN_END_YEAR
)

test_mask = (
    X["year"] >= TEST_START_YEAR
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


if len(X_train) == 0:

    print(
        "\nERROR: Training dataset is empty."
    )

    raise SystemExit


if len(X_test) == 0:

    print(
        "\nERROR: Testing dataset is empty."
    )

    raise SystemExit


print(
    f"Training years: "
    f"{X_train['year'].min()} - "
    f"{X_train['year'].max()}"
)


print(
    f"Testing years: "
    f"{X_test['year'].min()} - "
    f"{X_test['year'].max()}"
)


print(
    f"\nTraining samples: "
    f"{len(X_train)}"
)


print(
    f"Testing samples: "
    f"{len(X_test)}"
)


# ============================================================
# PREPROCESSING
# ============================================================

print(
    "\n[4/9] Creating preprocessing pipeline..."
)

print("-" * 60)


categorical_features = [
    "crop"
]


numeric_features = [
    "year"
] + weather_features


# IMPORTANT:
# sparse_output=False converts OneHotEncoder output
# into a dense NumPy array.
#
# HistGradientBoostingRegressor requires dense input.

preprocessor = ColumnTransformer(

    transformers=[

        (
            "crop",

            OneHotEncoder(
                handle_unknown="ignore",
                sparse_output=False
            ),

            categorical_features
        ),

        (
            "numeric",

            "passthrough",

            numeric_features
        )
    ]
)


# ============================================================
# MODELS
# ============================================================

print(
    "\n[5/9] Creating regression models..."
)

print("-" * 60)


models = {

    "Random Forest":

        RandomForestRegressor(

            n_estimators=400,

            random_state=42,

            n_jobs=-1,

            max_features="sqrt",

            min_samples_leaf=1
        ),


    "Extra Trees":

        ExtraTreesRegressor(

            n_estimators=400,

            random_state=42,

            n_jobs=-1,

            max_features="sqrt",

            min_samples_leaf=1
        ),


    "HistGradientBoosting":

        HistGradientBoostingRegressor(

            max_iter=300,

            learning_rate=0.05,

            max_leaf_nodes=31,

            l2_regularization=1.0,

            random_state=42
        )
}


# ============================================================
# TRAIN MODELS
# ============================================================

print(
    "\n[6/9] Training weather-aware models..."
)

print("=" * 75)


results = []

trained_models = {}


for name, regressor in models.items():

    print(
        f"\nTraining: {name}"
    )

    try:

        pipeline = Pipeline(

            steps=[

                (
                    "preprocessor",
                    preprocessor
                ),

                (
                    "model",
                    regressor
                )
            ]
        )


        # Train

        pipeline.fit(
            X_train,
            y_train
        )


        # Predict

        predictions = pipeline.predict(
            X_test
        )


        # Prevent negative yield

        predictions = np.maximum(
            predictions,
            0
        )


        # Metrics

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


        results.append({

            "model": name,

            "MAE": mae,

            "RMSE": rmse,

            "R2": r2
        })


        trained_models[name] = pipeline


    except Exception as error:

        print(
            f"\nWARNING: {name} failed."
        )

        print(
            f"Reason: {error}"
        )

        print(
            "Continuing with remaining models..."
        )


# ============================================================
# CHECK SUCCESSFUL MODELS
# ============================================================

if not results:

    print(
        "\nERROR: All models failed."
    )

    raise SystemExit


# ============================================================
# MODEL COMPARISON
# ============================================================

print("\n")
print("=" * 75)
print("MODEL COMPARISON")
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

best_row = results_df.iloc[0]


best_model_name = (
    best_row["model"]
)


best_model = (
    trained_models[
        best_model_name
    ]
)


best_mae = float(
    best_row["MAE"]
)


best_rmse = float(
    best_row["RMSE"]
)


best_r2 = float(
    best_row["R2"]
)


print("\n")
print("=" * 75)
print("BEST WEATHER V2 MODEL")
print("=" * 75)


print(
    f"Model: {best_model_name}"
)


print(
    f"MAE  : {best_mae:,.2f} kg/ha"
)


print(
    f"RMSE : {best_rmse:,.2f} kg/ha"
)


print(
    f"R²   : {best_r2:.4f}"
)


# ============================================================
# SAVE MODEL
# ============================================================

print(
    "\n[7/9] Saving trained model..."
)

print("-" * 60)


MODEL_FILE.parent.mkdir(
    parents=True,
    exist_ok=True
)


model_package = {

    "model":
        best_model,

    "model_name":
        best_model_name,

    "features":
        features,

    "weather_features":
        weather_features,

    "target":
        target,

    "train_start_year":
        int(
            X_train["year"].min()
        ),

    "train_end_year":
        int(
            X_train["year"].max()
        ),

    "test_start_year":
        int(
            X_test["year"].min()
        ),

    "test_end_year":
        int(
            X_test["year"].max()
        ),

    "mae":
        best_mae,

    "rmse":
        best_rmse,

    "r2":
        best_r2,

    "weather_scope":
        "India-level model using a central India reference location",

    "weather_latitude":
        20.5937,

    "weather_longitude":
        78.9629,

    "excluded_features": [

        "rainfall_change_mm",

        "temperature_change_c",

        "humidity_change_percent"
    ]
}


joblib.dump(
    model_package,
    MODEL_FILE
)


print(
    "\nModel saved successfully:"
)


print(
    MODEL_FILE
)


# ============================================================
# FINAL SUMMARY
# ============================================================

print(
    "\n[8/9] Final training summary..."
)

print("-" * 60)


print(
    f"Dataset rows : {len(df)}"
)


print(
    f"Training rows: {len(X_train)}"
)


print(
    f"Testing rows : {len(X_test)}"
)


print(
    f"Crops        : {df['crop'].nunique()}"
)


print(
    f"Best model   : {best_model_name}"
)


print(
    f"MAE          : {best_mae:,.2f} kg/ha"
)


print(
    f"RMSE         : {best_rmse:,.2f} kg/ha"
)


print(
    f"R²           : {best_r2:.4f}"
)


# ============================================================
# MODEL SCOPE
# ============================================================

print(
    "\n[9/9] Model scope..."
)

print("-" * 60)


print(
    "India-level weather-aware yield model"
)


print(
    "Weather source: NASA POWER"
)


print(
    "Weather reference location:"
)


print(
    "Latitude : 20.5937"
)


print(
    "Longitude: 78.9629"
)


print(
    "\nExcluded current-year change features:"
)


print(
    "- rainfall_change_mm"
)


print(
    "- temperature_change_c"
)


print(
    "- humidity_change_percent"
)


print("\n" + "=" * 75)


print(
    "KRISHIVEX AI WEATHER V2 TRAINING COMPLETED"
)


print("=" * 75)