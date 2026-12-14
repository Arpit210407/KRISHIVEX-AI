import pandas as pd
import numpy as np

from pathlib import Path


# ============================================================
# KRISHIVEX AI - WEATHER MODEL V2
# AGRICULTURAL WEATHER FEATURE ENGINEERING
# ============================================================

BASE_DIR = Path(__file__).resolve().parent.parent

INPUT_FILE = (
    BASE_DIR
    / "datasets"
    / "nasa_power_daily_1981_2024.csv"
)

OUTPUT_FILE = (
    BASE_DIR
    / "datasets"
    / "agricultural_weather_features_1981_2024.csv"
)


print("=" * 75)
print("KRISHIVEX AI - AGRICULTURAL WEATHER FEATURE ENGINEERING")
print("=" * 75)


# ============================================================
# CHECK INPUT
# ============================================================

if not INPUT_FILE.exists():

    print("\nERROR: NASA POWER daily dataset not found.")

    print(INPUT_FILE)

    raise SystemExit


# ============================================================
# LOAD DATA
# ============================================================

print("\n[1/8] Loading NASA POWER daily dataset...")
print("-" * 55)


weather = pd.read_csv(
    INPUT_FILE,
    parse_dates=["date"]
)


print(
    f"Rows: {len(weather)}"
)

print(
    f"Columns: {len(weather.columns)}"
)


# ============================================================
# VALIDATION
# ============================================================

print("\n[2/8] Validating dataset...")
print("-" * 55)


required_columns = [

    "date",

    "temperature_c",

    "temperature_max_c",

    "temperature_min_c",

    "humidity_percent",

    "precipitation_mm",

    "solar_radiation_kwh_m2_day",

    "year",

    "month",

    "day"
]


missing_columns = [
    column
    for column in required_columns
    if column not in weather.columns
]


if missing_columns:

    print(
        "\nERROR: Missing columns:"
    )

    print(
        missing_columns
    )

    raise SystemExit


print("All required columns found.")


print("\nMissing values:")

print(
    weather[required_columns].isna().sum()
)


# ============================================================
# ADD SEASON
# ============================================================

print("\n[3/8] Creating agricultural seasons...")
print("-" * 55)


def get_season(month):

    if month in [1, 2]:

        return "Winter"

    elif month in [3, 4, 5]:

        return "Summer"

    elif month in [6, 7, 8, 9]:

        return "Monsoon"

    else:

        return "PostMonsoon"


weather["season"] = (
    weather["month"]
    .apply(get_season)
)


print(
    weather["season"]
    .value_counts()
)


# ============================================================
# RAINFALL FEATURES
# ============================================================

print("\n[4/8] Creating rainfall features...")
print("-" * 55)


weather["rainy_day"] = (
    weather["precipitation_mm"] >= 1
).astype(int)


weather["heavy_rain_day"] = (
    weather["precipitation_mm"] >= 20
).astype(int)


weather["very_heavy_rain_day"] = (
    weather["precipitation_mm"] >= 50
).astype(int)


# ============================================================
# TEMPERATURE FEATURES
# ============================================================

print("\n[5/8] Creating temperature features...")
print("-" * 55)


weather["temperature_range_c"] = (
    weather["temperature_max_c"]
    -
    weather["temperature_min_c"]
)


weather["hot_day"] = (
    weather["temperature_max_c"] >= 35
).astype(int)


weather["very_hot_day"] = (
    weather["temperature_max_c"] >= 40
).astype(int)


weather["cold_day"] = (
    weather["temperature_min_c"] <= 15
).astype(int)


# ============================================================
# YEARLY FEATURES
# ============================================================

print("\n[6/8] Creating annual agricultural features...")
print("-" * 55)


