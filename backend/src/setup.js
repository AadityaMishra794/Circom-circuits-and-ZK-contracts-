const path = require("path");
const fs = require("fs");
const { exec } = require("child_process");
const util = require("util");
const execPromise = util.promisify(exec);

async function setup() {
  try {
    const buildDir = path.join(__dirname, "..", "circuits", "build");
    const r1csPath = path.join(buildDir, "wallet.r1cs");
    const ptauPath = path.join(buildDir, "pot12_0000.ptau");
    const ptauFinalPath = path.join(buildDir, "pot12_final.ptau");
    const zkeyPath = path.join(buildDir, "wallet_final.zkey");
    const vkeyPath = path.join(buildDir, "verification_key.json");

    // Step 1: Generate Powers of Tau
    console.log("⏳ Step 1: Generating Powers of Tau...");
    console.log("   This may take a minute...\n");

    const powersCmd = `snarkjs powersoftau new bn128 12 ${ptauPath}`;
    await execPromise(powersCmd);
    console.log("✅ Powers of Tau (phase 1) generated");

    // Step 2: Contribute to Phase 2
    console.log("\n⏳ Step 2: Preparing Powers of Tau for Phase 2...");
    const prepareCmd = `snarkjs powersoftau prepare phase2 ${ptauPath} ${ptauFinalPath}`;
    await execPromise(prepareCmd);
    console.log("✅ Powers of Tau finalized");

    // Step 3: Generate zKey
    console.log("\n⏳ Step 3: Generating Proving and Verification Keys...");
    const zkeyCmd = `snarkjs groth16 setup ${r1csPath} ${ptauFinalPath} ${zkeyPath}`;
    await execPromise(zkeyCmd);
    console.log("✅ Proving key generated");

    // Step 4: Export Verification Key
    console.log("\n⏳ Step 4: Exporting Verification Key...");
    const vkeyCmd = `snarkjs zkey export verificationkey ${zkeyPath} ${vkeyPath}`;
    await execPromise(vkeyCmd);
    console.log("✅ Verification key exported");

    console.log("\n" + "=".repeat(60));
    console.log("🎉 SETUP COMPLETE!");
    console.log("=".repeat(60));
    console.log("\n📁 Generated files:");
    console.log("  📄 Proving key:", zkeyPath);
    console.log("  📄 Verification key:", vkeyPath);
    console.log("  📄 Powers of Tau:", ptauFinalPath);
    console.log("\n✓ You can now generate proofs!");
    console.log("✓ Run: node src/generateProof.js");

  } catch (error) {
    console.error("❌ Error during setup:", error.message);
    process.exit(1);
  }
}

setup();