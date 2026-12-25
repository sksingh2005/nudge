// Vercel sends every request that is not a file in dist/client here.
const path = require('node:path');
const { createRequestHandler } = require('expo-server/adapter/vercel');

module.exports = createRequestHandler({ build: path.join(__dirname, '../dist/server') });
