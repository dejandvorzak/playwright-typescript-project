import { test, expect } from '@playwright/test';
import { customtest } from '../utils/fixtures';
import { POManager } from '../pageobjects/POManager';
import { uniqueArticleTitle } from '../utils/testData';
import seededData from '../utils/seededData.json';

test.describe('Feed and navigation', () => {
    test.describe('as a guest', () => {
        test('@Smoke anonymous visitor sees the home page', async ({ page }) => {
            const poManager = new POManager(page);
            const homePage = poManager.getHomePage();

            await homePage.goTo();
            await expect(homePage.bannerLogo).toBeVisible();
            await poManager.getNavbar().expectLoggedOut();
        });
    });

    customtest('@Smoke global feed lists articles', async ({ loggedInPage }) => {
        const poManager = new POManager(loggedInPage);
        const homePage = poManager.getHomePage();

        await homePage.goTo();
        await expect(homePage.articlePreviews.first()).toBeVisible();
    });

    customtest('Your Feed shows articles from followed authors', async ({ loggedInPage, apiUtils }) => {
        const poManager = new POManager(loggedInPage);
        const homePage = poManager.getHomePage();
        await apiUtils.follow('johndoe');

        await homePage.goTo();
        await homePage.selectFeed('Your Feed');

        // The Global Feed stays rendered until Your Feed loads, so retry until every listed author is johndoe.
        await expect(async () => {
            const authors = (await homePage.articleAuthors.allTextContents()).map(author => author.trim());
            expect(authors.length).toBeGreaterThan(0);
            expect(authors.every(author => author === 'johndoe')).toBe(true);
        }).toPass({ timeout: 10_000 });
    });

    customtest('Your Feed is empty when following nobody', async ({ loggedInPage, apiUtils }) => {
        const poManager = new POManager(loggedInPage);
        const homePage = poManager.getHomePage();
        for (const author of seededData.seededAuthors) {
            await apiUtils.unfollow(author);
        }

        await homePage.goTo();
        await homePage.selectFeed('Your Feed');

        await expect(homePage.emptyFeedMessage).toBeVisible();
        await expect(homePage.articlePreviews).toHaveCount(0);
    });

    customtest('filter articles by a popular tag', async ({ loggedInPage }) => {
        const poManager = new POManager(loggedInPage);
        const homePage = poManager.getHomePage();

        await homePage.goTo();
        await homePage.filterByTag('javascript');

        await expect(homePage.tagFeedTab).toContainText('javascript');
        await homePage.articlePreviews.first().waitFor();
        const count = await homePage.articlePreviews.count();
        for (let i = 0; i < count; ++i) {
            await expect(homePage.articlePreviews.nth(i).locator('.tag-list')).toContainText('javascript');
        }
    });

    customtest('navigate through pages of articles', async ({ loggedInPage, apiUtils }) => {
        const poManager = new POManager(loggedInPage);
        const homePage = poManager.getHomePage();
        const minimum = 11;
        for (let i = await apiUtils.articlesCount(); i < minimum; i++) {
            await apiUtils.createArticle(uniqueArticleTitle('Pagination filler'), 'filler', 'filler');
        }

        await homePage.goTo();
        await homePage.goToPage(2);

        await expect(homePage.activePage).toHaveText('2');
        await expect(homePage.articlePreviews.first()).toBeVisible();
    });
});
