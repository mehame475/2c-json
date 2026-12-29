#!/usr/bin/env node
const crypto = require("crypto");
const { Command } = require("commander");
const { encrypt, decrypt, encObj, updateEnc } = require("../src/crypto");
const dotenv = require("dotenv");
const { encryptJson, updateEncJson } = require("./action");
const { promptPassword } = require("../src/prompt");

dotenv.config();

const password = process.env.TWOC_JSON_PASSWORD;

// start: configuration
const configuration = {};

if (process.env.TWOC_JSON_ALGORITHM) {
  configuration["algorithm"] = process.env.TWOC_JSON_ALGORITHM;
}

if (process.env.TWOC_JSON_ITERATIONS) {
  configuration["iterations"] = process.env.TWOC_JSON_ITERATIONS;
}

if (process.env.TWOC_JSON_KEY_LENGTH) {
  configuration["key_length"] = process.env.TWOC_JSON_KEY_LENGTH;
}

if (process.env.TWOC_JSON_SALT_LENGTH) {
  configuration["salt_length"] = process.env.TWOC_JSON_SALT_LENGTH;
}

if (process.env.TWOC_JSON_IV_LENGTH) {
  configuration["iv_length"] = process.env.TWOC_JSON_IV_LENGTH;
}

if (process.env.TWOC_JSON_AUTH_TAG_LENGTH) {
  configuration["auth_tag_length"] = process.env.TWOC_JSON_AUTH_TAG_LENGTH;
}
// end: configuration

const program = new Command();

program
  .name("2c-json")
  .description("CLI and library for processing encryption and decryption json")
  .version("1.0.0");

// Command 1: encryption
program
  .command("encrypt")
  .description("Encrypt plain text")
  .argument("<text>", "Plain text for processing")
  .option("-p, --password <password>", "Default password when missing")
  .action(async (text, options) => {
    try {
      const secretKey = options?.password ?? password;
      if (secretKey == "") {
        throw new Error("secret key not set");
      }

      const output = await encrypt(crypto, text, secretKey, configuration);

      console.log(output);
    } catch (err) {
      console.error(`Error: ${err.message}`);
      process.exit(1);
    }
  });

// Command 2: decryption
program
  .command("decrypt")
  .description("Decrypt hash text")
  .argument("<hash>", "Hash text for processing")
  .option("-p, --password <password>", "Default password when missing")
  .action(async (hash, options) => {
    try {
      const secretKey = options?.password ?? password;
      if (secretKey == "") {
        throw new Error("secret key not set");
      }

      const output = await decrypt(crypto, hash, secretKey, configuration);

      console.log(output);
    } catch (err) {
      console.error(`Error: ${err.message}`);
      process.exit(1);
    }
  });

// Command 3: encryption json
program
  .command("encrypt-json")
  .description("Encrypt json based on key")
  .requiredOption("-f, --filepath <filepath>", "Filepath json")
  .requiredOption("-k, --keys <keys>", "Keys accessing json, separate by dot")
  .option("-p, --password <password>", "Default password when missing")
  .action(async (options) => {
    try {
      const secretKey = options?.password ?? password;
      if (!secretKey) {
        throw new Error("secret key not set");
      }

      console.log(options.filepath);

      await encryptJson(
        crypto,
        options.filepath,
        options.keys,
        secretKey,
        configuration,
      );

      console.log("successfully encrypt json");
    } catch (err) {
      console.error(`Error: ${err.message}`);
      process.exit(1);
    }
  });

// Command 4: update encryption
program
  .command("update-encrypt")
  .description("Update encrypted value key to new encryption")
  .argument("<hash>", "Hash text for processing")
  .option("-p, --password <password>", "Default new password when missing")
  .action(async (hash, options) => {
    const pass = await promptPassword("Old Password: ");

    try {
      const secretKey = options?.password ?? password;
      if (!secretKey) {
        throw new Error("secret key not set");
      }

      const newHash = await updateEnc(crypto, hash, pass, secretKey, configuration);

      console.log(newHash);
    } catch (error) {
      console.error(`Error: ${err.message}`);
      process.exit(1);
    }
  });

// Command 5: update encryption json file
program
  .command("update-encrypt-json")
  .description("Update encrypted json key to new encryption")
  .requiredOption("-f, --filepath <filepath>", "Filepath json")
  .requiredOption("-k, --key <key>", "Update encrypted value based on key")
  .option("-p, --password <password>", "Default new password when missing")
  .action(async (options) => {
    const oldPassword = await promptPassword("Old Password: ");

    try {
      const secretKey = options?.password ?? password;
      if (!secretKey) {
        throw new Error("secret key not set");
      }

      await updateEncJson(
        crypto,
        options.filepath,
        options.key,
        oldPassword,
        secretKey,
        configuration,
      );

      console.log("successfully update encrypt json");
    } catch (err) {
      console.error(`Error: ${err.message}`);
      process.exit(1);
    }
  });

program.parse();
