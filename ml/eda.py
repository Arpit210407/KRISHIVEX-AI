import pandas as pd
import matplotlib.pyplot as plt
import seaborn as sns
from pathlib import Path

# ==========================================
# KRISHIVEX AI - EXPLORATORY DATA ANALYSIS
# ==========================================

BASE_DIR = Path(__file__).resolve().parent
DATASET_PATH = BASE_DIR / "datasets" / "Crop_recommendation.csv"

df = pd.read_csv(DATASET_PATH)

print("=" * 60)
print("KRISHIVEX AI - EXPLORATORY DATA ANALYSIS")
print("=" * 60)

features = [
    "N",
    "P",
    "K",
    "temperature",
    "humidity",
    "ph",
    "rainfall"
]

print("\n1. Dataset Information")
print("-" * 40)
print("Rows:", df.shape[0])
print("Columns:", df.shape[1])

print("\nColumns:")
print(df.columns.tolist())

print("\n2. Missing Values")
print("-" * 40)
print(df.isnull().sum())

print("\n3. Duplicate Records")
print("-" * 40)
print("Duplicate rows:", df.duplicated().sum())

print("\n4. Crop Class Distribution")
print("-" * 40)
print(df["label"].value_counts())

print("\nNumber of crop classes:")
print(df["label"].nunique())

print("\n5. Feature Statistics")
print("-" * 40)
print(df[features].describe())

print("\n6. Outlier Analysis")
print("-" * 40)

for feature in features:
    q1 = df[feature].quantile(0.25)
    q3 = df[feature].quantile(0.75)

    iqr = q3 - q1

    lower = q1 - 1.5 * iqr
    upper = q3 + 1.5 * iqr

    outliers = df[
        (df[feature] < lower) |
        (df[feature] > upper)
    ]

    print(f"{feature}: {len(outliers)} potential outliers")

print("\n7. Feature Correlation")
print("-" * 40)

correlation = df[features].corr()

print(correlation.round(3))

# ==========================================
# VISUALIZATION 1
# ==========================================

plt.figure(figsize=(12, 7))

sns.countplot(
    data=df,
    y="label",
    order=df["label"].value_counts().index
)

plt.title("Crop Class Distribution")
plt.xlabel("Number of Samples")
plt.ylabel("Crop")

plt.tight_layout()

plt.savefig(
    BASE_DIR / "crop_distribution.png",
    dpi=300
)

plt.close()

# ==========================================
# VISUALIZATION 2
# ==========================================

df[features].hist(
    figsize=(14, 10),
    bins=30
)

plt.suptitle(
    "Agricultural Feature Distributions",
    fontsize=16
)

plt.tight_layout()

plt.savefig(
    BASE_DIR / "feature_distributions.png",
    dpi=300
)

plt.close()

# ==========================================
# VISUALIZATION 3
# ==========================================

plt.figure(figsize=(10, 8))

sns.heatmap(
    correlation,
    annot=True,
    fmt=".2f",
    cmap="coolwarm"
)

plt.title("Feature Correlation Heatmap")

plt.tight_layout()

plt.savefig(
    BASE_DIR / "correlation_heatmap.png",
    dpi=300
)

plt.close()

# ==========================================
# VISUALIZATION 4
# ==========================================

plt.figure(figsize=(14, 8))

df[features].boxplot()

plt.title("Feature Outlier Analysis")
plt.ylabel("Value")

plt.xticks(rotation=45)

plt.tight_layout()

plt.savefig(
    BASE_DIR / "feature_boxplots.png",
    dpi=300
)

plt.close()

print("\n" + "=" * 60)
print("EDA COMPLETED SUCCESSFULLY")
print("=" * 60)