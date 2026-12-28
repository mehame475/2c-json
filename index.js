const crypto = require('crypto')
const dotenv = require('dotenv')
const src = require('./src')

dotenv.config()

const configuration = {}

if (process.env.TWOC_JSON_ALGORITHM) {
  configuration['algorithm'] = process.env.TWOC_JSON_ALGORITHM
}

if (process.env.TWOC_JSON_ITERATIONS) {
  configuration['iterations'] = process.env.TWOC_JSON_ITERATIONS
}

if (process.env.TWOC_JSON_KEY_LENGTH) {
  configuration['key_length'] = process.env.TWOC_JSON_KEY_LENGTH
}

if (process.env.TWOC_JSON_SALT_LENGTH) {
  configuration['salt_length'] = process.env.TWOC_JSON_SALT_LENGTH
}

if (process.env.TWOC_JSON_IV_LENGTH) {
  configuration['iv_length'] = process.env.TWOC_JSON_IV_LENGTH
}

if (process.env.TWOC_JSON_AUTH_TAG_LENGTH) {
  configuration['auth_tag_length'] = process.env.TWOC_JSON_AUTH_TAG_LENGTH
}

module.exports = src(crypto, configuration)