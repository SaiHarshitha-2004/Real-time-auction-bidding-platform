import React from 'react';
import { Link } from 'react-router-dom';
import Timer from './Timer';

const AuctionCard = ({ auction }) => {
  return (
    <div className="card animate-fade-in" style={{ display: 'flex', flexDirection: 'column', padding: '0', overflow: 'hidden' }}>
      <div style={{ 
        height: '200px', 
        backgroundImage: `url(${auction.imageUrl})`, 
        backgroundSize: 'cover', 
        backgroundPosition: 'center' 
      }} />
      <div style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', flexGrow: 1 }}>
        <h3 style={{ fontSize: '1.25rem', marginBottom: '0.5rem' }}>{auction.title}</h3>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: '1.5rem', flexGrow: 1 }}>
          {auction.description.length > 80 ? `${auction.description.substring(0, 80)}...` : auction.description}
        </p>
        
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: '1.5rem' }}>
          <div>
            <span style={{ display: 'block', fontSize: '0.8rem', color: 'var(--text-muted)' }}>Current Bid</span>
            <strong style={{ fontSize: '1.5rem', color: 'var(--primary)' }}>${auction.currentBid}</strong>
          </div>
          <div>
            <Timer endTime={auction.endTime} />
          </div>
        </div>

        <Link 
          to={`/auction/${auction._id}`} 
          className="btn btn-primary" 
          style={{ width: '100%' }}
        >
          {auction.status === 'active' ? 'Join Auction' : 'View Details'}
        </Link>
      </div>
    </div>
  );
};

export default AuctionCard;
