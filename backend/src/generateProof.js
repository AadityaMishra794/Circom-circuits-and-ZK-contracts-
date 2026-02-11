const path = require("path");
const fs = require("fs");
const { exec } = require("child_process");
const util = require("util");
const execPromise = util.promisify(exec);

async function generateProof() {
  try {
    const buildDir = path.join(__dirname, "..", "circuits", "build");
    const wtnsPath = path.join(buildDir, "wallet.wtns");
    const zkeyPath = path.join(buildDir, "wallet_final.zkey");
    const proofPath = path.join(buildDir, "proof.json");
    const publicSignalsPath = path.join(buildDir, "public.json");

    // Check if witness and zkey exist
    if (!fs.existsSync(wtnsPath)) {
      throw new Error(`Witness file not found at ${wtnsPath}`);
    }
    if (!fs.existsSync(zkeyPath)) {
      throw new Error(`Proving key not found at ${zkeyPath}`);
    }

    console.log("📂 Loading files...");
    console.log("  Witness:", wtnsPath);
    console.log("  Proving key:", zkeyPath);

    // Generate proof
    console.log("\n⏳ Generating proof...");
    console.log("   This may take a moment...\n");

    const proofCmd = `snarkjs groth16 prove ${zkeyPath} ${wtnsPath} ${proofPath} ${publicSignalsPath}`;
    await execPromise(proofCmd);

    console.log("✅ Proof generated successfully!");

    // Read and display proof
    const proof = JSON.parse(fs.readFileSync(proofPath, "utf8"));
    const publicSignals = JSON.parse(fs.readFileSync(publicSignalsPath, "utf8"));

    console.log("\n" + "=".repeat(60));
    console.log("📊 PROOF DETAILS");
    console.log("=".repeat(60));

    console.log("\n🔐 Proof:");
    console.log(JSON.stringify(proof, null, 2));

    console.log("\n📡 Public Signals:");
    publicSignals.forEach((signal, index) => {
      console.log(`  [${index}]: ${signal}`);
    });

    console.log("\n" + "=".repeat(60));
    console.log("📁 Generated files:");
    console.log("  📄 Proof:", proofPath);
    console.log("  📄 Public signals:", publicSignalsPath);
    console.log("\n✓ Next: Verify the proof!");
    console.log("✓ Run: node src/verify.js");

    return {
      proof,
      publicSignals
    };

  } catch (error) {
    console.error("❌ Error generating proof:", error.message);
    process.exit(1);
  }
}

generateProof();