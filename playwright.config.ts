import {defineConfig} from '@playwright/test'
const url='http://127.0.0.1:5734'
export default defineConfig({
 testDir:'tests/e2e',timeout:45000,expect:{timeout:10000},workers:2,reporter:'list',use:{baseURL:url,trace:'retain-on-failure'},
 webServer:{command:'npm run dev -- --port 5734 --strictPort',url,reuseExistingServer:!process.env.CI,timeout:60000},
 projects:[{name:'chromium',use:{browserName:'chromium',launchOptions:{args:['--enable-unsafe-swiftshader']}}},{name:'firefox',use:{browserName:'firefox',launchOptions:{executablePath:process.env.TEST_FIREFOX}}},{name:'webkit',use:{browserName:'webkit',launchOptions:{executablePath:process.env.TEST_WEBKIT}}}]
})
