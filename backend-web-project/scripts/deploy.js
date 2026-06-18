const hre = require("hardhat");
const fs = require('fs');
const path = require('path');

async function main() {
  console.log("Compiling contracts...");
  await hre.run('compile');

  console.log("Deploying KarachiVoting...");
  const KarachiVoting = await hre.ethers.getContractFactory("KarachiVoting");
  const voting = await KarachiVoting.deploy();
  await voting.waitForDeployment();

  const contractAddress = await voting.getAddress();
  console.log("KarachiVoting deployed to:", contractAddress);

  // Read ABI
  const artifactsPath = path.join(__dirname, '../artifacts/contracts/KarachiVoting.sol/KarachiVoting.json');
  const contractArtifact = JSON.parse(fs.readFileSync(artifactsPath, 'utf-8'));

  // Save address and ABI to a json file so backend can use it
  const deploymentData = {
    address: contractAddress,
    abi: contractArtifact.abi
  };

  const outputPath = path.join(__dirname, '../config/contractDeployment.json');
  fs.writeFileSync(outputPath, JSON.stringify(deploymentData, null, 2));
  console.log("Deployment info saved to config/contractDeployment.json");
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
