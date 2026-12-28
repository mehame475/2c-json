"use strict";

const { encrypt, decrypt, encObj } = require("./crypto");

module.exports = (crypto, configuration = {}) => {
  const output = {};

  output.encrypt = (text, password) => {
    return encrypt(crypto, text, password, configuration);
  };

  output.decrypt = (cipherText, password) => {
    return decrypt(crypto, cipherText, password, configuration);
  };

  output.encryptObj = (obj, keys, password, keyTarget) => {
    return encObj(crypto, obj, keys, password, keyTarget);
  };

  return output;
};
