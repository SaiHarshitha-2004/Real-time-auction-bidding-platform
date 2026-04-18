import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../utils/api';
import { useSocket } from '../contexts/SocketContext';
import { useAuth } from '../contexts/AuthContext';
import Timer from '../components/Timer';

const AuctionRoom = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const socket = useSocket();
  const { user } = useAuth();
  
  const [auction, setAuction] = useState(null);
  const [bids, setBids] = useState([]);
  const [bidAmount, setBidAmount] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [highlight, setHighlight] = useState(false);

  const bidsEndRef = useRef(null);

  useEffect(() => {
    fetchAuctionDetails();
  }, [id]);

  useEffect(() => {
    if (socket && auction) {
      socket.emit('join_auction', id);

      socket.on('bid_updated', (data) => {
        if (data.auctionId === id) {
          setAuction(prev => ({ ...prev, currentBid: data.newBid, highestBidder: data.bid.bidder }));
          setBids(prev => [data.bid, ...prev]);
          setHighlight(true);
          setTimeout(() => setHighlight(false), 1500);
        }
      });

      socket.on('bid_error', (data) => {
        setError(data.message);
        setTimeout(() => setError(''), 3000);
      });

      return () => {
        socket.emit('leave_auction', id);
        socket.off('bid_updated');
        socket.off('bid_error');
      };
    }
  }, [socket, id, auction]);

  const fetchAuctionDetails = async () => {
    try {
      const res = await api.get(`/auctions/${id}`);
      setAuction(res.data.auction);
      setBids(res.data.bids);
      setBidAmount(res.data.auction.currentBid + 1);
    } catch (err) {
      console.error(err);
      navigate('/dashboard');
    } finally {
      setLoading(false);
    }
  };

  const handleBid = (e) => {
    e.preventDefault();
    if (!socket) return;
    
    const amount = Number(bidAmount);
    socket.emit('place_bid', {
      auctionId: id,
      userId: user.id,
      amount
    });
    setBidAmount(amount + 1);
  };

  if (loading || !auction) return <div style={{ textAlign: 'center', marginTop: '4rem' }}>Loading Auction...</div>;

  const isSeller = auction.seller._id === user.id;

  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 2fr) minmax(0, 1fr)', gap: '2rem', height: 'calc(100vh - 150px)' }}>
      {/* Left Column: Details */}
      <div className="card animate-fade-in" style={{ display: 'flex', flexDirection: 'column' }}>
        <img 
          src={auction.imageUrl} 
          alt={auction.title} 
          style={{ width: '100%', maxHeight: '400px', objectFit: 'cover', borderRadius: 'var(--radius)', marginBottom: '1.5rem' }} 
        />
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <div>
            <h1 style={{ fontSize: '2.5rem', marginBottom: '0.5rem' }}>{auction.title}</h1>
            <p style={{ color: 'var(--text-muted)' }}>Seller: {auction.seller.username}</p>
          </div>
          <Timer endTime={auction.endTime} onEnd={() => setAuction({...auction, status: 'completed'})} />
        </div>
        
        <div style={{ marginTop: '2rem', flexGrow: 1 }}>
          <h3 style={{ marginBottom: '1rem' }}>Description</h3>
          <p style={{ lineHeight: '1.8', color: '#CBD5E1' }}>{auction.description}</p>
        </div>
      </div>

      {/* Right Column: Bidding */}
      <div className="card animate-fade-in" style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
        <div style={{ 
          padding: '1.5rem', 
          background: 'var(--surface-light)', 
          borderRadius: 'var(--radius)', 
          marginBottom: '1.5rem',
          textAlign: 'center',
          transition: 'all 0.3s'
        }} className={highlight ? 'new-bid-highlight' : ''}>
          <span style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>Current Highest Bid</span>
          <div style={{ fontSize: '3rem', fontWeight: 'bold', color: 'var(--secondary)', margin: '0.5rem 0' }}>
            ${auction.currentBid}
          </div>
          <span style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>
            {auction.highestBidder ? `by ${auction.highestBidder.username}` : 'No bids yet'}
          </span>
        </div>

        {auction.status === 'active' ? (
          <form onSubmit={handleBid} style={{ marginBottom: '2rem' }}>
            {error && <div style={{ color: 'var(--error)', marginBottom: '1rem', textAlign: 'center' }}>{error}</div>}
            {isSeller ? (
              <div style={{ background: 'rgba(255,165,0,0.1)', padding: '1rem', color: 'orange', textAlign: 'center', borderRadius: 'var(--radius)' }}>
                You cannot bid on your own item.
              </div>
            ) : (
              <div style={{ display: 'flex', gap: '1rem' }}>
                <input 
                  type="number" 
                  className="form-input" 
                  value={bidAmount}
                  onChange={e => setBidAmount(e.target.value)}
                  min={auction.currentBid + 1}
                  required
                />
                <button type="submit" className="btn btn-primary" style={{ whiteSpace: 'nowrap' }}>Place Bid</button>
              </div>
            )}
          </form>
        ) : (
          <div style={{ padding: '1.5rem', background: 'rgba(239, 68, 68, 0.1)', color: 'var(--error)', textAlign: 'center', borderRadius: 'var(--radius)', marginBottom: '2rem' }}>
            This auction has ended.
          </div>
        )}

        <div style={{ flexGrow: 1, overflowY: 'auto', background: 'rgba(0,0,0,0.2)', borderRadius: 'var(--radius)', padding: '1rem' }}>
          <h4 style={{ marginBottom: '1rem', paddingBottom: '0.5rem', borderBottom: '1px solid rgba(255,255,255,0.1)' }}>Bid History</h4>
          {bids.length === 0 ? (
            <p style={{ color: 'var(--text-muted)', textAlign: 'center' }}>No bids placed yet.</p>
          ) : (
            bids.map(bid => (
              <div key={bid._id} style={{ display: 'flex', justifyContent: 'space-between', padding: '0.75rem 0', borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                <span><strong style={{ color: 'var(--primary)' }}>{bid.bidder.username}</strong> bid</span>
                <strong>${bid.amount}</strong>
              </div>
            ))
          )}
          <div ref={bidsEndRef} />
        </div>
      </div>
    </div>
  );
};

export default AuctionRoom;
