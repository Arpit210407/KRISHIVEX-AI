"""
Krishivex-AI
District Data Preparation Script

Purpose:
- Find district-level CSV / JSON / Excel datasets
- Clean column names
- Standardize State and District names
- Remove duplicate records
- Handle missing numeric values
- Aggregate duplicate district records
- Save the final dataset for ML/model development

Output:
ml/district/district_data.csv
"""

from pathlib import Path
import pandas as pd
import json
import re
import sys


# ============================================================
# PROJECT PATHS
# ============================================================

PROJECT_ROOT = Path(__file__).resolve().parents[2]

OUTPUT_DIR = PROJECT_ROOT / "ml" / "district"
OUTPUT_FILE = OUTPUT_DIR / "district_data.csv"

# Possible locations where datasets may already exist
DATA_DIRS = [
    PROJECT_ROOT / "data",
    PROJECT_ROOT / "datasets",
    PROJECT_ROOT / "dataset",
    PROJECT_ROOT / "ml" / "data",
    PROJECT_ROOT / "ml" / "datasets",
    PROJECT_ROOT / "ml" / "district" / "data",
]


# ============================================================
# COLUMN NORMALIZATION
# ============================================================

def clean_column_name(column):
    """Convert column names into clean snake_case names."""

    column = str(column).strip().lower()

    column = re.sub(r"[^\w\s]", "_", column)
    column = re.sub(r"\s+", "_", column)
    column = re.sub(r"_+", "_", column)

    return column.strip("_")


def clean_dataframe_columns(df):
    """Clean all dataframe column names."""

    df = df.copy()

    df.columns = [
        clean_column_name(col)
        for col in df.columns
    ]

    return df


# ============================================================
# FIND DATA FILES
# ============================================================

def find_data_files():

    files = []

    for directory in DATA_DIRS:

        if not directory.exists():
            continue

        for extension in ["*.csv", "*.CSV", "*.json", "*.JSON", "*.xlsx", "*.xls"]:

            files.extend(directory.rglob(extension))

    # Remove duplicates
    files = list(dict.fromkeys(files))

    # Don't accidentally read our own output
    files = [
        file for file in files
        if file.resolve() != OUTPUT_FILE.resolve()
    ]

    return files


# ============================================================
# READ CSV
# ============================================================

def read_csv_file(file):

    print(f"Reading CSV: {file}")

    encodings = [
        "utf-8",
        "utf-8-sig",
        "latin1",
        "cp1252"
    ]

    for encoding in encodings:

        try:

            df = pd.read_csv(
                file,
                encoding=encoding
            )

            return df

        except Exception:
            continue

    raise ValueError(f"Could not read CSV file: {file}")


# ============================================================
# READ JSON
# ============================================================

def read_json_file(file):

    print(f"Reading JSON: {file}")

    try:

        df = pd.read_json(file)

        return df

    except Exception:

        with open(file, "r", encoding="utf-8") as f:

            data = json.load(f)

        if isinstance(data, list):

            return pd.DataFrame(data)

        if isinstance(data, dict):

            # Try common JSON structures
            for key in [
                "data",
                "records",
                "results",
                "districts",
                "items"
            ]:

                if key in data and isinstance(data[key], list):

                    return pd.DataFrame(data[key])

            return pd.DataFrame([data])

    raise ValueError(f"Could not read JSON file: {file}")


# ============================================================
# READ EXCEL
# ============================================================

def read_excel_file(file):

    print(f"Reading Excel: {file}")

    return pd.read_excel(file)


# ============================================================
# READ ANY DATASET
# ============================================================

def read_dataset(file):

    suffix = file.suffix.lower()

    if suffix == ".csv":
        return read_csv_file(file)

    if suffix == ".json":
        return read_json_file(file)

    if suffix in [".xlsx", ".xls"]:
        return read_excel_file(file)

    raise ValueError(f"Unsupported file type: {suffix}")


# ============================================================
# DETECT DISTRICT COLUMN
# ============================================================

def find_column(df, possible_names):

    for name in possible_names:

        if name in df.columns:
            return name

    return None


