require('@nomicfoundation/hardhat-toolbox');
require('@openzeppelin/hardhat-upgrades');
require('dotenv').config();

module.exports = {
	solidity: {
		version: '0.8.28',
		settings: {
			evmVersion: 'london',
		},
	},
	networks: {
		cronosTestnet: {
			url: process.env.CRONOS_RPC_URL,
			accounts: [process.env.CRONOS_PRIVATE_KEY],
			chainId: 338,
		},
	},
};
