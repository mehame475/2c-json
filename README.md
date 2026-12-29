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

`2c-json` automatically loads environment variables via `dotenv` when imported as a library or run via CLI. Create a `.env` file in your project root and configure your variables using the template below:

```env
# ==========================================
# 2c-json Environment Configuration
# ==========================================

# Default secret password for encryption and decryption.
# Used automatically by the CLI when the -p / --password flag is omitted.
TWOC_JSON_PASSWORD=your-secret-password

# ------------------------------------------
# Optional Cryptographic Parameters
# Leave commented out to use library defaults.
# ------------------------------------------

# Cipher algorithm (e.g., aes-256-gcm, aes-256-cbc)
# TWOC_JSON_ALGORITHM=aes-256-gcm

# Number of PBKDF2 key derivation iterations
# TWOC_JSON_ITERATIONS=100000

# Derived key length in bytes
# TWOC_JSON_KEY_LENGTH=32

# Random salt length in bytes
# TWOC_JSON_SALT_LENGTH=16

# Initialization vector (IV) length in bytes
# TWOC_JSON_IV_LENGTH=12

# Authentication tag length in bytes (for AEAD modes like GCM)
# TWOC_JSON_AUTH_TAG_LENGTH=16

```

### Environment Variables Reference

| Variable | Required | Description |
| --- | --- | --- |
| `TWOC_JSON_PASSWORD` | Recommended | Default secret password used when the `-p, --password` CLI flag is omitted. |
| `TWOC_JSON_ALGORITHM` | No | Cipher algorithm used for encryption (e.g., `aes-256-gcm`). |
| `TWOC_JSON_ITERATIONS` | No | Number of PBKDF2 iterations for key derivation. |
| `TWOC_JSON_KEY_LENGTH` | No | Derived key length in bytes. |
| `TWOC_JSON_SALT_LENGTH` | No | Random salt length in bytes. |
| `TWOC_JSON_IV_LENGTH` | No | Initialization vector (IV) length in bytes. |
| `TWOC_JSON_AUTH_TAG_LENGTH` | No | Authentication tag length in bytes (for AEAD modes). |

> **Note:** For CLI commands, if `TWOC_JSON_PASSWORD` is not set in your environment and `-p, --password` is not provided, the CLI will exit with an `Error: secret key not set` message. Make sure to add `.env` to your `.gitignore` file so your actual secret key is never committed.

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

If `TWOC_JSON_PASSWORD` is configured in your `.env` file, you can omit the `-p, --password` flag on all commands below. Passing `-p` will override `TWOC_JSON_PASSWORD`.

### 1. Encrypt Plain Text

Encrypt a plain text string into a hash.

```bash
# Using TWOC_JSON_PASSWORD from .env
2c-json encrypt "my-secret-value"

# Or override with -p flag
2c-json encrypt "my-secret-value" -p "your-secret-password"
```

### 2. Decrypt Hash Text

Decrypt an encrypted hash back into plain text.

```bash
# Using TWOC_JSON_PASSWORD from .env
2c-json decrypt "<encrypted-hash>"

# Or override with -p flag
2c-json decrypt "<encrypted-hash>" -p "your-secret-password"
```

### 3. Encrypt Specific JSON Keys

Encrypt specific fields inside a JSON file in place. Use dot notation (`.`) for nested keys.

```bash
2c-json encrypt-json -f ./config.json -k "database.password"
```

### 4. Rotate / Update Encrypted Text

Re-encrypt an existing hash with a new password (uses `TWOC_JSON_PASSWORD` or `-p` as the new password). You will be prompted interactively to enter the old password.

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