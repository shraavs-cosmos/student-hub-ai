"""
scripts/preview_dataset.py
Quick CSV preview using pandas.
Usage: python scripts/preview_dataset.py [path/to/file.csv]
"""
import pandas as pd
import sys
import os

csv_file = sys.argv[1] if len(sys.argv) > 1 else "data/Placement_Data_Full_Class.csv"

if not os.path.exists(csv_file):
    print(f"File not found: {csv_file}")
    print("Run download-dataset.sh first to fetch the data.")
    sys.exit(1)

df = pd.read_csv(csv_file)
df.columns = [c.strip().lower().replace(" ", "_") for c in df.columns]

print(f"\n{'='*50}")
print(f"File   : {csv_file}")
print(f"Shape  : {df.shape[0]} rows × {df.shape[1]} columns")
print(f"{'='*50}")
print(f"\nColumns:\n  {list(df.columns)}")
print(f"\nData Types:\n{df.dtypes.to_string()}")
print(f"\nNull Counts:\n{df.isnull().sum().to_string()}")
print(f"\nFirst 5 rows:\n{df.head(5).to_string()}")
print(f"\nBasic Stats:\n{df.describe().to_string()}")
