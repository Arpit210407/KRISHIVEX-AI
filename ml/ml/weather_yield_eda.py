import pandas as pd
import matplotlib.pyplot as plt
import seaborn as sns

from pathlib import Path


# ============================================================
# KRISHIVEX AI - WEATHER + YIELD EDA
# ============================================================

BASE_DIR = Path(__file__).resolve().parent

DATASET_PATH = (
    BASE_DIR
    / "datasets"
    / "weather_yield_data.csv"
)

OUTPUT_DIR = (
    BASE_DIR
    / "yield_prediction"
)

OUTPUT_DIR.mkdir(
    exist_ok=True
)


print("=" * 70)
print("KRISHIVEX AI - WEATHER + YIELD EDA")
print("=" * 70)


# ============================================================
# 1. LOAD DATASET
# ============================================================

print("\n[1/8] Loading dataset...")
print("-" * 50)

if not DATASET_PATH.exists():

    print("ERROR: Dataset not found:")
    print(DATASET_PATH)

    raise SystemExit


df = pd.read_csv(
    DATASET_PATH
)

print("Rows:", len(df))
print("Columns:", len(df.columns))


# ============================================================
# 2. DATASET COLUMNS
# ============================================================

print("\n[2/8] Dataset columns")
print("-" * 50)

print(
    df.columns.tolist()
)


# ============================================================
# 3. MISSING VALUES
# ============================================================

print("\n[3/8] Missing values")
print("-" * 50)

print(
    df.isnull().sum()
)


# ============================================================
# 4. DUPLICATES
# ============================================================

print("\n[4/8] Duplicate records")
print("-" * 50)

print(
    "Duplicates:",
    df.duplicated().sum()
)


# ============================================================
# 5. FEATURE STATISTICS
# ============================================================

print("\n[5/8] Feature statistics")
print("-" * 50)

numeric_columns = [
    "year",
    "yield_kg_ha",
    "annual_temperature_c",
    "annual_precipitation_mm",
    "annual_humidity_percent"
]

print(
    df[numeric_columns].describe()
)


# ============================================================
# 6. CORRELATION WITH YIELD
# ============================================================

print("\n[6/8] Correlation with yield")
print("-" * 50)

correlation = (
    df[numeric_columns]
    .corr()["yield_kg_ha"]
    .sort_values(
        ascending=False
    )
)

print(
    correlation
)


# ============================================================
# 7. CORRELATION HEATMAP
# ============================================================

print("\n[7/8] Creating correlation heatmap...")
print("-" * 50)

correlation_matrix = (
    df[numeric_columns]
    .corr()
)

plt.figure(
    figsize=(10, 7)
)

sns.heatmap(
    correlation_matrix,
    annot=True,
    fmt=".2f",
    cmap="coolwarm"
)

plt.title(
    "KRISHIVEX AI - Weather + Yield Correlation"
)

plt.tight_layout()

plt.savefig(
    OUTPUT_DIR
    / "weather_yield_correlation.png",
    dpi=300
)

plt.close()


# ============================================================
# 8. WEATHER VS YIELD
# ============================================================

print("\n[8/8] Creating weather-yield charts...")
print("-" * 50)

weather_features = [
    "annual_temperature_c",
    "annual_precipitation_mm",
    "annual_humidity_percent"
]


for feature in weather_features:

    plt.figure(
        figsize=(10, 6)
    )

    plt.scatter(
        df[feature],
        df["yield_kg_ha"],
        alpha=0.5
    )

    plt.xlabel(
        feature
    )

    plt.ylabel(
        "Yield (kg/ha)"
    )

    plt.title(
        f"{feature} vs Crop Yield"
    )

    plt.tight_layout()

    filename = (
        feature
        .replace(
            "_",
            "-"
        )
        + "_vs_yield.png"
    )

    plt.savefig(
        OUTPUT_DIR
        / filename,
        dpi=300
    )

    plt.close()


# ============================================================
# COMPLETED
# ============================================================

print("\n" + "=" * 70)
print("WEATHER + YIELD EDA COMPLETED SUCCESSFULLY")
print("=" * 70)

print("\nGenerated files:")

print(
    "1. yield_prediction/weather_yield_correlation.png"
)

print(
    "2. yield_prediction/annual-temperature-c_vs_yield.png"
)

print(
    "3. yield_prediction/annual-precipitation-mm_vs_yield.png"
)

print(
    "4. yield_prediction/annual-humidity-percent_vs_yield.png"
)

print("=" * 70)