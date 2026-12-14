"""
============================================================
KRISHIVEX-AI
CROP-LEVEL MODEL DATA ANALYSIS
============================================================

Purpose:
    Analyze whether individual crop models can be trained.

Input:
    ml/district/district_historical_ml_dataset.csv

Checks:
    - Total records per crop
    - Number of districts
    - Number of years
    - Number of states
    - Number of seasons
    - Mean yield
    - Median yield
    - Maximum yield
    - Yield skewness

Model eligibility:
    Recommended individual crop model:
        >= 500 records
        >= 5 years
        >= 3 districts

Output:
    ml/models/crop_model_analysis.csv
============================================================
"""

from pathlib import Path

import numpy as np
import pandas as pd


# ============================================================
# PATHS
# ============================================================

PROJECT_ROOT = Path(__file__).resolve().parents[2]

DATA_FILE = (
    PROJECT_ROOT
    / "ml"
    / "district"
    / "district_historical_ml_dataset.csv"
)

MODEL_DIR = (
    PROJECT_ROOT
    / "ml"
    / "models"
)

OUTPUT_FILE = (
    MODEL_DIR
    / "crop_model_analysis.csv"
)


# ============================================================
# THRESHOLDS
# ============================================================

MIN_RECORDS = 500
MIN_YEARS = 5
MIN_DISTRICTS = 3


# ============================================================
# LOAD
# ============================================================

def load_data():

    print("=" * 70)
    print("KRISHIVEX-AI")
    print("CROP-LEVEL MODEL DATA ANALYSIS")
    print("=" * 70)

    print()
    print("Loading dataset...")

    if not DATA_FILE.exists():

        raise FileNotFoundError(
            f"Dataset not found:\n{DATA_FILE}"
        )

    df = pd.read_csv(
        DATA_FILE,
        low_memory=False
    )

    print()
    print(
        f"Rows    : {len(df)}"
    )

    print(
        f"Columns : {len(df.columns)}"
    )

    return df


# ============================================================
# CLEAN
# ============================================================

def clean_data(df):

    print()
    print("=" * 70)
    print("CLEANING DATA")
    print("=" * 70)

    df = df.copy()

    required_columns = [
        "state",
        "district",
        "year",
        "crop",
        "season",
        "yield"
    ]

    missing = [
        column
        for column in required_columns
        if column not in df.columns
    ]

    if missing:

        raise ValueError(
            f"Missing columns: {missing}"
        )

    # --------------------------------------------------------
    # Standardize text
    # --------------------------------------------------------

    for column in [
        "state",
        "district",
        "crop",
        "season"
    ]:

        df[column] = (
            df[column]
            .astype(str)
            .str.strip()
            .str.upper()
        )

    # --------------------------------------------------------
    # Numeric
    # --------------------------------------------------------

    df["year"] = pd.to_numeric(
        df["year"],
        errors="coerce"
    )

    df["yield"] = pd.to_numeric(
        df["yield"],
        errors="coerce"
    )

    # --------------------------------------------------------
    # Remove invalid
    # --------------------------------------------------------

    before = len(df)

    df = df.dropna(
        subset=[
            "state",
            "district",
            "year",
            "crop",
            "season",
            "yield"
        ]
    )

    print()
    print(
        f"Removed missing rows: "
        f"{before - len(df)}"
    )

    # --------------------------------------------------------
    # Remove negative yield
    # --------------------------------------------------------

    before = len(df)

    df = df[
        df["yield"] >= 0
    ]

    print(
        f"Removed negative yields: "
        f"{before - len(df)}"
    )

    # --------------------------------------------------------
    # Remove duplicates
    # --------------------------------------------------------

    before = len(df)

    df = df.drop_duplicates()

    print(
        f"Removed duplicates: "
        f"{before - len(df)}"
    )

    df = df.reset_index(
        drop=True
    )

    print()
    print(
        f"Final rows: {len(df)}"
    )

    return df


# ============================================================
# ANALYZE CROPS
# ============================================================

def analyze_crops(df):

    print()
    print("=" * 70)
    print("ANALYZING CROPS")
    print("=" * 70)

    records = []

    for crop, group in df.groupby(
        "crop",
        sort=True
    ):

        yield_values = group[
            "yield"
        ].dropna()

        record_count = len(
            group
        )

        district_count = (
            group["district"]
            .nunique()
        )

        state_count = (
            group["state"]
            .nunique()
        )

        year_count = (
            group["year"]
            .nunique()
        )

        season_count = (
            group["season"]
            .nunique()
        )

        min_year = (
            group["year"]
            .min()
        )

        max_year = (
            group["year"]
            .max()
        )

        mean_yield = (
            yield_values.mean()
        )

        median_yield = (
            yield_values.median()
        )

        std_yield = (
            yield_values.std()
        )

        max_yield = (
            yield_values.max()
        )

        skewness = (
            yield_values.skew()
        )

        # ----------------------------------------------------
        # Eligibility
        # ----------------------------------------------------

        eligible = (
            record_count >= MIN_RECORDS
            and year_count >= MIN_YEARS
            and district_count >= MIN_DISTRICTS
        )

        if eligible:

            recommendation = (
                "INDIVIDUAL CROP MODEL"
            )

        else:

            recommendation = (
                "GLOBAL MODEL / FALLBACK"
            )

        records.append({

            "crop":
                crop,

            "records":
                record_count,

            "districts":
                district_count,

            "states":
                state_count,

            "years":
                year_count,

            "seasons":
                season_count,

            "min_year":
                min_year,

            "max_year":
                max_year,

            "mean_yield":
                mean_yield,

            "median_yield":
                median_yield,

            "std_yield":
                std_yield,

            "max_yield":
                max_yield,

            "skewness":
                skewness,

            "eligible":
                eligible,

            "recommendation":
                recommendation
        })

    result = pd.DataFrame(
        records
    )

    result = result.sort_values(
        by="records",
        ascending=False
    )

    result = result.reset_index(
        drop=True
    )

    return result