def standardize_location_columns(df):

    df = df.copy()

    district_column = find_column(
        df,
        [
            "district",
            "district_name",
            "dist",
            "districts",
            "dist_name"
        ]
    )

    state_column = find_column(
        df,
        [
            "state",
            "state_name",
            "state_nm",
            "statename"
        ]
    )

    # Rename district
    if district_column and district_column != "district":
        df.rename(
            columns={district_column: "district"},
            inplace=True
        )

    # Rename state
    if state_column and state_column != "state":
        df.rename(
            columns={state_column: "state"},
            inplace=True
        )

    return df


# ============================================================
# CLEAN DISTRICT / STATE VALUES
# ============================================================

def clean_location_values(df):

    df = df.copy()

    if "district" in df.columns:

        df["district"] = (
            df["district"]
            .astype(str)
            .str.strip()
            .str.replace(r"\s+", " ", regex=True)
        )

        df["district"] = df["district"].replace(
            {
                "nan": pd.NA,
                "none": pd.NA,
                "null": pd.NA,
                "": pd.NA
            }
        )

    if "state" in df.columns:

        df["state"] = (
            df["state"]
            .astype(str)
            .str.strip()
            .str.replace(r"\s+", " ", regex=True)
        )

        df["state"] = df["state"].replace(
            {
                "nan": pd.NA,
                "none": pd.NA,
                "null": pd.NA,
                "": pd.NA
            }
        )

    return df


# ============================================================
# CONVERT NUMERIC COLUMNS
# ============================================================

def convert_numeric_columns(df):

    df = df.copy()

    for column in df.columns:

        if column in ["district", "state"]:
            continue

        # Remove common formatting characters
        cleaned = (
            df[column]
            .astype(str)
            .str.replace(",", "", regex=False)
            .str.replace("%", "", regex=False)
            .str.strip()
        )

        numeric = pd.to_numeric(
            cleaned,
            errors="coerce"
        )

        # Convert only when majority of non-empty
        # values appear numeric
        non_empty = cleaned.replace(
            ["nan", "None", ""],
            pd.NA
        ).notna().sum()

        if non_empty > 0:

            numeric_count = numeric.notna().sum()

            if numeric_count / non_empty >= 0.70:

                df[column] = numeric

    return df


# ============================================================
# REMOVE EMPTY ROWS
# ============================================================

def remove_empty_rows(df):

    df = df.copy()

    # Remove completely empty rows
    df = df.dropna(
        how="all"
    )

    # Remove rows without district
    if "district" in df.columns:

        df = df.dropna(
            subset=["district"]
        )

    return df


# ============================================================
# REMOVE DUPLICATES
# ============================================================

def remove_duplicates(df):

    df = df.copy()

    before = len(df)

    df = df.drop_duplicates()

    after = len(df)

    print(
        f"Removed duplicates: {before - after}"
    )

    return df


# ============================================================
# AGGREGATE DISTRICT DATA
# ============================================================

def aggregate_district_data(df):

    df = df.copy()

    if "district" not in df.columns:

        print(
            "WARNING: No district column detected."
        )

        return df

    group_columns = ["district"]

    if "state" in df.columns:
        group_columns.insert(
            0,
            "state"
        )

    numeric_columns = df.select_dtypes(
        include="number"
    ).columns.tolist()

    categorical_columns = [
        col
        for col in df.columns
        if col not in group_columns
        and col not in numeric_columns
    ]

    # If there are duplicate district rows,
    # aggregate numeric values using mean.
    if df.duplicated(
        subset=group_columns
    ).any():

        aggregation = {}

        for column in numeric_columns:

            aggregation[column] = "mean"

        for column in categorical_columns:

            aggregation[column] = "first"

        print(
            "Aggregating duplicate district records..."
        )

        df = (
            df.groupby(
                group_columns,
                as_index=False
            )
            .agg(aggregation)
        )

    return df


# ============================================================
# MISSING VALUE HANDLING
# ============================================================

def handle_missing_values(df):

    df = df.copy()

    numeric_columns = df.select_dtypes(
        include="number"
    ).columns

    for column in numeric_columns:

        median_value = df[column].median()

        if pd.notna(median_value):

            df[column] = df[column].fillna(
                median_value
            )

    categorical_columns = df.select_dtypes(
        include=["object", "string"]
    ).columns

    for column in categorical_columns:

        if column in ["district", "state"]:
            continue

        mode = df[column].mode()

        if not mode.empty:

            df[column] = df[column].fillna(
                mode.iloc[0]
            )

    return df


# ============================================================
# PROCESS DATASET
# ============================================================

