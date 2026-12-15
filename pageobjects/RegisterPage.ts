import { Locator, Page } from '@playwright/test';

export class RegisterPage {
    page: Page;
    usernameInput: Locator;
    emailInput: Locator;
    passwordInput: Locator;
    submitButton: Locator;
    errorMessages: Locator;

    constructor(page: Page) {
        this.page = page;
        this.usernameInput = page.getByPlaceholder('Username');
        this.emailInput = page.getByPlaceholder('Email');
        this.passwordInput = page.getByPlaceholder('Password');
        this.submitButton = page.getByRole('button', { name: 'Sign up' });
        this.errorMessages = page.locator('.error-messages li');
    }

    async goTo() {
        await this.page.goto('/register');
    }

    async fillForm(username: string, email: string, password: string) {
        await this.usernameInput.fill(username);
        await this.emailInput.fill(email);
        await this.passwordInput.fill(password);
    }

    async register(username: string, email: string, password: string) {
        await this.fillForm(username, email, password);
        await this.submitButton.click();
    }
}
