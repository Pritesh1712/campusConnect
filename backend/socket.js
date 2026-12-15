// Socket.io singleton — lets controllers emit events
let io;

const initSocket = (server) => {
  const { Server } = require('socket.io');

  io = new Server(server, {
    cors: {
      origin: process.env.CLIENT_URL || 'http://localhost:5173',
      methods: ['GET', 'POST'],
    },
  });

  io.on('connection', (socket) => {
    console.log(`🔌 Socket connected: ${socket.id}`);

    socket.on('joinShop', (shopId) => {
      socket.join(`shop_${shopId}`);
    });

    socket.on('joinOrder', (orderId) => {
      socket.join(`order_${orderId}`);
      console.log(`Socket ${socket.id} joined room: order_${orderId}`);
    });

    // Relay location updates from delivery person to users and shopkeepers tracking the order
    socket.on('locationUpdate', (data) => {
      // data should include { orderId, lat, lng }
      io.to(`order_${data.orderId}`).emit('deliveryLocationUpdated', {
        orderId: data.orderId,
        lat: data.lat,
        lng: data.lng,
        timestamp: Date.now()
      });
    });

    socket.on('disconnect', () => {
      console.log(`🔌 Socket disconnected: ${socket.id}`);
    });
  });

  return io;
};

const getIO = () => {
  if (!io) throw new Error('Socket.io not initialized');
  return io;
};

module.exports = { initSocket, getIO };