def process_dataset(file):

    try:

        df = read_dataset(file)

        if df is None or df.empty:

            print(
                f"Skipping empty dataset: {file}"
            )

            return None

        print(
            f"Rows: {len(df)} | Columns: {len(df.columns)}"
        )

        df = clean_dataframe_columns(df)

        df = standardize_location_columns(df)

        df = clean_location_values(df)

        df = convert_numeric_columns(df)

        df = remove_empty_rows(df)

        df = remove_duplicates(df)

        return df

    except Exception as error:

        print(
            f"Could not process {file}"
        )

        print(
            f"Error: {error}"
        )

        return None


# ============================================================
# MAIN
# ============================================================

def main():

    print("=" * 70)
    print("KRISHIVEX-AI - DISTRICT DATA PREPARATION")
    print("=" * 70)

    print()
    print(f"Project root: {PROJECT_ROOT}")
    print(f"Output file : {OUTPUT_FILE}")
    print()

    # --------------------------------------------------------
    # Find datasets
    # --------------------------------------------------------

    files = find_data_files()

    if not files:

        print("No CSV / JSON / Excel dataset found.")
        print()
        print("Checked directories:")

        for directory in DATA_DIRS:
            print(f"  - {directory}")

        print()
        print(
            "Place your district dataset in one of these "
            "directories and run the script again."
        )

        sys.exit(1)

    print(
        f"Found {len(files)} dataset file(s):"
    )

    for file in files:
        print(f"  - {file}")

    print()

    # --------------------------------------------------------
    # Read and process datasets
    # --------------------------------------------------------

    dataframes = []

    for file in files:

        df = process_dataset(file)

        if df is not None and not df.empty:

            dataframes.append(df)

    if not dataframes:

        print(
            "ERROR: No usable dataset could be processed."
        )

        sys.exit(1)

    # --------------------------------------------------------
    # Combine datasets
    # --------------------------------------------------------

    print()
    print("Combining datasets...")

    combined = pd.concat(
        dataframes,
        ignore_index=True,
        sort=False
    )

    print(
        f"Combined rows: {len(combined)}"
    )

    print(
        f"Combined columns: {len(combined.columns)}"
    )

    # --------------------------------------------------------
    # Final cleaning
    # --------------------------------------------------------

    combined = clean_dataframe_columns(
        combined
    )

    combined = standardize_location_columns(
        combined
    )

    combined = clean_location_values(
        combined
    )

    combined = convert_numeric_columns(
        combined
    )

    combined = remove_empty_rows(
        combined
    )

    combined = remove_duplicates(
        combined
    )

    combined = aggregate_district_data(
        combined
    )

    combined = handle_missing_values(
        combined
    )

    # --------------------------------------------------------
    # Sort
    # --------------------------------------------------------

    sort_columns = []

    if "state" in combined.columns:
        sort_columns.append("state")

    if "district" in combined.columns:
        sort_columns.append("district")

    if sort_columns:

        combined = combined.sort_values(
            by=sort_columns
        )

    # --------------------------------------------------------
    # Reset index
    # --------------------------------------------------------

    combined = combined.reset_index(
        drop=True
    )

    # --------------------------------------------------------
    # Create output directory
    # --------------------------------------------------------

    OUTPUT_DIR.mkdir(
        parents=True,
        exist_ok=True
    )

    # --------------------------------------------------------
    # Save
    # --------------------------------------------------------

    combined.to_csv(
        OUTPUT_FILE,
        index=False,
        encoding="utf-8-sig"
    )

    # --------------------------------------------------------
    # Summary
    # --------------------------------------------------------

    print()
    print("=" * 70)
    print("DATA PREPARATION COMPLETED")
    print("=" * 70)

    print()
    print(f"Output file:")
    print(OUTPUT_FILE)

    print()
    print(f"Final rows    : {len(combined)}")
    print(f"Final columns : {len(combined.columns)}")

    if "state" in combined.columns:

        print(
            f"States        : {combined['state'].nunique()}"
        )

    if "district" in combined.columns:

        print(
            f"Districts     : {combined['district'].nunique()}"
        )

    print()
    print("Columns:")

    for column in combined.columns:

        print(f"  - {column}")

    print()
    print("First 5 rows:")
    print(
        combined.head().to_string()
    )

    print()
    print("=" * 70)
    print("Ready for the Krishivex-AI ML pipeline.")
    print("=" * 70)


if __name__ == "__main__":
    main()