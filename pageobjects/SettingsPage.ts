import { Locator, Page } from '@playwright/test';

export class SettingsPage {
    page: Page;
    pictureInput: Locator;
    bioInput: Locator;
    passwordInput: Locator;
    updateButton: Locator;
    logoutButton: Locator;

    constructor(page: Page) {
        this.page = page;
        this.pictureInput = page.getByPlaceholder('URL of profile picture');
        this.bioInput = page.getByPlaceholder('Short bio about you');
        this.passwordInput = page.getByPlaceholder('New Password');
        this.updateButton = page.getByRole('button', { name: 'Update Settings' });
        this.logoutButton = page.getByRole('button', { name: 'Or click here to logout.' });
    }

    async goTo() {
        await this.page.goto('/settings');
    }

    async updateBio(bio: string) {
        await this.bioInput.fill(bio);
        await this.updateButton.click();
    }

    async updatePicture(url: string) {
        await this.pictureInput.fill(url);
        await this.updateButton.click();
    }

    async updatePassword(password: string) {
        await this.passwordInput.fill(password);
        await this.updateButton.click();
    }

    async logout() {
        await this.logoutButton.click();
    }
}
