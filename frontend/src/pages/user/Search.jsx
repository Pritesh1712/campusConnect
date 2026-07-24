import React, { useEffect, useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import api from '../../api/axios';
import ProductCard from '../../components/ProductCard';
import ShopCard from '../../components/ShopCard';

const Search = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const query = searchParams.get('q') || '';
  const [results, setResults] = useState({ products: [], shops: [] });
  const [loading, setLoading] = useState(false);
  const [input, setInput] = useState(query);

  const doSearch = (q) => {
    if (!q.trim()) return;
    setLoading(true);
    api.get(`/search?q=${encodeURIComponent(q)}`)
      .then(({ data }) => setResults(data))
      .catch(console.error)
      .finally(() => setLoading(false));
  };

  useEffect(() => { if (query) doSearch(query); }, [query]);

  const handleSubmit = (e) => {
    e.preventDefault();
    setSearchParams({ q: input });
  };

  return (
    <div className="page-wrapper">
      <div className="container">
        <h1 className="section-title">🔍 Search</h1>

        {/* Search form */}
        <form onSubmit={handleSubmit} style={{ display: 'flex', gap: '0.5rem', marginBottom: '2rem', maxWidth: '500px' }} id="search-form">
          <input
            id="search-input"
            className="form-input"
            type="text"
            placeholder="Search products or shops..."
            value={input}
            onChange={(e) => setInput(e.target.value)}
          />
          <button type="submit" className="btn btn-primary" id="search-submit-btn">Search</button>
        </form>

        {loading && <div className="spinner-container"><div className="spinner"></div></div>}

        {!loading && query && (
          <>
            {/* Shops results */}
            {results.shops.length > 0 && (
              <>
                <h2 style={{ fontSize: '1.25rem', fontWeight: '700', marginBottom: '1rem' }}>
                  🏪 Shops ({results.shops.length})
                </h2>
                <div className="grid-3" style={{ marginBottom: '2rem' }}>
                  {results.shops.map((shop) => <ShopCard key={shop._id} shop={shop} />)}
                </div>
              </>
            )}

            {/* Products results */}
            {results.products.length > 0 && (
              <>
                <h2 style={{ fontSize: '1.25rem', fontWeight: '700', marginBottom: '1rem' }}>
                  🛍️ Products ({results.products.length})
                </h2>
                <div className="grid-4">
                  {results.products.map((p) => (
                    <ProductCard key={p._id} product={p} shopId={p.shop?._id} />
                  ))}
                </div>
              </>
            )}

            {results.shops.length === 0 && results.products.length === 0 && (
              <div className="empty-state">
                <div className="empty-icon">🔍</div>
                <h3>No results for "{query}"</h3>
                <p>Try a different keyword</p>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default Search;
