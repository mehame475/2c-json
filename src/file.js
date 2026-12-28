const { writeFileSync, readFileSync } = require("node:fs");

function writeJSONFileSync(path, content) {
  content = JSON.stringify(content, null, 2);

  try {
    writeFileSync(path, content, "utf8");
    console.log("Data successfully saved to disk");
  } catch (error) {
    throw new Error(error)
  }
}

function readJsonFileSync(path) {
  try {
    const data = readFileSync(path);

    return JSON.parse(data);
  } catch (error) {
    throw new Error(error)
  }
}

module.exports = {
  writeJSONFileSync,
  readJsonFileSync,
};
