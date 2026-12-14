import pandas as pd

from pathlib import Path


# ============================================================
# KRISHIVEX AI - WEATHER MODEL V2
# INDIA-LEVEL WEATHER + FAOSTAT YIELD DATASET
# ============================================================

BASE_DIR = Path(__file__).resolve().parent.parent

YIELD_FILE = (
    BASE_DIR
    / "datasets"
    / "yield_data.csv"
)

WEATHER_FILE = (
    BASE_DIR
    / "datasets"
    / "agricultural_weather_features_1981_2024.csv"
)

OUTPUT_FILE = (
    BASE_DIR
    / "datasets"
    / "weather_yield_v2_data.csv"
)


# ============================================================
# INDIA WEATHER REFERENCE
# ============================================================

WEATHER_LATITUDE = 20.5937
WEATHER_LONGITUDE = 78.9629

WEATHER_SCOPE = (
    "India-level model using a central India reference location"
)


print("=" * 75)
print("KRISHIVEX AI - WEATHER MODEL V2")
print("INDIA-LEVEL WEATHER + FAOSTAT YIELD DATASET")
print("=" * 75)


# ============================================================
# CHECK FILES
# ============================================================

print("\n[1/7] Checking input files...")
print("-" * 55)


if not YIELD_FILE.exists():

    print("\nERROR: Yield dataset not found:")
    print(YIELD_FILE)

    raise SystemExit


if not WEATHER_FILE.exists():

    print("\nERROR: Weather feature dataset not found:")
    print(WEATHER_FILE)

    raise SystemExit


print("\nYield dataset:")
print(YIELD_FILE)

print("\nWeather dataset:")
print(WEATHER_FILE)


# ============================================================
# LOAD DATA
# ============================================================

print("\n[2/7] Loading datasets...")
print("-" * 55)


yield_df = pd.read_csv(
    YIELD_FILE
)

weather_df = pd.read_csv(
    WEATHER_FILE
)


print(
    f"Yield records: {len(yield_df)}"
)

print(
    f"Weather records: {len(weather_df)}"
)


# ============================================================
# VALIDATE YIELD DATA
# ============================================================

required_yield_columns = [

    "country",
    "crop",
    "year",
    "yield_kg_ha"
]


missing_yield = [

    column
    for column in required_yield_columns
    if column not in yield_df.columns
]


if missing_yield:

    print(
        "\nERROR: Missing yield columns:"
    )

    print(
        missing_yield
    )

    raise SystemExit


# ============================================================
# WEATHER FEATURES
# ============================================================

weather_features = [

    # Annual temperature
    "avg_temperature_c",
    "max_temperature_c",
    "min_temperature_c",
    "temperature_std_c",
    "avg_temperature_range_c",

    # Annual rainfall
    "total_rainfall_mm",
    "avg_daily_rainfall_mm",
    "rainfall_std_mm",
    "rainy_days",
    "heavy_rain_days",
    "very_heavy_rain_days",

    # Annual humidity
    "avg_humidity_percent",
    "max_humidity_percent",
    "min_humidity_percent",

    # Solar radiation
    "avg_solar_radiation",

    # Temperature extremes
    "hot_days",
    "very_hot_days",
    "cold_days",

    # Monsoon
    "monsoon_avg_temperature_c",
    "monsoon_max_temperature_c",
    "monsoon_min_temperature_c",
    "monsoon_rainfall_mm",
    "monsoon_rainy_days",
    "monsoon_heavy_rain_days",
    "monsoon_avg_humidity_percent",
    "monsoon_avg_solar_radiation",

    # Summer
    "summer_avg_temperature_c",
    "summer_max_temperature_c",
    "summer_rainfall_mm",
    "summer_avg_humidity_percent"
]


missing_weather = [

    column
    for column in (
        ["year"] + weather_features
    )
    if column not in weather_df.columns
]


if missing_weather:

    print(
        "\nERROR: Missing weather columns:"
    )

    print(
        missing_weather
    )

    raise SystemExit


print("\nWeather features selected:")

for feature in weather_features:

    print(
        "-",
        feature
    )


# ============================================================
# IMPORTANT:
# CURRENT-YEAR CHANGE FEATURES ARE NOT USED
# ============================================================

excluded_features = [

    "rainfall_change_mm",
    "temperature_change_c",
    "humidity_change_percent"
]


print(
    "\nExcluded features:"
)

for feature in excluded_features:

    print(
        "-",
        feature
    )


# ============================================================
# CLEAN YEAR
# ============================================================

print("\n[3/7] Preparing year values...")
print("-" * 55)


yield_df["year"] = pd.to_numeric(
    yield_df["year"],
    errors="coerce"
)


