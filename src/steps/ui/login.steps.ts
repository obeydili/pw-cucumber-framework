import { Given, When, Then } from '@cucumber/cucumber';
import { expect } from '@playwright/test';
import { CustomWorld } from '../../support/world';
import { LoginPage } from '../../pages/LoginPage';
import { OrdersPage } from '../../pages/OrdersPage';
import { AuthActions } from '../../actions/AuthActions';
import { config } from '../../support/env';
import { usersData } from '../../data/users';
import { UserRole } from '../../support/parameterTypes';

Given('I navigate to the login page', async function (this: CustomWorld) {
  const loginPage = new LoginPage(this.page);
  await loginPage.navigate();
});

When('I login with valid credentials', async function (this: CustomWorld) {
  const auth = new AuthActions(this.page);
  await auth.loginAs(config.validUser, config.validPassword);
});

When('I login with invalid credentials', async function (this: CustomWorld) {
  const auth = new AuthActions(this.page);

  const hackerUser = usersData.invalidUser.username;
  const hackerPass = usersData.invalidUser.password;
  await auth.loginAs(hackerUser, hackerPass);
});

Then('I should see an error message', async function (this: CustomWorld) {
  const loginPage = new LoginPage(this.page);
  await expect(loginPage.errorMessage).toBeVisible();
});

Then('I should be redirected to the orders page', async function (this: CustomWorld) {
  await expect(this.page).toHaveURL(/.*orders.*/);
});

Then('I should be on the orders page', async function (this: CustomWorld) {
  await expect(this.page).toHaveURL(/.*orders.*/);
});

Then('I should be recognized as the {role}', async function (this: CustomWorld, role: UserRole) {
  const ordersPage = new OrdersPage(this.page);
  await expect(ordersPage.userInfo).toContainText(role);
  
});
