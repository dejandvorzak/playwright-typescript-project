import { test, expect } from '@playwright/test';
import { customtest } from '../utils/fixtures';
import { POManager } from '../pageobjects/POManager';

test.describe('Profile settings', () => {
    customtest.beforeEach(async ({ loggedInPage }) => {
        const poManager = new POManager(loggedInPage);
        await poManager.getSettingsPage().goTo();
    });

    customtest('update the bio', async ({ loggedInPage }) => {
        const poManager = new POManager(loggedInPage);
        const settingsPage = poManager.getSettingsPage();
        const profilePage = poManager.getProfilePage();
        const bio = 'Automated with Playwright';

        await settingsPage.updateBio(bio);
        await expect(profilePage.bio).toHaveText(bio);
    });

    customtest('update the profile picture URL', async ({ loggedInPage }) => {
        const poManager = new POManager(loggedInPage);
        const settingsPage = poManager.getSettingsPage();
        const profilePage = poManager.getProfilePage();
        const url = 'https://example.com/avatar.png';

        await settingsPage.updatePicture(url);
        await expect(profilePage.picture).toHaveAttribute('src', url);
    });

    customtest('change the password', async ({ loggedInPage, apiUtils }) => {
        const poManager = new POManager(loggedInPage);
        const settingsPage = poManager.getSettingsPage();
        const loginPage = poManager.getLoginPage();
        const newPassword = 'NewPassw0rd!456';
        const user = await apiUtils.currentUser();

        await settingsPage.updatePassword(newPassword);
        await expect(loggedInPage).toHaveURL(/\/profile\//);

        await settingsPage.goTo();
        await settingsPage.logout();

        await loginPage.goTo();
        await loginPage.login(user.email, newPassword);
        await poManager.getNavbar().expectLoggedIn();
    });
});
