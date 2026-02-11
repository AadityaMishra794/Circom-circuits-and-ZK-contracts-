const path = require("path");
const fs = require("fs");
const { exec } = require("child_process");
const util = require("util");
const execPromise = util.promisify(exec);

async function generateSolidityVerifier() {
  try {
    const buildDir = path.join(__dirname, "..", "circuits", "build");
    const zkeyPath = path.join(buildDir, "wallet_final.zkey");
    const verifierPath = path.join(buildDir, "Verifier.sol");
    const contractsDir = path.join(__dirname, "..", "contracts");

    // Check if zkey exists
    if (!fs.existsSync(zkeyPath)) {
      throw new Error(`Proving key not found at ${zkeyPath}`);
    }

    // Create contracts directory if it doesn't exist
    if (!fs.existsSync(contractsDir)) {
      fs.mkdirSync(contractsDir, { recursive: true });
    }

    console.log("⏳ Generating Solidity Verifier Contract...\n");

    // Generate Solidity verifier
    const verifierCmd = `snarkjs zkey export solidityverifier ${zkeyPath} ${verifierPath}`;
    await execPromise(verifierCmd);

    console.log("✅ Solidity verifier generated!");

    // Read the generated verifier
    const verifierCode = fs.readFileSync(verifierPath, "utf8");

    // Copy to contracts directory
    const contractPath = path.join(contractsDir, "Verifier.sol");
    fs.copyFileSync(verifierPath, contractPath);

    console.log("\n" + "=".repeat(60));
    console.log("🎉 SOLIDITY VERIFIER CREATED!");
    console.log("=".repeat(60));
    console.log("\n📁 Generated files:");
    console.log("  📄 Verifier contract:", contractPath);
    console.log("\n📝 Contract Details:");
    console.log("  • Contract name: Verifier");
    console.log("  • Type: Groth16 verifier");
    console.log("  • Curve: BN128");
    console.log("\n🔧 How to use in your wallet contract:");
    console.log(`
pragma solidity ^0.8.0;

import "./Verifier.sol";

contract WalletContract {
    Verifier public verifier;

    constructor(address _verifier) {
        verifier = Verifier(_verifier);
    }

    function verifyTransaction(
        uint[2] memory a,
        uint[2][2] memory b,
        uint[2] memory c,
        uint[1] memory input
    ) public view returns (bool) {
        return verifier.verifyProof(a, b, c, input);
    }
}
    `);

    console.log("\n✓ Deploy Verifier.sol first");
    console.log("✓ Import it in your main wallet contract");
    console.log("✓ Call verifyProof() to verify ZK proofs");
    console.log("=".repeat(60));

  } catch (error) {
    console.error("❌ Error generating Solidity verifier:", error.message);
    process.exit(1);
  }
}

generateSolidityVerifier();