# AI-Based Phishing Website and URL Detection System
# URL Feature Extraction

import re
import math
import ipaddress
from urllib.parse import urlparse, parse_qsl


POPULAR_TLDS = {
    "com", "org", "net", "edu", "gov", "in",
    "uk", "us", "au", "ca", "de", "jp", "co",
    "io", "info", "biz"
}

SUSPICIOUS_EXTENSIONS = {
    ".exe", ".zip", ".rar", ".7z", ".apk",
    ".php", ".js", ".scr", ".bat", ".cmd",
    ".msi", ".jar"
}


FEATURE_NAMES = [
    "url_length",
    "has_ip_address",
    "dot_count",
    "https_flag",
    "url_entropy",
    "token_count",
    "subdomain_count",
    "query_param_count",
    "tld_length",
    "path_length",
    "has_hyphen_in_domain",
    "number_of_digits",
    "tld_popularity",
    "suspicious_file_extension",
    "domain_name_length",
    "percentage_numeric_chars"
]


def calculate_entropy(text):
    if not text:
        return 0.0

    probabilities = [
        text.count(char) / len(text)
        for char in set(text)
    ]

    return -sum(
        p * math.log2(p)
        for p in probabilities
    )


def extract_features(url):

    url = url.strip()

    # Add a scheme if missing so the URL can be parsed
    if not re.match(r"^[a-zA-Z][a-zA-Z0-9+.-]*://", url):
        url = "http://" + url

    parsed = urlparse(url)

    hostname = (parsed.hostname or "").lower()
    path = parsed.path or ""

    # Basic hostname parts
    host_parts = hostname.split(".") if hostname else []

    # IP address detection
    try:
        ipaddress.ip_address(hostname)
        has_ip_address = 1
    except ValueError:
        has_ip_address = 0

    # TLD and domain name
    tld = host_parts[-1] if len(host_parts) >= 2 else ""

    # Approximate registered domain label
    domain_label = (
        host_parts[-2]
        if len(host_parts) >= 2
        else hostname
    )

    # Approximate subdomain count
    subdomain_count = max(len(host_parts) - 2, 0)

    # Query parameter count
    query_param_count = len(parse_qsl(parsed.query, keep_blank_values=True))

    # Token count
    tokens = re.findall(r"[a-zA-Z0-9]+", url)
    token_count = len(tokens)

    # Numeric character percentage
    digit_count = sum(char.isdigit() for char in url)

    percentage_numeric_chars = (
        (digit_count / len(url)) * 100
        if url else 0
    )

    # Suspicious file extension
    suspicious_file_extension = int(
        any(path.lower().endswith(ext)
            for ext in SUSPICIOUS_EXTENSIONS)
    )

    features = {
        "url_length": len(url),
        "has_ip_address": has_ip_address,
        "dot_count": url.count("."),
        "https_flag": int(parsed.scheme.lower() == "https"),
        "url_entropy": calculate_entropy(url),
        "token_count": token_count,
        "subdomain_count": subdomain_count,
        "query_param_count": query_param_count,
        "tld_length": len(tld),
        "path_length": len(path),
        "has_hyphen_in_domain": int("-" in hostname),
        "number_of_digits": digit_count,
        "tld_popularity": int(tld in POPULAR_TLDS),
        "suspicious_file_extension": suspicious_file_extension,
        "domain_name_length": len(domain_label),
        "percentage_numeric_chars": percentage_numeric_chars
    }

    # Ensure the feature order matches the trained model
    return [features[name] for name in FEATURE_NAMES]