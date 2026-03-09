# Module 1 – Modern Cryptography

## Expected Results
1. Correct symmetric key  
2. Decrypted message  
3. Asymmetric public key  
4. Digital signature  
5. A brief step-by-step explanation of how results **1** and **2** were obtained.

# Solution

## 1. Finding the Correct Symmetric Key
Three possible **128-bit HEX keys** were provided:
```
68544020247570407220244063724074
54684020247570407220244063724074
54684020247570407220244063727440
```
A **SHA-256 hash** was also given:
```
f28fe539655fd6f7275a09b7c3508a3f81573fc42827ce34ddf1ec8d5c2421c3
```
### Step 1 – Convert HEX to String
Using the online [HEX to String converter](https://codebeautify.org/hex-string-converter):  
The HEX keys were converted to strings:
| HEX Key | Converted String |
|------|------|
| 68544020247570407220244063724074 | `hT@ $up@r $@cr@t` |
| 54684020247570407220244063724074 | `Th@ $up@r $@cr@t` |
| 54684020247570407220244063727440 | `Th@ $up@r $@crt@` |
### Step 2 – Generate SHA-256 Hashes
Using the [SHA-256 generator](https://tools.keycdn.com/sha256-online-generator):  
| String | SHA-256 Hash |
|------|------|
| `hT@ $up@r $@cr@t` | `8f7c7aa61c742c533c1911f3bf15a62641f01e8fcaceef252bf26a5f7a53b046` |
| `Th@ $up@r $@cr@t` | `f28fe539655fd6f7275a09b7c3508a3f81573fc42827ce34ddf1ec8d5c2421c3` |
| `Th@ $up@r $@crt@` | `c667de9c047a7481799b16d5c3f3547064f6cb7ac40b2145a02582b1c734c717` |
### Step 3 – Compare Hashes
The generated hashes were compared with the provided SHA-256 hash.  
The matching result was:
```
Th@ $up@r $@cr@t
```
### Result – Correct Symmetric Key
```
HEX: 54684020247570407220244063724074
STRING: Th@ $up@r $@cr@t
SHA-256: f28fe539655fd6f7275a09b7c3508a3f81573fc42827ce34ddf1ec8d5c2421c3
```
# 2. Decrypting the Message
Using the **AES-128 decoder**:  
http://aes.online-domain-tools.com/
### Given
**Encrypted message**
```
876b4e970c3516f333bcf5f16d546a87aaeea5588ead29d213557efc1903997e
```
**CBC Initialization Vector**
```
656e6372797074696f6e496e74566563
```
### Decrypted Output (HEX)
```
48 65 6c 6c 6f 20 42 6c 6f 63 6b 63 68 61 69 6e
21 0f 0f 0f 0f 0f 0f 0f 0f 0f 0f 0f 0f 0f 0f 0f
```
### ASCII Conversion
```
Hello Blockchain!
```
# Summary
**Correct Symmetric Key**
```
54684020247570407220244063724074
```
**Decrypted Message**
```
Hello Blockchain!
```
# 3. Generating an Asymmetric Elliptic Curve Key Pair
An asymmetric **Elliptic Curve (EC) key pair** was generated using the [ECDSA Sign & Verify tool](https://8gwifi.org/rsasignverifyfunctions.jsp):
### Elliptic Curve Used
```
secp256k1 (Bitcoin)
```
### EC Private Key (Signing Key)
```pem
-----BEGIN EC PRIVATE KEY-----
MHQCAQEEIIpkD/yr2EDHi5WOrwVSGx6vaT8V8Gl2o8iEb8uTT00JoAcGBSuBBAAK
oUQDQgAEXrKabkRWRJsGhH2bXbqC6sEi1Qx/MGFmnGesNHRqtcrZKViTc2/Qrp6y
9wZdI9YGBaWcAQI1D0v9IfwWBCF+Pw==
-----END EC PRIVATE KEY-----
```
### EC Public Key (Verification Key)
```pem
-----BEGIN PUBLIC KEY-----
MFYwEAYHKoZIzj0CAQYFK4EEAAoDQgAEXrKabkRWRJsGhH2bXbqC6sEi1Qx/MGFm
nGesNHRqtcrZKViTc2/Qrp6y9wZdI9YGBaWcAQI1D0v9IfwWBCF+Pw==
-----END PUBLIC KEY-----
```
# 4. Creating a Digital Signature
The decrypted plaintext message from the previous step was digitally signed using the **EC private key**.
### Message
```
Hello Blockchain!
```
### Digital Signature (Base64)
```
MEQCIAvsjdKXNded4A4aIjsFAwMyW/ehBnrY1CtjbbBs37/fAiANHDf2YUAZOZBSKdJBnDhwrGKmLYo2j80/jAfH00uPCA==
```
The signature was generated using **ECDSA with the secp256k1 curve**.  
Anyone with the corresponding **public key** can verify that the message has not been modified.
# Final Results
### Symmetric Key
```
54684020247570407220244063724074
```
### Decrypted Message
```
Hello Blockchain!
```
### Asymmetric Public Key
```pem
-----BEGIN PUBLIC KEY-----
MFYwEAYHKoZIzj0CAQYFK4EEAAoDQgAEXrKabkRWRJsGhH2bXbqC6sEi1Qx/MGFm
nGesNHRqtcrZKViTc2/Qrp6y9wZdI9YGBaWcAQI1D0v9IfwWBCF+Pw==
-----END PUBLIC KEY-----
```
### Digital Signature
```
MEQCIAvsjdKXNded4A4aIjsFAwMyW/ehBnrY1CtjbbBs37/fAiANHDf2YUAZOZBSKdJBnDhwrGKmLYo2j80/jAfH00uPCA==
```