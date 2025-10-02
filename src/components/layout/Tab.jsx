import React from 'react';

const Tab = ({ name, icon: Icon, currentPage, setCurrentPage, isDynamic = false, selectedRecordId }) => {
  // If it's a dynamic tab and the ID isn't set, don't show it or make it unclickable
  if (isDynamic && !selectedRecordId) return null;
    
  return (
      <button
        onClick={() => setCurrentPage(name)}
        className={`flex items-center justify-center p-3 sm:px-4 sm:py-3 transition-all duration-200 border-b-4 text-sm font-medium whitespace-nowrap ${
          currentPage === name
            ? 'border-blue-600 text-blue-600 bg-blue-50/50'
            : 'border-transparent text-gray-500 hover:text-gray-700 hover:bg-gray-50'
        }`}
      >
        <Icon className="w-5 h-5 mr-2 hidden sm:inline-block" />
        {name}
      </button>
  );
};

export default Tab;
