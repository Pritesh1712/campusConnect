import React, { useState } from 'react';

// Display-only star rating
export const StarDisplay = ({ rating, numReviews }) => {
  const stars = [1, 2, 3, 4, 5];
  return (
    <div className="star-rating" style={{ alignItems: 'center', gap: '0.15rem' }}>
      {stars.map((s) => (
        <span key={s} className={`star ${s <= Math.round(rating) ? 'filled' : 'empty'}`} style={{ cursor: 'default' }}>
          ★
        </span>
      ))}
      {numReviews !== undefined && (
        <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginLeft: '0.25rem' }}>
          ({numReviews})
        </span>
      )}
    </div>
  );
};

// Interactive star rating picker
const StarRating = ({ value, onChange }) => {
  const [hovered, setHovered] = useState(0);

  return (
    <div className="star-rating">
      {[1, 2, 3, 4, 5].map((s) => (
        <span
          key={s}
          className={`star ${s <= (hovered || value) ? 'filled' : 'empty'}`}
          onClick={() => onChange(s)}
          onMouseEnter={() => setHovered(s)}
          onMouseLeave={() => setHovered(0)}
        >
          ★
        </span>
      ))}
    </div>
  );
};

export default StarRating;
