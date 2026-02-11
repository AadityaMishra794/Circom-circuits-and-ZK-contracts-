pragma circom 2.0.0;

include "circomlib/circuits/poseidon.circom";
include "circomlib/circuits/bitify.circom"; // For Num2Bits to handle range checks

template WalletCircuit() {
    // ----------------------
    // Private inputs
    // ----------------------
    signal input secret;         // user’s private secret or NFC tag hash
    signal input balance;        // private balance
    signal input nonce;          // private nonce for uniqueness

    // ----------------------
    // Public inputs
    // ----------------------
    signal input transactionAmount;  // public transaction amount
    signal input commitment;         // public commitment stored on-chain

    // ----------------------
    // Step 1: Ensure balance >= transactionAmount
    // ----------------------
    signal diff;
    diff <== balance - transactionAmount;

    component diffBits = Num2Bits(64);  // ensures diff is non-negative (64-bit range)
    diffBits.in <== diff;

    // ----------------------
    // Step 2: Recreate Poseidon commitment
    // ----------------------
    component poseidonHash = Poseidon(3);
    poseidonHash.inputs[0] <== secret;
    poseidonHash.inputs[1] <== balance;
    poseidonHash.inputs[2] <== nonce;

    signal calcCommitment;
    calcCommitment <== poseidonHash.out;

    // ----------------------
    // Step 3: Enforce that recreated commitment equals public commitment
    // ----------------------
    calcCommitment === commitment;

    // ----------------------
    // Step 4: Output for verification
    // ----------------------
    signal output out;
    out <== calcCommitment;
}

// Instantiate the circuit
component main = WalletCircuit();
