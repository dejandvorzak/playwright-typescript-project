import { test, expect } from '@playwright/test';
import { customtest } from '../utils/fixtures';
import { POManager } from '../pageobjects/POManager';
import { uniqueArticleTitle } from '../utils/testData';
import dataSet from '../utils/articleValidationData.json';

test.describe('Article management', () => {
    customtest('@Smoke create a new article with tags', async ({ loggedInPage }) => {
        const poManager = new POManager(loggedInPage);
        const editorPage = poManager.getEditorPage();
        const articlePage = poManager.getArticlePage();
        const title = uniqueArticleTitle();
        const tags = ['playwright', 'typescript'];

        await editorPage.goTo();
        await editorPage.publish(title, 'Created by Playwright', 'Article body text', tags);

        await expect(articlePage.title).toHaveText(title);
        await expect(articlePage.content).toContainText('Article body text');
        await expect(articlePage.tags).toHaveText([...tags].sort());
    });

    customtest('edit an existing article', async ({ loggedInPage, apiUtils }) => {
        const poManager = new POManager(loggedInPage);
        const articlePage = poManager.getArticlePage();
        const editorPage = poManager.getEditorPage();
        const title = uniqueArticleTitle();
        const article = await apiUtils.createArticle(title, 'Seeded via API', 'Seeded body');
        const newTitle = `${title} (edited)`;

        await articlePage.goTo(article.slug);
        await articlePage.editButton.click();
        await editorPage.retitle(title, newTitle);

        await expect(articlePage.title).toHaveText(newTitle);
    });

    customtest('delete an article', async ({ loggedInPage, apiUtils }) => {
        const poManager = new POManager(loggedInPage);
        const articlePage = poManager.getArticlePage();
        const homePage = poManager.getHomePage();
        const title = uniqueArticleTitle();
        const article = await apiUtils.createArticle(title, 'Seeded via API', 'Seeded body');

        await articlePage.goTo(article.slug);
        await articlePage.delete();

        await homePage.goTo();
        await expect(homePage.articlePreviews.first()).toBeVisible();
        await expect(homePage.articlePreviews.filter({ hasText: title })).toHaveCount(0);
    });

    for (const data of dataSet) {
        customtest(`publishing is rejected when the ${data.missingField} is missing`, async ({ loggedInPage }) => {
            const poManager = new POManager(loggedInPage);
            const editorPage = poManager.getEditorPage();

            await editorPage.goTo();
            await editorPage.publish(data.title, data.description, data.body);

            await expect(editorPage.errorMessages.filter({ hasText: data.expectedError })).toBeVisible();
        });
    }

    customtest('markdown in the article body is rendered', async ({ loggedInPage }) => {
        const poManager = new POManager(loggedInPage);
        const editorPage = poManager.getEditorPage();
        const articlePage = poManager.getArticlePage();
        const markdown = ['## Section heading', 'Some **bold text** and a list:', '- first item', '- second item'].join(
            '\n',
        );

        await editorPage.goTo();
        await editorPage.publish(uniqueArticleTitle(), 'Markdown demo', markdown);

        await expect(articlePage.content.locator('h2')).toHaveText('Section heading');
        await expect(articlePage.content.locator('strong')).toHaveText('bold text');
        await expect(articlePage.content.locator('li')).toHaveText(['first item', 'second item']);
    });
});
