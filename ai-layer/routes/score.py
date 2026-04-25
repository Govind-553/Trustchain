from fastapi import APIRouter, HTTPException
from db.mongo_client import get_user_data
from models.trust_model import compute_trust_score

router = APIRouter()

@router.get("/{wallet_address}")
async def get_score(wallet_address: str):
    user = get_user_data(wallet_address)
    
    if not user:
        return {
            "walletAddress": wallet_address,
            "trustScore": 50,
            "label": "New User"
        }
    
    score = compute_trust_score(user)
    
    label = "Low Trust"
    if score >= 75:
        label = "High Trust"
    elif score >= 40:
        label = "Medium Trust"
        
    return {
        "walletAddress": wallet_address,
        "trustScore": score,
        "label": label
    }
