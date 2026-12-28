const { encObj } = require("../src/crypto")
const { readJsonFileSync, writeJSONFileSync } = require("../src/file")

async function encryptJson(crypto, path, keys, password, configuration) {
  try {
    const jsonData = readJsonFileSync(path)
  
    if (typeof keys == "string") {
      keys = keys.split(".")
    }

    const newJsonData = await encObj(
      crypto, jsonData,
      keys, password, keys[keys.length - 1],
      configuration,
    )

    writeJSONFileSync(path, newJsonData)
  } catch (error) {
    throw error
  }
}

module.exports = {
  encryptJson
}