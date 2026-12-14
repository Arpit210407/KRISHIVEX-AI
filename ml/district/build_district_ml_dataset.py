from pathlib import Path
import pandas as pd
import numpy as np
import re


# ============================================================
# KRISHIVEX-AI
# DISTRICT ML DATASET BUILDER
# ============================================================

PROJECT_ROOT = Path(__file__).resolve().parents[2]

DATASET_DIR = PROJECT_ROOT / "ml" / "datasets"
OUTPUT_DIR = PROJECT_ROOT / "ml" / "district"

OUTPUT_FILE = OUTPUT_DIR / "district_ml_dataset.csv"


# ============================================================
# FILES
# ============================================================

APY_FILE = DATASET_DIR / "district_apy.csv"

WEATHER_YIELD_FILE = (
    DATASET_DIR / "weather_yield_v2_data.csv"
)

WEATHER_FEATURE_FILE = (
    DATASET_DIR /
    "agricultural_weather_features_1981_2024.csv"
)

YIELD_FILE = DATASET_DIR / "yield_data.csv"


# ============================================================
# COLUMN CLEANING
# ============================================================

def clean_column_name(column):

    column = str(column).strip().lower()

    column = re.sub(
        r"[^\w\s]",
        "_",
        column
    )

    column = re.sub(
        r"\s+",
        "_",
        column
    )

    column = re.sub(
        r"_+",
        "_",
        column
    )

    return column.strip("_")


def clean_columns(df):

    df = df.copy()

    df.columns = [
        clean_column_name(column)
        for column in df.columns
    ]

    return df


# ============================================================
# STANDARDIZE YEAR
# ============================================================

def standardize_year(df):

    df = df.copy()

    if "year" not in df.columns:
        return df

    df["year"] = (
        df["year"]
        .astype(str)
        .str.extract(r"(\d{4})")[0]
    )

    df["year"] = pd.to_numeric(
        df["year"],
        errors="coerce"
    )

    return df


# ============================================================
# STANDARDIZE TEXT
# ============================================================

def standardize_text(df, columns):

    df = df.copy()

    for column in columns:

        if column not in df.columns:
            continue

        df[column] = (
            df[column]
            .astype(str)
            .str.strip()
            .str.upper()
            .str.replace(
                r"\s+",
                " ",
                regex=True
            )
        )

        df[column] = df[column].replace(
            {
                "NAN": np.nan,
                "NONE": np.nan,
                "NULL": np.nan,
                "": np.nan
            }
        )

    return df


# ============================================================
# LOAD CSV
# ============================================================

def load_csv(path):

    if not path.exists():

        print(
            f"WARNING: File not found: {path}"
        )

        return None

    print()
    print(
        f"Loading: {path.name}"
    )

    df = pd.read_csv(
        path,
        low_memory=False
    )

    print(
        f"Shape: {df.shape}"
    )

    df = clean_columns(df)

    df = standardize_year(df)

    df = standardize_text(
        df,
        [
            "state",
            "district",
            "crop",
            "season",
            "country"
        ]
    )

    return df


# ============================================================
# PREPARE APY
# ============================================================

def prepare_apy(df):

    print()
    print("=" * 70)
    print("PREPARING DISTRICT APY DATA")
    print("=" * 70)

    required = [
        "state",
        "district",
        "year",
        "crop",
        "season"
    ]

    missing = [
        column
        for column in required
        if column not in df.columns
    ]

    if missing:

        raise ValueError(
            f"APY dataset missing columns: {missing}"
        )

    keep = [
        "state",
        "district",
        "year",
        "crop",
        "season",
        "area",
        "production",
        "yield"
    ]

    keep = [
        column
        for column in keep
        if column in df.columns
    ]

    df = df[keep].copy()

    # Numeric conversion
    for column in [
        "area",
        "production",
        "yield"
    ]:

        if column in df.columns:

            df[column] = pd.to_numeric(
                df[column],
                errors="coerce"
            )

    df = df.dropna(
        subset=[
            "state",
            "district",
            "year",
            "crop"
        ]
    )

    df = df.drop_duplicates()

    print(
        f"Final APY rows: {len(df)}"
    )

    print(
        f"Districts: {df['district'].nunique()}"
    )

    print(
        f"States: {df['state'].nunique()}"
    )

    return df


