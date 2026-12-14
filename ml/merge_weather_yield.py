import pandas as pd
from pathlib import Path


# ============================================================
# KRISHIVEX AI - MERGE WEATHER + YIELD DATA
# ============================================================

BASE_DIR = Path(__file__).resolve().parent


YIELD_FILE = (
    BASE_DIR
    / "datasets"
    / "yield_data.csv"
)


WEATHER_FILE = (
    BASE_DIR
    / "datasets"
    / "india_weather_1981_2024.csv"
)


OUTPUT_FILE = (
    BASE_DIR
    / "datasets"
    / "weather_yield_data.csv"
)


print("=" * 70)
print("KRISHIVEX AI - WEATHER + YIELD DATA MERGE")
print("=" * 70)


# ============================================================
# 1. CHECK FILES
# ============================================================

if not YIELD_FILE.exists():

    print("\nERROR: Yield dataset not found.")
    print(YIELD_FILE)

    raise SystemExit


if not WEATHER_FILE.exists():

    print("\nERROR: Weather dataset not found.")
    print(WEATHER_FILE)

    raise SystemExit


print("\nBoth datasets found.")


# ============================================================
# 2. LOAD DATA
# ============================================================

print("\nLoading yield dataset...")

yield_df = pd.read_csv(
    YIELD_FILE
)


print(
    "Yield records:",
    len(yield_df)
)


print("\nLoading weather dataset...")

weather_df = pd.read_csv(
    WEATHER_FILE
)


print(
    "Weather records:",
    len(weather_df)
)


# ============================================================
# 3. CHECK WEATHER DATA
# ============================================================

print("\nWeather columns:")

print(
    weather_df.columns.tolist()
)


# ============================================================
# 4. AGGREGATE MONTHLY WEATHER TO ANNUAL
# ============================================================

print("\nCreating annual weather features...")


annual_weather = (
    weather_df
    .groupby("year")
    .agg(
        annual_temperature_c=(
            "temperature_c",
            "mean"
        ),

        annual_precipitation_mm=(
            "precipitation_mm",
            "sum"
        ),

        annual_humidity_percent=(
            "humidity_percent",
            "mean"
        )
    )
    .reset_index()
)


print(
    "\nAnnual weather records:",
    len(annual_weather)
)


print("\nAnnual weather sample:")

print(
    annual_weather.head(10)
)


# ============================================================
# 5. CHECK WEATHER YEARS
# ============================================================

print("\nWeather year range:")

print(
    annual_weather["year"].min(),
    "to",
    annual_weather["year"].max()
)


print("\nYield year range:")

print(
    yield_df["year"].min(),
    "to",
    yield_df["year"].max()
)


# ============================================================
# 6. MERGE
# ============================================================

print("\nMerging datasets by year...")


merged_df = yield_df.merge(
    annual_weather,
    on="year",
    how="inner"
)


print(
    "\nMerged records:",
    len(merged_df)
)


# ============================================================
# 7. CHECK MISSING VALUES
# ============================================================

print("\nMissing values after merge:")

print(
    merged_df.isnull().sum()
)


# ============================================================
# 8. CHECK DUPLICATES
# ============================================================

print("\nDuplicate records:")

print(
    merged_df.duplicated().sum()
)


# ============================================================
# 9. REMOVE UNNECESSARY COLUMNS
# ============================================================

columns_to_keep = [
    "country",
    "crop",
    "year",
    "yield_kg_ha",
    "annual_temperature_c",
    "annual_precipitation_mm",
    "annual_humidity_percent"
]


merged_df = merged_df[
    columns_to_keep
]


# ============================================================
# 10. SORT
# ============================================================

merged_df = merged_df.sort_values(
    [
        "crop",
        "year"
    ]
).reset_index(
    drop=True
)


# ============================================================
# 11. SAVE
# ============================================================

merged_df.to_csv(
    OUTPUT_FILE,
    index=False
)


# ============================================================
# 12. FINAL INFORMATION
# ============================================================

print("\n" + "=" * 70)

print(
    "WEATHER + YIELD DATASET CREATED"
)

print("=" * 70)


print("\nFinal shape:")

print(
    merged_df.shape
)


print("\nFinal columns:")

print(
    merged_df.columns.tolist()
)


print("\nYear range:")

print(
    merged_df["year"].min(),
    "to",
    merged_df["year"].max()
)


print("\nNumber of crops:")

print(
    merged_df["crop"].nunique()
)


print("\nMissing values:")

print(
    merged_df.isnull().sum()
)


print("\nFirst 10 records:")

print(
    merged_df.head(10)
)


print("\nSaved file:")

print(
    OUTPUT_FILE
)


print("\n" + "=" * 70)

print(
    "MERGE COMPLETED SUCCESSFULLY"
)

print("=" * 70)