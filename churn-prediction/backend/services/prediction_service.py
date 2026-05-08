import os

import joblib
import numpy as np
import pandas as pd

MODELS_DIR = os.path.join(os.path.dirname(__file__), "..", "saved_models")

FEATURE_LABELS = {
    "tenure": "Số tháng sử dụng",
    "MonthlyCharges": "Phí hàng tháng",
    "TotalCharges": "Tổng phí",
    "Contract_One year": "Hợp đồng 1 năm",
    "Contract_Two year": "Hợp đồng 2 năm",
    "InternetService_Fiber optic": "Internet Fiber optic",
    "InternetService_No": "Không dùng Internet",
    "PaymentMethod_Electronic check": "Thanh toán séc điện tử",
    "PaymentMethod_Mailed check": "Thanh toán séc bưu điện",
    "PaymentMethod_Credit card (automatic)": "Thẻ tín dụng",
    "OnlineSecurity_No internet service": "Không bảo mật trực tuyến",
    "OnlineSecurity_Yes": "Có bảo mật trực tuyến",
    "TechSupport_Yes": "Có hỗ trợ kỹ thuật",
    "PaperlessBilling_Yes": "Hóa đơn điện tử",
    "gender_Male": "Giới tính Nam",
    "Partner_Yes": "Có đối tác",
    "Dependents_Yes": "Có người phụ thuộc",
    "PhoneService_Yes": "Có dịch vụ điện thoại",
    "MultipleLines_No phone service": "Không có điện thoại",
    "MultipleLines_Yes": "Nhiều đường điện thoại",
    "SeniorCitizen": "Người cao tuổi",
}


def _risk_level(prob: float) -> str:
    if prob < 0.3:
        return "Thấp"
    if prob < 0.6:
        return "Trung bình"
    return "Cao"


def predict_single(customer_dict: dict) -> dict:
    model_path = os.path.join(MODELS_DIR, "decision_tree.pkl")
    scaler_path = os.path.join(MODELS_DIR, "scaler.pkl")
    feature_names_path = os.path.join(MODELS_DIR, "feature_names.pkl")

    if not all(os.path.exists(p) for p in [model_path, scaler_path, feature_names_path]):
        raise FileNotFoundError("Model chưa được train. Vui lòng train Decision Tree trước.")

    model = joblib.load(model_path)
    scaler = joblib.load(scaler_path)
    feature_names = joblib.load(feature_names_path)

    df = pd.DataFrame([customer_dict])

    numeric_cols = ["tenure", "MonthlyCharges", "TotalCharges"]
    existing_num = [c for c in numeric_cols if c in df.columns]

    cat_cols = df.select_dtypes(include="object").columns.tolist()
    df = pd.get_dummies(df, columns=cat_cols, drop_first=False)

    df = df.reindex(columns=feature_names, fill_value=0)

    existing_num_in_features = [c for c in existing_num if c in df.columns]
    if existing_num_in_features:
        df[existing_num_in_features] = scaler.transform(df[existing_num_in_features])

    pred = int(model.predict(df)[0])
    proba = float(model.predict_proba(df)[0][1])

    key_factors = []
    if hasattr(model, "feature_importances_"):
        importances = model.feature_importances_
        top_indices = np.argsort(importances)[::-1][:3]
        key_factors = [feature_names[i] for i in top_indices]

    return {
        "prediction": "Yes" if pred == 1 else "No",
        "churn_probability": round(proba, 4),
        "risk_level": _risk_level(proba),
        "key_factors": key_factors,
    }