# ============================================================
# PREPARE WEATHER FEATURES
# ============================================================

def prepare_weather_features(df):

    print()
    print("=" * 70)
    print("PREPARING WEATHER FEATURES")
    print("=" * 70)

    if df is None:
        return None

    if "year" not in df.columns:

        print(
            "WARNING: Weather dataset has no year column."
        )

        return None

    numeric_columns = [
        "avg_temperature_c",
        "max_temperature_c",
        "min_temperature_c",
        "temperature_std_c",
        "avg_temperature_range_c",
        "total_rainfall_mm",
        "avg_daily_rainfall_mm",
        "rainfall_std_mm",
        "rainy_days",
        "heavy_rain_days",
        "very_heavy_rain_days",
        "avg_humidity_percent",
        "max_humidity_percent",
        "min_humidity_percent",
        "avg_solar_radiation",
        "hot_days",
        "very_hot_days",
        "cold_days",
        "monsoon_avg_temperature_c",
        "monsoon_max_temperature_c",
        "monsoon_min_temperature_c",
        "monsoon_rainfall_mm",
        "monsoon_rainy_days",
        "monsoon_heavy_rain_days",
        "monsoon_avg_humidity_percent",
        "monsoon_avg_solar_radiation",
        "summer_avg_temperature_c",
        "summer_max_temperature_c",
        "summer_rainfall_mm",
        "summer_avg_humidity_percent",
        "rainfall_change_mm",
        "temperature_change_c",
        "humidity_change_percent"
    ]

    keep = [
        "year"
    ]

    keep += [
        column
        for column in numeric_columns
        if column in df.columns
    ]

    df = df[keep].copy()

    for column in keep:

        if column != "year":

            df[column] = pd.to_numeric(
                df[column],
                errors="coerce"
            )

    # One row per year
    df = (
        df
        .groupby(
            "year",
            as_index=False
        )
        .mean(
            numeric_only=True
        )
    )

    print(
        f"Weather years: {len(df)}"
    )

    return df


# ============================================================
# PREPARE WEATHER-YIELD DATA
# ============================================================

def prepare_weather_yield(df):

    print()
    print("=" * 70)
    print("PREPARING WEATHER-YIELD DATA")
    print("=" * 70)

    if df is None:
        return None

    required = [
        "crop",
        "year"
    ]

    if not all(
        column in df.columns
        for column in required
    ):

        print(
            "Weather-yield dataset does not contain "
            "crop + year."
        )

        return None

    keep = [
        "crop",
        "year"
    ]

    for column in [
        "yield_kg_ha",
        "weather_scope",
        "weather_latitude",
        "weather_longitude"
    ]:

        if column in df.columns:
            keep.append(column)

    df = df[keep].copy()

    if "yield_kg_ha" in df.columns:

        df["yield_kg_ha"] = pd.to_numeric(
            df["yield_kg_ha"],
            errors="coerce"
        )

    # The weather-yield dataset is national/country-level.
    # Aggregate to crop + year.
    aggregation = {}

    if "yield_kg_ha" in df.columns:
        aggregation["yield_kg_ha"] = "mean"

    if "weather_latitude" in df.columns:
        aggregation["weather_latitude"] = "mean"

    if "weather_longitude" in df.columns:
        aggregation["weather_longitude"] = "mean"

    if aggregation:

        df = (
            df
            .groupby(
                [
                    "crop",
                    "year"
                ],
                as_index=False
            )
            .agg(aggregation)
        )

    print(
        f"Weather-yield rows: {len(df)}"
    )

    return df


# ============================================================
# MERGE WEATHER BY YEAR
# ============================================================

