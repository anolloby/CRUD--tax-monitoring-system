import React, { useState, useEffect } from 'react';
import { createBrowserRouter, RouterProvider, Navigate } from 'react-router-dom';
import Login from './components/Login';
import Signup from './components/Signup';
import AdminDash from './components/Admindash'; 
import UserDash from './components/user/Userdash';
import Loading from './components/Loading';

// Helper function to check admin
const isAdmin = () => {
  const user = JSON.parse(localStorage.getItem("user"));
  return user && user.role === "admin";
};

const router = createBrowserRouter([
  {
    path: '/',
    element: <Login />, 
  },
  {
    path: '/login',
    element: <Login />, 
  },
  {
    path: '/signup',
    element: <Signup />,
  },
  {
    path: '/admindash',
    element: isAdmin() ? <AdminDash /> : <Navigate to="/login" replace />,
  },
  {
    path: '/userdash',
    element: <UserDash />, 
  },
]);

const App = () => {
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Simulate a delay for loading
    const timer = setTimeout(() => {
      setIsLoading(false);
    }, 500);

    return () => clearTimeout(timer);
  }, []);

  return isLoading ? <Loading /> : <RouterProvider router={router} />;
};

export default App;