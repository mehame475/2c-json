const { getValueByKeys, updateOrAddValueByKeys } = require("./object");

const configuration = {
  algorithm: "aes-256-gcm",
  iterations: 600000,
  key_length: 32,
  salt_length: 16,
  iv_length: 12,
  auth_tag_length: 16,
};

const VERSION = "v1";

function deriveKey(crypto, password, salt, config) {
  config = Object.assign(configuration, config);

  return new Promise((resolve, reject) => {
    crypto.pbkdf2(
      password,
      salt,
      config.iterations,
      config.key_length,
      "sha256",
      (error, key) => {
        if (error) return reject(error);
        resolve(key);
      },
    );
  });
}

function validateString(value, name) {
  if (typeof value !== "string") {
    throw new TypeError(`${name} must be a string`);
  }
}

async function encrypt(crypto, text, password, config) {
  config = Object.assign(configuration, config);

  validateString(text, "text");
  validateString(password, "password");

  const salt = crypto.randomBytes(config.salt_length);
  const iv = crypto.randomBytes(config.iv_length);

  const key = await deriveKey(crypto, password, salt);

  const cipher = crypto.createCipheriv(config.algorithm, key, iv);

  let encrypted = cipher.update(text, "utf8", "hex");
  encrypted += cipher.final("hex");

  const authTag = cipher.getAuthTag().toString("hex");

  return [
    VERSION,
    salt.toString("hex"),
    iv.toString("hex"),
    authTag,
    encrypted,
  ].join(":");
}

async function decrypt(crypto, cipherText, password, config) {
  config = Object.assign(configuration, config);

  validateString(cipherText, "cipherText");
  validateString(password, "password");

  const parts = cipherText.split(":");

  if (parts.length !== 5) {
    throw new Error("Invalid ciphertext format");
  }

  const [version, saltHex, ivHex, authTagHex, encryptedHex] = parts;

  if (version !== VERSION) {
    throw new Error("Unsupported encryption version");
  }

  const isValidHex = (value) =>
    /^[0-9a-f]*$/i.test(value) && value.length % 2 === 0;

  if (
    !isValidHex(saltHex) ||
    !isValidHex(ivHex) ||
    !isValidHex(authTagHex) ||
    !isValidHex(encryptedHex)
  ) {
    throw new Error("Invalid ciphertext encoding");
  }

  if (
    saltHex.length !== config.salt_length * 2 ||
    ivHex.length !== config.iv_length * 2 ||
    authTagHex.length !== config.auth_tag_length * 2
  ) {
    throw new Error("Invalid ciphertext parameters");
  }

  const salt = Buffer.from(saltHex, "hex");
  const iv = Buffer.from(ivHex, "hex");
  const authTag = Buffer.from(authTagHex, "hex");

  const key = await deriveKey(crypto, password, salt);

  const decipher = crypto.createDecipheriv(config.algorithm, key, iv);

  decipher.setAuthTag(authTag);

  let decrypted = decipher.update(encryptedHex, "hex", "utf8");
  decrypted += decipher.final("utf8");

  return decrypted;
}

async function updateEnc(crypto, hash, oldPassword, newPassword, config) {
  config = Object.assign(configuration, config);

  const plainText = await decrypt(crypto, hash, oldPassword, config);
  const newHash = await encrypt(crypto, plainText, newPassword, config);

  return newHash;
}

async function encObj(
  crypto,
  obj,
  keys = [],
  password = "",
  keyTarget = "",
  config = {},
) {
  config = Object.assign(configuration, config);

  const plainText = getValueByKeys(obj, keys);
  const cipher = await encrypt(crypto, plainText, password, config);

  // last keys for default
  if (keyTarget === "") {
    keyTarget = keys[keys.length - 1];
  }

  return updateOrAddValueByKeys(obj, keys, cipher, keyTarget);
}

module.exports = {
  encrypt,
  decrypt,
  updateEnc,
  encObj,
};
