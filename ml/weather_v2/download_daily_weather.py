import requests
import pandas as pd

from pathlib import Path


# ============================================================
# KRISHIVEX AI - WEATHER MODEL V2
# NASA POWER DAILY WEATHER DOWNLOAD
# ============================================================

BASE_DIR = Path(__file__).resolve().parent.parent

OUTPUT_FILE = (
    BASE_DIR
    / "datasets"
    / "nasa_power_daily_1981_2024.csv"
)


# ============================================================
# INDIA REFERENCE LOCATION
# ============================================================

LATITUDE = 20.5937
LONGITUDE = 78.9629

START_DATE = "19810101"
END_DATE = "20241231"


# ============================================================
# NASA POWER DAILY API
# ============================================================

API_URL = (
    "https://power.larc.nasa.gov/api/temporal/daily/point"
)


PARAMETERS = [
    "T2M",
    "T2M_MAX",
    "T2M_MIN",
    "RH2M",
    "PRECTOTCORR",
    "ALLSKY_SFC_SW_DWN"
]


# ============================================================
# DISPLAY HEADER
# ============================================================

print("=" * 75)
print("KRISHIVEX AI - WEATHER MODEL V2")
print("NASA POWER DAILY WEATHER DOWNLOAD")
print("=" * 75)

print("\nData source:")
print("NASA POWER Daily API")

print("\nLocation:")
print(f"Latitude : {LATITUDE}")
print(f"Longitude: {LONGITUDE}")

print("\nPeriod:")
print("1981-01-01 to 2024-12-31")

print("\nParameters:")

for parameter in PARAMETERS:
    print("-", parameter)


# ============================================================
# API REQUEST PARAMETERS
# ============================================================

params = {
    "parameters": ",".join(PARAMETERS),
    "community": "AG",
    "longitude": LONGITUDE,
    "latitude": LATITUDE,
    "start": START_DATE,
    "end": END_DATE,
    "format": "JSON",
    "time-standard": "LST"
}


# ============================================================
# DOWNLOAD DATA
# ============================================================

print("\nRequesting daily weather data...")

try:

    response = requests.get(
        API_URL,
        params=params,
        timeout=180
    )

    response.raise_for_status()

except requests.RequestException as error:

    print("\nERROR: NASA POWER request failed.")
    print(error)

    raise SystemExit


print("Response received.")


# ============================================================
# PARSE RESPONSE
# ============================================================

try:

    data = response.json()

except ValueError:

    print("\nERROR: NASA POWER returned invalid JSON.")

    raise SystemExit


if "properties" not in data:

    print("\nERROR: Unexpected NASA POWER response.")

    print(data)

    raise SystemExit


if "parameter" not in data["properties"]:

    print("\nERROR: Weather parameters not found.")

    raise SystemExit


parameter_data = (
    data["properties"]["parameter"]
)


# ============================================================
# CHECK PARAMETERS
# ============================================================

print("\nChecking downloaded parameters...")

for parameter in PARAMETERS:

    if parameter not in parameter_data:

        print(
            f"ERROR: Parameter {parameter} "
            f"was not returned by NASA POWER."
        )

        raise SystemExit

print("All requested parameters received.")


# ============================================================
# BUILD DATAFRAME
# ============================================================

records = []


dates = sorted(
    parameter_data[
        PARAMETERS[0]
    ].keys()
)


for date in dates:

    record = {
        "date": date
    }

    for parameter in PARAMETERS:

        record[parameter] = (
            parameter_data[
                parameter
            ].get(date)
        )

    records.append(record)


weather = pd.DataFrame(records)


# ============================================================
# DATE FEATURES
# ============================================================

weather["date"] = pd.to_datetime(
    weather["date"],
    format="%Y%m%d",
    errors="coerce"
)


if weather["date"].isna().any():

    print("\nERROR: Invalid dates found.")

    raise SystemExit


weather["year"] = (
    weather["date"].dt.year
)

weather["month"] = (
    weather["date"].dt.month
)

weather["day"] = (
    weather["date"].dt.day
)


# ============================================================
# RENAME NASA PARAMETERS
# ============================================================

weather = weather.rename(
    columns={

        "T2M":
            "temperature_c",

        "T2M_MAX":
            "temperature_max_c",

        "T2M_MIN":
            "temperature_min_c",

        "RH2M":
            "humidity_percent",

        "PRECTOTCORR":
            "precipitation_mm",

        "ALLSKY_SFC_SW_DWN":
            "solar_radiation_kwh_m2_day"
    }
)


# ============================================================
# NUMERIC WEATHER COLUMNS
# ============================================================

numeric_columns = [

    "temperature_c",

    "temperature_max_c",

    "temperature_min_c",

    "humidity_percent",

    "precipitation_mm",

    "solar_radiation_kwh_m2_day"
]


# ============================================================
# CONVERT TO NUMERIC
# ============================================================

print("\nConverting weather values to numeric...")

for column in numeric_columns:

    weather[column] = pd.to_numeric(
        weather[column],
        errors="coerce"
    )


# ============================================================
# NASA POWER INVALID VALUE CLEANING
# ============================================================

print("\nChecking NASA POWER sentinel values...")

invalid_counts = {}


