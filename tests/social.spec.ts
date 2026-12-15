import { test, expect } from '@playwright/test';
import { customtest } from '../utils/fixtures';
import { POManager } from '../pageobjects/POManager';
import { uniqueArticleTitle } from '../utils/testData';
import seededData from '../utils/seededData.json';

test.describe('Comments', () => {
    customtest('add a comment to an article', async ({ loggedInPage }) => {
        const poManager = new POManager(loggedInPage);
        const articlePage = poManager.getArticlePage();

        await articlePage.goTo(seededData.seededArticleSlug);
        await articlePage.addComment('Great read, thanks!');
        await expect(articlePage.commentsContaining('Great read, thanks!')).toBeVisible();
    });

    customtest('delete own comment', async ({ loggedInPage, apiUtils }) => {
        const poManager = new POManager(loggedInPage);
        const articlePage = poManager.getArticlePage();
        const article = await apiUtils.createArticle(uniqueArticleTitle(), 'Seeded via API', 'Seeded body');
        const comment = 'Comment to be removed';

        await articlePage.goTo(article.slug);
        await articlePage.addComment(comment);
        await expect(articlePage.commentsContaining(comment)).toBeVisible();
        await articlePage.deleteComment(comment);

        await expect(articlePage.commentsContaining(comment)).toHaveCount(0);
    });

    customtest('only the comment author can delete a comment', async ({ loggedInPage }) => {
        const poManager = new POManager(loggedInPage);
        const articlePage = poManager.getArticlePage();

        await articlePage.goTo(seededData.seededArticleSlug);

        const comments = articlePage.commentsContaining('janesmith');
        await expect(comments.first()).toBeVisible();
        await expect(comments.locator('.mod-options')).toHaveCount(0);
    });
});

test.describe('Favorites', () => {
    test.describe.configure({ mode: 'default' });

    customtest('favorite an article', async ({ loggedInPage, apiUtils }) => {
        const poManager = new POManager(loggedInPage);
        const articlePage = poManager.getArticlePage();
        await apiUtils.unfavorite(seededData.seededArticleSlug);
        await articlePage.goTo(seededData.seededArticleSlug);

        const before = await articlePage.favoriteCount();
        await articlePage.favoriteButton.click();

        await expect(articlePage.favoriteButton).toContainText(String(before + 1));
    });

    customtest('unfavorite an article', async ({ loggedInPage, apiUtils }) => {
        const poManager = new POManager(loggedInPage);
        const articlePage = poManager.getArticlePage();
        await apiUtils.favorite(seededData.seededArticleSlug);
        await articlePage.goTo(seededData.seededArticleSlug);

        const before = await articlePage.favoriteCount();
        await articlePage.favoriteButton.click();

        await expect(articlePage.favoriteButton).toContainText(String(before - 1));
    });
});

test.describe('Following', () => {
    customtest('follow another user', async ({ loggedInPage, apiUtils }) => {
        const poManager = new POManager(loggedInPage);
        const profilePage = poManager.getProfilePage();
        await apiUtils.unfollow('johndoe');

        await profilePage.goTo('johndoe');
        await profilePage.toggleFollow();
        await expect(profilePage.followButton).toContainText('Unfollow johndoe');
    });

    customtest('unfollow another user', async ({ loggedInPage, apiUtils }) => {
        const poManager = new POManager(loggedInPage);
        const profilePage = poManager.getProfilePage();
        await apiUtils.follow('johndoe');

        await profilePage.goTo('johndoe');
        await profilePage.toggleFollow();
        await expect(profilePage.followButton).toContainText('Follow johndoe');
    });
});
