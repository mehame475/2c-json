Ini draft `README.md` dalam bahasa Inggris (standar repo/package CLI) yang langsung fokus ke cara setup environment variables dan penggunaan CLI-nya. Kamu bisa langsung copy-paste:

```markdown
# 2c-json

CLI and library for encrypting, decrypting, and rotating encrypted values in plain text and JSON files.

## Installation

Install globally via npm to use the `2c-json` CLI anywhere:

```bash
npm install -g 2c-json

```

Or run locally in your project:

```bash
npm install 2c-json

```

## Configuration (Environment Setup)

Before running the commands, set up your environment variables (e.g., via `.env` or shell export). All cryptographic parameters are optional and will fall back to library defaults if omitted.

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

> **Note:** Make sure to pass a password via the `-p, --password` flag or configure your default password environment variable so commands do not throw a `secret key not set` error.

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

## Command Reference

| Command | Arguments / Required Options | Optional Flags | Description |
| --- | --- | --- | --- |
| `encrypt` | `<text>` | `-p, --password <password>` | Encrypt plain text |
| `decrypt` | `<hash>` | `-p, --password <password>` | Decrypt hash text |
| `encrypt-json` | `-f, --filepath <path>`, `-k, --keys <keys>` | `-p, --password <password>` | Encrypt JSON value by dot-separated key |
| `update-encrypt` | `<hash>` | `-p, --password <password>` | Re-encrypt hash with a new password |
| `update-encrypt-json` | `-f, --filepath <path>`, `-k, --key <key>` | `-p, --password <password>` | Re-encrypt JSON key with a new password |

```