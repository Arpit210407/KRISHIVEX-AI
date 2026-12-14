"""
============================================================
KRISHIVEX-AI
YIELD DISTRIBUTION AND OUTLIER ANALYSIS
============================================================

Purpose:
    Analyze the target yield distribution before final
    model training.

Checks:
    - Count
    - Mean
    - Median
    - Standard deviation
    - Min / Max
    - Percentiles
    - Skewness
    - Zero values
    - Extreme values
    - Crop-wise yield statistics
    - Year-wise yield statistics
============================================================
"""

from pathlib import Path

import numpy as np
import pandas as pd


# ============================================================
# PATH
# ============================================================

PROJECT_ROOT = Path(__file__).resolve().parents[2]

DATA_FILE = (
    PROJECT_ROOT
    / "ml"
    / "district"
    / "district_historical_ml_dataset.csv"
)


# ============================================================
# LOAD
# ============================================================

def load_data():

    print("=" * 70)
    print("LOADING HISTORICAL DATASET")
    print("=" * 70)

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
# BASIC STATISTICS
# ============================================================

def analyze_basic_statistics(df):

    print()
    print("=" * 70)
    print("BASIC YIELD STATISTICS")
    print("=" * 70)

    y = pd.to_numeric(
        df["yield"],
        errors="coerce"
    ).dropna()

    print()
    print(
        f"Count              : {len(y):,.0f}"
    )

    print(
        f"Minimum            : {y.min():,.6f}"
    )

    print(
        f"Maximum            : {y.max():,.6f}"
    )

    print(
        f"Mean               : {y.mean():,.6f}"
    )

    print(
        f"Median             : {y.median():,.6f}"
    )

    print(
        f"Standard deviation : {y.std():,.6f}"
    )

    print(
        f"Skewness           : {y.skew():,.6f}"
    )

    print()
    print(
        f"Zero yields        : "
        f"{(y == 0).sum():,}"
    )

    print(
        f"Negative yields    : "
        f"{(y < 0).sum():,}"
    )

    print(
        f"Missing yields     : "
        f"{df['yield'].isna().sum():,}"
    )


# ============================================================
# PERCENTILES
# ============================================================

def analyze_percentiles(df):

    print()
    print("=" * 70)
    print("YIELD PERCENTILES")
    print("=" * 70)

    y = pd.to_numeric(
        df["yield"],
        errors="coerce"
    ).dropna()

    percentiles = [
        0.1,
        1,
        5,
        10,
        25,
        50,
        75,
        90,
        95,
        99,
        99.5,
        99.9,
        99.99
    ]

    print()

    for percentile in percentiles:

        value = np.percentile(
            y,
            percentile
        )

        print(
            f"P{percentile:<6} : "
            f"{value:,.6f}"
        )


# ============================================================
# EXTREME VALUES
# ============================================================

def analyze_extreme_values(df):

    print()
    print("=" * 70)
    print("TOP 30 HIGHEST YIELD VALUES")
    print("=" * 70)

    columns = [
        "state",
        "district",
        "year",
        "crop",
        "season",
        "area",
        "production",
        "yield"
    ]

    existing_columns = [
        column
        for column in columns
        if column in df.columns
    ]

    top = (
        df[
            existing_columns
        ]
        .sort_values(
            by="yield",
            ascending=False
        )
        .head(30)
    )

    print()

    print(
        top.to_string(
            index=False
        )
    )


# ============================================================
# OUTLIER COUNTS
# ============================================================

