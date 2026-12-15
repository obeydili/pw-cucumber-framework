import { Given, When, Then } from '@cucumber/cucumber';
import { expect, APIResponse } from '@playwright/test';
import { CustomWorld } from '../../support/world';
import { DataFactory } from '../../data/dataFactory';
import { Order } from '../../api/OrdersApi';

When('I create a raw valid order via API', async function (this: CustomWorld) {
  const data = DataFactory.getOrderData('order.limit-buy');

  const response = await this.ordersApi.createOrderRaw(data);

  this.scenarioData['lastResponse'] = response;
});

When('I create a valid order via API', async function (this: CustomWorld) {
  const data = DataFactory.getOrderData('order.limit-buy');

  const response = await this.ordersApi.createOrder(data);

  this.scenarioData['lastOrder'] = response;
});

// The trailing {} captures the reason phrase ("Created", "Forbidden") so the Gherkin reads naturally.
Then(
  'the API response should be {int} {}',
  async function (this: CustomWorld, expectedStatus: number, _statusText: string) {
    const response = this.scenarioData['lastResponse']!;

    // Only the status code is asserted: the reason phrase is optional in HTTP and many servers omit it.
    expect(response.status()).toBe(expectedStatus);
  },
);

When('I retrieve the valid created order via API', async function (this: CustomWorld) {
  const order = this.scenarioData['lastOrder']!;
  const orderId = order.id;

  const getOrderBody = await this.ordersApi.getOrder(orderId);

  this.scenarioData['getOrderBody'] = getOrderBody;
  this.scenarioData['targetOrderId'] = orderId;
});

When('I retrieve the raw created order via API', async function (this: CustomWorld) {
  const createResponse = this.scenarioData['lastResponse']!;
  const createBody = await createResponse.json();
  const orderId = createBody.id;

  const getResponse = await this.ordersApi.getOrderRaw(orderId);

  this.scenarioData['getResponse'] = getResponse;
  this.scenarioData['targetOrderId'] = orderId;
});

Then('the retrieved order details should be correct', async function (this: CustomWorld) {
  const response = this.scenarioData['getResponse']!;
  await expect(response).toBeOK();
  const getResponseBody = await response.json();
  expect(getResponseBody.id).toBe(this.scenarioData['targetOrderId']!);
  expect(getResponseBody.status).toBe('Pending Approval');
});

When('I attempt to create an order with invalid data via API', async function (this: CustomWorld) {
  const badData = DataFactory.getOrderData('order.limit-buy', { quantity: -500 });
  const response = await this.ordersApi.createOrderRaw(badData);

  this.scenarioData['lastResponse'] = response;
});

Then(
  'the API response body should contain the invalid quantity error',
  async function (this: CustomWorld) {
    const response = this.scenarioData['lastResponse']!;
    const body = await response.json();
    expect(body.error).toBe('Validation failed.');
    expect(body.details.quantity).toContain('Quantity must be a whole number');
  },
);

Given('I have an existing order created via API', async function (this: CustomWorld) {
  const data = DataFactory.getOrderData('order.limit-sell');
  const responseBody = await this.ordersApi.createOrder(data);
  expect(responseBody.status).toBe('Pending Approval');

  this.scenarioData['targetOrderId'] = responseBody.id;
});

When('I attempt to approve the order via API', async function (this: CustomWorld) {
  const orderId = this.scenarioData['targetOrderId']!;

  const response = await this.ordersApi.approveOrder(orderId);

  this.scenarioData['lastResponse'] = response;
});

Then(
  'the API response body should contain the forbidden error',
  async function (this: CustomWorld) {
    const response = this.scenarioData['lastResponse']!;
    const body = await response.json();

    expect(body.error).toBe('Only a approver can do this.');
  },
);

Then('the retrieved order should match the created order', async function (this: CustomWorld) {
  const created = this.scenarioData['lastOrder']!;
  const retrieved = this.scenarioData['getOrderBody']!;

  expect(retrieved.id).toBe(created.id);
  expect(retrieved.symbol).toBe(created.symbol);
  expect(retrieved.quantity).toBe(created.quantity);
  expect(retrieved.limitPrice).toBe(created.limitPrice);
});
