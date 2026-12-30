import {defineConfig,devices} from '@playwright/test';
export default defineConfig({
 testDir:'tests/e2e',timeout:40_000,retries:0,workers:2,
 use:{baseURL:'http://127.0.0.1:3000',trace:'retain-on-failure',launchOptions:process.env.LOCAL_CHROMIUM?{executablePath:process.env.LOCAL_CHROMIUM,args:['--no-sandbox','--disable-dev-shm-usage']}:{}},
 projects:[{name:'desktop',use:{...devices['Desktop Chrome']}},{name:'mobile',use:{...devices['Pixel 7']}}],
 webServer:{command:'npm run start -- --hostname 127.0.0.1',url:'http://127.0.0.1:3000/api/health',reuseExistingServer:!process.env.CI,timeout:60_000}
});
