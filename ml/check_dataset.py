import pandas as pd
from pathlib import Path

print("KRISHIVEX AI - DATASET CHECK")
print("=" * 50)

# Location of this Python file
base_dir = Path(__file__).resolve().parent

# Dataset location
dataset_path = base_dir / "datasets" / "Crop_recommendation.csv"

print("Looking for dataset:")
print(dataset_path)

# Check file
if not dataset_path.is_file():
    print()
    print("ERROR: Crop_recommendation.csv was not found.")
    print("Please put the CSV inside:")
    print("ml/datasets/")
    raise SystemExit

print()
print("Dataset found successfully!")

# Load CSV
df = pd.read_csv(dataset_path)

print()
print("Dataset shape:")
print(df.shape)

print()
print("Columns:")
print(df.columns.tolist())

print()
print("First 5 rows:")
print(df.head())

print()
print("Data types:")
print(df.dtypes)

print()
print("Missing values:")
print(df.isnull().sum())

print()
print("Duplicate rows:")
print(df.duplicated().sum())

print()
print("Crop classes:")

if "label" in df.columns:
    print(df["label"].value_counts())
else:
    print("ERROR: label column does not exist.")

print()
print("Statistical summary:")
print(df.describe())

print()
print("=" * 50)
print("DATASET CHECK COMPLETED")
print("=" * 50)