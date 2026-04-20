const { ethers } = require('hardhat');

async function main() {
	const [deployer] = await ethers.getSigners();
	const initialSupply = ethers.parseEther('1000000');

	console.log('Network:', network.name);
	console.log('Deploying contract with account:', deployer.address);

	const MyToken = await ethers.getContractFactory('MyToken');
	const myToken = await MyToken.deploy(initialSupply);

	await myToken.waitForDeployment();

	const tokenAddress = await myToken.getAddress();

	console.log('MyToken deployed to:', tokenAddress);
	console.log('Initial supply:', ethers.formatEther(initialSupply), 'MTK');

	if (network.name === 'sepolia') {
		console.log(
			'Explorer:',
			`https://sepolia.etherscan.io/address/${tokenAddress}`,
		);
	}
}

main().catch(error => {
	console.error(error);
	process.exitCode = 1;
});
