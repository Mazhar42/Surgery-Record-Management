import React from 'react';

const RecordRow = ({ record, onSelectRecord, onEditRecord, onDeleteRecord }) => (
  <div 
    className="p-4 pr-8 border-b border-gray-200 hover:bg-gray-50 transition duration-150 cursor-pointer md:grid md:grid-cols-7 md:gap-4 flex flex-col"
    onClick={() => onSelectRecord(record.id)}
  >
    <div className="truncate font-medium text-gray-800 md:col-span-2">{record.patientName} ({record.age})</div>
    <div className="text-sm text-gray-500 md:col-span-2 mt-1 md:mt-0">{record.diagnosis}</div>
    <div className="truncate text-sm text-gray-600 md:col-span-1 mt-1 md:mt-0">{record.operationName}</div>
    <div className="truncate text-sm text-gray-500 md:col-span-1 mt-1 md:mt-0">
      {record.surgeryDate}
    </div>
    <div className="flex justify-start md:justify-center md:col-span-1 mt-2 md:mt-0 space-x-2">
      <button
        className="px-3 py-1 text-xs font-semibold rounded-lg bg-blue-600 text-white hover:bg-blue-700 transition"
        onClick={(e) => { e.stopPropagation(); onSelectRecord(record.id); }}
      >
        View Details
      </button>
      <button
        className="px-3 py-1 text-xs font-semibold rounded-lg bg-yellow-500 text-white hover:bg-yellow-600 transition"
        onClick={(e) => { e.stopPropagation(); onEditRecord(record.id); }}
      >
        Edit
      </button>
      <button
        className="px-3 py-1 text-xs font-semibold rounded-lg bg-red-600 text-white hover:bg-red-700 transition"
        onClick={(e) => { e.stopPropagation(); onDeleteRecord(record.id); }}
      >
        Delete
      </button>
    </div>
  </div>
);

export default RecordRow;
