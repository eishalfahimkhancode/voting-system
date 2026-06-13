// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

contract KarachiVoting {
    address public admin;
    bool public electionActive;

    // Encrypted votes stored on the blockchain
    // Key is the hashed CNIC, Value is the RSA/AES encrypted vote payload
    mapping(string => string) public encryptedVotes;
    
    // To keep track if a hashed CNIC has voted
    mapping(string => bool) public hasVoted;

    // Array to store all encrypted votes for tallying later
    string[] public allEncryptedVotes;

    event VoteCast(string voterHash, string encryptedVote);
    event ElectionStarted();
    event ElectionClosed();

    modifier onlyAdmin() {
        require(msg.sender == admin, "Only admin can call this");
        _;
    }

    modifier onlyDuringElection() {
        require(electionActive, "Election is not active");
        _;
    }

    constructor() {
        admin = msg.sender;
        electionActive = true;
        emit ElectionStarted();
    }

    function castEncryptedVote(string memory voterHash, string memory encryptedVote) public onlyDuringElection {
        require(!hasVoted[voterHash], "Voter has already cast a vote");

        hasVoted[voterHash] = true;
        encryptedVotes[voterHash] = encryptedVote;
        allEncryptedVotes.push(encryptedVote);

        emit VoteCast(voterHash, encryptedVote);
    }

    function closeElection() public onlyAdmin {
        electionActive = false;
        emit ElectionClosed();
    }

    function openElection() public onlyAdmin {
        electionActive = true;
        emit ElectionStarted();
    }

    function getAllVotes() public view returns (string[] memory) {
        require(!electionActive, "Cannot reveal votes until election is closed");
        return allEncryptedVotes;
    }

    function getTotalVotesCount() public view returns (uint256) {
        return allEncryptedVotes.length;
    }
}
