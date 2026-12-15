import * as base from '@playwright/test';
import { Page, request } from '@playwright/test';
import { APIUtils } from './APIUtils';
import { uniqueUser } from './testData';

export const customtest = base.test.extend<{ apiUtils: APIUtils; loggedInPage: Page }>({
    // eslint-disable-next-line no-empty-pattern
    apiUtils: async ({}, use) => {
        const apiContext = await request.newContext();
        const apiUtils = new APIUtils(apiContext);
        await apiUtils.register(uniqueUser());
        await use(apiUtils);
        await apiContext.dispose();
    },

    loggedInPage: async ({ browser, apiUtils, baseURL }, use) => {
        const context = await browser.newContext({
            baseURL: baseURL,
            storageState: {
                cookies: [],
                origins: [
                    {
                        origin: baseURL!,
                        localStorage: [{ name: 'jwtToken', value: apiUtils.token }],
                    },
                ],
            },
        });
        const page = await context.newPage();
        await use(page);
        await context.close();
    },
});
