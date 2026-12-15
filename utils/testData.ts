const uniqueSuffix = () => `${Date.now()}${Math.floor(Math.random() * 1000)}`;

export function uniqueUser() {
    const id = uniqueSuffix();
    return {
        username: `user${id}`,
        email: `user${id}@example.com`,
        password: 'Passw0rd!123',
    };
}

export function uniqueArticleTitle(prefix = 'Playwright article') {
    return `${prefix} ${uniqueSuffix()}`;
}
