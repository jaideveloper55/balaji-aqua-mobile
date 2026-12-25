// Adds the Firebase file if it exists (needed for order alerts)
const { existsSync } = require("fs");
const { join } = require("path");

const FIREBASE = "./google-services.json";

module.exports = ({ config }) =>
  existsSync(join(__dirname, FIREBASE))
    ? { ...config, android: { ...config.android, googleServicesFile: FIREBASE } }
    : config;