weather_df["year"] = pd.to_numeric(
    weather_df["year"],
    errors="coerce"
)


yield_df = yield_df.dropna(
    subset=["year"]
)

weather_df = weather_df.dropna(
    subset=["year"]
)


yield_df["year"] = (
    yield_df["year"]
    .astype(int)
)


weather_df["year"] = (
    weather_df["year"]
    .astype(int)
)


# ============================================================
# WEATHER YEAR UNIQUENESS
# ============================================================

duplicate_weather_years = (
    weather_df["year"]
    .duplicated()
    .sum()
)


print(
    f"Duplicate weather years: "
    f"{duplicate_weather_years}"
)


if duplicate_weather_years > 0:

    print(
        "\nERROR: Multiple weather records "
        "found for the same year."
    )

    raise SystemExit


# ============================================================
# YEAR RANGE
# ============================================================

print("\nYield year range:")

print(
    yield_df["year"].min(),
    "to",
    yield_df["year"].max()
)


print("\nWeather year range:")

print(
    weather_df["year"].min(),
    "to",
    weather_df["year"].max()
)


# ============================================================
# MERGE BY YEAR
# ============================================================

print("\n[4/7] Merging datasets by year...")
print("-" * 55)


weather_selected = weather_df[
    ["year"] + weather_features
].copy()


merged = pd.merge(
    yield_df[
        [
            "country",
            "crop",
            "year",
            "yield_kg_ha"
        ]
    ],
    weather_selected,
    on="year",
    how="inner"
)


print(
    f"Merged records: {len(merged)}"
)


# ============================================================
# DATA COVERAGE
# ============================================================

print("\nMerged year range:")

print(
    merged["year"].min(),
    "to",
    merged["year"].max()
)


print(
    "\nNumber of crops:"
)

print(
    merged["crop"].nunique()
)


# ============================================================
# REMOVE DUPLICATE CROP-YEAR RECORDS
# ============================================================

duplicate_records = (
    merged
    .duplicated(
        subset=[
            "country",
            "crop",
            "year"
        ]
    )
    .sum()
)


print(
    "\nDuplicate crop-year records:"
)

print(
    duplicate_records
)


if duplicate_records > 0:

    merged = (
        merged
        .drop_duplicates(
            subset=[
                "country",
                "crop",
                "year"
            ]
        )
    )


# ============================================================
# ADD MODEL SCOPE
# ============================================================

merged["weather_scope"] = (
    WEATHER_SCOPE
)

merged["weather_latitude"] = (
    WEATHER_LATITUDE
)

merged["weather_longitude"] = (
    WEATHER_LONGITUDE
)


# ============================================================
# FINAL COLUMN ORDER
# ============================================================

final_columns = [

    "country",
    "crop",
    "year",
    "yield_kg_ha",

    # Model scope
    "weather_scope",
    "weather_latitude",
    "weather_longitude"
]


final_columns += weather_features


merged = merged[
    final_columns
]


# ============================================================
# FINAL VALIDATION
# ============================================================

print("\n[5/7] Final validation...")
print("-" * 55)


print(
    f"Final rows: {len(merged)}"
)

print(
    f"Final columns: {len(merged.columns)}"
)

print(
    f"Number of crops: "
    f"{merged['crop'].nunique()}"
)

print(
    f"Year range: "
    f"{merged['year'].min()} "
    f"to "
    f"{merged['year'].max()}"
)


print("\nMissing values:")

print(
    merged.isna().sum()
)


if merged.isna().sum().sum() > 0:

    print(
        "\nERROR: Missing values detected."
    )

    raise SystemExit


# ============================================================
# CHECK WEATHER FEATURES
# ============================================================

print("\n[6/7] Checking weather feature quality...")
print("-" * 55)


print(
    "\nWeather feature summary:"
)

print(
    merged[
        weather_features
    ].describe()
)


# ============================================================
# SAVE
# ============================================================

print("\n[7/7] Saving V2 dataset...")
print("-" * 55)


merged.to_csv(
    OUTPUT_FILE,
    index=False
)


print("\n" + "=" * 75)

print(
    "WEATHER + YIELD V2 DATASET "
    "CREATED SUCCESSFULLY"
)

print("=" * 75)

print("\nSaved file:")

print(
    OUTPUT_FILE
)

print("\nFinal shape:")

print(
    merged.shape
)

print("\nWeather scope:")

print(
    WEATHER_SCOPE
)

print("\nReference coordinates:")

print(
    f"Latitude : {WEATHER_LATITUDE}"
)

print(
    f"Longitude: {WEATHER_LONGITUDE}"
)

print("\n" + "=" * 75)