annual = (
    weather
    .groupby("year")
    .agg(

        avg_temperature_c=(
            "temperature_c",
            "mean"
        ),

        max_temperature_c=(
            "temperature_max_c",
            "max"
        ),

        min_temperature_c=(
            "temperature_min_c",
            "min"
        ),

        temperature_std_c=(
            "temperature_c",
            "std"
        ),

        avg_temperature_range_c=(
            "temperature_range_c",
            "mean"
        ),

        total_rainfall_mm=(
            "precipitation_mm",
            "sum"
        ),

        avg_daily_rainfall_mm=(
            "precipitation_mm",
            "mean"
        ),

        rainfall_std_mm=(
            "precipitation_mm",
            "std"
        ),

        rainy_days=(
            "rainy_day",
            "sum"
        ),

        heavy_rain_days=(
            "heavy_rain_day",
            "sum"
        ),

        very_heavy_rain_days=(
            "very_heavy_rain_day",
            "sum"
        ),

        avg_humidity_percent=(
            "humidity_percent",
            "mean"
        ),

        max_humidity_percent=(
            "humidity_percent",
            "max"
        ),

        min_humidity_percent=(
            "humidity_percent",
            "min"
        ),

        avg_solar_radiation=(
            "solar_radiation_kwh_m2_day",
            "mean"
        ),

        hot_days=(
            "hot_day",
            "sum"
        ),

        very_hot_days=(
            "very_hot_day",
            "sum"
        ),

        cold_days=(
            "cold_day",
            "sum"
        )
    )
    .reset_index()
)


# ============================================================
# MONSOON FEATURES
# ============================================================

print("\n[7/8] Creating monsoon/agricultural-season features...")
print("-" * 55)


monsoon = (
    weather[
        weather["month"].isin(
            [6, 7, 8, 9]
        )
    ]
    .groupby("year")
    .agg(

        monsoon_avg_temperature_c=(
            "temperature_c",
            "mean"
        ),

        monsoon_max_temperature_c=(
            "temperature_max_c",
            "max"
        ),

        monsoon_min_temperature_c=(
            "temperature_min_c",
            "min"
        ),

        monsoon_rainfall_mm=(
            "precipitation_mm",
            "sum"
        ),

        monsoon_rainy_days=(
            "rainy_day",
            "sum"
        ),

        monsoon_heavy_rain_days=(
            "heavy_rain_day",
            "sum"
        ),

        monsoon_avg_humidity_percent=(
            "humidity_percent",
            "mean"
        ),

        monsoon_avg_solar_radiation=(
            "solar_radiation_kwh_m2_day",
            "mean"
        )
    )
    .reset_index()
)


# ============================================================
# SUMMER FEATURES
# ============================================================

summer = (
    weather[
        weather["month"].isin(
            [3, 4, 5]
        )
    ]
    .groupby("year")
    .agg(

        summer_avg_temperature_c=(
            "temperature_c",
            "mean"
        ),

        summer_max_temperature_c=(
            "temperature_max_c",
            "max"
        ),

        summer_rainfall_mm=(
            "precipitation_mm",
            "sum"
        ),

        summer_avg_humidity_percent=(
            "humidity_percent",
            "mean"
        )
    )
    .reset_index()
)


# ============================================================
# MERGE FEATURES
# ============================================================

features = annual.merge(
    monsoon,
    on="year",
    how="left"
)


features = features.merge(
    summer,
    on="year",
    how="left"
)


# ============================================================
# YEAR-TO-YEAR WEATHER CHANGES
# ============================================================

features = features.sort_values(
    "year"
)


features[
    "rainfall_change_mm"
] = (
    features["total_rainfall_mm"]
    .diff()
)


features[
    "temperature_change_c"
] = (
    features["avg_temperature_c"]
    .diff()
)


features[
    "humidity_change_percent"
] = (
    features["avg_humidity_percent"]
    .diff()
)


# ============================================================
# FIRST YEAR MISSING VALUES
# ============================================================

features = features.fillna(0)


# ============================================================
# FINAL VALIDATION
# ============================================================

print("\n[8/8] Final feature validation...")
print("-" * 55)


print(
    f"Years: "
    f"{features['year'].min()} "
    f"to "
    f"{features['year'].max()}"
)


print(
    f"Total years: "
    f"{len(features)}"
)


print(
    f"Total features: "
    f"{len(features.columns)}"
)


print("\nMissing values:")

print(
    features.isna().sum()
)


print("\nDuplicate years:")

print(
    features["year"].duplicated().sum()
)


print("\nGenerated feature columns:")

for column in features.columns:

    print(
        "-",
        column
    )


# ============================================================
# DISPLAY SAMPLE
# ============================================================

print("\nFirst 5 yearly records:")

print(
    features.head().to_string()
)


# ============================================================
# SAVE
# ============================================================

features.to_csv(
    OUTPUT_FILE,
    index=False
)


print("\n" + "=" * 75)

print(
    "AGRICULTURAL WEATHER FEATURES "
    "CREATED SUCCESSFULLY"
)

print("=" * 75)

print("\nSaved file:")

print(
    OUTPUT_FILE
)

print("\nFinal shape:")

print(
    features.shape
)

print("=" * 75)