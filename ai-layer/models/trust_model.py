def compute_trust_score(user_data: dict) -> int:
    """
    Compute trust score based on user trade history.
    Formula: success_rate * 100 - dispute_penalty
    """
    if not user_data:
        return 50
    
    total_trades = user_data.get("totalTrades", 0)
    successful_trades = user_data.get("successfulTrades", 0)
    disputes = user_data.get("disputes", 0)
    
    if total_trades == 0:
        return 50
    
    success_rate = successful_trades / total_trades
    dispute_penalty = min(disputes * 5, 30)
    
    score = round(success_rate * 100 - dispute_penalty)
    return max(0, min(100, score))
