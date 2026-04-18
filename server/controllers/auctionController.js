const AuctionItem = require('../models/AuctionItem');
const Bid = require('../models/Bid');

exports.createAuction = async (req, res) => {
  try {
    const { title, description, imageUrl, startingPrice, durationHours } = req.body;

    const endTime = new Date();
    // Default 24 hours if durationHours is not provided
    endTime.setHours(endTime.getHours() + (durationHours || 24));

    const newAuction = new AuctionItem({
      title,
      description,
      imageUrl: imageUrl || 'https://images.unsplash.com/photo-1549194388-f6118abc6e23?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&q=80',
      startingPrice,
      endTime,
      seller: req.user.id
    });

    const auction = await newAuction.save();
    res.status(201).json(auction);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
};

exports.getAllAuctions = async (req, res) => {
  try {
    // We could add pagination, filtering by status
    const auctions = await AuctionItem.find()
      .populate('seller', 'username')
      .populate('highestBidder', 'username')
      .sort({ endTime: 1 }); // Sort by ending soonest
    
    // Check loop to update statuses
    for (let auction of auctions) {
      await auction.checkAndMarkCompleted();
    }

    res.json(auctions);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
};

exports.getAuctionById = async (req, res) => {
  try {
    const auction = await AuctionItem.findById(req.params.id)
      .populate('seller', 'username')
      .populate('highestBidder', 'username');

    if (!auction) {
      return res.status(404).json({ message: 'Auction not found' });
    }

    await auction.checkAndMarkCompleted();

    // Fetch bid history
    const bids = await Bid.find({ auctionItem: req.params.id })
      .populate('bidder', 'username')
      .sort({ createdAt: -1 });

    res.json({ auction, bids });
  } catch (err) {
    console.error(err.message);
    
    if (err.kind === 'ObjectId') {
      return res.status(404).json({ message: 'Auction not found' });
    }
    
    res.status(500).send('Server error');
  }
};
