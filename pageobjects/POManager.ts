import { LoginPage } from './LoginPage';
import { RegisterPage } from './RegisterPage';
import { HomePage } from './HomePage';
import { EditorPage } from './EditorPage';
import { ArticlePage } from './ArticlePage';
import { ProfilePage } from './ProfilePage';
import { SettingsPage } from './SettingsPage';
import { Navbar } from './Navbar';
import { Page } from '@playwright/test';

export class POManager {
    loginPage: LoginPage;
    registerPage: RegisterPage;
    homePage: HomePage;
    editorPage: EditorPage;
    articlePage: ArticlePage;
    profilePage: ProfilePage;
    settingsPage: SettingsPage;
    navbar: Navbar;
    page: Page;

    constructor(page: Page) {
        this.page = page;
        this.loginPage = new LoginPage(this.page);
        this.registerPage = new RegisterPage(this.page);
        this.homePage = new HomePage(this.page);
        this.editorPage = new EditorPage(this.page);
        this.articlePage = new ArticlePage(this.page);
        this.profilePage = new ProfilePage(this.page);
        this.settingsPage = new SettingsPage(this.page);
        this.navbar = new Navbar(this.page);
    }

    getLoginPage() {
        return this.loginPage;
    }

    getRegisterPage() {
        return this.registerPage;
    }

    getHomePage() {
        return this.homePage;
    }

    getEditorPage() {
        return this.editorPage;
    }

    getArticlePage() {
        return this.articlePage;
    }

    getProfilePage() {
        return this.profilePage;
    }

    getSettingsPage() {
        return this.settingsPage;
    }

    getNavbar() {
        return this.navbar;
    }
}
