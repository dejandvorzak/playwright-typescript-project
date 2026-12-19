import { defineConfig } from '@playwright/test';
import { createAzurePlaywrightConfig, ServiceOS } from '@azure/playwright';
import { DefaultAzureCredential } from '@azure/identity';
import config from './playwright.config';

/* Learn more about service configuration at https://aka.ms/pww/docs/config */
export default defineConfig(
  config,
  createAzurePlaywrightConfig(config, {
    exposeNetwork: '<loopback>',
    connectTimeout: 3 * 60 * 1000, // 3 minutes
    os: ServiceOS.LINUX,
    credential: new DefaultAzureCredential(),
  }),
  /*
  Reporters are inherited from playwright.config.ts (list + html).
  The Playwright Workspaces reporter (@azure/playwright/reporter) is not used: it requires the
  Storage Blob Data Contributor role on the workspace storage account. See https://aka.ms/pww-reporting
  */
);
