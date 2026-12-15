import { Locator, Page, expect } from '@playwright/test';

export class ArticlePage {
    page: Page;
    title: Locator;
    content: Locator;
    tags: Locator;
    editButton: Locator;
    deleteButton: Locator;
    favoriteButton: Locator;
    commentInput: Locator;
    postCommentButton: Locator;
    comments: Locator;

    constructor(page: Page) {
        this.page = page;
        const header = page.locator('.banner');
        this.title = header.locator('h1');
        this.content = page.locator('.article-content');
        this.tags = page.locator('.article-content .tag-list li');
        this.editButton = header.getByRole('link', { name: 'Edit Article' });
        this.deleteButton = header.getByRole('button', { name: 'Delete Article' });
        this.favoriteButton = header.locator('app-favorite-button button');
        this.commentInput = page.getByPlaceholder('Write a comment...');
        this.postCommentButton = page.getByRole('button', { name: 'Post Comment' });
        this.comments = page.locator('app-article-comment .card');
    }

    async goTo(slug: string) {
        await this.page.goto('/article/' + slug);
    }

    async delete() {
        await this.deleteButton.click();
        await expect(this.page).toHaveURL(/\/$/);
    }

    async favoriteCount() {
        await this.favoriteButton.waitFor();
        const text = (await this.favoriteButton.textContent()) ?? '';
        return Number(text.match(/\d+/)?.[0] ?? 0);
    }

    commentsContaining(text: string) {
        return this.comments.filter({ hasText: text });
    }

    async addComment(text: string) {
        await this.commentInput.fill(text);
        await this.postCommentButton.click();
    }

    async deleteComment(text: string) {
        await this.commentsContaining(text).locator('.mod-options .ion-trash-a').click();
    }
}
