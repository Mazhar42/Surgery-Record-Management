import React from 'react';
import { LayoutDashboard, Plus, Eye, FileText } from 'lucide-react';
import Tab from './Tab';
import Profile from './Profile';

const Header = ({ currentPage, setCurrentPage, user, selectedRecordId }) => {
  return (
    <header className="sticky top-0 z-50 bg-white shadow-md">
      <div className="flex justify-between items-center p-3 px-4 max-w-7xl mx-auto border-b border-gray-100">
        <h1 className="text-xl font-bold text-gray-800 hidden sm:block">Surgery Records</h1>
        <div className="sm:hidden text-lg font-bold text-gray-800">S.R.M.</div>
        <Profile user={user} />
      </div>
      
      <nav className="flex justify-around border-b border-gray-200 max-w-7xl mx-auto">
        <Tab name="Dashboard" icon={LayoutDashboard} currentPage={currentPage} setCurrentPage={setCurrentPage} />
        <Tab name="Create Record" icon={Plus} currentPage={currentPage} setCurrentPage={setCurrentPage} />
        <Tab name="View Record" icon={Eye} currentPage={currentPage} setCurrentPage={setCurrentPage} />
        <Tab 
          name="Record Details" 
          icon={FileText} 
          isDynamic={true} 
          currentPage={currentPage} 
          setCurrentPage={setCurrentPage}
          selectedRecordId={selectedRecordId}
        />
      </nav>
    </header>
  );
};

export default Header;
