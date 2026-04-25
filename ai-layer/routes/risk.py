from fastapi import APIRouter
from pydantic import BaseModel
from db.mongo_client import get_user_data
from models.fraud_detector import detect_fraud_signals

router = APIRouter()

class RiskRequest(BaseModel):
    buyerWallet: str
    sellerWallet: str
    amount: float

@router.post("/")
async def analyze_risk(request: RiskRequest):
    seller = get_user_data(request.sellerWallet)
    flags = detect_fraud_signals(seller, request.amount)
    
    risk_level = "LOW"
    if len(flags) >= 2:
        risk_level = "HIGH"
    elif len(flags) == 1:
        risk_level = "MEDIUM"
        
    return {
        "riskLevel": risk_level,
        "flags": flags
    }
