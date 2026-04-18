const AuctionItem = require('../models/AuctionItem');
const Bid = require('../models/Bid');
const User = require('../models/User');

module.exports = (io) => {
  io.on('connection', (socket) => {
    console.log(`New client connected: ${socket.id}`);

    // Join a specific auction room
    socket.on('join_auction', (auctionId) => {
      socket.join(auctionId);
      console.log(`Socket ${socket.id} joined room ${auctionId}`);
    });

    // Handle placing a bid
    socket.on('place_bid', async (data) => {
      try {
        const { auctionId, userId, amount } = data;

        // Validation
        const auction = await AuctionItem.findById(auctionId);
        if (!auction) {
          return socket.emit('bid_error', { message: 'Auction not found' });
        }

        // Check if auction is still active
        await auction.checkAndMarkCompleted();
        if (auction.status !== 'active') {
          return socket.emit('bid_error', { message: 'Auction has ended' });
        }

        // Check if user is seller
        if (auction.seller.toString() === userId) {
          return socket.emit('bid_error', { message: 'You cannot bid on your own item' });
        }

        // Validate bid amount
        const minIncrement = 1; // Minimum increment
        if (amount < auction.currentBid + minIncrement) {
          return socket.emit('bid_error', { 
             message: `Bid must be at least $${auction.currentBid + minIncrement}` 
          });
        }

        // Valid bid: Update Auction and Create Bid
        auction.currentBid = amount;
        auction.highestBidder = userId;
        await auction.save();

        const bid = new Bid({
          auctionItem: auctionId,
          bidder: userId,
          amount
        });
        await bid.save();

        // Fetch populated bid to broadcast
        const populatedBid = await Bid.findById(bid._id).populate('bidder', 'username');

        // Broadcast to everyone in the room
        io.to(auctionId).emit('bid_updated', {
          auctionId,
          newBid: amount,
          bid: populatedBid
        });

      } catch (err) {
        console.error('Socket bid error:', err);
        socket.emit('bid_error', { message: 'Server error processing bid' });
      }
    });

    // Leave room
    socket.on('leave_auction', (auctionId) => {
      socket.leave(auctionId);
      console.log(`Socket ${socket.id} left room ${auctionId}`);
    });

    socket.on('disconnect', () => {
      console.log(`Client disconnected: ${socket.id}`);
    });
  });
};
