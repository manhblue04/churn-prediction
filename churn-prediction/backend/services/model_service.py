import json
import os
from datetime import datetime
from typing import Optional

import joblib
import numpy as np
from imblearn.over_sampling import SMOTE
from sklearn.ensemble import RandomForestClassifier
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import cross_val_score
from sklearn.metrics import accuracy_score, precision_score, recall_score, f1_score, confusion_matrix
from sklearn.neighbors import KNeighborsClassifier
from sklearn.tree import DecisionTreeClassifier

from . import data_service

MODELS_DIR = os.path.join(os.path.dirname(__file__), "..", "saved_models")
HISTORY_FILE = os.path.join(MODELS_DIR, "retrain_history.json")

MODEL_CLASSES = {
    "decision_tree": DecisionTreeClassifier,
    "random_forest": RandomForestClassifier,
    "logistic_regression": LogisticRegression,
    "knn": KNeighborsClassifier,
}

DEFAULT_PARAMS = {
    "decision_tree": {"max_depth": 5, "min_samples_split": 20},
    "random_forest": {"n_estimators": 100, "max_depth": 10},
    "logistic_regression": {"C": 1, "max_iter": 1000},
    "knn": {"n_neighbors": 5},
}


def _build_model(model_name: str, params: dict):
    cls = MODEL_CLASSES[model_name]
    if model_name == "knn":
        return cls(**params)
    return cls(class_weight="balanced", **params)


def evaluate(model, X_test, y_test, X_all=None, y_all=None) -> dict:
    y_pred = model.predict(X_test)
    cm = confusion_matrix(y_test, y_pred).tolist()

    cv_scores = []
    if X_all is not None and y_all is not None:
        cv_scores = cross_val_score(model, X_all, y_all, cv=5, scoring="f1")

    return {
        "accuracy": round(float(accuracy_score(y_test, y_pred)), 4),
        "precision": round(float(precision_score(y_test, y_pred, zero_division=0)), 4),
        "recall": round(float(recall_score(y_test, y_pred, zero_division=0)), 4),
        "f1_score": round(float(f1_score(y_test, y_pred, zero_division=0)), 4),
        "confusion_matrix": cm,
        "cross_val_f1_mean": round(float(np.mean(cv_scores)), 4) if len(cv_scores) else 0.0,
        "cross_val_f1_std": round(float(np.std(cv_scores)), 4) if len(cv_scores) else 0.0,
    }


def _append_history(entry: dict):
    os.makedirs(MODELS_DIR, exist_ok=True)
    history = []
    if os.path.exists(HISTORY_FILE):
        with open(HISTORY_FILE, "r") as f:
            history = json.load(f)
    history.append(entry)
    with open(HISTORY_FILE, "w") as f:
        json.dump(history, f, indent=2)


def train_model(model_name: str, params: dict, data_config=None) -> dict:
    if model_name not in MODEL_CLASSES:
        raise ValueError(f"Unknown model: {model_name}")

    merged_params = {**DEFAULT_PARAMS[model_name], **params}
    X_train, X_test, y_train, y_test, feature_names, df_raw = data_service.load_and_clean(data_config)

    model = _build_model(model_name, merged_params)

    if model_name == "knn":
        sm = SMOTE(random_state=42)
        X_tr, y_tr = sm.fit_resample(X_train, y_train)
    else:
        X_tr, y_tr = X_train, y_train

    import pandas as pd
    X_all = pd.concat([X_train, X_test])
    y_all = pd.concat([y_train, y_test])

    model.fit(X_tr, y_tr)
    metrics = evaluate(model, X_test, y_test, X_all, y_all)

    os.makedirs(MODELS_DIR, exist_ok=True)
    joblib.dump(model, os.path.join(MODELS_DIR, f"{model_name}.pkl"))

    sample_ratio = data_config.sample_ratio if data_config else 1.0
    excluded = data_config.excluded_features if data_config else []
    _append_history({
        "timestamp": datetime.now().strftime("%Y-%m-%d %H:%M:%S"),
        "trigger": "manual_train",
        "model": model_name,
        "rows_used": len(X_train) + len(X_test),
        "sample_ratio": sample_ratio,
        "excluded_features": excluded,
        "f1_score": metrics["f1_score"],
        "accuracy": metrics["accuracy"],
    })

    result = {"model_name": model_name, "params": merged_params}
    result.update(metrics)
    return result


def retrain_model() -> dict:
    return train_model("decision_tree", {}, None)


def get_feature_importance(model_name: str) -> list:
    model_path = os.path.join(MODELS_DIR, f"{model_name}.pkl")
    feature_names_path = os.path.join(MODELS_DIR, "feature_names.pkl")
    if not os.path.exists(model_path) or not os.path.exists(feature_names_path):
        return []
    model = joblib.load(model_path)
    feature_names = joblib.load(feature_names_path)
    if not hasattr(model, "feature_importances_"):
        return []
    importances = model.feature_importances_
    result = sorted(
        [{"feature": f, "importance": round(float(i), 6)} for f, i in zip(feature_names, importances)],
        key=lambda x: x["importance"],
        reverse=True,
    )
    return result[:10]


def compare_all_models() -> list:
    results = []
    for model_name in MODEL_CLASSES:
        try:
            r = train_model(model_name, {}, None)
            results.append(r)
        except Exception as e:
            results.append({"model_name": model_name, "error": str(e)})
    return results


def get_retrain_history() -> list:
    if not os.path.exists(HISTORY_FILE):
        return []
    with open(HISTORY_FILE, "r") as f:
        return json.load(f)
