import React, { useState, useEffect } from 'react';
import api from '../utils/api';
import AuctionCard from '../components/AuctionCard';

const Dashboard = () => {
  const [auctions, setAuctions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);
  const [newAuction, setNewAuction] = useState({ title: '', description: '', startingPrice: '', durationHours: '24' });

  useEffect(() => {
    fetchAuctions();
  }, []);

  const fetchAuctions = async () => {
    try {
      const res = await api.get('/auctions');
      setAuctions(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      await api.post('/auctions', newAuction);
      setShowCreate(false);
      fetchAuctions();
      setNewAuction({ title: '', description: '', startingPrice: '', durationHours: '24' });
    } catch (err) {
      console.error(err);
      alert('Failed to create auction');
    }
  };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <h1 style={{ fontSize: '2rem' }}>Live Auctions</h1>
        <button onClick={() => setShowCreate(!showCreate)} className="btn btn-primary">
          {showCreate ? 'Close Form' : 'Create Auction'}
        </button>
      </div>

      {showCreate && (
        <div className="card animate-fade-in" style={{ marginBottom: '2rem' }}>
          <h3>List an Item</h3>
          <form onSubmit={handleCreate} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem', marginTop: '1.5rem' }}>
            <div className="form-group" style={{ gridColumn: 'span 2' }}>
              <label className="form-label">Title</label>
              <input type="text" className="form-input" required value={newAuction.title} onChange={e => setNewAuction({...newAuction, title: e.target.value})} />
            </div>
            <div className="form-group" style={{ gridColumn: 'span 2' }}>
              <label className="form-label">Description</label>
              <textarea className="form-input" required rows="3" value={newAuction.description} onChange={e => setNewAuction({...newAuction, description: e.target.value})} />
            </div>
            <div className="form-group">
              <label className="form-label">Starting Price ($)</label>
              <input type="number" className="form-input" required min="1" value={newAuction.startingPrice} onChange={e => setNewAuction({...newAuction, startingPrice: e.target.value})} />
            </div>
            <div className="form-group">
              <label className="form-label">Duration (Hours)</label>
              <input type="number" className="form-input" required min="1" value={newAuction.durationHours} onChange={e => setNewAuction({...newAuction, durationHours: e.target.value})} />
            </div>
            <div style={{ gridColumn: 'span 2' }}>
              <button type="submit" className="btn btn-primary">List This Item</button>
            </div>
          </form>
        </div>
      )}

      {loading ? (
        <p>Loading auctions...</p>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '2rem' }}>
          {auctions.map(auction => (
            <AuctionCard key={auction._id} auction={auction} />
          ))}
          {auctions.length === 0 && <p style={{ gridColumn: 'span 3', textAlign: 'center', color: 'var(--text-muted)' }}>No live auctions available.</p>}
        </div>
      )}
    </div>
  );
};

export default Dashboard;
