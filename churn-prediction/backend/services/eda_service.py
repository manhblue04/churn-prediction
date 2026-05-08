import pandas as pd


def get_overview(df: pd.DataFrame) -> dict:
    churn_counts = df["Churn"].value_counts().to_dict()
    yes = int(churn_counts.get("Yes", 0))
    no = int(churn_counts.get("No", 0))
    total = yes + no
    return {
        "total_records": total,
        "total_features": len(df.columns) - 1,  # exclude Churn
        "missing_values": int(df.isnull().sum().sum()),
        "churn_counts": {"Yes": yes, "No": no},
        "churn_rate": round(yes / total * 100, 2) if total > 0 else 0.0,
    }


def get_churn_by_feature(df: pd.DataFrame, feature: str) -> list:
    if feature not in df.columns:
        return []
    result = []
    for val, group in df.groupby(feature):
        churn_yes = int((group["Churn"] == "Yes").sum())
        churn_no = int((group["Churn"] == "No").sum())
        result.append({"value": str(val), "churn_yes": churn_yes, "churn_no": churn_no})
    return result


def get_numeric_stats(df: pd.DataFrame) -> dict:
    cols = ["tenure", "MonthlyCharges", "TotalCharges"]
    result = {}
    for col in cols:
        if col in df.columns:
            s = df[col].dropna()
            result[col] = {
                "mean": round(float(s.mean()), 2),
                "std": round(float(s.std()), 2),
                "min": round(float(s.min()), 2),
                "max": round(float(s.max()), 2),
            }
    return result


def get_correlation(df: pd.DataFrame) -> list:
    num_df = df[["tenure", "MonthlyCharges", "TotalCharges"]].copy()
    num_df["Churn"] = df["Churn"].map({"Yes": 1, "No": 0})
    corr = num_df.corr()
    result = []
    for x in corr.columns:
        for y in corr.index:
            result.append({"x": x, "y": y, "value": round(float(corr.loc[y, x]), 4)})
    return result