def analyze_outliers(df):

    print()
    print("=" * 70)
    print("OUTLIER ANALYSIS")
    print("=" * 70)

    y = pd.to_numeric(
        df["yield"],
        errors="coerce"
    ).dropna()

    q1 = y.quantile(
        0.25
    )

    q3 = y.quantile(
        0.75
    )

    iqr = q3 - q1

    lower = q1 - 1.5 * iqr

    upper = q3 + 1.5 * iqr

    extreme_upper = q3 + 3 * iqr

    print()
    print(
        f"Q1                 : {q1:,.6f}"
    )

    print(
        f"Q3                 : {q3:,.6f}"
    )

    print(
        f"IQR                : {iqr:,.6f}"
    )

    print(
        f"IQR upper boundary : {upper:,.6f}"
    )

    print(
        f"Extreme boundary   : "
        f"{extreme_upper:,.6f}"
    )

    print()

    print(
        f"IQR outliers       : "
        f"{(y > upper).sum():,}"
    )

    print(
        f"Extreme outliers   : "
        f"{(y > extreme_upper).sum():,}"
    )


# ============================================================
# CROP STATISTICS
# ============================================================

def analyze_crops(df):

    print()
    print("=" * 70)
    print("CROP-WISE YIELD STATISTICS")
    print("=" * 70)

    if "crop" not in df.columns:

        return

    crop_stats = (
        df
        .groupby("crop")["yield"]
        .agg(
            count="count",
            mean="mean",
            median="median",
            max="max",
            std="std"
        )
        .sort_values(
            by="mean",
            ascending=False
        )
    )

    print()

    print(
        crop_stats
        .head(30)
        .to_string()
    )


# ============================================================
# YEAR STATISTICS
# ============================================================

def analyze_years(df):

    print()
    print("=" * 70)
    print("YEAR-WISE YIELD STATISTICS")
    print("=" * 70)

    if "year" not in df.columns:

        return

    year_stats = (
        df
        .groupby("year")["yield"]
        .agg(
            count="count",
            mean="mean",
            median="median",
            max="max",
            std="std"
        )
        .reset_index()
    )

    print()

    print(
        year_stats.to_string(
            index=False
        )
    )


# ============================================================
# DISTRICT STATISTICS
# ============================================================

def analyze_districts(df):

    print()
    print("=" * 70)
    print("DISTRICT-WISE EXTREME VALUES")
    print("=" * 70)

    if "district" not in df.columns:

        return

    district_stats = (
        df
        .groupby("district")["yield"]
        .agg(
            count="count",
            mean="mean",
            median="median",
            max="max"
        )
        .sort_values(
            by="max",
            ascending=False
        )
    )

    print()

    print(
        district_stats
        .head(30)
        .to_string()
    )


# ============================================================
# LOG TRANSFORMATION CHECK
# ============================================================

def analyze_log_distribution(df):

    print()
    print("=" * 70)
    print("LOG-TRANSFORMED YIELD ANALYSIS")
    print("=" * 70)

    y = pd.to_numeric(
        df["yield"],
        errors="coerce"
    ).dropna()

    # Yield must be non-negative.
    log_y = np.log1p(
        y
    )

    print()

    print(
        "Original distribution:"
    )

    print(
        f"Mean     : {y.mean():,.6f}"
    )

    print(
        f"Median   : {y.median():,.6f}"
    )

    print(
        f"Skewness : {y.skew():,.6f}"
    )

    print()

    print(
        "log1p(yield) distribution:"
    )

    print(
        f"Mean     : {log_y.mean():,.6f}"
    )

    print(
        f"Median   : {log_y.median():,.6f}"
    )

    print(
        f"Std      : {log_y.std():,.6f}"
    )

    print(
        f"Skewness : {log_y.skew():,.6f}"
    )


# ============================================================
# MAIN
# ============================================================

def main():

    print()
    print("=" * 70)
    print("KRISHIVEX-AI")
    print("YIELD DISTRIBUTION ANALYSIS")
    print("=" * 70)

    df = load_data()

    analyze_basic_statistics(
        df
    )

    analyze_percentiles(
        df
    )

    analyze_extreme_values(
        df
    )

    analyze_outliers(
        df
    )

    analyze_crops(
        df
    )

    analyze_years(
        df
    )

    analyze_districts(
        df
    )

    analyze_log_distribution(
        df
    )

    print()
    print("=" * 70)
    print("YIELD ANALYSIS COMPLETED")
    print("=" * 70)


# ============================================================
# RUN
# ============================================================

if __name__ == "__main__":

    main()