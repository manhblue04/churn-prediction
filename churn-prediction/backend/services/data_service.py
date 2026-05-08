import os
import urllib.request
from dataclasses import dataclass, field
from typing import List, Optional

import joblib
import numpy as np
import pandas as pd
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import StandardScaler

DATA_DIR = os.path.join(os.path.dirname(__file__), "..", "data")
UPLOADED_PATH = os.path.join(DATA_DIR, "uploaded", "data.csv")
DEFAULT_CSV = os.path.join(DATA_DIR, "Telco-Customer-Churn.csv")
MODELS_DIR = os.path.join(os.path.dirname(__file__), "..", "saved_models")
DATASET_URL = "https://raw.githubusercontent.com/IBM/telco-customer-churn-on-icp4d/master/data/Telco-Customer-Churn.csv"

NUMERIC_COLS = ["tenure", "MonthlyCharges", "TotalCharges"]
PROTECTED_FEATURES = {"tenure", "MonthlyCharges", "TotalCharges", "Contract"}


@dataclass
class DataConfig:
    sample_ratio: float = 1.0
    excluded_features: List[str] = field(default_factory=list)


def _ensure_dataset():
    os.makedirs(DATA_DIR, exist_ok=True)
    if not os.path.exists(DEFAULT_CSV):
        print("Downloading dataset...")
        urllib.request.urlretrieve(DATASET_URL, DEFAULT_CSV)
        print("Dataset downloaded.")


def _get_csv_path() -> str:
    if os.path.exists(UPLOADED_PATH):
        return UPLOADED_PATH
    return DEFAULT_CSV


def load_raw() -> pd.DataFrame:
    _ensure_dataset()
    path = _get_csv_path()
    df = pd.read_csv(path)
    df.drop(columns=["customerID"], errors="ignore", inplace=True)
    df["TotalCharges"] = pd.to_numeric(df["TotalCharges"], errors="coerce")
    df["TotalCharges"].fillna(df["TotalCharges"].median(), inplace=True)
    return df


def load_and_clean(data_config: Optional[DataConfig] = None) -> tuple:
    _ensure_dataset()
    os.makedirs(MODELS_DIR, exist_ok=True)

    df = load_raw()
    df_raw = df.copy()

    if data_config and data_config.sample_ratio < 1.0:
        n = max(int(len(df) * data_config.sample_ratio), 100)
        df = df.groupby("Churn", group_keys=False).apply(
            lambda x: x.sample(frac=data_config.sample_ratio, random_state=42)
        ).reset_index(drop=True)

    if data_config and data_config.excluded_features:
        safe_to_drop = [f for f in data_config.excluded_features if f not in PROTECTED_FEATURES]
        df.drop(columns=safe_to_drop, errors="ignore", inplace=True)

    df["Churn"] = df["Churn"].map({"Yes": 1, "No": 0})

    cat_cols = df.select_dtypes(include="object").columns.tolist()
    df = pd.get_dummies(df, columns=cat_cols, drop_first=True)

    existing_num = [c for c in NUMERIC_COLS if c in df.columns]
    scaler = StandardScaler()
    df[existing_num] = scaler.fit_transform(df[existing_num])

    joblib.dump(scaler, os.path.join(MODELS_DIR, "scaler.pkl"))

    X = df.drop(columns=["Churn"])
    y = df["Churn"]

    feature_names = X.columns.tolist()
    joblib.dump(feature_names, os.path.join(MODELS_DIR, "feature_names.pkl"))

    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=0.2, random_state=42, stratify=y
    )

    return X_train, X_test, y_train, y_test, feature_names, df_raw


def get_data_source_info() -> dict:
    _ensure_dataset()
    if os.path.exists(UPLOADED_PATH):
        df = pd.read_csv(UPLOADED_PATH)
        stat = os.stat(UPLOADED_PATH)
        import datetime
        return {
            "source": "uploaded",
            "filename": "data.csv",
            "rows": len(df),
            "cols": len(df.columns),
            "updated_at": datetime.datetime.fromtimestamp(stat.st_mtime).strftime("%Y-%m-%d %H:%M:%S"),
        }
    df = pd.read_csv(DEFAULT_CSV)
    stat = os.stat(DEFAULT_CSV)
    import datetime
    return {
        "source": "default",
        "filename": "Telco-Customer-Churn.csv",
        "rows": len(df),
        "cols": len(df.columns),
        "updated_at": datetime.datetime.fromtimestamp(stat.st_mtime).strftime("%Y-%m-%d %H:%M:%S"),
    }
