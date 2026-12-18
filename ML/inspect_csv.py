
import pandas as pd
import os

CSV_PATH = "dataset/fer2013/fer2013.csv"

df = pd.read_csv(CSV_PATH)

print("\n========== CSV INFORMATION ==========")

print("\nColumn names:")
print(df.columns.tolist())

print("\nDataset shape:")
print(df.shape)

print("\nFirst 5 rows:")
print(df.head())

# Check emotion distribution
if "emotion" in df.columns:
    print("\nEmotion distribution:")
    print(df["emotion"].value_counts().sort_index())

# Check original train/test split
if "Usage" in df.columns:
    print("\nDataset split distribution:")
    print(df["Usage"].value_counts())

# Check image dimensions
if "pixels" in df.columns:
    first_image = df["pixels"].iloc[0]
    print("\nNumber of pixel values in first image:")
    print(len(str(first_image).split()))

print("\n========== INSPECTION COMPLETE ==========")
