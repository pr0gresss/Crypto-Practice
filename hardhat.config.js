require("@nomicfoundation/hardhat-toolbox");
require("dotenv").config();

/** @type import('hardhat/config').HardhatUserConfig */
module.exports = {
  solidity: {
    version: "0.8.27",
    settings: {
      viaIR: true,
      optimizer: {
        enabled: true,
        runs: 200,
      },
      evmVersion: "cancun",
    },
  },
  networks: {
    hardhat: {},
    cronosTestnet: {
      url: process.env.CRONOS_RPC_URL || "https://cronos-testnet.drpc.org",
      accounts: process.env.CRONOS_PRIVATE_KEY
        ? [process.env.CRONOS_PRIVATE_KEY]
        : [],
    },
  },
};
