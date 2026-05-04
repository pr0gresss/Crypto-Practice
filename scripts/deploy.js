const hre = require("hardhat");

async function main() {
  const [owner1, owner2, owner3] = await hre.ethers.getSigners();
  const owners = [owner1.address, owner2.address, owner3.address];
  const threshold = 2;

  const MultiSigWallet = await hre.ethers.getContractFactory("MultiSigWallet");
  const multiSigWallet = await MultiSigWallet.deploy(owners, threshold);

  await multiSigWallet.waitForDeployment();
  console.log("MultiSigWallet deployed to:", multiSigWallet.target);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
