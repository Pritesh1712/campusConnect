import React, { useEffect, useState } from 'react';
import { shopsAPI } from '../../api/shops';
import ShopCard from '../../components/ShopCard';

const Shops = () => {
  const [shops, setShops] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    shopsAPI.getAll()
      .then(({ data }) => setShops(data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="page-wrapper">
      <div className="container">
        <h1 className="section-title">🏪 All Campus Shops</h1>

        {loading ? (
          <div className="spinner-container"><div className="spinner"></div></div>
        ) : shops.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">🏪</div>
            <h3>No shops available yet</h3>
            <p>Check back soon!</p>
          </div>
        ) : (
          <div className="grid-3">
            {shops.map((shop) => <ShopCard key={shop._id} shop={shop} />)}
          </div>
        )}
      </div>
    </div>
  );
};

export default Shops;
