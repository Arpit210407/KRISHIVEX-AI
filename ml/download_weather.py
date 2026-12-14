import requests
import pandas as pd

from pathlib import Path


# ============================================================
# KRISHIVEX AI - FREE NASA POWER WEATHER DATA
# ============================================================

BASE_DIR = Path(__file__).resolve().parent

OUTPUT_FILE = (
    BASE_DIR
    / "datasets"
    / "india_weather_1981_2024.csv"
)


# ============================================================
# INDIA REFERENCE LOCATION
# ============================================================

# Approximate geographical center of India.
#
# IMPORTANT:
# This is a reference point and NOT an average of
# the complete country.

LATITUDE = 20.5937
LONGITUDE = 78.9629


START_YEAR = 1981
END_YEAR = 2024


# ============================================================
# NASA POWER API
# ============================================================

API_URL = (
    "https://power.larc.nasa.gov/api/temporal/monthly/point"
)


PARAMETERS = [
    "T2M",
    "PRECTOTCORR",
    "RH2M"
]


print("=" * 70)
print("KRISHIVEX AI - FREE WEATHER DATA DOWNLOAD")
print("=" * 70)


print("\nData source:")
print("NASA POWER")


print("\nReference location:")
print(
    f"Latitude : {LATITUDE}"
)

print(
    f"Longitude: {LONGITUDE}"
)


print("\nPeriod:")
print(
    f"{START_YEAR} - {END_YEAR}"
)


print("\nWeather parameters:")
print("1. Temperature")
print("2. Precipitation")
print("3. Relative Humidity")


# ============================================================
# API REQUEST
# ============================================================

params = {
    "parameters": ",".join(PARAMETERS),
    "community": "AG",
    "longitude": LONGITUDE,
    "latitude": LATITUDE,
    "start": START_YEAR,
    "end": END_YEAR,
    "format": "JSON"
}


print("\nRequesting free data from NASA POWER...")


try:

    response = requests.get(
        API_URL,
        params=params,
        timeout=120
    )

    response.raise_for_status()

except requests.RequestException as error:

    print("\nERROR: Weather data request failed.")

    print(error)

    raise SystemExit


# ============================================================
# READ RESPONSE
# ============================================================

data = response.json()


if "properties" not in data:

    print("\nERROR: Unexpected API response.")

    raise SystemExit


parameter_data = (
    data["properties"]["parameter"]
)


# ============================================================
# CONVERT RESPONSE TO TABLE
# ============================================================

records = []


for parameter_name, values in parameter_data.items():

    for period, value in values.items():

        records.append(
            {
                "period": period,
                "parameter": parameter_name,
                "value": value
            }
        )


weather_long = pd.DataFrame(
    records
)


# ============================================================
# PIVOT
# ============================================================

weather = (
    weather_long
    .pivot(
        index="period",
        columns="parameter",
        values="value"
    )
    .reset_index()
)


# ============================================================
# YEAR AND MONTH
# ============================================================

weather["year"] = (
    weather["period"]
    .astype(str)
    .str[:4]
    .astype(int)
)


weather["month"] = (
    weather["period"]
    .astype(str)
    .str[4:6]
    .astype(int)
)


# ============================================================
# RENAME COLUMNS
# ============================================================

weather = weather.rename(
    columns={
        "T2M": "temperature_c",
        "PRECTOTCORR": "precipitation_mm",
        "RH2M": "humidity_percent"
    }
)


# ============================================================
# SORT
# ============================================================

weather = weather.sort_values(
    ["year", "month"]
).reset_index(
    drop=True
)


# ============================================================
# CHECK DATA
# ============================================================

print("\nWeather data downloaded successfully.")

print(
    "\nRows:",
    len(weather)
)

print(
    "Columns:",
    weather.columns.tolist()
)


print(
    "\nYear range:",
    weather["year"].min(),
    "-",
    weather["year"].max()
)


print("\nMissing values:")

print(
    weather.isnull().sum()
)


print("\nFirst 10 records:")

print(
    weather.head(10)
)


# ============================================================
# SAVE
# ============================================================

weather.to_csv(
    OUTPUT_FILE,
    index=False
)


print("\n" + "=" * 70)

print(
    "WEATHER DATA DOWNLOAD COMPLETED"
)

print("=" * 70)

print("\nSaved file:")

print(OUTPUT_FILE)

print("\nThis dataset was downloaded from the")
print("public NASA POWER data service.")

print("=" * 70)