import { Locator, Page, expect } from '@playwright/test';

export class Navbar {
    page: Page;
    signIn: Locator;
    signUp: Locator;
    newArticle: Locator;
    settings: Locator;

    constructor(page: Page) {
        this.page = page;
        const nav = page.locator('nav.navbar');
        this.signIn = nav.getByRole('link', { name: 'Sign in' });
        this.signUp = nav.getByRole('link', { name: 'Sign up' });
        this.newArticle = nav.getByRole('link', { name: 'New Article' });
        this.settings = nav.getByRole('link', { name: 'Settings' });
    }

    async expectLoggedIn() {
        await expect(this.newArticle).toBeVisible();
        await expect(this.settings).toBeVisible();
    }

    async expectLoggedOut() {
        await expect(this.signIn).toBeVisible();
        await expect(this.signUp).toBeVisible();
    }
}
