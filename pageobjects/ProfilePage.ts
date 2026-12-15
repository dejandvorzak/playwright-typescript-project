import { Locator, Page } from '@playwright/test';

export class ProfilePage {
    page: Page;
    bio: Locator;
    picture: Locator;
    followButton: Locator;

    constructor(page: Page) {
        this.page = page;
        this.bio = page.locator('.user-info p');
        this.picture = page.locator('.user-info img.user-img');
        this.followButton = page.locator('app-follow-button button');
    }

    async goTo(username: string) {
        await this.page.goto('/profile/' + username);
    }

    async toggleFollow() {
        await this.followButton.click();
    }
}
