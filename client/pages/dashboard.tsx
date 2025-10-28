import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { Card, CardContent, Typography, Box, Paper, List, ListItem, ListItemText, Divider } from '@mui/material';
import socketService from '@/utils/socket';
import { fetchSalesSummary, fetchRecentOrders, createMockOrder } from '@/utils/api';
import { OrderSummary, SalesSummary, Order, ChartDataPoint } from '@/types';

declare global {
  namespace NodeJS {
    interface ProcessEnv {
      NEXT_PUBLIC_WS_URL: string;
    }
  }
}

declare global {
  namespace NodeJS {
    interface ProcessEnv {
      NEXT_PUBLIC_WS_URL: string;
    }
  }
}

const DashboardPage: React.FC = () => {
  const [salesSummary, setSalesSummary] = useState<SalesSummary>({ totalSales: 0, totalOrders: 0 });
  const [recentOrders, setRecentOrders] = useState<Order[]>([]);
  const [chartData, setChartData] = useState<ChartDataPoint[]>([]);
  const [isSocketConnected, setIsSocketConnected] = useState(false);

  // Initialize socket connection
  useEffect(() => {
    const connectSocket = async () => {
      try {
        const wsUrl = process.env.NEXT_PUBLIC_WS_URL || 'ws://localhost:5000';
        await socketService.connect(wsUrl);
        setIsSocketConnected(true);
      } catch (error) {
        console.error('Failed to connect to socket:', error);
        setIsSocketConnected(false);
      }
    };

    connectSocket();

    return () => {
      socketService.disconnect();
    };
  }, []);

  // Fetch initial data
  useEffect(() => {
    const loadInitialData = async () => {
      const [summary, orders] = await Promise.all([
        fetchSalesSummary(),
        fetchRecentOrders()
      ]);
      setSalesSummary(summary);
      setRecentOrders(orders);
    };

    loadInitialData();

    // Refresh summary every minute
    const interval = setInterval(() => {
      fetchSalesSummary().then(setSalesSummary);
    }, 60000);

    return () => clearInterval(interval);
  }, []);

  // Handle new order events
  useEffect(() => {
    const handleNewOrder = useCallback((order: OrderSummary) => {
      // Show toast notification
      toast.success(`新订单！金额：$${order.totalAmount.toFixed(2)}`, {
        position: 'top-right',
        autoClose: 3000,
        hideProgressBar: false,
        closeOnClick: true,
        pauseOnHover: true,
        draggable: true,
        progress: undefined,
      });

      // Update sales summary
      setSalesSummary((prev: SalesSummary) => ({
        totalSales: prev.totalSales + order.totalAmount,
        totalOrders: prev.totalOrders + 1
      }));

      // Update recent orders
      setRecentOrders((prev: Order[]) => [
        { id: order.id, totalAmount: order.totalAmount, createdAt: new Date().toISOString() },
        ...prev.slice(0, 9)
      ]);

      // Update chart data
      updateChartData(order.totalAmount);
    }, []);

    socketService.onNewOrder(handleNewOrder);

    return () => {
      socketService.removeListener('newOrder', handleNewOrder);
    };
  }, []);

  // Update chart data with 5-second intervals
  const updateChartData = useCallback((amount: number) => {
    setChartData((prevData: ChartDataPoint[]) => {
      const now = new Date();
      const currentTime = now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
      const currentMinute = now.getMinutes();
      const currentSecond = now.getSeconds();
      const intervalKey = `${currentMinute}-${Math.floor(currentSecond / 5) * 5}`;

      // Check if we already have a data point for this 5-second interval
      const lastDataPoint = prevData[prevData.length - 1];
      if (lastDataPoint && lastDataPoint.time.includes(intervalKey.split('-')[0])) {
        // Update existing data point
        return [
          ...prevData.slice(0, -1),
          { ...lastDataPoint, sales: lastDataPoint.sales + amount }
        ];
      } else {
        // Create new data point
        const newDataPoint: ChartDataPoint = {
          time: currentTime,
          sales: amount
        };

        // Keep only last 12 data points (60 seconds / 5 seconds = 12)
        const updatedData = [...prevData, newDataPoint].slice(-12);
        return updatedData;
      }
    });
  }, []);

  // Generate initial chart data (12 empty points for 60 seconds)
  useEffect(() => {
    const initialData: ChartDataPoint[] = Array.from({ length: 12 }, (_, i) => {
      const now = new Date();
      now.setSeconds(now.getSeconds() - (11 - i) * 5);
      return {
        time: now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
        sales: 0
      };
    });
    setChartData(initialData);
  }, []);

  // Handle mock order button click
  const handleCreateMockOrder = async () => {
    await createMockOrder();
  };

  // Format currency
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(amount);
  };

  return (
    <Box sx={{ minHeight: '100vh', backgroundColor: '#f5f5f5', p: 3 }}>
      <ToastContainer />
      
      <Box sx={{ mb: 3, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Typography variant="h4" component="h1" sx={{ fontWeight: 600, color: '#1976d2' }}>
          实时销售仪表盘
        </Typography>
        <Box sx={{ display: 'flex', gap: 2, alignItems: 'center' }}>
          <Paper
            elevation={0}
            sx={{
              p: 1, px: 2,
              backgroundColor: isSocketConnected ? '#e8f5e9' : '#ffebee',
              borderRadius: 2,
              display: 'flex',
              alignItems: 'center',
              gap: 1
            }}
          >
            <Box
              sx={{
                width: 10,
                height: 10,
                borderRadius: '50%',
                backgroundColor: isSocketConnected ? '#4caf50' : '#f44336',
                animation: isSocketConnected ? 'pulse 2s infinite' : 'none'
              }}
            />
            <Typography variant="body2" sx={{ fontWeight: 500 }}>
              {isSocketConnected ? '实时连接正常' : '实时连接断开'}
            </Typography>
          </Paper>
          <button
            onClick={handleCreateMockOrder}
            style={{
              padding: '10px 20px',
              backgroundColor: '#1976d2',
              color: 'white',
              border: 'none',
              borderRadius: '4px',
              fontSize: '14px',
              fontWeight: 600,
              cursor: 'pointer',
              transition: 'background-color 0.3s'
            }}
            onMouseEnter={(e: React.MouseEvent<HTMLButtonElement>) => e.currentTarget.style.backgroundColor = '#1565c0'}
            onMouseLeave={(e: React.MouseEvent<HTMLButtonElement>) => e.currentTarget.style.backgroundColor = '#1976d2'}
          >
            创建测试订单
          </button>
        </Box>
      </Box>

      {/* Summary Cards */}
      <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 3, mb: 3 }}>
        <Card elevation={3} sx={{ backgroundColor: '#ffffff' }}>
          <CardContent>
            <Typography variant="body2" color="textSecondary" sx={{ mb: 1 }}>
              今日总销售额
            </Typography>
            <Typography variant="h3" sx={{ fontWeight: 600, color: '#1976d2' }}>
              {formatCurrency(salesSummary.totalSales)}
            </Typography>
            <Box sx={{ mt: 2, display: 'flex', alignItems: 'center', gap: 1 }}>
              <Box
                sx={{
                  width: 8,
                  height: 8,
                  borderRadius: '50%',
                  backgroundColor: '#4caf50',
                  animation: 'pulse 2s infinite'
                }}
              />
              <Typography variant="body2" color="textSecondary">
                实时更新
              </Typography>
            </Box>
          </CardContent>
        </Card>

        <Card elevation={3} sx={{ backgroundColor: '#ffffff' }}>
          <CardContent>
            <Typography variant="body2" color="textSecondary" sx={{ mb: 1 }}>
              今日总订单数
            </Typography>
            <Typography variant="h3" sx={{ fontWeight: 600, color: '#4caf50' }}>
              {salesSummary.totalOrders}
            </Typography>
            <Box sx={{ mt: 2, display: 'flex', alignItems: 'center', gap: 1 }}>
              <Box
                sx={{
                  width: 8,
                  height: 8,
                  borderRadius: '50%',
                  backgroundColor: '#4caf50',
                  animation: 'pulse 2s infinite'
                }}
              />
              <Typography variant="body2" color="textSecondary">
                实时更新
              </Typography>
            </Box>
          </CardContent>
        </Card>
      </Box>

      {/* Main Content */}
      <Box sx={{ display: 'grid', gridTemplateColumns: '7fr 3fr', gap: 3 }}>
        {/* Real-time Sales Chart */}
        <Card elevation={3} sx={{ backgroundColor: '#ffffff' }}>
          <CardContent>
            <Typography variant="h6" sx={{ fontWeight: 600, mb: 2, color: '#333' }}>
              过去60秒实时销售额
            </Typography>
            <Box sx={{ height: 400 }}>
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e0e0e0" />
                  <XAxis 
                    dataKey="time" 
                    stroke="#666"
                    tick={{ fontSize: 12 }}
                    tickLine={{ stroke: '#e0e0e0' }}
                  />
                  <YAxis 
                    stroke="#666"
                    tick={{ fontSize: 12 }}
                    tickLine={{ stroke: '#e0e0e0' }}
                    tickFormatter={(value: number) => `$${value}`}
                  />
                  <Tooltip 
                    content={({ active, payload, label }) => {
                      if (active && payload && payload.length) {
                        return (
                          <div style={{
                            backgroundColor: '#ffffff',
                            border: '1px solid #e0e0e0',
                            borderRadius: '4px',
                            padding: '8px'
                          }}>
                            <p style={{ margin: 0, color: '#666' }}>时间: {label}</p>
                            <p style={{ margin: 0, color: '#1976d2', fontWeight: 'bold' }}>
                              $${payload[0].value}
                            </p>
                          </div>
                        );
                      }
                      return null;
                    }}
                  />
                  <Line 
                    type="monotone" 
                    dataKey="sales" 
                    stroke="#1976d2" 
                    strokeWidth={2}
                    dot={false}
                    activeDot={{ r: 6 }}
                    animationDuration={300}
                  />
                </LineChart>
              </ResponsiveContainer>
            </Box>
            <Box sx={{ mt: 2, display: 'flex', justifyContent: 'flex-end' }}>
              <Typography variant="body2" color="textSecondary">
                每5秒更新一次
              </Typography>
            </Box>
          </CardContent>
        </Card>

        {/* Recent Orders */}
        <Card elevation={3} sx={{ backgroundColor: '#ffffff' }}>
          <CardContent>
            <Typography variant="h6" sx={{ fontWeight: 600, mb: 2, color: '#333' }}>
              最新订单列表
            </Typography>
            {recentOrders.length > 0 ? (
              <List sx={{ maxHeight: 400, overflowY: 'auto' }}>
                {recentOrders.map((order: Order, index: number) => (
                  <React.Fragment key={order.id}>
                    <ListItem
                      sx={{
                        paddingY: 1.5,
                        borderLeft: `4px solid ${index === 0 ? '#1976d2' : 'transparent'}`
                      }}
                    >
                      <ListItemText
                        primary={
                          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <Typography variant="body1" sx={{ fontWeight: 600 }}>
                              订单 #{order.id.slice(-8)}
                            </Typography>
                            <Typography variant="body2" sx={{ color: '#1976d2', fontWeight: 600 }}>
                              {formatCurrency(order.totalAmount)}
                            </Typography>
                          </Box>
                        }
                        secondary={
                          <Typography variant="caption" color="textSecondary">
                            {new Date(order.createdAt).toLocaleTimeString('en-US', { 
                              hour: '2-digit', 
                              minute: '2-digit',
                              second: '2-digit'
                            })}
                          </Typography>
                        }
                      />
                    </ListItem>
                    {index < recentOrders.length - 1 && <Divider sx={{ marginY: 0.5 }} />}
                  </React.Fragment>
                ))}
              </List>
            ) : (
              <Box sx={{ textAlign: 'center', py: 4 }}>
                <Typography variant="body2" color="textSecondary">
                  暂无订单
                </Typography>
              </Box>
            )}
          </CardContent>
        </Card>
      </Box>

      <style jsx>{`
        @keyframes pulse {
          0% { opacity: 1; }
          50% { opacity: 0.5; }
          100% { opacity: 1; }
        }
      `}</style>
    </Box>
  );
};

export default DashboardPage;