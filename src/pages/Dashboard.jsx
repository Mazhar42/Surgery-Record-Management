import React from 'react';
import { Loader2, FolderOpen, Check, Calendar, User } from 'lucide-react';
import StatCard from '../components/dashboard/StatCard';

const Dashboard = ({ records, loading }) => {
  // Calculations
  const totalRecords = records.length;

  const thirtyDaysAgo = new Date();
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

  // Filter records created in the last 30 days
  const recentRecords = records.filter(record => 
    record.createdAt && record.createdAt > thirtyDaysAgo
  ).length;

  // Use a Set to find unique primary surgeons
  const uniqueSurgeons = [...new Set(records.map(r => r.primarySurgeon).filter(Boolean))].length;
  
  const completedSurgeries = records.filter(r => r.postOpNotes && r.postOpNotes.length > 0).length;


  if (loading) {
      return (
          <div className="p-10 text-center text-gray-500">
              <Loader2 className="w-8 h-8 mx-auto mb-4 animate-spin text-blue-500" />
              Loading statistics...
          </div>
      );
  }
  
  return (
    <div className="p-4 md:p-10">
      <h2 className="text-3xl font-bold text-gray-800 mb-6">Record Overview Dashboard</h2>
      <p className="text-gray-500 mb-8">Quick statistics based on your saved data.</p>
      
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard 
          title="Total Records" 
          value={totalRecords} 
          icon={FolderOpen} 
          color="blue" 
        />
        <StatCard 
          title="Completed Surgeries" 
          value={completedSurgeries} 
          icon={Check} 
          color="green" 
        />
        <StatCard 
          title="Records (Last 30 Days)" 
          value={recentRecords} 
          icon={Calendar} 
          color="yellow" 
        />
        <StatCard 
          title="Unique Surgeons" 
          value={uniqueSurgeons} 
          icon={User} 
          color="indigo" 
        />
      </div>

      {totalRecords === 0 && (
          <div className="mt-10 p-6 text-center border-2 border-dashed border-gray-300 rounded-xl bg-white">
              <p className="text-gray-600 font-semibold">No records found yet.</p>
              <p className="text-sm text-gray-500 mt-2">Create a new record using the "Create Record" tab to see statistics here.</p>
          </div>
      )}
    </div>
  );
};

export default Dashboard;
