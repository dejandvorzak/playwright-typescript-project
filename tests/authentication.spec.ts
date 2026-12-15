import { test, expect, request } from '@playwright/test';
import { customtest } from '../utils/fixtures';
import { POManager } from '../pageobjects/POManager';
import { APIUtils } from '../utils/APIUtils';
import { uniqueUser } from '../utils/testData';
import dataSet from '../utils/registerValidationData.json';

test.describe('Authentication', () => {
    test.describe('as a guest', () => {
        test('@Smoke sign up with valid data', async ({ page }) => {
            const poManager = new POManager(page);
            const registerPage = poManager.getRegisterPage();
            const user = uniqueUser();

            await registerPage.goTo();
            await registerPage.register(user.username, user.email, user.password);
            await poManager.getNavbar().expectLoggedIn();
        });

        for (const data of dataSet) {
            test(`sign up is blocked when the ${data.missingField} is missing`, async ({ page }) => {
                const poManager = new POManager(page);
                const registerPage = poManager.getRegisterPage();

                await registerPage.goTo();
                await registerPage.fillForm(data.username, data.email, data.password);
                await expect(registerPage.submitButton).toBeDisabled();
            });
        }

        test('sign up with a username that is already taken', async ({ page }) => {
            const poManager = new POManager(page);
            const registerPage = poManager.getRegisterPage();
            const user = uniqueUser();

            await registerPage.goTo();
            await registerPage.register('johndoe', user.email, user.password);
            await expect(
                registerPage.errorMessages.filter({ hasText: 'username has already been taken' }),
            ).toBeVisible();
        });

        test('@Smoke sign in with valid credentials', async ({ page }) => {
            const apiContext = await request.newContext();
            const apiUtils = new APIUtils(apiContext);
            const response = await apiUtils.register(uniqueUser());
            await apiContext.dispose();

            const poManager = new POManager(page);
            const loginPage = poManager.getLoginPage();
            await loginPage.goTo();
            await loginPage.login(response.user.email, response.user.password);
            await poManager.getNavbar().expectLoggedIn();
        });

        test('sign in with invalid credentials', async ({ page }) => {
            const poManager = new POManager(page);
            const loginPage = poManager.getLoginPage();

            await loginPage.goTo();
            await loginPage.login('nobody@example.com', 'wrong-password');

            await loginPage.errorMessages.first().waitFor();
            const errors = await loginPage.errorMessages.allTextContents();
            expect(errors.length).toBeGreaterThan(0);
            await poManager.getNavbar().expectLoggedOut();
            expect(await page.evaluate(() => window.localStorage.getItem('jwtToken'))).toBeNull();
        });
    });

    customtest('log out clears the session token', async ({ loggedInPage }) => {
        const poManager = new POManager(loggedInPage);
        const settingsPage = poManager.getSettingsPage();

        await settingsPage.goTo();
        await settingsPage.logout();

        await poManager.getNavbar().expectLoggedOut();
        expect(await loggedInPage.evaluate(() => window.localStorage.getItem('jwtToken'))).toBeNull();
    });
});
