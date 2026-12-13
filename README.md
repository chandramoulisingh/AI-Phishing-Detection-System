# PHISHGUARD
### AI-Based Phishing Website and URL Detection System

PhishGuard is an AI-based web application that detects phishing and legitimate URLs using machine learning. It analyzes URL features and provides prediction results along with risk assessments.

**Live Demo:** https://phishguard-rosy-zeta.vercel.app

## Features
- AI-based phishing URL detection.
- URL feature extraction and analysis.
- Classification of legitimate and phishing URLs.
- Risk-level assessment.
- Interactive web interface.

## Tech Stack
- **Frontend:** HTML, CSS, JavaScript
- **Backend:** Python, Flask
- **Machine Learning:** Scikit-learn
- **Data Processing:** Pandas, NumPy
- **Model Serialization:** Joblib
- **Deployment:** Vercel

## How It Works
1. User enters a URL.
2. The system extracts relevant URL features.
3. Features are passed to the trained Random Forest model.
4. The model classifies the URL as legitimate or phishing.
5. The result and risk assessment are displayed.

## Deployment
PhishGuard is deployed on Vercel and is accessible online.

**Live Website:** https://phishguard-rosy-zeta.vercel.app
