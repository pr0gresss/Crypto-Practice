require('@nomicfoundation/hardhat-toolbox');
require('dotenv').config();

const { CRONOS_RPC_URL, CRONOS_PRIVATE_KEY } = process.env;

module.exports = {
	solidity: '0.8.20',
	networks: {
		cronosNetwork: {
			url: CRONOS_RPC_URL || '',
			accounts: CRONOS_PRIVATE_KEY ? [CRONOS_PRIVATE_KEY] : [],
		},
	},
};
