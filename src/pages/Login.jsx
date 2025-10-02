import React from 'react';
import { signInWithGoogle } from '../api/firebase';

const Login = () => {
  return (
    <div className="flex items-center justify-center h-screen">
      <button
        onClick={signInWithGoogle}
        className="px-8 py-4 bg-blue-600 text-white font-semibold rounded-xl shadow-lg hover:bg-blue-700 transition duration-150 flex items-center justify-center"
      >
        Sign in with Google
      </button>
    </div>
  );
};

export default Login;
