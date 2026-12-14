import pandas as pd
import matplotlib.pyplot as plt
import seaborn as sns

from pathlib import Path


# ============================================================
# KRISHIVEX AI - YIELD DATASET EDA
# ============================================================

BASE_DIR = Path(__file__).resolve().parent

DATASET_PATH = (
    BASE_DIR
    / "datasets"
    / "yield_data.csv"
)


print("=" * 70)
print("KRISHIVEX AI - YIELD DATASET EDA")
print("=" * 70)


# ============================================================
# 1. LOAD DATASET
# ============================================================

df = pd.read_csv(DATASET_PATH)

print("\n1. DATASET INFORMATION")
print("-" * 50)

print("Rows:", len(df))
print("Columns:", len(df.columns))

print("\nColumns:")
print(df.columns.tolist())


# ============================================================
# 2. BASIC INFORMATION
# ============================================================

print("\n2. DATA TYPES")
print("-" * 50)

print(df.dtypes)


# ============================================================
# 3. MISSING VALUES
# ============================================================

print("\n3. MISSING VALUES")
print("-" * 50)

print(df.isnull().sum())


# ============================================================
# 4. DUPLICATES
# ============================================================

print("\n4. DUPLICATE RECORDS")
print("-" * 50)

print(
    "Duplicate rows:",
    df.duplicated().sum()
)


# ============================================================
# 5. CROP DISTRIBUTION
# ============================================================

print("\n5. CROP DISTRIBUTION")
print("-" * 50)

crop_counts = df["crop"].value_counts()

print(crop_counts)

print(
    "\nNumber of crops:",
    df["crop"].nunique()
)


# ============================================================
# 6. YEAR INFORMATION
# ============================================================

print("\n6. YEAR INFORMATION")
print("-" * 50)

print(
    "Minimum year:",
    df["year"].min()
)

print(
    "Maximum year:",
    df["year"].max()
)

print(
    "Number of years:",
    df["year"].nunique()
)


# ============================================================
# 7. YIELD STATISTICS
# ============================================================

print("\n7. YIELD STATISTICS")
print("-" * 50)

print(
    df["yield_kg_ha"].describe()
)


# ============================================================
# 8. CROP-YIELD STATISTICS
# ============================================================

print("\n8. CROP YIELD STATISTICS")
print("-" * 50)

crop_stats = (
    df
    .groupby("crop")["yield_kg_ha"]
    .agg(
        [
            "count",
            "mean",
            "std",
            "min",
            "max"
        ]
    )
    .sort_values(
        "mean",
        ascending=False
    )
)

print(
    crop_stats.head(20)
)


# ============================================================
# 9. OUTLIER ANALYSIS
# ============================================================

print("\n9. YIELD OUTLIER ANALYSIS")
print("-" * 50)

Q1 = df["yield_kg_ha"].quantile(0.25)

Q3 = df["yield_kg_ha"].quantile(0.75)

IQR = Q3 - Q1

lower_bound = Q1 - (1.5 * IQR)

upper_bound = Q3 + (1.5 * IQR)

outliers = df[
    (df["yield_kg_ha"] < lower_bound)
    |
    (df["yield_kg_ha"] > upper_bound)
]

print("Q1:", Q1)
print("Q3:", Q3)
print("IQR:", IQR)

print("Lower bound:", lower_bound)
print("Upper bound:", upper_bound)

print(
    "Potential outliers:",
    len(outliers)
)


# ============================================================
# 10. TOP CROPS BY AVERAGE YIELD
# ============================================================

print("\n10. TOP 10 CROPS BY AVERAGE YIELD")
print("-" * 50)

top_crops = (
    df
    .groupby("crop")["yield_kg_ha"]
    .mean()
    .sort_values(
        ascending=False
    )
    .head(10)
)

print(top_crops)


# ============================================================
# 11. CREATE OUTPUT DIRECTORY
# ============================================================

OUTPUT_DIR = (
    BASE_DIR
    / "yield_prediction"
)

OUTPUT_DIR.mkdir(
    exist_ok=True
)


# ============================================================
# 12. YIELD DISTRIBUTION
# ============================================================

plt.figure(
    figsize=(12, 7)
)

sns.histplot(
    data=df,
    x="yield_kg_ha",
    bins=50,
    kde=True
)

plt.title(
    "FAOSTAT Crop Yield Distribution - India"
)

plt.xlabel(
    "Yield (kg/ha)"
)

plt.ylabel(
    "Number of Records"
)

plt.tight_layout()

plt.savefig(
    OUTPUT_DIR
    / "yield_distribution.png",
    dpi=300
)

plt.close()


# ============================================================
# 13. TOP 15 CROPS
# ============================================================

top_15 = (
    df
    .groupby("crop")["yield_kg_ha"]
    .mean()
    .sort_values(
        ascending=False
    )
    .head(15)
)

plt.figure(
    figsize=(12, 8)
)

top_15.sort_values().plot(
    kind="barh"
)

plt.title(
    "Top 15 Crops by Average Yield"
)

plt.xlabel(
    "Average Yield (kg/ha)"
)

plt.ylabel(
    "Crop"
)

plt.tight_layout()

plt.savefig(
    OUTPUT_DIR
    / "top_crop_yields.png",
    dpi=300
)

plt.close()


# ============================================================
# 14. YEARLY YIELD TREND
# ============================================================

yearly_yield = (
    df
    .groupby("year")["yield_kg_ha"]
    .mean()
)

plt.figure(
    figsize=(12, 6)
)

yearly_yield.plot()

plt.title(
    "Average Crop Yield Trend in India"
)

plt.xlabel(
    "Year"
)

plt.ylabel(
    "Average Yield (kg/ha)"
)

plt.grid(
    True,
    alpha=0.3
)

plt.tight_layout()

plt.savefig(
    OUTPUT_DIR
    / "yearly_yield_trend.png",
    dpi=300
)

plt.close()


# ============================================================
# 15. COMPLETED
# ============================================================

print("\n" + "=" * 70)
print("YIELD EDA COMPLETED SUCCESSFULLY")
print("=" * 70)

print("\nGenerated visualizations:")

print(
    "1. yield_prediction/yield_distribution.png"
)

print(
    "2. yield_prediction/top_crop_yields.png"
)

print(
    "3. yield_prediction/yearly_yield_trend.png"
)

print("=" * 70)
