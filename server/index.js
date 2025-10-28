import express from 'express';
import cors from 'cors';
import mongoose from 'mongoose';
import { Server } from 'socket.io';
import { createServer } from 'http';
import Order from './models/Order.js';

const app = express();
const httpServer = createServer(app);
const io = new Server(httpServer, {
  cors: {
    origin: 'http://localhost:3000',
    methods: ['GET', 'POST'],
    credentials: true
  }
});

// Middleware
app.use(cors({
  origin: 'http://localhost:3000',
  credentials: true
}));
app.use(express.json());

// MongoDB Connection
const connectDB = async () => {
  try {
    await mongoose.connect('mongodb://127.0.0.1:27017/ecommerce-dashboard', {
      useNewUrlParser: true,
      useUnifiedTopology: true
    });
    console.log('MongoDB connected successfully');
  } catch (error) {
    console.error('MongoDB connection error:', error);
    process.exit(1);
  }
};
connectDB();

// Socket.io Connection
io.on('connection', (socket) => {
  console.log('A user connected:', socket.id);

  socket.on('disconnect', () => {
    console.log('User disconnected:', socket.id);
  });
});

// API Routes

// Get sales summary
app.get('/api/sales/summary', async (req, res) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const totalSales = await Order.aggregate([
      {
        $match: {
          createdAt: { $gte: today },
          status: 'completed'
        }
      },
      {
        $group: {
          _id: null,
          totalAmount: { $sum: '$totalAmount' },
          totalOrders: { $count: {} }
        }
      }
    ]);

    res.json({
      totalSales: totalSales[0]?.totalAmount || 0,
      totalOrders: totalSales[0]?.totalOrders || 0
    });
  } catch (error) {
    console.error('Error fetching sales summary:', error);
    res.status(500).json({ error: 'Failed to fetch sales summary' });
  }
});

// Create new order (for testing)
app.post('/api/orders', async (req, res) => {
  try {
    const order = new Order(req.body);
    await order.save();

    // Emit real-time event
    io.emit('newOrder', {
      id: order._id.toString(),
      totalAmount: order.totalAmount,
      itemsCount: order.items.length
    });

    res.status(201).json(order);
  } catch (error) {
    console.error('Error creating order:', error);
    res.status(500).json({ error: 'Failed to create order' });
  }
});

// Get recent orders
app.get('/api/orders/recent', async (req, res) => {
  try {
    const orders = await Order.find(
      { status: 'completed' },
      'id totalAmount createdAt'
    )
      .sort({ createdAt: -1 })
      .limit(10);

    res.json(orders);
  } catch (error) {
    console.error('Error fetching recent orders:', error);
    res.status(500).json({ error: 'Failed to fetch recent orders' });
  }
});

// Mock order creation for testing
app.post('/api/mock-order', async (req, res) => {
  try {
    const itemsCount = Math.floor(Math.random() * 5) + 1;
    const totalAmount = parseFloat((Math.random() * 500 + 50).toFixed(2));

    const order = new Order({
      items: Array.from({ length: itemsCount }, (_, i) => ({
        productId: `product-${Math.floor(Math.random() * 100)}`,
        quantity: Math.floor(Math.random() * 3) + 1,
        price: parseFloat((Math.random() * 100).toFixed(2))
      })),
      totalAmount,
      status: 'completed',
      customer: {
        name: `Customer ${Math.floor(Math.random() * 1000)}`,
        email: `customer${Math.floor(Math.random() * 1000)}@example.com`
      }
    });

    await order.save();

    // Emit real-time event
    io.emit('newOrder', {
      id: order._id.toString(),
      totalAmount: order.totalAmount,
      itemsCount: order.items.length
    });

    res.status(201).json(order);
  } catch (error) {
    console.error('Error creating mock order:', error);
    res.status(500).json({ error: 'Failed to create mock order' });
  }
});

const PORT = process.env.PORT || 5001;
httpServer.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
  console.log(`WebSocket server ready`);
});