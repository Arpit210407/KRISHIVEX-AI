"""
============================================================
KRISHIVEX-AI
HISTORICAL DISTRICT / CROP FEATURE ENGINEERING
============================================================

Purpose:
    Create leakage-safe historical features for district
    crop-yield prediction.

Features:
    Previous-year yield
    Previous 2-year yield
    Previous 3-year yield
    Previous 5-year yield
    3-year rolling average
    5-year rolling average
    Previous-year area
    3-year rolling area
    District/crop historical average
    Crop historical average
    District historical average
    Yield trend

IMPORTANT:
    All historical features are shifted by one year.
    Therefore the current year's target is never used to
    construct its own prediction features.

Input:
    ml/district/district_ml_dataset.csv

Output:
    ml/district/district_historical_ml_dataset.csv
============================================================
"""

from pathlib import Path

import numpy as np
import pandas as pd


# ============================================================
# PATHS
# ============================================================

PROJECT_ROOT = Path(__file__).resolve().parents[2]

INPUT_FILE = (
    PROJECT_ROOT
    / "ml"
    / "district"
    / "district_ml_dataset.csv"
)

OUTPUT_FILE = (
    PROJECT_ROOT
    / "ml"
    / "district"
    / "district_historical_ml_dataset.csv"
)


# ============================================================
# LOAD DATA
# ============================================================

