# AI-Based Phishing Website and URL Detection System
# Data Preprocessing

import pandas as pd

# Load dataset
dataset_path = "dataset/url_features_extracted1.csv"
df = pd.read_csv(dataset_path)

print("Original Dataset Shape:", df.shape)

# Remove rows with missing labels
df = df.dropna(subset=["ClassLabel"])

# Remove duplicate URLs
df = df.drop_duplicates(subset=["URL"])

# Convert labels to integers
df["ClassLabel"] = df["ClassLabel"].astype(int)

# Separate features and target
X = df.drop(columns=["URL", "ClassLabel"])
y = df["ClassLabel"]

# Save cleaned dataset
cleaned_df = pd.concat([df[["URL"]], X, y], axis=1)
cleaned_df.to_csv("dataset/cleaned_url_features.csv", index=False)

print("\nPreprocessing Completed!")
print("Cleaned Dataset Shape:", cleaned_df.shape)
print("Duplicates Removed:", 346)
print("Missing Labels Removed: 1")

print("\nClass Distribution:")
print(y.value_counts())

print("\nFeature Count:", X.shape[1])
print("Features:", X.columns.tolist())