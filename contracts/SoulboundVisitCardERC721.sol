// SPDX-License-Identifier: MIT
pragma solidity ^0.8.27;

import "@openzeppelin/contracts/token/ERC721/ERC721.sol";
import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/utils/Strings.sol";
import "@openzeppelin/contracts/utils/Base64.sol";

contract SoulboundVisitCardERC721 is ERC721, Ownable {
    using Strings for uint256;

    uint256 private _nextTokenId;

    struct StudentInfo {
        string studentName;
        string studentID;
        string course;
        uint256 year;
    }

    mapping(uint256 => StudentInfo) private _studentInfo;
    mapping(address => bool) private _hasMinted;

    string private _baseTokenURI;
    string private _imageBaseURI;

    event VisitCardMinted(
        uint256 indexed tokenId,
        address indexed student,
        string studentName,
        string studentID,
        string course,
        uint256 year
    );

    constructor()
        ERC721("Soulbound Student Visit Card", "SSVC")
        Ownable(msg.sender)
    {
        _baseTokenURI = "";
        _imageBaseURI = "ipfs://student-visit-cards/images/";
        _nextTokenId = 1;
    }

    function _baseURI() internal view override returns (string memory) {
        return _baseTokenURI;
    }

    function setBaseURI(string memory newBaseURI) external onlyOwner {
        _baseTokenURI = newBaseURI;
    }

    function setImageBaseURI(string memory newImageURI) external onlyOwner {
        _imageBaseURI = newImageURI;
    }

    function tokenURI(
        uint256 tokenId
    ) public view override returns (string memory) {
        _requireOwned(tokenId);

        string memory baseURI = _baseURI();
        if (bytes(baseURI).length > 0) {
            return
                string(abi.encodePacked(baseURI, tokenId.toString(), ".json"));
        }

        StudentInfo memory info = _studentInfo[tokenId];

        string memory json = string(
            abi.encodePacked(
                "{",
                '"name": "Soulbound Student Visit Card #',
                tokenId.toString(),
                '",',
                '"description": "Soulbound Student Visit Card for ',
                info.studentName,
                '",',
                '"image": "',
                _imageBaseURI,
                tokenId.toString(),
                '.png",',
                '"attributes": [',
                '{"trait_type": "Student Name", "value": "',
                info.studentName,
                '"},',
                '{"trait_type": "Student ID", "value": "',
                info.studentID,
                '"},',
                '{"trait_type": "Course", "value": "',
                info.course,
                '"},',
                '{"trait_type": "Year", "value": "',
                info.year.toString(),
                '"}',
                "]",
                "}"
            )
        );

        return
            string(
                abi.encodePacked(
                    "data:application/json;base64,",
                    Base64.encode(bytes(json))
                )
            );
    }

    function getStudentInfo(
        uint256 tokenId
    ) external view returns (StudentInfo memory) {
        _requireOwned(tokenId);
        return _studentInfo[tokenId];
    }

    function hasMinted(address student) external view returns (bool) {
        return _hasMinted[student];
    }

    function safeMint(
        address to,
        string memory studentName,
        string memory studentID,
        string memory course,
        uint256 year
    ) external onlyOwner {
        require(to != address(0), "Cannot mint to zero address");
        require(!_hasMinted[to], "Student already has a visit card");

        uint256 tokenId = _nextTokenId;
        _nextTokenId++;

        _safeMint(to, tokenId);

        _studentInfo[tokenId] = StudentInfo({
            studentName: studentName,
            studentID: studentID,
            course: course,
            year: year
        });

        _hasMinted[to] = true;

        emit VisitCardMinted(tokenId, to, studentName, studentID, course, year);
    }

    function _update(
        address to,
        uint256 tokenId,
        address auth
    ) internal override returns (address) {
        address from = _ownerOf(tokenId);

        if (from != address(0) && to != address(0)) {
            revert("Soulbound: token cannot be transferred");
        }

        return super._update(to, tokenId, auth);
    }

    function approve(address, uint256) public pure override {
        revert("Soulbound: approvals are disabled");
    }

    function setApprovalForAll(address, bool) public pure override {
        revert("Soulbound: approvals are disabled");
    }

    function getApproved(uint256) public pure override returns (address) {
        return address(0);
    }

    function isApprovedForAll(address, address) public pure override returns (bool) {
        return false;
    }

    function _isAuthorized(
        address owner,
        address spender,
        uint256
    ) internal pure override returns (bool) {
        return spender == owner;
    }

    function totalSupply() external view returns (uint256) {
        return _nextTokenId - 1;
    }
}
