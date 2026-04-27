# Upgradeable ERC20 Token Lab Documentation

## Overview

This project demonstrates an upgradeable ERC20 token using the UUPS proxy pattern with OpenZeppelin upgradeable contracts and Hardhat.

The lab covers:

* Deploying an upgradeable ERC20 token (V1)
* Interacting with the proxy contract
* Minting and transferring tokens
* Upgrading the implementation to V2
* Preserving state after upgrade
* Managing configuration securely using environment variables

---

# Project Structure

```text
contracts/
├── MyTokenV1.sol
├── MyTokenV2.sol

scripts/
├── deploy.js
├── interact.js
├── upgrade.js

test/
├── ...

.env
hardhat.config.js
package.json
```

---

# Technologies Used

* Node.js
* Hardhat
* OpenZeppelin Upgradeable Contracts
* UUPS Proxy Pattern
* Ethers.js
* Cronos Testnet

---

# Installation

Clone the repository:

```bash
git clone https://github.com/pr0gresss/Crypto-Practice.git
cd Crypto-Practice
```

Install dependencies:

```bash
npm install
```

---

# Environment Configuration

Create a `.env` file in the project root:

```env
CRONOS_RPC_URL=https://cronos-testnet.drpc.org
CRONOS_PRIVATE_KEY=YOUR_PRIVATE_KEY

PROXY_ADDRESS=UPDATE_AFTER_DEPLOY
USER1_ADDRESS=YOUR_ACCOUNT_ADDRESS
```

---

# Available Scripts

| Command            | Description              |
| ------------------ | ------------------------ |
| `npm run compile`  | Compile smart contracts  |
| `npm run deploy`   | Deploy V1 token + proxy  |
| `npm run interact` | Mint and transfer tokens |
| `npm run upgrade`  | Upgrade proxy to V2      |
| `npm run test`     | Run automated tests      |

---

# Deployment Workflow

## 1. Compile Contracts

```bash
npm run compile
```

---

## 2. Deploy Upgradeable Token (V1)

Run:

```bash
npm run deploy
```

### Example Output

```bash
Proxy deployed to: 0x961D5daF63a9E16A55259D9D54bf305c6cbFfccd
Implementation V1: 0x488Fd7d51FC72041A8e636D7f5302548d3d11B84
```

---

# Token Interaction

## Minting and Transfers

Run:

```bash
npm run interact
```

### Example Output

```bash
Owner: 0xC365e6C80bA3bDd5eFD71517ca8aDA145744d8Fc
User1: 0xde705eF842b8d0d6814c71Fe3eA967A2bA7d56D2

Minted 100 tokens to User1

Owner Balance Before Transfer: 1000.0
User Balance Before Transfer: 100.0

Transferred 25 tokens to User1

Owner Balance: 975.0
User1 Balance: 125.0
```

---

# Upgrade to V2

## Upgrade Process

Run:

```bash
npm run upgrade
```

### Example Output

```bash
Upgrading...

Proxy upgraded successfully at:
0x961D5daF63a9E16A55259D9D54bf305c6cbFfccd

Implementation V2:
0x8847C06fC8ec383bB8eBA60B57f034E8e0815deE

Total Supply: 1100.0

Current Version: 2
```

---

# Proxy Architecture

## UUPS Proxy Pattern

This project uses the UUPS (Universal Upgradeable Proxy Standard) model.

Architecture:

```text
User
  ↓
Proxy Contract
  ↓
Implementation Contract (V1 / V2)
```


# Conclusion

This lab demonstrates a full upgradeable ERC20 workflow:

* Deploying a proxy-based token
* Interacting through the proxy
* Upgrading implementation logic
* Preserving on-chain state
* Managing configuration securely with environment variables

The project provides a practical introduction to upgradeable smart contract development using the UUPS proxy pattern on Cronos Testnet.
