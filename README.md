# Multi-Signature Wallet

A Solidity smart contract implementing a multi-signature wallet for secure fund management, requiring multiple owner approvals for transactions. Built with Hardhat for development and testing.

## Features

- Configurable number of owners and confirmation threshold
- Full transaction lifecycle: submit, confirm, execute, revoke
- Secure Ether transfer handling with checks-effects-interactions pattern
- Dynamic ownership management (add/remove owners, change threshold) via multi-sig transactions
- Comprehensive event logging for all critical actions
- Strict access control for owner-only operations

## Contract Design

### Data Structures
- `owners`: Array of owner addresses + mapping for O(1) ownership checks
- `transactions`: Array of `Transaction` structs storing recipient, value, calldata, execution status, and confirmation count
- `isConfirmed`: Nested mapping tracking per-owner confirmation status per transaction

### Transaction Lifecycle
1. **Submit**: Owner proposes a transaction (Ether transfer or contract call)
2. **Confirm**: Other owners approve the transaction
3. **Execute**: Once confirmation threshold is met, any owner can execute the transaction
4. **Revoke**: Owners can revoke their confirmation before execution

### Dynamic Ownership
All ownership changes (add/remove owners, threshold adjustments) require submitting a transaction to the multi-sig wallet itself, enforcing the same multi-approval process for governance changes.

## Deployment

1. Install dependencies:
   ```bash
   npm install
   ```

2. Compile contracts:
   ```bash
   npx hardhat compile
   ```

3. Deploy to local network:
   ```bash
   npx hardhat run scripts/deploy.js
   ```

## Testing

Run the full test suite:
```bash
npx hardhat test
```

Tests cover:
- Contract deployment and initialization
- Transaction submission/confirmation/execution/revocation
- Access control and edge cases
- Dynamic ownership management

## Interaction

Use Hardhat console to interact with the contract:
```bash
npx hardhat console
```

Example workflow:
```javascript
const MultiSigWallet = await ethers.getContractFactory("MultiSigWallet");
const wallet = await MultiSigWallet.attach("DEPLOYED_CONTRACT_ADDRESS");

// Submit 1 ETH transfer transaction
await wallet.submitTransaction("0xRecipientAddress", ethers.parseEther("1"), "0x");

// Confirm transaction (as another owner)
await wallet.confirmTransaction(0);

// Execute transaction (after threshold is met)
await wallet.executeTransaction(0);
```

## Security Considerations

- **Reentrancy Protection**: Uses checks-effects-interactions pattern by updating state before external calls
- **Access Control**: `onlyOwner` modifier restricts sensitive actions to registered owners
- **Input Validation**: Constructor validates unique owners, non-zero addresses, and valid threshold
- **Governance Safety**: Ownership changes require multi-sig approval, preventing unilateral modifications
- **Ether Safety**: Funds are only transferred via approved, executed transactions

## Multi-Sig Wallet Purpose

Multi-signature wallets enhance security by eliminating single-point-of-failure risks (e.g., stolen private keys). They are critical for:
- Securing institutional/DAO funds
- Enforcing collective decision-making in DeFi protocols
- Protecting high-value personal crypto holdings
