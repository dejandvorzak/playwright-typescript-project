import { Locator, Page } from '@playwright/test';

export class LoginPage {
    page: Page;
    emailInput: Locator;
    passwordInput: Locator;
    submitButton: Locator;
    errorMessages: Locator;

    constructor(page: Page) {
        this.page = page;
        this.emailInput = page.getByPlaceholder('Email');
        this.passwordInput = page.getByPlaceholder('Password');
        this.submitButton = page.getByRole('button', { name: 'Sign in' });
        this.errorMessages = page.locator('.error-messages li');
    }

    async goTo() {
        await this.page.goto('/login');
    }

    async login(email: string, password: string) {
        await this.emailInput.fill(email);
        await this.passwordInput.fill(password);
        await this.submitButton.click();
    }
}
