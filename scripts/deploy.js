require('dotenv').config();

const { ethers, upgrades } = require('hardhat');

async function main() {
	const Token = await ethers.getContractFactory('MyTokenV1');

	const token = await upgrades.deployProxy(
		Token,
		['Upgradeable Token', 'UPT', ethers.parseEther('1000')],
		{
			initializer: 'initialize',
			kind: 'uups',
		},
	);

	await token.waitForDeployment();

	const proxyAddress = await token.getAddress();

	console.log('Proxy deployed to:', proxyAddress);

	const implementationAddress =
		await upgrades.erc1967.getImplementationAddress(proxyAddress);

	console.log('Implementation V1:', implementationAddress);
}

main().catch(error => {
	console.error(error);
	process.exitCode = 1;
});