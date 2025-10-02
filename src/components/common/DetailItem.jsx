import React from 'react';

const DetailItem = ({ label, value, isNote = false, isMono = false }) => (
  <div>
      <p className="text-sm font-medium text-gray-500">{label}</p>
      <p className={`mt-1 text-gray-800 ${isNote ? 'text-sm bg-gray-100 p-3 rounded-lg whitespace-pre-wrap' : ''} ${isMono ? 'font-mono text-xs' : ''}`}>{value || 'N/A'}</p>
  </div>
);

export default DetailItem;
