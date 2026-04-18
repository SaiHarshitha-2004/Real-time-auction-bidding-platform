const express = require('express');
const router = express.Router();
const auctionController = require('../controllers/auctionController');
const authMiddleware = require('../middleware/authMiddleware');

// @route   POST api/auctions
// @desc    Create an auction
// @access  Private
router.post('/', authMiddleware, auctionController.createAuction);

// @route   GET api/auctions
// @desc    Get all auctions
// @access  Public
router.get('/', auctionController.getAllAuctions);

// @route   GET api/auctions/:id
// @desc    Get auction by ID
// @access  Public
router.get('/:id', auctionController.getAuctionById);

module.exports = router;
