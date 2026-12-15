import { APIRequestContext, expect } from '@playwright/test';

const API_URL = process.env.API_URL ?? 'https://api.realworld.show/api';

export class APIUtils {
    apiContext: APIRequestContext;
    token: string;
    user: { username: string; email: string; password: string };

    constructor(apiContext: APIRequestContext) {
        this.apiContext = apiContext;
        this.token = '';
        this.user = { username: '', email: '', password: '' };
    }

    authHeaders() {
        return { 'Authorization': 'Token ' + this.token };
    }

    async register(user: { username: string; email: string; password: string }) {
        const response = await this.apiContext.post(API_URL + '/users',
            {
                data: { user: user }
            });
        expect(response.ok()).toBeTruthy();
        const responseJson = await response.json();
        this.token = responseJson.user.token;
        this.user = user;
        return { token: this.token, user: this.user };
    }

    async createArticle(title: string, description: string, body: string) {
        const response = await this.apiContext.post(API_URL + '/articles', {
            data: { article: { title: title, description: description, body: body } },
            headers: this.authHeaders(),
        });
        expect(response.ok()).toBeTruthy();
        const responseJson = await response.json();
        return responseJson.article;
    }

    async currentUser() {
        const response = await this.apiContext.get(API_URL + '/user', {
            headers: this.authHeaders(),
        });
        expect(response.ok()).toBeTruthy();
        const responseJson = await response.json();
        return responseJson.user;
    }

    async addComment(slug: string, body: string) {
        const response = await this.apiContext.post(API_URL + '/articles/' + slug + '/comments', {
            data: { comment: { body: body } },
            headers: this.authHeaders(),
        });
        expect(response.ok()).toBeTruthy();
        return await response.json();
    }

    async follow(username: string) {
        const response = await this.apiContext.post(API_URL + '/profiles/' + username + '/follow', {
            headers: this.authHeaders(),
        });
        expect(response.ok()).toBeTruthy();
        return await response.json();
    }

    async unfollow(username: string) {
        const response = await this.apiContext.delete(API_URL + '/profiles/' + username + '/follow', {
            headers: this.authHeaders(),
        });
        expect(response.ok()).toBeTruthy();
        return await response.json();
    }

    async favorite(slug: string) {
        const response = await this.apiContext.post(API_URL + '/articles/' + slug + '/favorite', {
            headers: this.authHeaders(),
        });
        expect(response.ok()).toBeTruthy();
        return await response.json();
    }

    async unfavorite(slug: string) {
        const response = await this.apiContext.delete(API_URL + '/articles/' + slug + '/favorite', {
            headers: this.authHeaders(),
        });
        expect(response.ok()).toBeTruthy();
        return await response.json();
    }

    async articlesCount() {
        const response = await this.apiContext.get(API_URL + '/articles?limit=1', {
            headers: this.authHeaders(),
        });
        expect(response.ok()).toBeTruthy();
        const responseJson = await response.json();
        return responseJson.articlesCount;
    }
}
