import os
import shutil

from fastapi import FastAPI, HTTPException, UploadFile, File
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List, Optional

from services import data_service, eda_service, model_service, prediction_service
from services.data_service import DataConfig

app = FastAPI(title="Churn Prediction API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_methods=["*"],
    allow_headers=["*"],
)

UPLOADED_DIR = os.path.join(os.path.dirname(__file__), "data", "uploaded")
UPLOADED_PATH = os.path.join(UPLOADED_DIR, "data.csv")


# ── Data endpoints ────────────────────────────────────────────────────────────

@app.get("/api/data/overview")
def get_overview():
    df = data_service.load_raw()
    return eda_service.get_overview(df)


@app.get("/api/data/eda/churn-by-feature")
def churn_by_feature(feature: str):
    df = data_service.load_raw()
    return eda_service.get_churn_by_feature(df, feature)


@app.get("/api/data/eda/numeric-stats")
def numeric_stats():
    df = data_service.load_raw()
    return eda_service.get_numeric_stats(df)


@app.get("/api/data/eda/correlation")
def correlation():
    df = data_service.load_raw()
    return eda_service.get_correlation(df)


@app.get("/api/data/source")
def data_source():
    return data_service.get_data_source_info()


@app.post("/api/data/upload")
async def upload_dataset(file: UploadFile = File(...)):
    if not file.filename.endswith(".csv"):
        raise HTTPException(400, "File phải có định dạng .csv")

    import pandas as pd, io
    content = await file.read()
    try:
        df = pd.read_csv(io.BytesIO(content))
    except Exception:
        raise HTTPException(400, "Không thể đọc file CSV")

    if "Churn" not in df.columns:
        raise HTTPException(400, "File phải có cột 'Churn'")
    if len(df) < 500:
        raise HTTPException(400, f"File phải có ít nhất 500 hàng (hiện có {len(df)})")

    os.makedirs(UPLOADED_DIR, exist_ok=True)
    with open(UPLOADED_PATH, "wb") as f:
        f.write(content)

    return {"success": True, "rows": len(df), "message": f"Upload thành công — {len(df)} hàng dữ liệu"}


@app.delete("/api/data/upload")
def delete_uploaded():
    if os.path.exists(UPLOADED_PATH):
        os.remove(UPLOADED_PATH)
    return {"success": True, "message": "Đã xóa dataset tùy chỉnh"}


# ── Model endpoints ───────────────────────────────────────────────────────────

class TrainRequest(BaseModel):
    model_name: str = "decision_tree"
    params: dict = {}
    data_config: Optional[dict] = None


@app.post("/api/model/train")
def train(req: TrainRequest):
    dc = None
    if req.data_config:
        dc = DataConfig(
            sample_ratio=req.data_config.get("sample_ratio", 1.0),
            excluded_features=req.data_config.get("excluded_features", []),
        )
    try:
        return model_service.train_model(req.model_name, req.params, dc)
    except ValueError as e:
        raise HTTPException(400, str(e))
    except Exception as e:
        raise HTTPException(500, str(e))


@app.post("/api/model/retrain")
def retrain():
    try:
        return model_service.retrain_model()
    except Exception as e:
        raise HTTPException(500, str(e))


@app.get("/api/model/compare")
def compare():
    try:
        return model_service.compare_all_models()
    except Exception as e:
        raise HTTPException(500, str(e))


@app.get("/api/model/feature-importance")
def feature_importance(model: str = "decision_tree"):
    return model_service.get_feature_importance(model)


@app.get("/api/model/retrain-history")
def retrain_history():
    return model_service.get_retrain_history()


# ── Prediction endpoints ──────────────────────────────────────────────────────

@app.post("/api/prediction/single")
def predict_single(customer: dict):
    try:
        return prediction_service.predict_single(customer)
    except FileNotFoundError as e:
        raise HTTPException(400, str(e))
    except Exception as e:
        raise HTTPException(500, str(e))
