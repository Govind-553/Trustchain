import React from 'react';

const TrustBadge = ({ score }) => {
  const getColor = () => {
    if (score >= 75) return 'bg-success text-white';
    if (score >= 40) return 'bg-warn text-white';
    return 'bg-danger text-white';
  };

  return (
    <span className={`px-2 py-0.5 rounded text-xs font-bold uppercase tracking-wider ${getColor()}`}>
      Trust Score: {score}
    </span>
  );
};

export default TrustBadge;
