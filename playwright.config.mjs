import {defineConfig,devices} from '@playwright/test';
export default defineConfig({
  testDir:'./tests',
  testMatch:'**/*.spec.mjs',
  timeout:60000,
  workers:1,
  reporter:'list',
  use:{baseURL:process.env.BRIEFREADY_TEST_URL || 'http://127.0.0.1:3123',headless:!process.env.BRIEFREADY_HEADED},
  projects:[
    {name:'chromium',use:{...devices['Desktop Chrome']}},
    ...(process.platform==='win32' && !process.env.BRIEFREADY_RUN_FIREFOX ? [] :
      [{name:'firefox',use:{...devices['Desktop Firefox']}}]),
    {name:'webkit',use:{...devices['Desktop Safari']}},
    {name:'mobile-375',use:{...devices['iPhone 13'],viewport:{width:375,height:812}}}
  ],
  webServer:process.env.BRIEFREADY_TEST_URL?undefined:{
    command:'node node_modules/next/dist/bin/next dev --hostname 127.0.0.1 --port 3123',url:'http://127.0.0.1:3123',reuseExistingServer:false,timeout:120000
  }
});
