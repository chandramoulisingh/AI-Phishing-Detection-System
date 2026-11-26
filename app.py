# AI-Based Phishing Website and URL Detection System
# Flask Backend with Machine Learning API

import os
import json
import joblib
import pandas as pd

from flask import Flask, render_template, request, jsonify
from urllib.parse import urlparse

from feature_extraction import extract_features


app = Flask(__name__)

# Project directory
BASE_DIR = os.path.dirname(os.path.abspath(__file__))

# Model paths
MODEL_PATH = os.path.join(
    BASE_DIR, "model", "phishguard_model.joblib"
)

METADATA_PATH = os.path.join(
    BASE_DIR, "model", "model_metadata.json"
)

# Load trained model and metadata
model = joblib.load(MODEL_PATH)

with open(METADATA_PATH, "r") as file:
    metadata = json.load(file)

FEATURE_NAMES = metadata["features"]


# Homepage
@app.route("/")
def home():
    return render_template("index.html")


# Phishing URL Scanner API
@app.route("/api/scan", methods=["POST"])
def scan_url():

    data = request.get_json(silent=True)

    if not data or "url" not in data:
        return jsonify({
            "error": "Please provide a URL to scan."
        }), 400

    url = data["url"]

    if not isinstance(url, str) or not url.strip():
        return jsonify({
            "error": "URL cannot be empty."
        }), 400

    url = url.strip()

    if len(url) > 2048:
        return jsonify({
            "error": "URL is too long."
        }), 400

    # Add scheme if missing
    if not urlparse(url).scheme:
        url = "http://" + url

    parsed_url = urlparse(url)

    # Validate URL format
    if parsed_url.scheme not in ("http", "https") or not parsed_url.hostname:
        return jsonify({
            "error": "Please enter a valid HTTP or HTTPS URL."
        }), 400

    try:
        # Extract features
        feature_values = extract_features(url)

        # Prepare model input
        input_data = pd.DataFrame(
            [feature_values],
            columns=FEATURE_NAMES
        )

        # Predict class
        prediction = int(model.predict(input_data)[0])

        # Obtain probabilities
        probabilities = model.predict_proba(input_data)[0]

        # Find phishing probability by class label
        phishing_index = list(model.classes_).index(0)
        phishing_probability = float(
            probabilities[phishing_index]
        )

        # Risk score: 0 to 100
        risk_score = round(
            phishing_probability * 100, 2
        )

        # Risk classification
        if risk_score >= 70:
            risk_level = "HIGH"
        elif risk_score >= 40:
            risk_level = "MEDIUM"
        else:
            risk_level = "LOW"

        # Prediction result
        result = (
            "PHISHING" if prediction == 0
            else "LEGITIMATE"
        )

        return jsonify({
            "success": True,
            "url": url,
            "prediction": result,
            "prediction_label": prediction,
            "phishing_probability": round(
                phishing_probability * 100, 2
            ),
            "risk_score": risk_score,
            "risk_level": risk_level,
            "model": metadata["model_name"]
        })

    except Exception as error:
        print("Scan Error:", error)

        return jsonify({
            "error": "An error occurred while scanning the URL."
        }), 500


if __name__ == "__main__":

    port = int(os.environ.get("PORT", 5001))

    app.run(
        debug=True,
        host="127.0.0.1",
        port=port
    )