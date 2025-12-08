#!/bin/bash
# Generate 194 saga files from YAML definitions
# v2.2.0-400K-CRUISE-CONTROL

set -euo pipefail

SAGAS_DIR="src/enterprise/crm/sagas/generated"
DEFINITIONS_DIR="src/enterprise/crm/sagas/definitions"

mkdir -p "$SAGAS_DIR"

# Example: Generate all sagas from YAML files
for yaml_file in "$DEFINITIONS_DIR"/*.yaml; do
  if [ -f "$yaml_file" ]; then
    saga_name=$(basename "$yaml_file" .yaml)
    # Use Node.js to generate TypeScript from YAML
    node scripts/saga-generator.js "$yaml_file" > "$SAGAS_DIR/${saga_name}-saga.ts"
  fi
done

echo "Generated sagas in $SAGAS_DIR"
