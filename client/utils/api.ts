import { SalesSummary, Order } from '@/types';

declare global {
  namespace NodeJS {
    interface ProcessEnv {
      NEXT_PUBLIC_API_URL: string;
    }
  }
}

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

export const fetchSalesSummary = async (): Promise<SalesSummary> => {
  try {
    const response = await fetch(`${API_URL}/api/sales/summary`);
    if (!response.ok) {
      throw new Error('Failed to fetch sales summary');
    }
    return response.json();
  } catch (error: any) {
    console.error('Error fetching sales summary:', error);
    return { totalSales: 0, totalOrders: 0 };
  }
};

export const fetchRecentOrders = async (): Promise<Order[]> => {
  try {
    const response = await fetch(`${API_URL}/api/orders/recent`);
    if (!response.ok) {
      throw new Error('Failed to fetch recent orders');
    }
    return response.json();
  } catch (error: any) {
    console.error('Error fetching recent orders:', error);
    return [];
  }
};

export const createMockOrder = async (): Promise<void> => {
  try {
    const response = await fetch(`${API_URL}/api/mock-order`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      }
    });
    if (!response.ok) {
      throw new Error('Failed to create mock order');
    }
  } catch (error: any) {
    console.error('Error creating mock order:', error);
  }
};