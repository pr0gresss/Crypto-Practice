import { network } from "hardhat";

async function main() {
  const { viem, networkName } = await network.connect();

	console.log("Deploying Counter contract to", networkName);
  
  const counter = await viem.deployContract("Counter");
  
  console.log("✅ Counter deployed at:", counter.address);
  
  const hash = await counter.write.incBy([5n]);
  console.log("✅ Called incBy(5):", `https://explorer.cronos.org/testnet/tx/${hash}`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});