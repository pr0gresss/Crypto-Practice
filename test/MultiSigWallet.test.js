const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("MultiSigWallet", function () {
  let multiSigWallet;
  let owner1, owner2, owner3, nonOwner, addr1;
  const threshold = 2;

  beforeEach(async function () {
    [owner1, owner2, owner3, nonOwner, addr1] = await ethers.getSigners();
    const MultiSigWallet = await ethers.getContractFactory("MultiSigWallet");
    multiSigWallet = await MultiSigWallet.deploy(
      [owner1.address, owner2.address, owner3.address],
      threshold
    );
    await multiSigWallet.waitForDeployment();
  });

  describe("Deployment", function () {
    it("Should set the correct owners", async function () {
      expect(await multiSigWallet.isOwner(owner1.address)).to.be.true;
      expect(await multiSigWallet.isOwner(owner2.address)).to.be.true;
      expect(await multiSigWallet.isOwner(owner3.address)).to.be.true;
      expect(await multiSigWallet.isOwner(nonOwner.address)).to.be.false;
    });

    it("Should set the correct threshold", async function () {
      expect(await multiSigWallet.threshold()).to.equal(threshold);
    });

    it("Should revert with invalid threshold", async function () {
      const MultiSigWallet = await ethers.getContractFactory("MultiSigWallet");
      await expect(
        MultiSigWallet.deploy([owner1.address], 2)
      ).to.be.revertedWith("Invalid threshold");
    });

    it("Should revert with duplicate owners", async function () {
      const MultiSigWallet = await ethers.getContractFactory("MultiSigWallet");
      await expect(
        MultiSigWallet.deploy([owner1.address, owner1.address], 2)
      ).to.be.revertedWith("Owner not unique");
    });
  });

  describe("Submit Transaction", function () {
    it("Should allow an owner to submit a transaction", async function () {
      await expect(
        multiSigWallet.connect(owner1).submitTransaction(
          addr1.address,
          ethers.parseEther("1"),
          "0x"
        )
      ).to.emit(multiSigWallet, "SubmitTransaction")
        .withArgs(owner1.address, 0, addr1.address, ethers.parseEther("1"), "0x");

      const transaction = await multiSigWallet.transactions(0);
      expect(transaction.to).to.equal(addr1.address);
      expect(transaction.value).to.equal(ethers.parseEther("1"));
      expect(transaction.executed).to.be.false;
    });

    it("Should not allow non-owner to submit transaction", async function () {
      await expect(
        multiSigWallet.connect(nonOwner).submitTransaction(
          addr1.address,
          ethers.parseEther("1"),
          "0x"
        )
      ).to.be.revertedWith("Not an owner");
    });
  });

  describe("Confirm Transaction", function () {
    beforeEach(async function () {
      await multiSigWallet.connect(owner1).submitTransaction(
        addr1.address,
        ethers.parseEther("1"),
        "0x"
      );
    });

    it("Should allow an owner to confirm a transaction", async function () {
      await expect(
        multiSigWallet.connect(owner2).confirmTransaction(0)
      ).to.emit(multiSigWallet, "ConfirmTransaction")
        .withArgs(owner2.address, 0);

      expect(await multiSigWallet.isConfirmed(0, owner2.address)).to.be.true;
      const transaction = await multiSigWallet.transactions(0);
      expect(transaction.numConfirmations).to.equal(1);
    });

    it("Should not allow duplicate confirmations", async function () {
      await multiSigWallet.connect(owner2).confirmTransaction(0);
      await expect(
        multiSigWallet.connect(owner2).confirmTransaction(0)
      ).to.be.revertedWith("Tx already confirmed");
    });

    it("Should not allow non-owner to confirm", async function () {
      await expect(
        multiSigWallet.connect(nonOwner).confirmTransaction(0)
      ).to.be.revertedWith("Not an owner");
    });
  });

  describe("Execute Transaction", function () {
    beforeEach(async function () {
      await owner1.sendTransaction({
        to: multiSigWallet.target,
        value: ethers.parseEther("2")
      });

      await multiSigWallet.connect(owner1).submitTransaction(
        addr1.address,
        ethers.parseEther("1"),
        "0x"
      );
    });

    it("Should execute transaction when threshold is met", async function () {
      const initialBalance = await ethers.provider.getBalance(addr1.address);
      await multiSigWallet.connect(owner2).confirmTransaction(0);
      await multiSigWallet.connect(owner3).confirmTransaction(0);
      await expect(
        multiSigWallet.connect(owner1).executeTransaction(0)
      ).to.emit(multiSigWallet, "ExecuteTransaction")
        .withArgs(owner1.address, 0);

      const transaction = await multiSigWallet.transactions(0);
      expect(transaction.executed).to.be.true;
      expect(await ethers.provider.getBalance(addr1.address)).to.equal(
        initialBalance + ethers.parseEther("1")
      );
    });

    it("Should not execute if threshold not met", async function () {
      await expect(
        multiSigWallet.connect(owner1).executeTransaction(0)
      ).to.be.revertedWith("Not enough confirmations");
    });

    it("Should not execute already executed transaction", async function () {
      await multiSigWallet.connect(owner2).confirmTransaction(0);
      await multiSigWallet.connect(owner3).confirmTransaction(0);
      await multiSigWallet.connect(owner1).executeTransaction(0);
      await expect(
        multiSigWallet.connect(owner2).executeTransaction(0)
      ).to.be.revertedWith("Tx already executed");
    });
  });

  describe("Revoke Confirmation", function () {
    beforeEach(async function () {
      await multiSigWallet.connect(owner1).submitTransaction(
        addr1.address,
        ethers.parseEther("1"),
        "0x"
      );
      await multiSigWallet.connect(owner2).confirmTransaction(0);
    });

    it("Should allow owner to revoke confirmation", async function () {
      await expect(
        multiSigWallet.connect(owner2).revokeConfirmation(0)
      ).to.emit(multiSigWallet, "RevokeConfirmation")
        .withArgs(owner2.address, 0);

      expect(await multiSigWallet.isConfirmed(0, owner2.address)).to.be.false;
      const transaction = await multiSigWallet.transactions(0);
      expect(transaction.numConfirmations).to.equal(0);
    });

    it("Should not allow revoking unconfirmed transaction", async function () {
      await expect(
        multiSigWallet.connect(owner3).revokeConfirmation(0)
      ).to.be.revertedWith("Tx not confirmed");
    });
  });

  describe("Dynamic Ownership", function () {
    beforeEach(async function () {
      await owner1.sendTransaction({
        to: multiSigWallet.target,
        value: ethers.parseEther("1")
      });
    });

    it("Should add owner via multi-sig transaction", async function () {
      const data = multiSigWallet.interface.encodeFunctionData("addOwner", [nonOwner.address]);
      await multiSigWallet.connect(owner1).submitTransaction(
        multiSigWallet.target,
        0,
        data
      );
      await multiSigWallet.connect(owner2).confirmTransaction(0);
      await multiSigWallet.connect(owner3).confirmTransaction(0);
      await multiSigWallet.connect(owner1).executeTransaction(0);

      expect(await multiSigWallet.isOwner(nonOwner.address)).to.be.true;
    });

    it("Should remove owner via multi-sig transaction", async function () {
      // Add nonOwner first (tx0)
      const addData = multiSigWallet.interface.encodeFunctionData("addOwner", [nonOwner.address]);
      await multiSigWallet.connect(owner1).submitTransaction(multiSigWallet.target, 0, addData);
      await multiSigWallet.connect(owner2).confirmTransaction(0);
      await multiSigWallet.connect(owner3).confirmTransaction(0);
      await multiSigWallet.connect(owner1).executeTransaction(0);

      // Remove owner3 (tx1)
      const removeData = multiSigWallet.interface.encodeFunctionData("removeOwner", [owner3.address]);
      await multiSigWallet.connect(owner1).submitTransaction(multiSigWallet.target, 0, removeData);
      await multiSigWallet.connect(owner2).confirmTransaction(1);
      await multiSigWallet.connect(nonOwner).confirmTransaction(1);
      await multiSigWallet.connect(owner1).executeTransaction(1);

      expect(await multiSigWallet.isOwner(owner3.address)).to.be.false;
    });

    it("Should change threshold via multi-sig transaction", async function () {
      const data = multiSigWallet.interface.encodeFunctionData("changeThreshold", [3]);
      await multiSigWallet.connect(owner1).submitTransaction(multiSigWallet.target, 0, data);
      await multiSigWallet.connect(owner2).confirmTransaction(0);
      await multiSigWallet.connect(owner3).confirmTransaction(0);
      await multiSigWallet.connect(owner1).executeTransaction(0);

      expect(await multiSigWallet.threshold()).to.equal(3);
    });
  });
});
