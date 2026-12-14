import pandas as pd
from pathlib import Path


# ============================================================
# KRISHIVEX AI - FAOSTAT YIELD DATA PREPARATION
# ============================================================

BASE_DIR = Path(__file__).resolve().parent

INPUT_FILE = (
    BASE_DIR
    / "datasets"
    / "FAOSTAT_data_en_8-16-2026.csv"
)

OUTPUT_FILE = (
    BASE_DIR
    / "datasets"
    / "yield_data.csv"
)


print("=" * 70)
print("KRISHIVEX AI - FAOSTAT YIELD DATA PREPARATION")
print("=" * 70)


# ============================================================
# 1. CHECK FILE
# ============================================================

if not INPUT_FILE.exists():

    print("\nERROR: FAOSTAT CSV not found.")
    print("\nExpected location:")
    print(INPUT_FILE)

    raise SystemExit


print("\nFAOSTAT dataset found:")
print(INPUT_FILE)


# ============================================================
# 2. LOAD DATASET
# ============================================================

print("\nLoading dataset...")

df = pd.read_csv(INPUT_FILE)

print("Dataset loaded successfully.")

print("\nOriginal dataset:")
print("Rows:", len(df))
print("Columns:", len(df.columns))


# ============================================================
# 3. SHOW AVAILABLE ELEMENTS
# ============================================================

print("\nElements found:")
print(df["Element"].value_counts())


# ============================================================
# 4. SELECT CROP YIELD
# ============================================================

yield_df = df[
    (df["Element"] == "Yield") &
    (df["Unit"] == "kg/ha")
].copy()


print("\nAfter selecting Yield + kg/ha:")
print("Rows:", len(yield_df))


# ============================================================
# 5. KEEP RELEVANT COLUMNS
# ============================================================

columns_to_keep = [
    "Area",
    "Item",
    "Year",
    "Unit",
    "Value",
    "Flag",
    "Flag Description"
]

yield_df = yield_df[columns_to_keep]


# ============================================================
# 6. RENAME COLUMNS
# ============================================================

yield_df = yield_df.rename(
    columns={
        "Area": "country",
        "Item": "crop",
        "Year": "year",
        "Unit": "unit",
        "Value": "yield_kg_ha",
        "Flag": "flag",
        "Flag Description": "flag_description"
    }
)


# ============================================================
# 7. REMOVE MISSING VALUES
# ============================================================

print("\nMissing values before cleaning:")

print(yield_df.isnull().sum())


yield_df = yield_df.dropna(
    subset=[
        "crop",
        "year",
        "yield_kg_ha"
    ]
)


# ============================================================
# 8. REMOVE DUPLICATES
# ============================================================

duplicates = yield_df.duplicated().sum()

print("\nDuplicate rows:", duplicates)

yield_df = yield_df.drop_duplicates()


# ============================================================
# 9. SORT DATA
# ============================================================

yield_df = yield_df.sort_values(
    by=["crop", "year"]
).reset_index(drop=True)


# ============================================================
# 10. INFORMATION
# ============================================================

print("\nFinal dataset:")
print("Rows:", len(yield_df))
print("Columns:", len(yield_df.columns))

print("\nNumber of crops:")
print(yield_df["crop"].nunique())

print("\nYear range:")
print(
    yield_df["year"].min(),
    "to",
    yield_df["year"].max()
)


print("\nFirst 20 crops:")

for crop in sorted(
    yield_df["crop"].unique()
)[:20]:

    print("-", crop)


# ============================================================
# 11. SAVE CLEAN DATASET
# ============================================================

yield_df.to_csv(
    OUTPUT_FILE,
    index=False
)


print("\n" + "=" * 70)
print("YIELD DATASET CREATED SUCCESSFULLY")
print("=" * 70)

print("\nSaved file:")
print(OUTPUT_FILE)

print("\nFinal shape:")
print(yield_df.shape)

print("\nFirst 10 rows:")
print(yield_df.head(10))

print("\n" + "=" * 70)