# AI-Based Phishing Website and URL Detection System
# Machine Learning Model Training & Evaluation
import joblib
import json
import pandas as pd
import time

from sklearn.model_selection import train_test_split
from sklearn.tree import DecisionTreeClassifier
from sklearn.ensemble import RandomForestClassifier, GradientBoostingClassifier
from sklearn.metrics import (
    accuracy_score,
    precision_score,
    recall_score,
    f1_score,
    confusion_matrix
)

# Load cleaned dataset
df = pd.read_csv("dataset/cleaned_url_features.csv")

# Separate features and target
X = df.drop(columns=["URL", "ClassLabel"])
y = df["ClassLabel"]

# Split dataset: 80% training, 20% testing
X_train, X_test, y_train, y_test = train_test_split(
    X,
    y,
    test_size=0.20,
    random_state=42,
    stratify=y
)

print("Training Samples:", len(X_train))
print("Testing Samples:", len(X_test))
print("Number of Features:", X.shape[1])

# Define models
models = {
    "Decision Tree": DecisionTreeClassifier(
        max_depth=20,
        class_weight="balanced",
        random_state=42
    ),

    "Random Forest": RandomForestClassifier(
        n_estimators=200,
        max_depth=20,
        class_weight="balanced",
        random_state=42,
        n_jobs=-1
    ),

    "Gradient Boosting": GradientBoostingClassifier(
        n_estimators=100,
        max_depth=3,
        learning_rate=0.1,
        random_state=42
    )
}

# Store results
results = []

# Train and evaluate each model
for name, model in models.items():

    print("\n" + "=" * 50)
    print("Training:", name)

    start_time = time.time()

    model.fit(X_train, y_train)

    training_time = time.time() - start_time

    # Predictions
    y_pred = model.predict(X_test)

    # Overall accuracy
    accuracy = accuracy_score(y_test, y_pred)

    # Metrics specifically for phishing class (Label 0)
    phishing_precision = precision_score(
        y_test, y_pred, pos_label=0
    )

    phishing_recall = recall_score(
        y_test, y_pred, pos_label=0
    )

    phishing_f1 = f1_score(
        y_test, y_pred, pos_label=0
    )

    # Confusion matrix: rows = actual, columns = predicted
    cm = confusion_matrix(y_test, y_pred, labels=[0, 1])

    results.append({
        "Model": name,
        "Accuracy": accuracy,
        "Phishing Precision": phishing_precision,
        "Phishing Recall": phishing_recall,
        "Phishing F1": phishing_f1,
        "Training Time (sec)": training_time
    })

    print(f"Accuracy: {accuracy:.4f}")
    print(f"Phishing Precision: {phishing_precision:.4f}")
    print(f"Phishing Recall: {phishing_recall:.4f}")
    print(f"Phishing F1-Score: {phishing_f1:.4f}")
    print(f"Training Time: {training_time:.2f} seconds")

    print("\nConfusion Matrix:")
    print(cm)

    print("\nConfusion Matrix Interpretation:")
    print("Rows: Actual [Phishing (0), Legitimate (1)]")
    print("Columns: Predicted [Phishing (0), Legitimate (1)]")

# Compare models
results_df = pd.DataFrame(results)

print("\n\n" + "=" * 70)
print("FINAL MODEL COMPARISON")
print("=" * 70)

print(
    results_df.sort_values(
        by="Phishing F1",
        ascending=False
    ).to_string(index=False)
)

# Save comparison results
results_df.to_csv(
    "model/model_comparison.csv",
    index=False
)

print("\nModel comparison saved to model/model_comparison.csv")
# Save the best performing model

best_model_name = results_df.sort_values(
    by="Phishing F1",
    ascending=False
).iloc[0]["Model"]

best_model = models[best_model_name]

# Save trained model
joblib.dump(
    best_model,
    "model/phishguard_model.joblib"
)

# Save model metadata
metadata = {
    "model_name": best_model_name,
    "features": X.columns.tolist(),
    "class_mapping": {
        "0": "Phishing",
        "1": "Legitimate"
    },
    "accuracy": float(
        results_df.loc[
            results_df["Model"] == best_model_name,
            "Accuracy"
        ].iloc[0]
    )
}

with open("model/model_metadata.json", "w") as file:
    json.dump(metadata, file, indent=4)

print("\n" + "=" * 50)
print("BEST MODEL SAVED SUCCESSFULLY")
print("=" * 50)
print("Selected Model:", best_model_name)
print("Saved File: model/phishguard_model.joblib")
print("Metadata: model/model_metadata.json")