def merge_weather(df, weather):

    if weather is None:
        return df

    print()
    print("=" * 70)
    print("MERGING YEAR-LEVEL WEATHER FEATURES")
    print("=" * 70)

    before = len(df)

    df = df.merge(
        weather,
        on="year",
        how="left"
    )

    after = len(df)

    print(
        f"Rows before: {before}"
    )

    print(
        f"Rows after : {after}"
    )

    return df


# ============================================================
# MERGE CROP-YEAR WEATHER/YIELD
# ============================================================

def merge_weather_yield(df, weather_yield):

    if weather_yield is None:
        return df

    print()
    print("=" * 70)
    print("MERGING CROP + YEAR WEATHER DATA")
    print("=" * 70)

    merge_keys = [
        "crop",
        "year"
    ]

    # Avoid target collision
    columns = [
        column
        for column in weather_yield.columns
        if column not in df.columns
        or column in merge_keys
    ]

    weather_yield = weather_yield[
        columns
    ].copy()

    before = len(df)

    df = df.merge(
        weather_yield,
        on=merge_keys,
        how="left"
    )

    after = len(df)

    print(
        f"Rows before: {before}"
    )

    print(
        f"Rows after : {after}"
    )

    return df


# ============================================================
# FEATURE ENGINEERING
# ============================================================

def create_features(df):

    print()
    print("=" * 70)
    print("FEATURE ENGINEERING")
    print("=" * 70)

    df = df.copy()

    # --------------------------------------------------------
    # Temperature range
    # --------------------------------------------------------

    if (
        "max_temperature_c" in df.columns
        and "min_temperature_c" in df.columns
    ):

        df["temperature_range_c"] = (
            df["max_temperature_c"]
            - df["min_temperature_c"]
        )

    # --------------------------------------------------------
    # Production / Area yield
    # --------------------------------------------------------

    if (
        "production" in df.columns
        and "area" in df.columns
    ):

        area = df["area"].replace(
            0,
            np.nan
        )

        df["calculated_yield"] = (
            df["production"] / area
        )

    # --------------------------------------------------------
    # Rainfall category
    # --------------------------------------------------------

    rainfall_column = None

    for column in [
        "total_rainfall_mm",
        "rainfall"
    ]:

        if column in df.columns:

            rainfall_column = column
            break

    if rainfall_column:

        df["rainfall_category"] = pd.cut(
            df[rainfall_column],
            bins=[
                -np.inf,
                500,
                1000,
                1500,
                2000,
                np.inf
            ],
            labels=[
                "VERY_LOW",
                "LOW",
                "MODERATE",
                "HIGH",
                "VERY_HIGH"
            ]
        )

    # --------------------------------------------------------
    # Temperature category
    # --------------------------------------------------------

    temperature_column = None

    for column in [
        "avg_temperature_c",
        "temperature_c"
    ]:

        if column in df.columns:

            temperature_column = column
            break

    if temperature_column:

        df["temperature_category"] = pd.cut(
            df[temperature_column],
            bins=[
                -np.inf,
                15,
                25,
                30,
                35,
                np.inf
            ],
            labels=[
                "COLD",
                "COOL",
                "MODERATE",
                "HOT",
                "VERY_HOT"
            ]
        )

    return df


# ============================================================
# HANDLE MISSING VALUES
# ============================================================

def handle_missing_values(df):

    print()
    print(
        "Handling missing values..."
    )

    df = df.copy()

    numeric_columns = df.select_dtypes(
        include="number"
    ).columns

    for column in numeric_columns:

        # Do not fill target columns with
        # arbitrary values.
        if column in [
            "yield",
            "production"
        ]:

            continue

        median = df[column].median()

        if pd.notna(median):

            df[column] = df[column].fillna(
                median
            )

    categorical_columns = df.select_dtypes(
        include=["object", "string"]
    ).columns

    for column in categorical_columns:

        if column in [
            "state",
            "district",
            "crop",
            "season"
        ]:

            continue

        mode = df[column].mode()

        if not mode.empty:

            df[column] = df[column].fillna(
                mode.iloc[0]
            )

    return df


