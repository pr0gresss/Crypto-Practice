// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "./MyTokenV1.sol";

contract MyTokenV2 is MyTokenV1 {

    function getVersion() public pure returns (uint256) {
        return 2;
    }
}