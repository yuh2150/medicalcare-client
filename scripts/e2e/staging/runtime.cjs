const path = require('node:path');

// Keep existing staging fixtures/evidence in AI; browser tooling belongs to the client.
const aiRoot = path.resolve(process.env.MEDICALCARE_AI_ROOT ||
  path.join(__dirname, '../../../../medicalcare-ai'));
const { chromium } = require('../../../.cache/browser-e2e/node_modules/playwright');

module.exports = { aiRoot, chromium };
