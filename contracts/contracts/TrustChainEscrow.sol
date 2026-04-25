// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

/**
 * @title TrustChainEscrow
 * @notice Secure P2P escrow contract for TrustChain platform on Polygon
 * @dev Handles trade creation, fund release, disputes and resolutions
 */
contract TrustChainEscrow {
    // ─── Enums ──────────────────────────────────────────────────────────────
    enum Status {
        PENDING,
        ACTIVE,
        COMPLETED,
        DISPUTED,
        REFUNDED
    }

    // ─── Structs ─────────────────────────────────────────────────────────────
    struct Trade {
        address payable buyer;
        address payable seller;
        uint256 amount;
        Status status;
        uint256 createdAt;
        string tradeId;
    }

    // ─── State Variables ─────────────────────────────────────────────────────
    address public owner;
    uint256 public tradeFeePercent = 1; // 1% platform fee on release

    mapping(string => Trade) public trades;

    // ─── Events ──────────────────────────────────────────────────────────────
    event TradeCreated(
        string indexed tradeId,
        address indexed buyer,
        address indexed seller,
        uint256 amount
    );
    event TradeCompleted(
        string indexed tradeId,
        address indexed seller,
        uint256 amount
    );
    event TradeDisputed(string indexed tradeId, address indexed raisedBy);
    event TradeRefunded(
        string indexed tradeId,
        address indexed buyer,
        uint256 amount
    );

    // ─── Modifiers ───────────────────────────────────────────────────────────
    modifier onlyOwner() {
        require(msg.sender == owner, "TrustChain: caller is not the owner");
        _;
    }

    modifier onlyBuyer(string calldata tradeId) {
        require(
            msg.sender == trades[tradeId].buyer,
            "TrustChain: caller is not the buyer"
        );
        _;
    }

    modifier tradeExists(string calldata tradeId) {
        require(
            trades[tradeId].buyer != address(0),
            "TrustChain: trade does not exist"
        );
        _;
    }

    // ─── Constructor ─────────────────────────────────────────────────────────
    constructor() {
        owner = msg.sender;
    }

    // ─── External Functions ──────────────────────────────────────────────────

    /**
     * @notice Buyer creates a trade and locks MATIC into escrow
     * @param tradeId Unique off-chain identifier for the trade
     * @param seller The seller's wallet address
     */
    function createTrade(
        string calldata tradeId,
        address payable seller
    ) external payable {
        require(msg.value > 0, "TrustChain: amount must be greater than 0");
        require(
            seller != address(0),
            "TrustChain: seller cannot be zero address"
        );
        require(
            seller != msg.sender,
            "TrustChain: buyer and seller cannot be the same"
        );
        require(
            trades[tradeId].buyer == address(0),
            "TrustChain: trade ID already exists"
        );

        trades[tradeId] = Trade({
            buyer: payable(msg.sender),
            seller: seller,
            amount: msg.value,
            status: Status.ACTIVE,
            createdAt: block.timestamp,
            tradeId: tradeId
        });

        emit TradeCreated(tradeId, msg.sender, seller, msg.value);
    }

    /**
     * @notice Buyer confirms receipt and releases funds to seller (minus platform fee)
     * @param tradeId The trade to complete
     */
    function releaseFunds(
        string calldata tradeId
    ) external tradeExists(tradeId) onlyBuyer(tradeId) {
        Trade storage trade = trades[tradeId];
        require(
            trade.status == Status.ACTIVE,
            "TrustChain: trade is not in ACTIVE state"
        );

        uint256 fee = (trade.amount * tradeFeePercent) / 100;
        uint256 sellerAmount = trade.amount - fee;

        trade.status = Status.COMPLETED;

        // Transfer amounts
        trade.seller.transfer(sellerAmount);
        payable(owner).transfer(fee);

        emit TradeCompleted(tradeId, trade.seller, sellerAmount);
    }

    /**
     * @notice Buyer raises a dispute, freezing the funds
     * @param tradeId The trade to dispute
     */
    function raiseDispute(
        string calldata tradeId
    ) external tradeExists(tradeId) onlyBuyer(tradeId) {
        Trade storage trade = trades[tradeId];
        require(
            trade.status == Status.ACTIVE,
            "TrustChain: trade is not in ACTIVE state"
        );

        trade.status = Status.DISPUTED;

        emit TradeDisputed(tradeId, msg.sender);
    }

    /**
     * @notice Owner (platform) resolves a disputed trade
     * @param tradeId The disputed trade
     * @param favourBuyer If true, refunds buyer; if false, pays seller
     */
    function resolveDispute(
        string calldata tradeId,
        bool favourBuyer
    ) external onlyOwner tradeExists(tradeId) {
        Trade storage trade = trades[tradeId];
        require(
            trade.status == Status.DISPUTED,
            "TrustChain: trade is not in DISPUTED state"
        );

        if (favourBuyer) {
            trade.status = Status.REFUNDED;
            trade.buyer.transfer(trade.amount);
            emit TradeRefunded(tradeId, trade.buyer, trade.amount);
        } else {
            uint256 fee = (trade.amount * tradeFeePercent) / 100;
            uint256 sellerAmount = trade.amount - fee;
            trade.status = Status.COMPLETED;
            trade.seller.transfer(sellerAmount);
            payable(owner).transfer(fee);
            emit TradeCompleted(tradeId, trade.seller, sellerAmount);
        }
    }

    /**
     * @notice Returns the full Trade struct for a given tradeId
     * @param tradeId The trade identifier
     * @return The Trade struct
     */
    function getTrade(
        string calldata tradeId
    ) external view returns (Trade memory) {
        return trades[tradeId];
    }

    /**
     * @notice Allows owner to update the trade fee percentage
     * @param newFeePercent New fee in whole percent (e.g., 2 = 2%)
     */
    function setTradeFeePercent(uint256 newFeePercent) external onlyOwner {
        require(newFeePercent <= 10, "TrustChain: fee cannot exceed 10%");
        tradeFeePercent = newFeePercent;
    }

    /**
     * @notice Transfer platform ownership
     * @param newOwner New owner address
     */
    function transferOwnership(address newOwner) external onlyOwner {
        require(newOwner != address(0), "TrustChain: new owner cannot be zero address");
        owner = newOwner;
    }
}
