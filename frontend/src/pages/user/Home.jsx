import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { shopsAPI } from '../../api/shops';
import ShopCard from '../../components/ShopCard';
import { useAuth } from '../../context/AuthContext';

const CATEGORIES = ['All', 'Food', 'Stationery', 'Electronics', 'Clothing', 'Books', 'Other'];

const Home = () => {
  const [shops, setShops] = useState([]);
  const [filtered, setFiltered] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [activeCategory, setActiveCategory] = useState('All');
  const { user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    shopsAPI.getAll()
      .then(({ data }) => { setShops(data); setFiltered(data); })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    let result = shops;
    if (activeCategory !== 'All') result = result.filter(s => s.category === activeCategory);
    if (searchTerm) result = result.filter(s =>
      s.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      s.description?.toLowerCase().includes(searchTerm.toLowerCase())
    );
    setFiltered(result);
  }, [searchTerm, activeCategory, shops]);

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchTerm.trim()) navigate(`/search?q=${encodeURIComponent(searchTerm)}`);
  };

  return (
    <div className="page-wrapper">
      <div className="container">
        
        {/* Simple Centered Hero Section */}
        <div className="hero animate-fade-up">
          <h1>
            🎓 Welcome to<br />
            <strong>Campus Connect</strong>
          </h1>
          <p>
            Your one-stop student marketplace. Order food, stationery, and daily essentials directly from shops right here on campus.
          </p>
          <form className="search-bar" onSubmit={handleSearch} id="hero-search-form">
            <input
              id="hero-search-input"
              type="text"
              placeholder="Search for food, books, or shops..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
            <button type="submit" className="btn btn-primary" id="hero-search-btn">
              Search
            </button>
          </form>
        </div>

        {/* Welcome Message */}
        {user && (
          <div className="alert alert-success animate-fade-up" style={{ marginBottom: '2.5rem' }}>
            Welcome back, <strong>{user.name}</strong>. Let's explore your campus today.
            {user.role === 'shopkeeper' && !user.isApproved && (
              <span style={{ marginLeft: '0.5rem', color: 'var(--danger)' }}>
                (Your shop is pending approval)
              </span>
            )}
          </div>
        )}

        {/* Categories */}
        <div className="animate-fade-up" style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', justifyContent: 'center', marginBottom: '3rem' }}>
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              id={`cat-filter-${cat.toLowerCase()}`}
              onClick={() => setActiveCategory(cat)}
              className={`btn btn-sm ${activeCategory === cat ? 'btn-primary' : 'btn-secondary'}`}
              style={{ borderRadius: 'var(--radius-full)' }}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Shops Section */}
        <div className="animate-fade-up">
          <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', marginBottom: '2rem', borderBottom: '1px solid var(--border)', paddingBottom: '1rem' }}>
            <h2 style={{ fontSize: '2rem', fontWeight: '500', margin: 0 }}>
              {activeCategory === 'All' ? 'All Shops' : activeCategory}
            </h2>
            <span style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>
              {filtered.length} {filtered.length === 1 ? 'Shop' : 'Shops'}
            </span>
          </div>

          {loading ? (
            <div className="spinner-container"><div className="spinner"></div></div>
          ) : filtered.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon" style={{ opacity: 0.5 }}>🏪</div>
              <h3 style={{ fontWeight: '500' }}>No shops found</h3>
              <p style={{ color: 'var(--text-muted)' }}>We couldn't find any shops matching your criteria.</p>
            </div>
          ) : (
            <div className="grid-3">
              {filtered.map((shop) => (
                <ShopCard key={shop._id} shop={shop} />
              ))}
            </div>
          )}
        </div>

        {/* Quick Links for Guests */}
        {!user && (
          <div className="animate-fade-up" style={{
            marginTop: '5rem',
            padding: '4rem 2rem',
            background: 'var(--bg-card)',
            borderRadius: 'var(--radius-xl)',
            border: '1px solid var(--border)',
            textAlign: 'center',
            boxShadow: 'var(--shadow-sm)'
          }}>
            <h2 style={{ fontSize: '2rem', fontWeight: '500', marginBottom: '1rem' }}>Ready to order?</h2>
            <p style={{ fontSize: '1.1rem', color: 'var(--text-muted)', marginBottom: '2.5rem', maxWidth: '500px', margin: '0 auto 2.5rem auto' }}>
              Create an account to start ordering from your favorite campus shops.
            </p>
            <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', flexWrap: 'wrap' }}>
              <Link to="/register" className="btn btn-primary btn-lg" id="home-register-btn">
                Create Account
              </Link>
              <Link to="/login" className="btn btn-secondary btn-lg" id="home-login-btn">
                Sign In
              </Link>
            </div>
          </div>
        )}

      </div>
    </div>
  );
};

export default Home;
