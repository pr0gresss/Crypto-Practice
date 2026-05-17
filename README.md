# Crypto-Practice: NFT Contract Suite

Two Solidity smart contracts deployed on **Cronos Testnet**, demonstrating ERC-721 and ERC-1155 standards using OpenZeppelin.

1. **SoulboundVisitCardERC721** — Non-transferable (soulbound) student visit card
2. **GameCharacterCollectionERC1155** — Collection of 10 game characters with batch minting/transfers

---

## Deployed Contracts (Cronos Testnet)

| Contract | Address | Explorer |
|---|---|---|
| SoulboundVisitCardERC721 | `0x730C70F7D7E41bD7F9653aB2AA7926f4D8745228` | [View](https://explorer.cronos.org/testnet/address/0x730C70F7D7E41bD7F9653aB2AA7926f4D8745228) |
| GameCharacterCollectionERC1155 | `0xc612b330aab8aeA8F572450A734A40c71214EE62` | [View](https://explorer.cronos.org/testnet/address/0xc612b330aab8aeA8F572450A734A40c71214EE62) |

### Student Wallet
`0xde705eF842b8d0d6814c71Fe3eA967A2bA7d56D2`

### Transaction Hashes

| Action | Tx Hash | Explorer |
|---|---|---|
| Deploy ERC-721 | `0x52871d9c4cc6ff3ed292b85d234d680f903c8e7ead8ecdadddbf5789776a6461` | [View](https://explorer.cronos.org/testnet/tx/0x52871d9c4cc6ff3ed292b85d234d680f903c8e7ead8ecdadddbf5789776a6461) |
| Deploy ERC-1155 | `0x9ebcf661353dc21f0081733dcc3590337c93cafc8bc93c91dfc6bdcae9c57535` | [View](https://explorer.cronos.org/testnet/tx/0x9ebcf661353dc21f0081733dcc3590337c93cafc8bc93c91dfc6bdcae9c57535) |
| Mint Soulbound Card | `0x07f8d09f3f899243be2760a463de29688ff34e882b842007beff89a66758dd21` | [View](https://explorer.cronos.org/testnet/tx/0x07f8d09f3f899243be2760a463de29688ff34e882b842007beff89a66758dd21) |
| Batch Mint 10 Characters | `0x151733e9e214ea9c331315f33a2dbd8bebac88b2e27650ead74cc1506fd76845` | [View](https://explorer.cronos.org/testnet/tx/0x151733e9e214ea9c331315f33a2dbd8bebac88b2e27650ead74cc1506fd76845) |
| Batch Transfer 2 Characters | `0xaa0741efb4f4d8ce31a44092c90f7e0ce33c91ab17db011928ae6ca5ac7fefbf` | [View](https://explorer.cronos.org/testnet/tx/0xaa0741efb4f4d8ce31a44092c90f7e0ce33c91ab17db011928ae6ca5ac7fefbf) |

---

## Prerequisites

- Node.js 18+
- npm

## Setup

```bash
npm install
npx hardhat compile
```

## Contracts

### SoulboundVisitCardERC721

Each student can receive exactly **one** non-transferable visit card, minted by the contract owner.

**Metadata** (generated on-chain via Base64 data URI):

```json
{
  "name": "Soulbound Student Visit Card #1",
  "description": "Soulbound Student Visit Card for Dzmitry Tsublianok",
  "image": "ipfs://student-visit-cards/images/1.png",
  "attributes": [
    { "trait_type": "Student Name", "value": "Dzmitry Tsublianok" },
    { "trait_type": "Student ID", "value": "23HR-JS" },
    { "trait_type": "Course", "value": "23HR" },
    { "trait_type": "Year", "value": "2026" }
  ]
}
```

**Soulbound enforcement:**
- `_update` overridden — only minting (`from == 0`) and burning (`to == 0`) allowed
- `approve`, `setApprovalForAll` revert unconditionally
- `getApproved` returns `address(0)`, `isApprovedForAll` returns `false`
- `_isAuthorized` only allows the token owner (since approvals are disabled)

**Key functions:**

| Function | Description |
|---|---|
| `safeMint(to, studentName, studentID, course, year)` | Owner-only: mint a soulbound card |
| `getStudentInfo(tokenId)` | View on-chain student metadata |
| `hasMinted(address)` | Check if address already has a card |
| `tokenURI(tokenId)` | Returns on-chain Base64 data URI |

### GameCharacterCollectionERC1155

Collection of **10 distinct game characters** with full transfer and approval support.

**Character table:**

| ID | Name | Color | Speed | Strength | Rarity |
|----|------|-------|-------|----------|--------|
| 1 | Blaze Warrior | Red | 10 | 100 | Common |
| 2 | Aqua Mage | Blue | 20 | 90 | Common |
| 3 | Verdant Guardian | Green | 30 | 80 | Uncommon |
| 4 | Golden Paladin | Gold | 40 | 70 | Uncommon |
| 5 | Silver Shadow | Silver | 50 | 60 | Rare |
| 6 | Void Sorcerer | Purple | 60 | 50 | Rare |
| 7 | Ember Rogue | Orange | 70 | 40 | Epic |
| 8 | Frost Archer | Cyan | 80 | 30 | Epic |
| 9 | Crimson Valkyrie | Pink | 90 | 20 | Legendary |
| 10 | Obsidian Knight | Black | 100 | 10 | Legendary |

**Key functions:**

| Function | Description |
|---|---|
| `mintCharacter(tokenId, quantity, recipient)` | Owner-only: mint a single character |
| `mintBatchCharacters(ids[], qtys[], recipient)` | Owner-only: batch mint multiple tokens |
| `safeBatchTransferFrom(from, to, ids[], amounts[], data)` | Standard ERC-1155 batch transfer |
| `getCharacterAttributes(tokenId)` | View on-chain character stats |
| `uri(tokenId)` | Returns on-chain Base64 data URI |

---

## Deployment

### Local (Hardhat Network)

```bash
npm run deploy
```

### Cronos Testnet

Set `.env`:
```
CRONOS_RPC_URL=https://cronos-testnet.drpc.org
CRONOS_PRIVATE_KEY=your_private_key
USER1_ADDRESS=student_wallet_address
```

```bash
npm run deploy:testnet
```

### Minting Flow

The `scripts/deploy.js` script automates the full flow:

1. Deploy both contracts
2. Mint the soulbound visit card to the student (token 1) — transfer attempted & blocked ✓
3. Batch mint all 10 game characters (1 each) to the deployer
4. Batch transfer characters 1 & 2 from deployer to student

---

## Project Structure

```
├── contracts/
│   ├── SoulboundVisitCardERC721.sol
│   └── GameCharacterCollectionERC1155.sol
├── metadata/
│   ├── student-visit-card.json
│   ├── game-character-1.json  ...  game-character-10.json
│   └── README.md
├── scripts/
│   └── deploy.js
├── hardhat.config.js
├── package.json
└── README.md
```

## Security

- Both contracts use OpenZeppelin's audited `Ownable` for access control.
- The soulbound contract blocks all transfers and approvals after minting.
- Metadata is generated on-chain via Base64 data URIs — no external storage dependency.
- Reference JSONs in `metadata/` can be uploaded to IPFS for off-chain use.
