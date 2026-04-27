require('dotenv').config();

const { ethers, upgrades } = require('hardhat');

async function main() {
	const proxyAddress = process.env.PROXY_ADDRESS;

	if (!proxyAddress) {
		throw new Error('PROXY_ADDRESS is missing in .env');
	}

	const TokenV2 = await ethers.getContractFactory('MyTokenV2');

	console.log('Upgrading...');

	await upgrades.upgradeProxy(proxyAddress, TokenV2);

	console.log('Proxy upgraded successfully at:', proxyAddress);

	const implementationAddress = await upgrades.erc1967.getImplementationAddress(
		proxyAddress,
	);

	console.log('Implementation V2:', implementationAddress);

	// Reattach using V2 ABI
	const upgradedContract = await ethers.getContractAt(
		'MyTokenV2',
		proxyAddress,
	);

	// Test state persistence
	const totalSupply = await upgradedContract.totalSupply();

	console.log('Total Supply:', ethers.formatEther(totalSupply));

	// NEW FUNCTION
	const version = await upgradedContract.getVersion();

	console.log('Current Version:', version.toString());
}

main().catch(error => {
	console.error(error);
	process.exitCode = 1;
});
