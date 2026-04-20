const { expect } = require('chai');
const { ethers } = require('hardhat');

describe('MyToken', function () {
	const initialSupply = ethers.parseEther('1000000');

	let myToken, owner, addr1, addr2;

	async function deployFixture() {
		[owner, addr1, addr2] = await ethers.getSigners();
		const MyToken = await ethers.getContractFactory('MyToken');
		myToken = await MyToken.deploy(initialSupply);
		await myToken.waitForDeployment();
	}

	beforeEach(async function () {
		await deployFixture();
	});

	describe('Deployment', function () {
		it('sets the correct initial supply', async function () {
			expect(await myToken.totalSupply()).to.equal(initialSupply);
			expect(await myToken.balanceOf(owner.address)).to.equal(initialSupply);
		});
	});

	describe('Minting', function () {
		it('allows owner to mint tokens', async function () {
			const mintAmount = ethers.parseEther('500');

			await expect(
				myToken.mint(addr1.address, mintAmount),
			).to.changeTokenBalances(myToken, [addr1], [mintAmount]);

			expect(await myToken.totalSupply()).to.equal(initialSupply + mintAmount);
		});

		it('reverts when non-owner tries to mint', async function () {
			await expect(
				myToken.connect(addr1).mint(addr2.address, ethers.parseEther('1')),
			).to.be.revertedWithCustomError(myToken, 'OwnableUnauthorizedAccount');
		});
	});

	describe('Transfers', function () {
		it('transfers tokens between accounts', async function () {
			const transferAmount = ethers.parseEther('250');

			await expect(
				myToken.transfer(addr1.address, transferAmount),
			).to.changeTokenBalances(
				myToken,
				[owner, addr1],
				[-transferAmount, transferAmount],
			);
		});

		it('reverts when sender has insufficient balance', async function () {
			await expect(
				myToken.connect(addr1).transfer(addr2.address, ethers.parseEther('1')),
			).to.be.revertedWithCustomError(myToken, 'ERC20InsufficientBalance');
		});
	});
});
