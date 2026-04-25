import React from 'react';

const RiskWarning = ({ riskLevel, flags }) => {
  if (!riskLevel || riskLevel === 'LOW') return null;

  const isHigh = riskLevel === 'HIGH';
  const colorClass = isHigh ? 'bg-danger/10 border-danger text-danger' : 'bg-warn/10 border-warn text-warn';

  return (
    <div className={`p-4 rounded-lg border-l-4 mb-4 ${colorClass}`}>
      <div className="flex items-center gap-2 font-bold mb-2 uppercase text-sm">
        <span>⚠️ {riskLevel} RISK DETECTED</span>
      </div>
      <ul className="text-sm list-disc list-inside space-y-1 opacity-90">
        {flags.map((flag, i) => (
          <li key={i}>{flag}</li>
        ))}
      </ul>
    </div>
  );
};

export default RiskWarning;
