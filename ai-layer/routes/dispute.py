from fastapi import APIRouter
from pydantic import BaseModel
from typing import List

router = APIRouter()

class DisputeRequest(BaseModel):
    tradeId: str
    reason: str
    evidence: List[str]
    buyerScore: int
    sellerScore: int

@router.post("/")
async def analyze_dispute(request: DisputeRequest):
    recommendation = "SELLER"
    if request.buyerScore >= request.sellerScore:
        recommendation = "BUYER"
        
    summary = f"AI recommends favouring the {recommendation} based on historical trust scores. "
    summary += f"Buyer Trust: {request.buyerScore}, Seller Trust: {request.sellerScore}."
    
    return {
        "recommendation": recommendation,
        "summary": summary
    }
