# 2c-json

CLI and Node.js library for encrypting, decrypting, and rotating encrypted values in plain text, JavaScript objects, and JSON files.

## Installation

Install globally via npm to use the `2c-json` CLI anywhere:

```bash
npm install -g 2c-json
```

Or install locally in your project to use it as a library:

```bash
npm install 2c-json
```

## Configuration (Environment Setup)

`2c-json` automatically loads environment variables via `dotenv` when imported as a library or run via CLI. Create a `.env` file in your project root or export the variables in your shell.

All cryptographic parameters are optional and will fall back to library defaults if omitted.

```env
# Optional: Cryptographic configuration
TWOC_JSON_ALGORITHM=aes-256-gcm
TWOC_JSON_ITERATIONS=100000
TWOC_JSON_KEY_LENGTH=32
TWOC_JSON_SALT_LENGTH=16
TWOC_JSON_IV_LENGTH=12
TWOC_JSON_AUTH_TAG_LENGTH=16
```

| Variable | Description |
| --- | --- |
| `TWOC_JSON_ALGORITHM` | Cipher algorithm used for encryption (e.g., `aes-256-gcm`). |
| `TWOC_JSON_ITERATIONS` | Number of PBKDF2 iterations for key derivation. |
| `TWOC_JSON_KEY_LENGTH` | Derived key length in bytes. |
| `TWOC_JSON_SALT_LENGTH` | Random salt length in bytes. |
| `TWOC_JSON_IV_LENGTH` | Initialization vector (IV) length in bytes. |
| `TWOC_JSON_AUTH_TAG_LENGTH` | Authentication tag length in bytes (for AEAD modes). |

> **Note for CLI users:** Make sure to pass a password via the `-p, --password` flag or configure your default password environment variable so commands do not throw a `secret key not set` error.

---

## Library Usage

Import `2c-json` into your Node.js application to encrypt/decrypt strings or object properties programmatically.

### Importing the Package

**CommonJS:**

```javascript
const twocJson = require("2c-json");
```

**ES Modules:**

```javascript
import twocJson from "2c-json";
```

### API Methods

#### 1. `encrypt(text, password)`

Encrypts a plain text string and returns the encrypted cipher text.

```javascript
async function run() {
  const cipherText = await twocJson.encrypt("my-secret-value", "your-secret-password");
  console.log(cipherText);
}
```

#### 2. `decrypt(cipherText, password)`

Decrypts an encrypted cipher text back to plain text.

```javascript
async function run() {
  const plainText = await twocJson.decrypt(cipherText, "your-secret-password");
  console.log(plainText); // "my-secret-value"
}
```

#### 3. `encryptObj(obj, keys, password, keyTarget)`

Encrypts specific properties inside a JavaScript object.

```javascript
async function run() {
  const config = {
    app: "my-service",
    database: {
      host: "localhost",
      password: "super-secret-db-password"
    }
  };

  const encryptedConfig = await twocJson.encryptObj(
    config,
    "database.password",
    "your-secret-password",
    "password" // keyTarget
  );

  console.log(encryptedConfig);
}
```

| Parameter | Type | Description |
| --- | --- | --- |
| `obj` | `Object` | Target JavaScript object to process. |
| `keys` | `string | Array` | Path/keys to locate the property inside `obj`. |
| `password` | `string` | Secret key used for encryption. |
| `keyTarget` | `string` | Target key identifier to encrypt. |

---

## CLI Usage

### 1. Encrypt Plain Text

Encrypt a plain text string into a hash.

```bash
2c-json encrypt "my-secret-value" -p "your-secret-password"
```

### 2. Decrypt Hash Text

Decrypt an encrypted hash back into plain text.

```bash
2c-json decrypt "<encrypted-hash>" -p "your-secret-password"
```

### 3. Encrypt Specific JSON Keys

Encrypt specific fields inside a JSON file in place. Use dot notation (`.`) for nested keys.

```bash
2c-json encrypt-json -f ./config.json -k "database.password" -p "your-secret-password"
```

### 4. Rotate / Update Encrypted Text

Re-encrypt an existing hash with a new password. You will be prompted interactively to enter the old password.

```bash
2c-json update-encrypt "<encrypted-hash>" -p "new-secret-password"
# Prompt: Old Password: ********
```

### 5. Rotate / Update Encrypted JSON Key

Re-encrypt a specific key in a JSON file using a new password. You will be prompted interactively for the old password.

```bash
2c-json update-encrypt-json -f ./config.json -k "database.password" -p "new-secret-password"
# Prompt: Old Password: ********
```

### CLI Command Reference

| Command | Arguments / Required Options | Optional Flags | Description |
| --- | --- | --- | --- |
| `encrypt` | `<text>` | `-p, --password <password>` | Encrypt plain text |
| `decrypt` | `<hash>` | `-p, --password <password>` | Decrypt hash text |
| `encrypt-json` | `-f, --filepath <path>`, `-k, --keys <keys>` | `-p, --password <password>` | Encrypt JSON value by dot-separated key |
| `update-encrypt` | `<hash>` | `-p, --password <password>` | Re-encrypt hash with a new password |
| `update-encrypt-json` | `-f, --filepath <path>`, `-k, --key <key>` | `-p, --password <password>` | Re-encrypt JSON key with a new password |