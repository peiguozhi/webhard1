export interface OrderSummary {
  id: string;
  totalAmount: number;
  itemsCount: number;
}

export interface SalesSummary {
  totalSales: number;
  totalOrders: number;
}

export interface Order {
  id: string;
  totalAmount: number;
  createdAt: string;
}

export interface ChartDataPoint {
  time: string;
  sales: number;
}