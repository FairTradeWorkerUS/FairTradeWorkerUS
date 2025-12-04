# Download U.S. Counties FIPS Data

## Quick Download Options

### Option 1: GitHub (Fastest - Pre-formatted)

1. **Download from GitHub:**
   ```
   https://raw.githubusercontent.com/plotly/datasets/master/geojson-counties-fips.json
   ```
   Or search: "us counties fips codes csv github"

2. **Popular Datasets:**
   - https://github.com/plotly/datasets (JSON format)
   - https://github.com/jakevdp/data-USstates (CSV format)
   - https://www.kaggle.com/datasets/finnegannguyen/us-counties-population (Kaggle)

### Option 2: Census Bureau (Official)

1. **Go to Census Bureau:**
   - https://www.census.gov/data/datasets/time-series/demo/popest/2020s-counties.html
   - Download: `CO-EST2022-ALLDATA.csv` (or latest)

2. **Extract Required Columns:**
   - GEOID (5-digit FIPS code)
   - NAME (county name)
   - STNAME (state name - convert to 2-letter code)
   - POPESTIMATE2022 (population estimate)

3. **Save as:** `data/us-counties-census-data.csv`

### Option 3: Simple CSV Template

Use the generated template and fill manually (time-consuming):
- File: `data/us-counties-template.csv`
- Add all 3,144 counties

## Format Required

Your CSV should have these columns:
```csv
fips,county_name,state,population
01001,Autauga,AL,58805
01003,Baldwin,AL,231767
```

## Generate SQL

Once you have the CSV:
```bash
python scripts/generate_county_fips_data.py
```

This creates: `supabase/migrations/20250103000003_load_all_counties.sql`

## Load into Supabase

Copy the generated SQL file into Supabase SQL Editor and run it.

