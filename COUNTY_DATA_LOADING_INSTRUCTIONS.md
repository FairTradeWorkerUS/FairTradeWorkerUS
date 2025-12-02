# How to Load All 3,144 U.S. Counties

## Where to Add County Data

**File:** `data/us-counties-data.sql`

This file contains the template and instructions for loading all U.S. counties.

## Data Format

Each county needs to be inserted in this format:

```sql
INSERT INTO territories (id, fips, county_name, state, population, rurality, priority_status, owner_id, claimed_at, subscription_active, created_at, updated_at)
VALUES
  (gen_random_uuid(), '01001', 'Autauga', 'AL', 58805, 'small', 'available', NULL, NULL, FALSE, NOW(), NOW()),
  (gen_random_uuid(), '01003', 'Baldwin', 'AL', 231767, 'medium', 'available', NULL, NULL, FALSE, NOW(), NOW()),
  -- ... continue for all 3,144 counties
ON CONFLICT (fips) DO NOTHING;
```

## Required Fields

- **fips**: 5-digit FIPS code (e.g., '01001')
- **county_name**: County name (e.g., 'Autauga')
- **state**: 2-letter state code (e.g., 'AL')
- **population**: 2022 Census estimate (integer)
- **rurality**: One of:
  - `'rural'` - Population < 50,000
  - `'small'` - Population 50,000 - 150,000
  - `'medium'` - Population 150,000 - 500,000
  - `'metro'` - Population > 500,000

## Data Sources

1. **Census Bureau Population Data:**
   - https://www.census.gov/data/datasets/time-series/demo/popest/2020s-counties.html
   - Download the CSV file with 2022 estimates

2. **FIPS Codes:**
   - https://www.census.gov/geographies/reference-files.html
   - Look for "County FIPS Codes" or use the Census API

3. **NCHS Urban-Rural Classification:**
   - https://www.cdc.gov/nchs/data_access/urban_rural.htm
   - Use this to determine rurality classification

## Quick Steps

1. **Get the data:**
   - Download county population data from Census Bureau
   - Get FIPS codes (usually included in Census data)
   - Determine rurality based on population

2. **Convert to SQL:**
   - Use Excel/Google Sheets to format the data
   - Create a formula to generate INSERT statements
   - Or use a script (Python, Node.js) to convert CSV to SQL

3. **Paste into file:**
   - Open `data/us-counties-data.sql`
   - Replace the placeholder comment with your INSERT statements
   - Save the file

4. **Run the migration:**
   ```bash
   psql -h [your-host] -U [your-user] -d [your-database] -f data/us-counties-data.sql
   ```

## Example Conversion Script (Node.js)

```javascript
const fs = require('fs');
const csv = require('csv-parser');

const counties = [];
fs.createReadStream('counties.csv')
  .pipe(csv())
  .on('data', (row) => {
    const pop = parseInt(row.population);
    let rurality = 'metro';
    if (pop < 50000) rurality = 'rural';
    else if (pop < 150000) rurality = 'small';
    else if (pop < 500000) rurality = 'medium';
    
    counties.push({
      fips: row.fips.padStart(5, '0'),
      name: row.county_name,
      state: row.state,
      population: pop,
      rurality: rurality
    });
  })
  .on('end', () => {
    const sql = counties.map(c => 
      `(gen_random_uuid(), '${c.fips}', '${c.name}', '${c.state}', ${c.population}, '${c.rurality}', 'available', NULL, NULL, FALSE, NOW(), NOW())`
    ).join(',\n  ');
    
    const insert = `INSERT INTO territories (id, fips, county_name, state, population, rurality, priority_status, owner_id, claimed_at, subscription_active, created_at, updated_at)\nVALUES\n  ${sql}\nON CONFLICT (fips) DO NOTHING;`;
    
    fs.writeFileSync('us-counties-data.sql', insert);
  });
```

## After Loading

Once all counties are loaded, the TerritoryPage will automatically display them. The system will:
- Show all 3,144 counties on the map
- Allow filtering by state and rurality
- Calculate pricing automatically based on rurality
- Track claims in real-time

