const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("TrustChainEscrow", function () {
  let escrow;
  let owner, buyer, seller, other;
  const TRADE_ID = "trade-001";
  const AMOUNT = ethers.parseEther("1.0");

  beforeEach(async function () {
    [owner, buyer, seller, other] = await ethers.getSigners();

    const TrustChainEscrow = await ethers.getContractFactory("TrustChainEscrow");
    escrow = await TrustChainEscrow.deploy();
    await escrow.waitForDeployment();
  });

  describe("Deployment", function () {
    it("should set the correct owner", async function () {
      expect(await escrow.owner()).to.equal(owner.address);
    });

    it("should set tradeFeePercent to 1", async function () {
      expect(await escrow.tradeFeePercent()).to.equal(1n);
    });
  });

  describe("createTrade", function () {
    it("should create a trade with ACTIVE status and lock funds", async function () {
      await escrow.connect(buyer).createTrade(TRADE_ID, seller.address, { value: AMOUNT });

      const trade = await escrow.getTrade(TRADE_ID);
      expect(trade.buyer).to.equal(buyer.address);
      expect(trade.seller).to.equal(seller.address);
      expect(trade.amount).to.equal(AMOUNT);
      expect(trade.status).to.equal(1); // ACTIVE = 1
    });

    it("should emit TradeCreated event", async function () {
      await expect(
        escrow.connect(buyer).createTrade(TRADE_ID, seller.address, { value: AMOUNT })
      )
        .to.emit(escrow, "TradeCreated")
        .withArgs(TRADE_ID, buyer.address, seller.address, AMOUNT);
    });

    it("should revert if amount is 0", async function () {
      await expect(
        escrow.connect(buyer).createTrade(TRADE_ID, seller.address, { value: 0 })
      ).to.be.revertedWith("TrustChain: amount must be greater than 0");
    });

    it("should revert if seller is zero address", async function () {
      await expect(
        escrow.connect(buyer).createTrade(TRADE_ID, ethers.ZeroAddress, { value: AMOUNT })
      ).to.be.revertedWith("TrustChain: seller cannot be zero address");
    });

    it("should revert if buyer and seller are same", async function () {
      await expect(
        escrow.connect(buyer).createTrade(TRADE_ID, buyer.address, { value: AMOUNT })
      ).to.be.revertedWith("TrustChain: buyer and seller cannot be the same");
    });

    it("should revert if trade ID already exists", async function () {
      await escrow.connect(buyer).createTrade(TRADE_ID, seller.address, { value: AMOUNT });
      await expect(
        escrow.connect(buyer).createTrade(TRADE_ID, seller.address, { value: AMOUNT })
      ).to.be.revertedWith("TrustChain: trade ID already exists");
    });
  });

  describe("releaseFunds", function () {
    beforeEach(async function () {
      await escrow.connect(buyer).createTrade(TRADE_ID, seller.address, { value: AMOUNT });
    });

    it("should release funds to seller minus 1% fee", async function () {
      const sellerBalanceBefore = await ethers.provider.getBalance(seller.address);
      const tx = await escrow.connect(buyer).releaseFunds(TRADE_ID);
      await tx.wait();

      const expectedFee = AMOUNT / 100n;
      const expectedSellerAmount = AMOUNT - expectedFee;
      const sellerBalanceAfter = await ethers.provider.getBalance(seller.address);

      expect(sellerBalanceAfter - sellerBalanceBefore).to.equal(expectedSellerAmount);
    });

    it("should set status to COMPLETED", async function () {
      await escrow.connect(buyer).releaseFunds(TRADE_ID);
      const trade = await escrow.getTrade(TRADE_ID);
      expect(trade.status).to.equal(2); // COMPLETED = 2
    });

    it("should emit TradeCompleted event", async function () {
      const fee = AMOUNT / 100n;
      const sellerAmount = AMOUNT - fee;
      await expect(escrow.connect(buyer).releaseFunds(TRADE_ID))
        .to.emit(escrow, "TradeCompleted")
        .withArgs(TRADE_ID, seller.address, sellerAmount);
    });

    it("should revert if called by non-buyer", async function () {
      await expect(escrow.connect(other).releaseFunds(TRADE_ID)).to.be.revertedWith(
        "TrustChain: caller is not the buyer"
      );
    });

    it("should revert if trade is not ACTIVE", async function () {
      await escrow.connect(buyer).releaseFunds(TRADE_ID);
      await expect(escrow.connect(buyer).releaseFunds(TRADE_ID)).to.be.revertedWith(
        "TrustChain: trade is not in ACTIVE state"
      );
    });
  });

  describe("raiseDispute", function () {
    beforeEach(async function () {
      await escrow.connect(buyer).createTrade(TRADE_ID, seller.address, { value: AMOUNT });
    });

    it("should set status to DISPUTED", async function () {
      await escrow.connect(buyer).raiseDispute(TRADE_ID);
      const trade = await escrow.getTrade(TRADE_ID);
      expect(trade.status).to.equal(3); // DISPUTED = 3
    });

    it("should emit TradeDisputed event", async function () {
      await expect(escrow.connect(buyer).raiseDispute(TRADE_ID))
        .to.emit(escrow, "TradeDisputed")
        .withArgs(TRADE_ID, buyer.address);
    });

    it("should revert if called by non-buyer", async function () {
      await expect(escrow.connect(other).raiseDispute(TRADE_ID)).to.be.revertedWith(
        "TrustChain: caller is not the buyer"
      );
    });
  });

  describe("resolveDispute", function () {
    beforeEach(async function () {
      await escrow.connect(buyer).createTrade(TRADE_ID, seller.address, { value: AMOUNT });
      await escrow.connect(buyer).raiseDispute(TRADE_ID);
    });

    it("should refund buyer when favourBuyer = true", async function () {
      const buyerBalanceBefore = await ethers.provider.getBalance(buyer.address);
      await escrow.connect(owner).resolveDispute(TRADE_ID, true);
      const buyerBalanceAfter = await ethers.provider.getBalance(buyer.address);
      expect(buyerBalanceAfter - buyerBalanceBefore).to.equal(AMOUNT);
      const trade = await escrow.getTrade(TRADE_ID);
      expect(trade.status).to.equal(4); // REFUNDED = 4
    });

    it("should pay seller when favourBuyer = false", async function () {
      await escrow.connect(owner).resolveDispute(TRADE_ID, false);
      const trade = await escrow.getTrade(TRADE_ID);
      expect(trade.status).to.equal(2); // COMPLETED = 2
    });

    it("should emit TradeRefunded when favourBuyer = true", async function () {
      await expect(escrow.connect(owner).resolveDispute(TRADE_ID, true))
        .to.emit(escrow, "TradeRefunded")
        .withArgs(TRADE_ID, buyer.address, AMOUNT);
    });

    it("should revert if called by non-owner", async function () {
      await expect(escrow.connect(other).resolveDispute(TRADE_ID, true)).to.be.revertedWith(
        "TrustChain: caller is not the owner"
      );
    });

    it("should revert if trade is not DISPUTED", async function () {
      await escrow.connect(owner).resolveDispute(TRADE_ID, true);
      await expect(escrow.connect(owner).resolveDispute(TRADE_ID, true)).to.be.revertedWith(
        "TrustChain: trade is not in DISPUTED state"
      );
    });
  });
});
