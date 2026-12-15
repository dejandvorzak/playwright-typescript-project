import { Locator, Page } from '@playwright/test';

export class HomePage {
    page: Page;
    bannerLogo: Locator;
    articlePreviews: Locator;
    articleAuthors: Locator;
    emptyFeedMessage: Locator;
    tagFeedTab: Locator;
    activePage: Locator;

    constructor(page: Page) {
        this.page = page;
        this.bannerLogo = page.locator('.banner .banner-logo');
        this.articlePreviews = page.locator('.article-preview:not(.empty-feed-message)');
        this.articleAuthors = page.locator('.article-preview:not(.empty-feed-message) .author');
        this.emptyFeedMessage = page.locator('.empty-feed-message');
        this.tagFeedTab = page.locator('.feed-toggle .nav-link:has(.ion-pound)');
        this.activePage = page.locator('.pagination .page-item.active');
    }

    async goTo() {
        await this.page.goto('/');
    }

    feedTab(name: string) {
        return this.page.locator('.feed-toggle').getByRole('link', { name });
    }

    popularTag(name: string) {
        return this.page.locator('.sidebar .tag-list').getByRole('link', { name, exact: true });
    }

    pageButton(pageNumber: number) {
        return this.page.locator('.pagination .page-link').getByText(String(pageNumber), { exact: true });
    }

    async selectFeed(name: string) {
        await this.feedTab(name).click();
    }

    async filterByTag(name: string) {
        await this.popularTag(name).click();
    }

    async goToPage(pageNumber: number) {
        await this.pageButton(pageNumber).click();
    }
}
