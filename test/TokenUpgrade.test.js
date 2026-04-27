const { expect } = require('chai');
const { ethers, upgrades } = require('hardhat');

describe('Upgradeable ERC20', function () {
	let token;
	let owner;
	let user;

	beforeEach(async function () {
		[owner, user] = await ethers.getSigners();

		const TokenV1 = await ethers.getContractFactory('MyTokenV1');

		token = await upgrades.deployProxy(
			TokenV1,
			['Upgradeable Token', 'UPT', ethers.parseEther('1000')],
			{
				initializer: 'initialize',
				kind: 'uups',
			},
		);

		await token.waitForDeployment();
	});

	it('Should mint and transfer tokens', async function () {
		await token.mint(user.address, ethers.parseEther('100'));

		expect(await token.balanceOf(user.address)).to.equal(
			ethers.parseEther('100'),
		);

		await token.connect(user).transfer(owner.address, ethers.parseEther('50'));

		expect(await token.balanceOf(user.address)).to.equal(
			ethers.parseEther('50'),
		);
	});

	it('Should upgrade correctly and preserve state', async function () {
		await token.mint(user.address, ethers.parseEther('100'));

		const balanceBefore = await token.balanceOf(user.address);

		const totalSupplyBefore = await token.totalSupply();

		const TokenV2 = await ethers.getContractFactory('MyTokenV2');

		const upgraded = await upgrades.upgradeProxy(
			await token.getAddress(),
			TokenV2,
		);

		const balanceAfter = await upgraded.balanceOf(user.address);

		const totalSupplyAfter = await upgraded.totalSupply();

		expect(balanceBefore).to.equal(balanceAfter);

		expect(totalSupplyBefore).to.equal(totalSupplyAfter);

		expect(await upgraded.getVersion()).to.equal(2);
	});
});
