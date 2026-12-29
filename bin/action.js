const { encObj, updateEnc } = require("../src/crypto");
const { readJsonFileSync, writeJSONFileSync } = require("../src/file");
const { deepUpdateByKey, deepUpdateByKeyAsync } = require("../src/object");

async function encryptJson(crypto, path, keys, password, configuration) {
  try {
    const jsonData = readJsonFileSync(path);

    if (typeof keys == "string") {
      keys = keys.split(".");
    }

    const newJsonData = await encObj(
      crypto,
      jsonData,
      keys,
      password,
      keys[keys.length - 1],
      configuration,
    );

    writeJSONFileSync(path, newJsonData);
  } catch (error) {
    throw error;
  }
}

async function updateEncJson(
  crypto,
  path,
  key,
  oldPassword,
  newPassword,
  configuration,
) {
  try {
    const jsonData = readJsonFileSync(path);

    const newJsonData = await deepUpdateByKeyAsync(
      jsonData,
      key,
      async (value) =>
        await updateEnc(crypto, value, oldPassword, newPassword, configuration),
    );

    console.log(newJsonData)

    writeJSONFileSync(path, newJsonData);
  } catch (error) {
    throw error;
  }
}

module.exports = {
  encryptJson,
  updateEncJson,
};
