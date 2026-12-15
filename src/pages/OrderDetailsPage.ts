import { BasePage } from './BasePage';

export class OrderDetailsPage extends BasePage {
  get orderStatus() {
    return this.page.getByTestId('order-status');
  }

  async navigate(orderId: string): Promise<void> {
    return this.open(`/orders/${orderId}`);
  }
}
