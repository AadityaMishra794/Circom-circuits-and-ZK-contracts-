const path = require("path");
const fs = require("fs");
const snarkjs = require("snarkjs");

async function generateWitness() {
  try {
    // Paths
    const wasmPath = path.join(
      __dirname,
      "..",
      "circuits",
      "build",
      "wallet_js",
      "wallet.wasm"
    );
    const inputPath = path.join(
      __dirname,
      "..",
      "circuits",
      "input.json"
    );
    const wtnsPath = path.join(
      __dirname,
      "..",
      "circuits",
      "build",
      "wallet.wtns"
    );

    // Check if files exist
    if (!fs.existsSync(wasmPath)) {
      throw new Error(`WASM file not found at ${wasmPath}`);
    }
    if (!fs.existsSync(inputPath)) {
      throw new Error(`Input file not found at ${inputPath}`);
    }

    console.log("📂 Loading files...");
    console.log("  WASM:", wasmPath);
    console.log("  Input:", inputPath);

    // Read input
    const input = JSON.parse(fs.readFileSync(inputPath, "utf8"));

    console.log("\n🔄 Generating witness...");
    console.log("Input values:");
    console.log("  Secret:", input.secret);
    console.log("  Balance:", input.balance);
    console.log("  Nonce:", input.nonce);
    console.log("  Transaction Amount:", input.transactionAmount);
    console.log("  Commitment:", input.commitment);

    // Generate witness
    await snarkjs.wtns.calculate(
      input,
      wasmPath,
      wtnsPath
    );

    console.log("\n✅ Witness generated successfully!");
    console.log("📁 Witness file:", wtnsPath);
    console.log("\n✓ Ready for proof generation!");

    return {
      wtnsPath
    };
  } catch (error) {
    console.error("❌ Error generating witness:", error.message);
    process.exit(1);
  }
}

generateWitness();