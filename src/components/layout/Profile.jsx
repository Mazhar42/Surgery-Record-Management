import React, { useState } from 'react';
import { auth } from '../../api/firebase';

const Profile = ({ user }) => {
  const [isOpen, setIsOpen] = useState(false);

  const handleSignOut = () => {
    auth.signOut();
  };

  return (
    <div className="relative">
      <button onClick={() => setIsOpen(!isOpen)} className="flex items-center space-x-2">
        <img
          src={user.photoURL || 'https://www.gravatar.com/avatar/?d=mp'}
          alt="User avatar"
          className="w-8 h-8 rounded-full"
        />
        <span className="font-semibold text-gray-800">{user.displayName}</span>
      </button>
      {isOpen && (
        <div className="absolute right-0 mt-2 w-48 bg-white rounded-md shadow-lg py-1">
          <div className="px-4 py-2 text-sm text-gray-700">{user.email}</div>
          <button
            onClick={handleSignOut}
            className="block w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
          >
            Logout
          </button>
        </div>
      )}
    </div>
  );
};

export default Profile;
