🧾 ZK Tap & Pay Wallet (Layer 2)

A Layer 2 zero-knowledge–based Tap & Pay wallet system designed for secure, private, and fast payments on Ethereum, built using Circom ZK circuits, Groth16 proofs, snarkjs, and smart contracts, with future NFC-based payments in mind.

This system does not rely on browser wallets like MetaMask for every transaction.
Users register and fund their wallet once, then perform proof-based tap-and-pay transactions using zero-knowledge verification.

🔐 Why ZK Tap & Pay?

Traditional on-chain payments:
Expose balances and transaction details
Require signatures for every transaction
Are expensive and slow on Ethereum Layer 1
This project uses Zero-Knowledge Proofs + Layer 2 concepts (ZK Rollup-style verification) to:
Keep balances and secrets private
Prove transaction validity without revealing state
Reduce on-chain computation
Enable fast, UX-friendly payment flows (ideal for NFC)

User
 ├─ Private Wallet State (secret, balance, nonce)
 ├─ NFC / Tap Interface (planned)
 │
 ├─ ZK Circuit (Circom)
 │   ├─ Balance check
 │   ├─ Commitment verification
 │   └─ Proof generation (snarkjs)
 │
 ├─ zkSNARK Proof (Groth16)
 │
 └─ Smart Contract
     ├─ Verifier Contract
     ├─ Wallet Contract
     └─ ETH Transfer to Merchant



🧩 Zero-Knowledge Circuit (Layer 2 Logic)

The Circom circuit acts as the Layer 2 verification layer, where all sensitive checks happen off-chain.

🔒 Private Inputs (never revealed)

secret – user’s private secret / NFC tag hash

balance – actual wallet balance

nonce – ensures uniqueness and prevents reuse

These values are used only to generate a witness, never published on-chain.

🌍 Public Inputs (safe to reveal)

transactionAmount – amount being paid

commitment – Poseidon hash committed on-chain

Public inputs define what is being proven, not the private state itself.

✅ Circuit Guarantees

The circuit enforces:

Balance ≥ transaction amount (range check using Num2Bits)

Correct commitment reconstruction using Poseidon hash

Equality check between reconstructed commitment and on-chain commitment

If any constraint fails, proof generation is impossible.

🔐 Commitments & Witness

User state is hashed as a Poseidon commitment:

commitment = Poseidon(secret, balance, nonce)


This commitment is stored on-chain during registration

During payment:

A witness is generated using private inputs

snarkjs generates a Groth16 proof

Only the proof + public inputs are sent on-chain

This ensures:

No balance leakage

No secret exposure

Cryptographic correctness

⚙️ Proof System & Tooling

Circom – ZK circuit definition

snarkjs – trusted setup, witness generation, proof generation

Groth16 – proving system



Powers of Tau (.ptau) – universal trusted setup

Verifier Contract – auto-generated from circuit

Typical flow:

Compile circuit

Generate .ptau file (Powers of Tau)

Generate proving & verification keys

Create witness

Generate zkSNARK proof

Verify proof on-chain

📜 Smart Contract Overview
🔗 Verifier Contract

Generated using snarkjs

Validates Groth16 proofs on-chain

Ensures cryptographic correctness

🏦 ZKTapAndPayWallet Contract
Key Features:

Commitment-based wallet system

Replay protection using nullifiers

Proof-based payment validation

ETH custody + controlled transfers


🚀 Layer 2 Benefits

This design mirrors ZK Rollup principles:

Heavy computation off-chain

Minimal on-chain verification

Fast confirmation

Lower gas costs

Privacy by default

This makes it suitable for:

NFC payments

Micropayments

Real-world POS systems

📡 NFC & Frontend (Planned)

A frontend layer is planned to support:

NFC-based tap-and-scan payments

Proof generation triggered by NFC interaction

Wallet-independent UX (no MetaMask popups)

This enables:

Fund once → tap → pay → done

🧪 Deployment Status

Circom circuit compiled and tested

Verifier contract generated

Smart contracts deployed on Ethereum testnet

Focused on correctness and production-style flows

🧠 Key Takeaway

This project demonstrates how Zero-Knowledge Proofs + Layer 2 design can enable private, fast, and user-friendly payments, suitable for real-world NFC-based tap-and-pay systems.