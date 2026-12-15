import { APIRequestContext, APIResponse } from '@playwright/test';
import { OrderPayload } from '../actions/OrderActions';

export interface Order {
  id: string;
  symbol: string;
  side: string;
  limitPrice: number;
  quantity: number;
  status: string;
  createdBy: string;
  createdAt: string;
  clientOrderId: string;
  decidedBy: string | null;
  decidedAt: string | null;
}

export class OrdersApi {
  constructor(private readonly request: APIRequestContext) {}

  // POST /api/orders
  async createOrderRaw(data: OrderPayload): Promise<APIResponse> {
    return await this.request.post('/api/orders', { data: data });
  }

  async createOrder(data: OrderPayload): Promise<Order> {
    const response = await this.createOrderRaw(data);
    if (!response.ok()) throw new Error('Failed to seed order');
    return (await response.json()) as Order;
  }

  // GET /api/orders/:id
  async getOrder(orderId: string): Promise<Order> {
    const response = await this.request.get(`/api/orders/${orderId}`);
    if (!response.ok()) throw new Error('Failed to fetch order');
    return (await response.json()) as Order;
  }

  async getOrderRaw(orderId: string): Promise<APIResponse> {
    return await this.request.get(`/api/orders/${orderId}`);
  }

  // POST /api/orders/:id/approve
  async approveOrder(orderId: string): Promise<APIResponse> {
    return await this.request.post(`/api/orders/${orderId}/approve`);
  }
}
