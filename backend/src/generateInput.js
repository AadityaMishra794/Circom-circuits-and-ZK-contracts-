const path = require("path");
const fs = require("fs");
const buildPoseidon = require("circomlibjs").buildPoseidon;

async function generateInput() {
  try {
    // Load Poseidon
    const poseidon = await buildPoseidon();

    // Your private inputs
    const secret = 12345;
    const balance = 1000;
    const nonce = 1;

    // Public input
    const transactionAmount = 100;

    // Calculate commitment using Poseidon
    const commitment = poseidon.F.toString(
      poseidon([BigInt(secret), BigInt(balance), BigInt(nonce)])
    );

    // Create input object
    const input = {
      secret: secret.toString(),
      balance: balance.toString(),
      nonce: nonce.toString(),
      transactionAmount: transactionAmount.toString(),
      commitment: commitment
    };

    // Create circuits directory if it doesn't exist
    const circuitsDir = path.join(__dirname, "..", "circuits");
    if (!fs.existsSync(circuitsDir)) {
      fs.mkdirSync(circuitsDir, { recursive: true });
    }

    // Write to input.json
    const inputPath = path.join(circuitsDir, "input.json");
    fs.writeFileSync(inputPath, JSON.stringify(input, null, 2));

    console.log("✓ Input file generated successfully!");
    console.log("📁 File location:", inputPath);
    console.log("\nGenerated values:");
    console.log("Secret:", secret);
    console.log("Balance:", balance);
    console.log("Nonce:", nonce);
    console.log("Transaction Amount:", transactionAmount);
    console.log("Commitment:", commitment);
  } catch (error) {
    console.error("Error generating input:", error.message);
    process.exit(1);
  }
}

generateInput();