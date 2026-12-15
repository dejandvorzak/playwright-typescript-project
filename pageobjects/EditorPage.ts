import { Locator, Page, expect } from '@playwright/test';

export class EditorPage {
    page: Page;
    titleInput: Locator;
    descriptionInput: Locator;
    bodyInput: Locator;
    tagsInput: Locator;
    publishButton: Locator;
    errorMessages: Locator;

    constructor(page: Page) {
        this.page = page;
        this.titleInput = page.getByPlaceholder('Article Title');
        this.descriptionInput = page.getByPlaceholder("What's this article about?");
        this.bodyInput = page.getByPlaceholder('Write your article (in markdown)');
        this.tagsInput = page.getByPlaceholder('Enter tags');
        this.publishButton = page.getByRole('button', { name: 'Publish Article' });
        this.errorMessages = page.locator('.error-messages li');
    }

    async goTo() {
        await this.page.goto('/editor');
    }

    async publish(title: string, description: string, body: string, tags: string[] = []) {
        await this.titleInput.fill(title);
        await this.descriptionInput.fill(description);
        await this.bodyInput.fill(body);
        for (const tag of tags) {
            await this.tagsInput.fill(tag);
            await this.tagsInput.press('Enter');
        }
        await this.publishButton.click();
    }

    async retitle(currentTitle: string, newTitle: string) {
        await expect(this.titleInput).toHaveValue(currentTitle);
        await this.titleInput.fill(newTitle);
        await this.publishButton.click();
    }
}
