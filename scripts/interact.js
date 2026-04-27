require('dotenv').config();

const { ethers } = require('hardhat');

async function main() {
	const proxyAddress = process.env.PROXY_ADDRESS;
	const user1Address = process.env.USER1_ADDRESS;

	if (!proxyAddress) {
		throw new Error('PROXY_ADDRESS is missing in .env');
	}

	if (!user1Address) {
		throw new Error('USER1_ADDRESS is missing in .env');
	}

	const [owner] = await ethers.getSigners();

	const token = await ethers.getContractAt('MyTokenV1', proxyAddress);

	console.log('Owner:', owner.address);
	console.log('User1:', user1Address);

	// Mint tokens
	const mintTx = await token.mint(user1Address, ethers.parseEther('100'));

	await mintTx.wait();

	console.log('Minted 100 tokens to User1');

	// Check balances
	const ownerBalanceBefore = await token.balanceOf(owner.address);
	const userBalanceBefore = await token.balanceOf(user1Address);

	console.log(
		'Owner Balance Before Transfer:',
		ethers.formatEther(ownerBalanceBefore),
	);

	console.log(
		'User Balance Before Transfer:',
		ethers.formatEther(userBalanceBefore),
	);

	// Transfer from owner to user
	const transferTx = await token.transfer(
		user1Address,
		ethers.parseEther('25'),
	);

	await transferTx.wait();

	console.log('Transferred 25 tokens to User1');

	// Final balances
	const ownerBalance = await token.balanceOf(owner.address);
	const userBalance = await token.balanceOf(user1Address);

	console.log('Owner Balance:', ethers.formatEther(ownerBalance));

	console.log('User1 Balance:', ethers.formatEther(userBalance));
}

main().catch(error => {
	console.error(error);
	process.exitCode = 1;
});
