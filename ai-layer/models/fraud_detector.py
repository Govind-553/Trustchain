def detect_fraud_signals(seller_data: dict, amount: float) -> list:
    """
    Identify potential fraud signals based on seller history and trade amount.
    """
    flags = []
    if not seller_data:
        flags.append("New seller with no history")
        return flags
    
    disputes = seller_data.get("disputes", 0)
    total_trades = seller_data.get("totalTrades", 0)
    trust_score = seller_data.get("trustScore", 50)
    
    if disputes >= 2:
        flags.append(f"Seller has {disputes} active disputes")
    
    if total_trades < 3:
        flags.append("Seller has very low trade volume (< 3 trades)")
        
    if amount > 500 and trust_score < 60:
        flags.append(f"High value trade ({amount} MATIC) with sub-optimal trust score ({trust_score})")
        
    return flags
