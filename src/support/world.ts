import { setWorldConstructor, World, IWorldOptions } from '@cucumber/cucumber';
import { Browser, BrowserContext, Page, APIRequestContext, APIResponse } from '@playwright/test';
import { Order, OrdersApi } from '../api/OrdersApi';

export class CustomWorld extends World {
  browser!: Browser;
  context!: BrowserContext;
  page!: Page;
  api!: APIRequestContext;
  ordersApi!: OrdersApi;

  // One API context per role, for scenarios that need more than one (e.g. @hybrid).
  apiContexts!: Record<string, APIRequestContext>;

  // Values passed between steps of one scenario.
  scenarioData: Partial<ScenarioData>;

  constructor(options: IWorldOptions) {
    super(options);
    this.scenarioData = {};
    this.apiContexts = {};
  }
  
}

setWorldConstructor(CustomWorld);

export interface ScenarioData {
  lastResponse: APIResponse;
  lastOrder: Order;
  lastOrderId: string; 
  targetOrderId: string; 
  getResponse: APIResponse;
  getOrderBody: Order;
}
