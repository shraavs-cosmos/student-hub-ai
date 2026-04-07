#!/usr/bin/env bash
# scripts/download-dataset.sh
# Usage: ./scripts/download-dataset.sh <owner/dataset-slug>
# Example: ./scripts/download-dataset.sh benroshan/factors-affecting-campus-placement

set -e

DATASET="${1:-benroshan/factors-affecting-campus-placement}"
DATA_DIR="./data"

mkdir -p "$DATA_DIR"

echo "Downloading: $DATASET → $DATA_DIR"
kaggle datasets download -d "$DATASET" -p "$DATA_DIR" --unzip

echo "Done. Files in $DATA_DIR:"
ls -lh "$DATA_DIR"