def load_data():

    print("=" * 70)
    print("LOADING DISTRICT ML DATASET")
    print("=" * 70)

    if not INPUT_FILE.exists():

        raise FileNotFoundError(
            f"Input file not found:\n{INPUT_FILE}"
        )

    df = pd.read_csv(
        INPUT_FILE,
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
# CLEAN DATA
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
        "yield",
        "area"
    ]

    missing = [
        column
        for column in required_columns
        if column not in df.columns
    ]

    if missing:

        raise ValueError(
            f"Missing required columns: {missing}"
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
    # Numeric conversion
    # --------------------------------------------------------

    for column in [
        "year",
        "yield",
        "area",
        "production"
    ]:

        if column in df.columns:

            df[column] = pd.to_numeric(
                df[column],
                errors="coerce"
            )

    # --------------------------------------------------------
    # Remove invalid rows
    # --------------------------------------------------------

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

    # --------------------------------------------------------
    # Remove invalid yields
    # --------------------------------------------------------

    df = df[
        df["yield"] >= 0
    ]

    # --------------------------------------------------------
    # Sort
    # --------------------------------------------------------

    df = df.sort_values(
        by=[
            "state",
            "district",
            "crop",
            "season",
            "year"
        ]
    )

    df = df.reset_index(
        drop=True
    )

    print()
    print(
        f"Clean rows: {len(df)}"
    )

    return df


# ============================================================
# BASIC LAG FEATURES
# ============================================================

def create_lag_features(df):

    print()
    print("=" * 70)
    print("CREATING HISTORICAL LAG FEATURES")
    print("=" * 70)

    df = df.copy()

    group_columns = [
        "state",
        "district",
        "crop",
        "season"
    ]

    grouped = df.groupby(
        group_columns,
        sort=False
    )

    # --------------------------------------------------------
    # Previous year
    # --------------------------------------------------------

    df["yield_lag_1"] = (
        grouped["yield"]
        .shift(1)
    )

    # --------------------------------------------------------
    # Previous 2 years
    # --------------------------------------------------------

    df["yield_lag_2"] = (
        grouped["yield"]
        .shift(2)
    )

    # --------------------------------------------------------
    # Previous 3 years
    # --------------------------------------------------------

    df["yield_lag_3"] = (
        grouped["yield"]
        .shift(3)
    )

    # --------------------------------------------------------
    # Previous 5 years
    # --------------------------------------------------------

    df["yield_lag_5"] = (
        grouped["yield"]
        .shift(5)
    )

    # --------------------------------------------------------
    # Previous year area
    # --------------------------------------------------------

    if "area" in df.columns:

        df["area_lag_1"] = (
            grouped["area"]
            .shift(1)
        )

        df["area_lag_2"] = (
            grouped["area"]
            .shift(2)
        )

    return df


# ============================================================
# ROLLING FEATURES
# ============================================================

def create_rolling_features(df):

    print()
    print("=" * 70)
    print("CREATING ROLLING FEATURES")
    print("=" * 70)

    df = df.copy()

    group_columns = [
        "state",
        "district",
        "crop",
        "season"
    ]

    # --------------------------------------------------------
    # Shift first
    #
    # This is critical.
    #
    # We shift by one before calculating the rolling
    # average, so the current year's yield is NOT included.
    # --------------------------------------------------------

    shifted_yield = (
        df
        .groupby(
            group_columns,
            sort=False
        )["yield"]
        .shift(1)
    )

    # --------------------------------------------------------
    # 3-year rolling average
    # --------------------------------------------------------

    df["yield_rolling_mean_3"] = (
        shifted_yield
        .groupby(
            [
                df["state"],
                df["district"],
                df["crop"],
                df["season"]
            ]
        )
        .transform(
            lambda x:
            x.rolling(
                window=3,
                min_periods=1
            ).mean()
        )
    )

    # --------------------------------------------------------
    # 5-year rolling average
    # --------------------------------------------------------

    df["yield_rolling_mean_5"] = (
        shifted_yield
        .groupby(
            [
                df["state"],
                df["district"],
                df["crop"],
                df["season"]
            ]
        )
        .transform(
            lambda x:
            x.rolling(
                window=5,
                min_periods=1
            ).mean()
        )
    )

    # --------------------------------------------------------
    # Rolling standard deviation
    # --------------------------------------------------------

    df["yield_rolling_std_3"] = (
        shifted_yield
        .groupby(
            [
                df["state"],
                df["district"],
                df["crop"],
                df["season"]
            ]
        )
        .transform(
            lambda x:
            x.rolling(
                window=3,
                min_periods=2
            ).std()
        )
    )

    # --------------------------------------------------------
    # Area rolling average
    # --------------------------------------------------------

    if "area" in df.columns:

        shifted_area = (
            df
            .groupby(
                group_columns,
                sort=False
            )["area"]
            .shift(1)
        )

        df["area_rolling_mean_3"] = (
            shifted_area
            .groupby(
                [
                    df["state"],
                    df["district"],
                    df["crop"],
                    df["season"]
                ]
            )
            .transform(
                lambda x:
                x.rolling(
                    window=3,
                    min_periods=1
                ).mean()
            )
        )

    return df


# ============================================================
# HISTORICAL GROUP AVERAGES
# ============================================================

def create_historical_averages(df):

    print()
    print("=" * 70)
    print("CREATING HISTORICAL GROUP AVERAGES")
    print("=" * 70)

    df = df.copy()

    # --------------------------------------------------------
    # District + Crop + Season historical average
    # --------------------------------------------------------

    group_1 = [
        "state",
        "district",
        "crop",
        "season"
    ]

    df["historical_crop_district_yield"] = (
        df
        .groupby(group_1)["yield"]
        .transform(
            lambda x:
            x.shift(1)
            .expanding(
                min_periods=1
            )
            .mean()
        )
    )

    # --------------------------------------------------------
    # District + Crop historical average
    # --------------------------------------------------------

    group_2 = [
        "state",
        "district",
        "crop"
    ]

    df["historical_district_crop_yield"] = (
        df
        .groupby(group_2)["yield"]
        .transform(
            lambda x:
            x.shift(1)
            .expanding(
                min_periods=1
            )
            .mean()
        )
    )

    # --------------------------------------------------------
    # District historical average
    # --------------------------------------------------------

    group_3 = [
        "state",
        "district"
    ]

    df["historical_district_yield"] = (
        df
        .groupby(group_3)["yield"]
        .transform(
            lambda x:
            x.shift(1)
            .expanding(
                min_periods=1
            )
            .mean()
        )
    )

    # --------------------------------------------------------
    # Crop historical average
    # --------------------------------------------------------

    group_4 = [
        "crop"
    ]

    df["historical_crop_yield"] = (
        df
        .groupby(group_4)["yield"]
        .transform(
            lambda x:
            x.shift(1)
            .expanding(
                min_periods=1
            )
            .mean()
        )
    )

    return df


# ============================================================
# TREND FEATURES
# ============================================================

def create_trend_features(df):

    print()
    print("=" * 70)
    print("CREATING YIELD TREND FEATURES")
    print("=" * 70)

    df = df.copy()

    # --------------------------------------------------------
    # Year-over-year change
    # --------------------------------------------------------

    if (
        "yield_lag_1" in df.columns
        and "yield_lag_2" in df.columns
    ):

        df["yield_change_1_year"] = (
            df["yield_lag_1"]
            - df["yield_lag_2"]
        )

    # --------------------------------------------------------
    # Two-year change
    # --------------------------------------------------------

    if (
        "yield_lag_1" in df.columns
        and "yield_lag_3" in df.columns
    ):

        df["yield_change_2_year"] = (
            df["yield_lag_1"]
            - df["yield_lag_3"]
        )

    # --------------------------------------------------------
    # Ratio of recent yield to historical average
    # --------------------------------------------------------

    if (
        "yield_lag_1" in df.columns
        and "historical_district_crop_yield"
        in df.columns
    ):

        denominator = (
            df["historical_district_crop_yield"]
            .replace(
                0,
                np.nan
            )
        )

        df["recent_vs_historical_ratio"] = (
            df["yield_lag_1"]
            / denominator
        )

    return df


# ============================================================
# WEATHER INTERACTION FEATURES
# ============================================================

def create_weather_interactions(df):

    print()
    print("=" * 70)
    print("CREATING WEATHER INTERACTION FEATURES")
    print("=" * 70)

    df = df.copy()

    # --------------------------------------------------------
    # Rainfall × historical yield
    # --------------------------------------------------------

    rainfall_column = None

    for column in [
        "total_rainfall_mm",
        "monsoon_rainfall_mm",
        "summer_rainfall_mm"
    ]:

        if column in df.columns:

            rainfall_column = column
            break

    if (
        rainfall_column
        and "yield_lag_1" in df.columns
    ):

        df["rainfall_yield_interaction"] = (
            df[rainfall_column]
            * df["yield_lag_1"]
        )

    # --------------------------------------------------------
    # Temperature × historical yield
    # --------------------------------------------------------

    temperature_column = None

    for column in [
        "avg_temperature_c",
        "monsoon_avg_temperature_c",
        "summer_avg_temperature_c"
    ]:

        if column in df.columns:

            temperature_column = column
            break

    if (
        temperature_column
        and "yield_lag_1" in df.columns
    ):

        df["temperature_yield_interaction"] = (
            df[temperature_column]
            * df["yield_lag_1"]
        )

    return df


# ============================================================
# REMOVE LEAKAGE COLUMNS
# ============================================================

def remove_future_information(df):

    print()
    print("=" * 70)
    print("CHECKING FOR TARGET LEAKAGE")
    print("=" * 70)

    # Keep yield because it remains the target.
    #
    # We remove columns that directly contain the current
    # year's target information.

    leakage_columns = [
        "production",
        "calculated_yield",
        "yield_kg_ha"
    ]

    existing = [
        column
        for column in leakage_columns
        if column in df.columns
    ]

    if existing:

        print()
        print(
            "Removing:"
        )

        for column in existing:

            print(
                f"  - {column}"
            )

        df = df.drop(
            columns=existing
        )

    return df


# ============================================================
# FINAL CLEANING
# ============================================================

def final_cleaning(df):

    print()
    print("=" * 70)
    print("FINAL CLEANING")
    print("=" * 70)

    df = df.copy()

    # Remove duplicate rows
    df = df.drop_duplicates()

    # Sort again
    df = df.sort_values(
        by=[
            "state",
            "district",
            "crop",
            "season",
            "year"
        ]
    )

    # Reset index
    df = df.reset_index(
        drop=True
    )

    print()
    print(
        f"Final rows    : {len(df)}"
    )

    print(
        f"Final columns : {len(df.columns)}"
    )

    return df


# ============================================================
# MAIN
# ============================================================

def main():

    print()
    print("=" * 70)
    print("KRISHIVEX-AI")
    print("HISTORICAL FEATURE ENGINEERING")
    print("=" * 70)

    # --------------------------------------------------------
    # Load
    # --------------------------------------------------------

    df = load_data()

    # --------------------------------------------------------
    # Clean
    # --------------------------------------------------------

    df = clean_data(
        df
    )

    # --------------------------------------------------------
    # Historical lags
    # --------------------------------------------------------

    df = create_lag_features(
        df
    )

    # --------------------------------------------------------
    # Rolling features
    # --------------------------------------------------------

    df = create_rolling_features(
        df
    )

    # --------------------------------------------------------
    # Historical averages
    # --------------------------------------------------------

    df = create_historical_averages(
        df
    )

    # --------------------------------------------------------
    # Trends
    # --------------------------------------------------------

    df = create_trend_features(
        df
    )

    # --------------------------------------------------------
    # Weather interactions
    # --------------------------------------------------------

    df = create_weather_interactions(
        df
    )

    # --------------------------------------------------------
    # Leakage cleanup
    # --------------------------------------------------------

    df = remove_future_information(
        df
    )

    # --------------------------------------------------------
    # Final cleaning
    # --------------------------------------------------------

    df = final_cleaning(
        df
    )

    # --------------------------------------------------------
    # Save
    # --------------------------------------------------------

    df.to_csv(
        OUTPUT_FILE,
        index=False,
        encoding="utf-8-sig"
    )

    print()
    print("=" * 70)
    print("HISTORICAL FEATURE DATASET CREATED")
    print("=" * 70)

    print()
    print(
        f"Output:"
    )

    print(
        OUTPUT_FILE
    )

    print()
    print(
        f"Rows    : {len(df)}"
    )

    print(
        f"Columns : {len(df.columns)}"
    )

    print()
    print(
        "NEW HISTORICAL FEATURES:"
    )

    historical_columns = [
        column
        for column in df.columns
        if (
            "lag" in column
            or "rolling" in column
            or "historical" in column
            or "change" in column
            or "ratio" in column
            or "interaction" in column
        )
    ]

    for column in historical_columns:

        print(
            f"  - {column}"
        )

    print()
    print("=" * 70)
    print("READY FOR IMPROVED MODEL TRAINING")
    print("=" * 70)


# ============================================================
# RUN
# ============================================================

if __name__ == "__main__":

    main()