# ============================================================
# REMOVE UNNECESSARY COLUMNS
# ============================================================

def remove_unnecessary_columns(df):

    df = df.copy()

    # IDs are not useful ML features
    remove = [
        "id",
        "sno",
        "country",
        "unit",
        "flag",
        "flag_description",
        "weather_scope"
    ]

    existing = [
        column
        for column in remove
        if column in df.columns
    ]

    if existing:

        df = df.drop(
            columns=existing
        )

    return df


# ============================================================
# FINAL CLEANING
# ============================================================

def final_cleaning(df):

    df = df.copy()

    df = remove_unnecessary_columns(
        df
    )

    df = df.dropna(
        subset=[
            "state",
            "district",
            "year",
            "crop",
            "yield"
        ]
    )

    df = df.drop_duplicates()

    df = df.reset_index(
        drop=True
    )

    return df


# ============================================================
# MAIN
# ============================================================

def main():

    print("=" * 70)
    print("KRISHIVEX-AI")
    print("BUILDING DISTRICT ML DATASET")
    print("=" * 70)

    print()
    print(
        f"Project root: {PROJECT_ROOT}"
    )

    # --------------------------------------------------------
    # Load APY
    # --------------------------------------------------------

    apy = load_csv(
        APY_FILE
    )

    if apy is None:

        raise FileNotFoundError(
            "district_apy.csv not found."
        )

    apy = prepare_apy(
        apy
    )

    # --------------------------------------------------------
    # Load annual weather
    # --------------------------------------------------------

    weather = load_csv(
        WEATHER_FEATURE_FILE
    )

    weather = prepare_weather_features(
        weather
    )

    # --------------------------------------------------------
    # Load crop-year weather/yield
    # --------------------------------------------------------

    weather_yield = load_csv(
        WEATHER_YIELD_FILE
    )

    weather_yield = prepare_weather_yield(
        weather_yield
    )

    # --------------------------------------------------------
    # Merge weather
    # --------------------------------------------------------

    final_df = apy.copy()

    final_df = merge_weather(
        final_df,
        weather
    )

    final_df = merge_weather_yield(
        final_df,
        weather_yield
    )

    # --------------------------------------------------------
    # Feature engineering
    # --------------------------------------------------------

    final_df = create_features(
        final_df
    )

    # --------------------------------------------------------
    # Missing values
    # --------------------------------------------------------

    final_df = handle_missing_values(
        final_df
    )

    # --------------------------------------------------------
    # Final cleaning
    # --------------------------------------------------------

    final_df = final_cleaning(
        final_df
    )

    # --------------------------------------------------------
    # Save
    # --------------------------------------------------------

    OUTPUT_DIR.mkdir(
        parents=True,
        exist_ok=True
    )

    final_df.to_csv(
        OUTPUT_FILE,
        index=False,
        encoding="utf-8-sig"
    )

    # --------------------------------------------------------
    # Report
    # --------------------------------------------------------

    print()
    print("=" * 70)
    print("DISTRICT ML DATASET CREATED")
    print("=" * 70)

    print()
    print(
        f"Output: {OUTPUT_FILE}"
    )

    print()
    print(
        f"Rows     : {len(final_df)}"
    )

    print(
        f"Columns  : {len(final_df.columns)}"
    )

    print(
        f"States   : {final_df['state'].nunique()}"
    )

    print(
        f"Districts: {final_df['district'].nunique()}"
    )

    print()
    print("FINAL COLUMNS:")

    for column in final_df.columns:

        print(
            f"  - {column}"
        )

    print()
    print("FIRST 5 ROWS:")

    print(
        final_df.head().to_string()
    )

    print()
    print("=" * 70)
    print("DISTRICT DATASET READY FOR ML")
    print("=" * 70)


# ============================================================
# RUN
# ============================================================

if __name__ == "__main__":

    main()