for column in numeric_columns:

    invalid_count = (
        weather[column] == -999
    ).sum()

    invalid_counts[column] = int(
        invalid_count
    )

    if invalid_count > 0:

        weather.loc[
            weather[column] == -999,
            column
        ] = float("nan")


print("\nNASA POWER -999 values found:")

for column, count in invalid_counts.items():

    print(
        f"{column}: {count}"
    )


# ============================================================
# FORCE FLOAT DTYPE
# ============================================================

for column in numeric_columns:

    weather[column] = pd.to_numeric(
        weather[column],
        errors="coerce"
    ).astype(float)


# ============================================================
# MISSING VALUE CHECK
# ============================================================

print("\nMissing values BEFORE interpolation:")

print(
    weather[
        numeric_columns
    ].isna().sum()
)


# ============================================================
# INTERPOLATION
# ============================================================

print("\nCleaning missing weather observations...")


weather[numeric_columns] = (
    weather[numeric_columns]
    .interpolate(
        method="linear",
        limit_direction="both"
    )
)


# ============================================================
# FINAL MISSING VALUE CHECK
# ============================================================

print("\nMissing values AFTER interpolation:")

remaining_missing = (
    weather[
        numeric_columns
    ].isna().sum()
)

print(
    remaining_missing
)


if remaining_missing.sum() > 0:

    print(
        "\nERROR: Some weather values "
        "are still missing."
    )

    raise SystemExit


# ============================================================
# FINAL -999 CHECK
# ============================================================

print("\nChecking remaining -999 values:")

remaining_invalid = 0


for column in numeric_columns:

    count_invalid = (
        weather[column] == -999
    ).sum()

    remaining_invalid += (
        count_invalid
    )

    print(
        f"{column}: {count_invalid}"
    )


if remaining_invalid > 0:

    print(
        "\nERROR: -999 values still exist."
    )

    raise SystemExit


# ============================================================
# BASIC DATA VALIDATION
# ============================================================

print("\n" + "=" * 75)
print("WEATHER DATA VALIDATION")
print("=" * 75)


print("\nRows:")
print(len(weather))


print("\nColumns:")
print(len(weather.columns))


print("\nDate range:")

print(
    weather["date"].min(),
    "to",
    weather["date"].max()
)


print("\nData types:")

print(
    weather.dtypes
)


# ============================================================
# WEATHER RANGE VALIDATION
# ============================================================

print("\nWeather range checks:")


# Temperature

temperature_min = (
    weather["temperature_c"].min()
)

temperature_max = (
    weather["temperature_c"].max()
)

print(
    f"Temperature: "
    f"{temperature_min:.2f}°C "
    f"to "
    f"{temperature_max:.2f}°C"
)


# Humidity

humidity_min = (
    weather["humidity_percent"].min()
)

humidity_max = (
    weather["humidity_percent"].max()
)

print(
    f"Humidity: "
    f"{humidity_min:.2f}% "
    f"to "
    f"{humidity_max:.2f}%"
)


# Rainfall

rainfall_min = (
    weather["precipitation_mm"].min()
)

rainfall_max = (
    weather["precipitation_mm"].max()
)

print(
    f"Precipitation: "
    f"{rainfall_min:.2f} "
    f"to "
    f"{rainfall_max:.2f} mm"
)


# Solar radiation

solar_min = (
    weather[
        "solar_radiation_kwh_m2_day"
    ].min()
)

solar_max = (
    weather[
        "solar_radiation_kwh_m2_day"
    ].max()
)

print(
    f"Solar radiation: "
    f"{solar_min:.2f} "
    f"to "
    f"{solar_max:.2f}"
)


# ============================================================
# STATISTICS
# ============================================================

print("\nWeather statistics:")

print(
    weather[
        numeric_columns
    ].describe()
)


# ============================================================
# DUPLICATE CHECK
# ============================================================

print("\nDuplicate dates:")

duplicate_dates = (
    weather["date"].duplicated().sum()
)

print(
    duplicate_dates
)


if duplicate_dates > 0:

    print(
        "\nERROR: Duplicate dates found."
    )

    raise SystemExit


# ============================================================
# EXPECTED DAILY RECORD COUNT
# ============================================================

expected_days = (
    weather["date"].max()
    - weather["date"].min()
).days + 1


actual_days = len(weather)


print("\nExpected daily records:")
print(expected_days)

print("\nActual daily records:")
print(actual_days)


if actual_days != expected_days:

    print(
        "\nWARNING: Some calendar dates "
        "may be missing."
    )

else:

    print(
        "\nDaily date coverage: COMPLETE"
    )


# ============================================================
# FINAL DATASET CHECK
# ============================================================

print("\nFinal missing values:")

print(
    weather.isna().sum()
)


# ============================================================
# SAVE DATASET
# ============================================================

weather.to_csv(
    OUTPUT_FILE,
    index=False
)


# ============================================================
# FINAL OUTPUT
# ============================================================

print("\n" + "=" * 75)

print(
    "NASA POWER DAILY DATA DOWNLOAD "
    "COMPLETED SUCCESSFULLY"
)

print("=" * 75)

print("\nSaved file:")

print(
    OUTPUT_FILE
)

print("\nTotal daily records:")

print(
    len(weather)
)

print("\nYear range:")

print(
    weather["year"].min(),
    "to",
    weather["year"].max()
)

print("\nFinal columns:")

print(
    weather.columns.tolist()
)

print("\n" + "=" * 75)