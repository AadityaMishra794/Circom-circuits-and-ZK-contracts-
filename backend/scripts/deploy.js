// scripts/deploy.js
const hre = require("hardhat");

async function main() {
    console.log("═══════════════════════════════════════════════════════════");
    console.log("🚀 ZK Tap and Pay Wallet Deployment");
    console.log("═══════════════════════════════════════════════════════════\n");

    const [deployer] = await hre.ethers.getSigners();
    console.log("📍 Deploying from account:", deployer.address);
    
    const balance = await hre.ethers.provider.getBalance(deployer.address);
    console.log("💰 Account balance:", hre.ethers.formatEther(balance), "ETH\n");

    // Deploy Groth16Verifier
    console.log("📝 Step 1/2: Deploying Groth16Verifier...");
    const Groth16Verifier = await hre.ethers.getContractFactory("Groth16Verifier");
    const verifier = await Groth16Verifier.deploy();
    await verifier.waitForDeployment();
    const verifierAddress = await verifier.getAddress();
    console.log("✅ Groth16Verifier deployed to:", verifierAddress);
    console.log("⛽ Gas used: ~", (await hre.ethers.provider.getTransactionReceipt(verifier.deploymentTransaction().hash)).gasUsed.toString(), "\n");

    // Deploy ZKTapWallet (changed from ZKTapAndPayWallet)
    console.log("📝 Step 2/2: Deploying ZKTapWallet...");
    const ZKTapWallet = await hre.ethers.getContractFactory("ZKTapAndPayWallet");

    const wallet = await ZKTapWallet.deploy(verifierAddress);
    await wallet.waitForDeployment();
    const walletAddress = await wallet.getAddress();
    console.log("✅ ZKTapWallet deployed to:", walletAddress);
    console.log("⛽ Gas used: ~", (await hre.ethers.provider.getTransactionReceipt(wallet.deploymentTransaction().hash)).gasUsed.toString(), "\n");

    // Verify deployment
    console.log("🔍 Verifying deployment...");
    const storedVerifier = await wallet.verifier();
    console.log("Verifier in wallet contract:", storedVerifier);
    console.log("Matches deployed verifier:", storedVerifier === verifierAddress ? "✅ YES" : "❌ NO", "\n");

    // Summary
    console.log("═══════════════════════════════════════════════════════════");
    console.log("📋 DEPLOYMENT SUMMARY");
    console.log("═══════════════════════════════════════════════════════════");
    console.log("Network:              ", hre.network.name);
    console.log("Chain ID:             ", (await hre.ethers.provider.getNetwork()).chainId);
    console.log("Deployer:             ", deployer.address);
    console.log("Groth16Verifier:      ", verifierAddress);
    console.log("ZKTapWallet:          ", walletAddress);
    console.log("═══════════════════════════════════════════════════════════\n");

    // Save deployment info
    const fs = require('fs');
    const deploymentInfo = {
        network: hre.network.name,
        chainId: (await hre.ethers.provider.getNetwork()).chainId.toString(),
        deployer: deployer.address,
        contracts: {
            verifier: verifierAddress,
            wallet: walletAddress
        },
        timestamp: new Date().toISOString(),
        blockNumber: await hre.ethers.provider.getBlockNumber()
    };

    const filename = `deployments/deployment-${hre.network.name}-${Date.now()}.json`;
    fs.mkdirSync('deployments', { recursive: true });
    fs.writeFileSync(filename, JSON.stringify(deploymentInfo, null, 2));
    console.log("💾 Deployment info saved to:", filename);

    fs.writeFileSync(
        'deployments/latest.json',
        JSON.stringify(deploymentInfo, null, 2)
    );
    console.log("💾 Latest addresses saved to: deployments/latest.json\n");

    if (hre.network.name !== "hardhat" && hre.network.name !== "localhost") {
        console.log("═══════════════════════════════════════════════════════════");
        console.log("📝 VERIFY CONTRACTS ON BLOCK EXPLORER");
        console.log("═══════════════════════════════════════════════════════════");
        console.log("\nRun these commands to verify:\n");
        console.log(`npx hardhat verify --network ${hre.network.name} ${verifierAddress}`);
        console.log(`npx hardhat verify --network ${hre.network.name} ${walletAddress} ${verifierAddress}`);
        console.log("\n");
    }

    console.log("✅ Deployment complete!\n");
}

main()
    .then(() => process.exit(0))
    .catch((error) => {
        console.error("❌ Deployment failed:");
        console.error(error);
        process.exit(1);
    });