#!/bin/bash
# DevOps & SRE - Vercel OCI Image Swap
# v2.2.0-400K-CRUISE-CONTROL
# Atomic OCI image swap for zero-downtime deployment

set -euo pipefail

IMAGE_TAG=${1:-latest}
VERCEL_PROJECT_ID=${VERCEL_PROJECT_ID}
VERCEL_TOKEN=${VERCEL_TOKEN}

# Build OCI image
docker build -t fairtradeworker:$IMAGE_TAG -f Dockerfile.prod .

# Push to registry
docker tag fairtradeworker:$IMAGE_TAG registry.vercel.com/$VERCEL_PROJECT_ID:$IMAGE_TAG
docker push registry.vercel.com/$VERCEL_PROJECT_ID:$IMAGE_TAG

# Atomic swap using crane (Google's container registry tool)
crane copy \
  registry.vercel.com/$VERCEL_PROJECT_ID:$IMAGE_TAG \
  registry.vercel.com/$VERCEL_PROJECT_ID:production

# Update Vercel deployment alias
vercel alias set production registry.vercel.com/$VERCEL_PROJECT_ID:production \
  --token=$VERCEL_TOKEN \
  --yes

echo "Deployment complete: $IMAGE_TAG → production"