# ============================================================
# PRINT SUMMARY
# ============================================================

def print_summary(result):

    print()
    print("=" * 70)
    print("CROP MODEL ANALYSIS")
    print("=" * 70)

    display_columns = [
        "crop",
        "records",
        "districts",
        "states",
        "years",
        "min_year",
        "max_year",
        "mean_yield",
        "median_yield",
        "max_yield",
        "skewness",
        "recommendation"
    ]

    print()

    print(
        result[
            display_columns
        ].to_string(
            index=False
        )
    )


# ============================================================
# ELIGIBLE CROPS
# ============================================================

def print_eligible(result):

    eligible = result[
        result["eligible"] == True
    ]

    not_eligible = result[
        result["eligible"] == False
    ]

    print()
    print("=" * 70)
    print("INDIVIDUAL MODEL ELIGIBILITY")
    print("=" * 70)

    print()

    print(
        f"Total crops: "
        f"{len(result)}"
    )

    print(
        f"Eligible for individual models: "
        f"{len(eligible)}"
    )

    print(
        f"Fallback/global model crops: "
        f"{len(not_eligible)}"
    )

    print()
    print(
        "Eligibility thresholds:"
    )

    print(
        f"  Records   >= {MIN_RECORDS}"
    )

    print(
        f"  Years     >= {MIN_YEARS}"
    )

    print(
        f"  Districts >= {MIN_DISTRICTS}"
    )

    print()

    if len(eligible) > 0:

        print(
            "CROPS RECOMMENDED FOR INDIVIDUAL MODELS:"
        )

        print()

        for crop in eligible[
            "crop"
        ].tolist():

            print(
                f"  ✓ {crop}"
            )

    else:

        print(
            "No crop meets the individual-model "
            "threshold."
        )


# ============================================================
# TOP CROPS
# ============================================================

def print_top_crops(result):

    print()
    print("=" * 70)
    print("TOP CROPS BY DATA VOLUME")
    print("=" * 70)

    print()

    top = result.head(
        15
    )

    for _, row in top.iterrows():

        print(
            f"{str(row['crop']):30} "
            f"records={int(row['records']):6d} "
            f"districts={int(row['districts']):4d} "
            f"years={int(row['years']):3d}"
        )


# ============================================================
# EXTREME CROPS
# ============================================================

def print_extreme_crops(result):

    print()
    print("=" * 70)
    print("CROPS WITH HIGHEST MAXIMUM YIELD")
    print("=" * 70)

    print()

    extreme = (
        result
        .sort_values(
            by="max_yield",
            ascending=False
        )
        .head(15)
    )

    columns = [
        "crop",
        "records",
        "mean_yield",
        "median_yield",
        "max_yield",
        "skewness"
    ]

    print(
        extreme[
            columns
        ].to_string(
            index=False
        )
    )


# ============================================================
# CROP/YEAR COVERAGE
# ============================================================

def analyze_coverage(df):

    print()
    print("=" * 70)
    print("CROP-YEAR COVERAGE")
    print("=" * 70)

    coverage = (
        df
        .groupby(
            ["crop", "year"]
        )
        .size()
        .reset_index(
            name="records"
        )
    )

    print()

    print(
        f"Unique crop-year combinations: "
        f"{len(coverage)}"
    )

    # --------------------------------------------------------
    # Crops with longest history
    # --------------------------------------------------------

    history = (
        coverage
        .groupby("crop")["year"]
        .agg(
            first_year="min",
            last_year="max",
            years="nunique"
        )
        .sort_values(
            by="years",
            ascending=False
        )
    )

    print()
    print(
        "CROPS WITH LONGEST HISTORICAL COVERAGE:"
    )

    print()

    print(
        history
        .head(20)
        .to_string()
    )


# ============================================================
# SAVE
# ============================================================

def save_results(result):

    MODEL_DIR.mkdir(
        parents=True,
        exist_ok=True
    )

    result.to_csv(
        OUTPUT_FILE,
        index=False,
        encoding="utf-8-sig"
    )

    print()
    print("=" * 70)
    print("ANALYSIS SAVED")
    print("=" * 70)

    print()
    print(
        OUTPUT_FILE
    )


# ============================================================
# MAIN
# ============================================================

def main():

    df = load_data()

    df = clean_data(
        df
    )

    result = analyze_crops(
        df
    )

    print_summary(
        result
    )

    print_eligible(
        result
    )

    print_top_crops(
        result
    )

    print_extreme_crops(
        result
    )

    analyze_coverage(
        df
    )

    save_results(
        result
    )

    print()
    print("=" * 70)
    print("CROP ANALYSIS COMPLETED")
    print("=" * 70)

    print()
    print(
        "Next step:"
    )

    print(
        "Build individual crop models for eligible crops "
        "and use the global log-target model as fallback."
    )


# ============================================================
# RUN
# ============================================================

if __name__ == "__main__":

    main()