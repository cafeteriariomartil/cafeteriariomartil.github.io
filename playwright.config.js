const { defineConfig } = require('@playwright/test');
module.exports = defineConfig({
  testDir: 'tests',
  reporter: 'list',
  use: { baseURL: 'http://localhost:8123' },
  webServer: {
    command: 'node scripts/servidor.mjs 8123',
    url: 'http://localhost:8123/',
    reuseExistingServer: true,
  },
});
