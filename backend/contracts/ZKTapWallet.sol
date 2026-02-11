// SPDX-License-Identifier: MIT
pragma solidity ^0.8.21;

interface IGroth16Verifier {
    function verifyProof(
        uint[2] calldata _pA,
        uint[2][2] calldata _pB,
        uint[2] calldata _pC,
        uint[3] calldata _pubSignals
    ) external view returns (bool);
}


contract ZKTapAndPayWallet {
    
    // ═══════════════════════════════════════════════════════════════════════
    // STATE VARIABLES
    // ═══════════════════════════════════════════════════════════════════════
    

    IGroth16Verifier public immutable verifier;
    
    /// @notice Maps commitment to balance in wei
    mapping(uint256 => uint256) public balances;
    
    /// @notice Maps commitment to registration status
    mapping(uint256 => bool) public isRegistered;
    
    /// @notice Tracks used nullifiers for replay protection
    mapping(uint256 => bool) public usedNullifiers;
    
    // ═══════════════════════════════════════════════════════════════════════
    // EVENTS
    // ═══════════════════════════════════════════════════════════════════════
    
    event UserRegistered(uint256 indexed commitment);
    event Deposit(uint256 indexed commitment, uint256 amount);
    event Payment(
        uint256 indexed commitment,
        uint256 indexed nullifier,
        address indexed merchant,
        uint256 amount
    );
    
    // ═══════════════════════════════════════════════════════════════════════
    // CONSTRUCTOR
    // ═══════════════════════════════════════════════════════════════════════
    
    constructor(address _verifier) {
        require(_verifier != address(0), "Invalid verifier");
        verifier = IGroth16Verifier(_verifier);
    }
    
    // ═══════════════════════════════════════════════════════════════════════
    // REGISTRATION
    // ═══════════════════════════════════════════════════════════════════════
    
   
    function register(uint256 commitment) external {
        require(commitment != 0, "Invalid commitment");
        require(!isRegistered[commitment], "Already registered");
        
        isRegistered[commitment] = true;
        
        emit UserRegistered(commitment);
    }
    
    // ═══════════════════════════════════════════════════════════════════════
    // FUNDING

    function deposit(uint256 commitment) external payable {
        require(commitment != 0, "Invalid commitment");
        require(isRegistered[commitment], "Not registered");
        require(msg.value > 0, "Must send ETH");
        
        balances[commitment] += msg.value;
        
        emit Deposit(commitment, msg.value);
    }
    
    function tapAndPay(
        uint256 commitment,
        uint256 amount,
        uint256 nullifier,
        address merchant,
        uint[2] calldata pA,
        uint[2][2] calldata pB,
        uint[2] calldata pC
    ) external {
        // Validate inputs
        require(commitment != 0, "Invalid commitment");
        require(amount > 0, "Invalid amount");
        require(nullifier != 0, "Invalid nullifier");
        require(merchant != address(0), "Invalid merchant");
        
        // Check registration
        require(isRegistered[commitment], "Not registered");
        
        // Replay protection
        require(!usedNullifiers[nullifier], "Nullifier already used");
        
        // Check balance (on-chain balance is source of truth)
        require(balances[commitment] >= amount, "Insufficient balance");

        uint[3] memory pubSignals;
        pubSignals[0] = commitment;
        pubSignals[1] = amount;
        pubSignals[2] = nullifier;
        
        require(
            verifier.verifyProof(pA, pB, pC, pubSignals),
            "Invalid proof"
        );
        
        // Mark nullifier as used (prevents replay)
        usedNullifiers[nullifier] = true;
        
        // Deduct balance before transfer
        balances[commitment] -= amount;
        
        // Transfer ETH to merchant
        (bool success, ) = merchant.call{value: amount}("");
        require(success, "Transfer failed");
        
        emit Payment(commitment, nullifier, merchant, amount);
    }
    
    // ═══════════════════════════════════════════════════════════════════════
    // VIEW FUNCTIONS
    // ═══════════════════════════════════════════════════════════════════════
    
  
    function getBalance(uint256 commitment) external view returns (uint256) {
        return balances[commitment];
    }
    
   
    function checkRegistration(uint256 commitment) external view returns (bool) {
        return isRegistered[commitment];
    }
    
    function isNullifierUsed(uint256 nullifier) external view returns (bool) {
        return usedNullifiers[nullifier];
    }
    
  
    function getTotalPooled() external view returns (uint256) {
        return address(this).balance;
    }
    
    // ═══════════════════════════════════════════════════════════════════════
    // REJECT DIRECT TRANSFERS
    // ═══════════════════════════════════════════════════════════════════════
    
    receive() external payable {
        revert("Use deposit() function");
    }
    
    fallback() external payable {
        revert("Invalid function call");
    }
}