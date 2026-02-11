const path = require("path");
const fs = require("fs");
const { exec } = require("child_process");
const util = require("util");
const execPromise = util.promisify(exec);

async function verify() {
  try {
    const buildDir = path.join(__dirname, "..", "circuits", "build");
    const proofPath = path.join(buildDir, "proof.json");
    const publicSignalsPath = path.join(buildDir, "public.json");
    const vkeyPath = path.join(buildDir, "verification_key.json");

    // Check if files exist
    if (!fs.existsSync(proofPath)) {
      throw new Error(`Proof file not found at ${proofPath}`);
    }
    if (!fs.existsSync(publicSignalsPath)) {
      throw new Error(`Public signals file not found at ${publicSignalsPath}`);
    }
    if (!fs.existsSync(vkeyPath)) {
      throw new Error(`Verification key not found at ${vkeyPath}`);
    }

    console.log("📂 Loading files...");
    console.log("  Proof:", proofPath);
    console.log("  Public signals:", publicSignalsPath);
    console.log("  Verification key:", vkeyPath);

    // Read files
    const proof = JSON.parse(fs.readFileSync(proofPath, "utf8"));
    const publicSignals = JSON.parse(fs.readFileSync(publicSignalsPath, "utf8"));
    const vkey = JSON.parse(fs.readFileSync(vkeyPath, "utf8"));

    // Verify proof
    console.log("\n⏳ Verifying proof...\n");

    const verifyCmd = `snarkjs groth16 verify ${vkeyPath} ${publicSignalsPath} ${proofPath}`;
    
    try {
      await execPromise(verifyCmd);
      
      console.log("=".repeat(60));
      console.log("✅ PROOF VERIFIED SUCCESSFULLY!");
      console.log("=".repeat(60));
      console.log("\n🎉 Your zero-knowledge proof is VALID!");
      console.log("\n📊 Details:");
      console.log("  ✓ Circuit: wallet.circom");
      console.log("  ✓ Proof type: Groth16");
      console.log("  ✓ Curve: BN128");
      console.log("\n📡 Public Signals (visible on-chain):");
      publicSignals.forEach((signal, index) => {
        console.log(`  [${index}]: ${signal}`);
      });
      console.log("\n💡 This proof proves you know the secret data without revealing it!");
      console.log("=".repeat(60));

    } catch (error) {
      console.log("=".repeat(60));
      console.log("❌ PROOF VERIFICATION FAILED!");
      console.log("=".repeat(60));
      console.log("\n❌ The proof is INVALID");
      console.log("\nPossible reasons:");
      console.log("  • The proof doesn't match the public signals");
      console.log("  • The inputs used to generate the proof were incorrect");
      console.log("  • The verification key is incorrect");
      console.log("=".repeat(60));
      process.exit(1);
    }

  } catch (error) {
    console.error("❌ Error during verification:", error.message);
    process.exit(1);
  }
}

verify();