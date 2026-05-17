// SPDX-License-Identifier: MIT
pragma solidity ^0.8.27;

import "@openzeppelin/contracts/token/ERC1155/ERC1155.sol";
import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/utils/Strings.sol";
import "@openzeppelin/contracts/utils/Base64.sol";

contract GameCharacterCollectionERC1155 is ERC1155, Ownable {
    using Strings for uint256;

    uint256 public constant CHARACTER_COUNT = 10;

    struct CharacterAttribute {
        string color;
        uint256 speed;
        uint256 strength;
        string rarity;
    }

    mapping(uint256 => CharacterAttribute) private _attributes;
    mapping(uint256 => string) private _customURIs;

    string private _baseURIStorage;

    event CharacterMinted(
        uint256 indexed tokenId,
        uint256 quantity,
        address indexed recipient
    );

    event CharactersBatchMinted(
        uint256[] tokenIds,
        uint256[] quantities,
        address indexed recipient
    );

    constructor() ERC1155("") Ownable(msg.sender) {
        _baseURIStorage = "";
        _initializeCharacters();
    }

    function _initializeCharacters() private {
        string[10] memory colors = [
            "Red", "Blue", "Green", "Gold", "Silver",
            "Purple", "Orange", "Cyan", "Pink", "Black"
        ];

        uint256[10] memory speeds = [uint256(10), 20, 30, 40, 50, 60, 70, 80, 90, 100];
        uint256[10] memory strengths = [uint256(100), 90, 80, 70, 60, 50, 40, 30, 20, 10];
        string[10] memory rarities = [
            "Common", "Common", "Uncommon", "Uncommon", "Rare",
            "Rare", "Epic", "Epic", "Legendary", "Legendary"
        ];

        for (uint256 i = 1; i <= CHARACTER_COUNT; i++) {
            _attributes[i] = CharacterAttribute({
                color: colors[i - 1],
                speed: speeds[i - 1],
                strength: strengths[i - 1],
                rarity: rarities[i - 1]
            });
        }
    }

    function setBaseURI(string memory newBaseURI) external onlyOwner {
        _baseURIStorage = newBaseURI;
    }

    function setCustomURI(uint256 tokenId, string memory newURI) external onlyOwner {
        require(tokenId >= 1 && tokenId <= CHARACTER_COUNT, "Invalid token ID");
        _customURIs[tokenId] = newURI;
    }

    function uri(uint256 tokenId) public view override returns (string memory) {
        require(tokenId >= 1 && tokenId <= CHARACTER_COUNT, "URI query for nonexistent token");

        if (bytes(_customURIs[tokenId]).length > 0) {
            return _customURIs[tokenId];
        }

        string memory baseURI = _baseURIStorage;
        if (bytes(baseURI).length > 0) {
            return string(abi.encodePacked(baseURI, tokenId.toString(), ".json"));
        }

        CharacterAttribute memory attrs = _attributes[tokenId];
        string[10] memory names = [
            "Blaze Warrior", "Aqua Mage", "Verdant Guardian", "Golden Paladin",
            "Silver Shadow", "Void Sorcerer", "Ember Rogue", "Frost Archer",
            "Crimson Valkyrie", "Obsidian Knight"
        ];

        string memory json = string(
            abi.encodePacked(
                "{",
                '"name": "', names[tokenId - 1], '",',
                '"description": "Game character #', tokenId.toString(), ' from the collection.",',
                '"image": "ipfs://game-characters/images/', tokenId.toString(), '.png",',
                '"attributes": [',
                '{"trait_type": "Color", "value": "', attrs.color, '"},',
                '{"trait_type": "Speed", "value": "', attrs.speed.toString(), '"},',
                '{"trait_type": "Strength", "value": "', attrs.strength.toString(), '"},',
                '{"trait_type": "Rarity", "value": "', attrs.rarity, '"}',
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

    function getCharacterAttributes(
        uint256 tokenId
    ) external view returns (CharacterAttribute memory) {
        require(tokenId >= 1 && tokenId <= CHARACTER_COUNT, "Invalid token ID");
        return _attributes[tokenId];
    }

    function mintCharacter(
        uint256 tokenId,
        uint256 quantity,
        address recipient
    ) external onlyOwner {
        require(tokenId >= 1 && tokenId <= CHARACTER_COUNT, "Invalid token ID");
        require(recipient != address(0), "Cannot mint to zero address");
        require(quantity > 0, "Quantity must be greater than 0");

        _mint(recipient, tokenId, quantity, "");

        emit CharacterMinted(tokenId, quantity, recipient);
    }

    function mintBatchCharacters(
        uint256[] memory tokenIds,
        uint256[] memory quantities,
        address recipient
    ) external onlyOwner {
        require(recipient != address(0), "Cannot mint to zero address");
        require(tokenIds.length == quantities.length, "Array length mismatch");
        require(tokenIds.length > 0, "Must mint at least one token");

        for (uint256 i = 0; i < tokenIds.length; i++) {
            require(tokenIds[i] >= 1 && tokenIds[i] <= CHARACTER_COUNT, "Invalid token ID");
            require(quantities[i] > 0, "Quantity must be greater than 0");
        }

        _mintBatch(recipient, tokenIds, quantities, "");

        emit CharactersBatchMinted(tokenIds, quantities, recipient);
    }

    function batchTransfer(
        address from,
        address to,
        uint256[] memory ids,
        uint256[] memory amounts
    ) external {
        require(to != address(0), "Cannot transfer to zero address");
        require(ids.length == amounts.length, "Array length mismatch");
        require(ids.length > 0, "Must transfer at least one token");

        safeBatchTransferFrom(from, to, ids, amounts, "");
    }

    function supportsInterface(
        bytes4 interfaceId
    ) public view override(ERC1155) returns (bool) {
        return super.supportsInterface(interfaceId);
    }
}
