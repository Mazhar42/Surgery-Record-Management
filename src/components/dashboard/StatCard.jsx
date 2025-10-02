import React from 'react';

const StatCard = ({ title, value, icon: Icon, color }) => {
  const colorClasses = {
    blue: 'bg-blue-50 border-blue-100 text-blue-600',
    green: 'bg-green-50 border-green-100 text-green-600',
    yellow: 'bg-yellow-50 border-yellow-100 text-yellow-600',
    indigo: 'bg-indigo-50 border-indigo-100 text-indigo-600',
  };

  return (
  <div className={`p-6 rounded-xl shadow-lg flex flex-col items-start ${colorClasses[color]}`}>
    <Icon className={`w-8 h-8 mb-3`} />
    <p className="text-3xl font-bold text-gray-800">{value}</p>
    <p className="text-sm text-gray-600 mt-1">{title}</p>
  </div>
  );
};

export default StatCard;
