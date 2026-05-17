const hre = require("hardhat");

const EXPLORER_URL = "https://explorer.cronos.org/testnet/tx/";

async function main() {
  const [deployer] = await hre.ethers.getSigners();
  const deployerAddress = deployer.address;
  console.log("=== DEPLOYMENT START ===");
  console.log("Deployer account:", deployerAddress);
  console.log("");

  // ──────────────────────────────────────────────
  // 1. Deploy SoulboundVisitCardERC721
  // ──────────────────────────────────────────────
  console.log("--- Deploying SoulboundVisitCardERC721 ---");
  const Soulbound = await hre.ethers.getContractFactory("SoulboundVisitCardERC721");
  const ssvc = await Soulbound.deploy();
  await ssvc.waitForDeployment();
  const ssvcAddress = await ssvc.getAddress();
  const ssvcDeployTx = ssvc.deploymentTransaction();
  console.log("Deployed at:", ssvcAddress);
  console.log("Deploy tx:", ssvcDeployTx.hash);
  console.log("Explorer:", EXPLORER_URL + ssvcDeployTx.hash);

  // ──────────────────────────────────────────────
  // 2. Deploy GameCharacterCollectionERC1155
  // ──────────────────────────────────────────────
  console.log("");
  console.log("--- Deploying GameCharacterCollectionERC1155 ---");
  const GameChars = await hre.ethers.getContractFactory("GameCharacterCollectionERC1155");
  const gc = await GameChars.deploy();
  await gc.waitForDeployment();
  const gcAddress = await gc.getAddress();
  const gcDeployTx = gc.deploymentTransaction();
  console.log("Deployed at:", gcAddress);
  console.log("Deploy tx:", gcDeployTx.hash);
  console.log("Explorer:", EXPLORER_URL + gcDeployTx.hash);

  // ──────────────────────────────────────────────
  // 3. Mint Soulbound Visit Card to student
  // ──────────────────────────────────────────────
  const studentAddress = process.env.USER1_ADDRESS || deployerAddress;
  const studentName = "Dzmitry Tsublianok";
  const studentID = "23HR-JS";
  const course = "23HR";
  const year = 2026;

  console.log("");
  console.log("--- Minting Soulbound Visit Card ---");
  console.log("Student:", studentAddress);
  console.log("Name:", studentName, "| ID:", studentID, "| Course:", course, "| Year:", year);

  const mintTx = await ssvc.safeMint(studentAddress, studentName, studentID, course, year);
  const mintReceipt = await mintTx.wait();
  console.log("Mint tx:", mintReceipt.hash);
  console.log("Explorer:", EXPLORER_URL + mintReceipt.hash);
  console.log("Token ID: 1");

  const tokenURI = await ssvc.tokenURI(1);
  console.log("Token URI (on-chain data URI):", tokenURI.substring(0, 70) + "...");

  const info = await ssvc.getStudentInfo(1);
  console.log("Student info:", info.studentName, "|", info.studentID, "|", info.course, "|", Number(info.year));

  // Verify soulbound
  console.log("");
  console.log("--- Soulbound Verification ---");
  try {
    const failTx = await ssvc.connect(
      await hre.ethers.getSigner(studentAddress)
    ).transferFrom(studentAddress, deployerAddress, 1);
    await failTx.wait();
    console.log("ERROR: Transfer succeeded (soulbound NOT working)");
  } catch (e) {
    console.log("OK: Transfer blocked - confirmed soulbound");
  }

  // ──────────────────────────────────────────────
  // 4. Batch mint all 10 game characters to deployer
  // ──────────────────────────────────────────────
  console.log("");
  console.log("--- Batch Mint 10 Game Characters (to deployer) ---");
  const allIds = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
  const allQtys = [1, 1, 1, 1, 1, 1, 1, 1, 1, 1];

  const batchMintTx = await gc.mintBatchCharacters(allIds, allQtys, deployerAddress);
  const batchMintReceipt = await batchMintTx.wait();
  console.log("Batch mint tx:", batchMintReceipt.hash);
  console.log("Explorer:", EXPLORER_URL + batchMintReceipt.hash);
  console.log("All 10 characters minted (1 each) to deployer");

  // ──────────────────────────────────────────────
  // 5. Batch transfer 2 characters to student
  // ──────────────────────────────────────────────
  console.log("");
  console.log("--- Batch Transfer 2 Characters to Student ---");
  const transferIds = [1, 2];
  const transferAmounts = [1, 1];

  const batchTransferTx = await gc.safeBatchTransferFrom(
    deployerAddress, studentAddress, transferIds, transferAmounts, "0x"
  );
  const batchTransferReceipt = await batchTransferTx.wait();
  console.log("Batch transfer tx:", batchTransferReceipt.hash);
  console.log("Explorer:", EXPLORER_URL + batchTransferReceipt.hash);
  console.log("Characters 1 and 2 transferred to student");

  // ──────────────────────────────────────────────
  // 6. Final balances
  // ──────────────────────────────────────────────
  console.log("");
  console.log("--- Final Balances ---");

  console.log("Student's soulbound card (ID 1):",
    (await ssvc.ownerOf(1)) === studentAddress ? "OWNED" : "MISSING");

  console.log("");
  console.log("Student game character balances:");
  for (let i = 1; i <= 10; i++) {
    const bal = await gc.balanceOf(studentAddress, i);
    if (bal > 0) {
      const attrs = await gc.getCharacterAttributes(i);
      console.log(`  #${i} ${attrs.rarity} ${attrs.color}: ${bal}`);
    }
  }

  console.log("");
  console.log("Deployer game character balances:");
  for (let i = 1; i <= 10; i++) {
    const bal = await gc.balanceOf(deployerAddress, i);
    if (bal > 0) {
      const attrs = await gc.getCharacterAttributes(i);
      console.log(`  #${i} ${attrs.rarity} ${attrs.color}: ${bal}`);
    }
  }

  console.log("");
  console.log("=== DEPLOYMENT COMPLETE ===");
  console.log("Contracts:");
  console.log("  SoulboundVisitCardERC721:    ", ssvcAddress);
  console.log("  GameCharacterCollectionERC1155:", gcAddress);
  console.log("Student wallet:", studentAddress);
  console.log("  -> 1 Soulbound Visit Card (token 1) - non-transferable");
  console.log("  -> 2 Game Characters (tokens 1, 2) - fully transferable");
  console.log("Deployer holds remaining 8 game characters (tokens 3-10)");
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error("DEPLOYMENT FAILED:", error);
    process.exit(1);
  });
