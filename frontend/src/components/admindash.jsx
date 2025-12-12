import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import './admin.css';
import { FaBars, FaTimes, FaHome, FaUsers, FaFileInvoice, FaUserCircle, FaSignOutAlt, FaMoon, FaSun } from 'react-icons/fa';
import Management from './management';
import Home from './home';
import Profile from './profile';
import Taxes from './taxes';

const AdminDash = () => {
  const [page, setPage] = useState('Home'); // Set PARA SA DEFAULT launch to 'Home'
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isVisible, setIsVisible] = useState(false);
  const [isDarkMode, setIsDarkMode] = useState(false); //state parasa dark mode
  const navigate = useNavigate();

  useEffect(() => {
    setIsVisible(true);
  }, []);
    // this is for rendering content okay
  const renderContent = () => {
    switch (page) {
      case 'Home':
        return <Home />;

      case 'Management':
        return <Management />;

      case 'Taxes':
        return <Taxes />;

      case 'Profile':
        return <Profile />;

      default:
        return null;
    }
  };

  const toggleTheme = () => {
    setIsDarkMode(!isDarkMode);
    document.body.classList.toggle('dark-mode', !isDarkMode);
  };

  return (
    <div className={`d-flex admin-dashboard ${isVisible ? 'fade-in' : ''} 
    ${isDarkMode ? 'dark-mode' : 'light-mode'}`} style={{ height: '100vh' }}>
      {/* Sidebar */}
      <div 
        className={`sidebar p-4 ${isSidebarOpen ? 'open' : ''}`} 
        style={{ 
          width: isSidebarOpen ? '250px' : '80px',
          height: '100vh',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          position: 'fixed', 
          transition: 'width 0.3s ease-in-out'
        }}
      >
        <div>
          <div className="d-flex justify-content-between align-items-center mb-4">
            <h4 className={`text-center fw-bold ${isSidebarOpen ? '' : 'd-none'}`}>Admin Dashboard</h4>
            <span style={{ cursor: 'pointer', fontSize: '1.0rem' }} onClick={() => setIsSidebarOpen(!isSidebarOpen)}>
              {isSidebarOpen ? <FaTimes /> : <FaBars />}
            </span>
          </div>
          <ul className="list-unstyled">
            {[ 
              { name: 'Home', icon: <FaHome size={isSidebarOpen ? 25 : 30} /> },
              { name: 'Management', icon: <FaUsers size={isSidebarOpen ? 20 : 30} /> },
              { name: 'Taxes', icon: <FaFileInvoice size={isSidebarOpen ? 20 : 30} /> },
              { name: 'Profile', icon: <FaUserCircle size={isSidebarOpen ? 20 : 30} /> }
            ].map(({ name, icon }) => (
              <li className={`mb-3 ${page === name ? 'active' : ''}`} key={name} onClick={() => setPage(name)}>
                <span className="text-decoration-none d-flex align-items-center" style={{ cursor: 'pointer', fontWeight: 'bold', padding: '10px', borderRadius: '4px', transition: '0.3s' }}>
                  {icon} <span className={isSidebarOpen ? 'ms-2' : 'd-none'}>{name}</span>
                </span>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <ul className="list-unstyled">
            <li className="mb-3" onClick={toggleTheme}>
              <span className="text-decoration-none d-flex align-items-center"
               style={{ cursor: 'pointer', fontWeight: 'bold', padding: '10px',
                borderRadius: '4px', transition: '0.3s' }}>
                {isDarkMode ? <FaSun size={isSidebarOpen ? 20 : 30} /> :
                 <FaMoon size={isSidebarOpen ? 20 : 30} />} <span className={isSidebarOpen ? 
                 'ms-2' : 'd-none'}>{isDarkMode ? 'Light Mode' : 'Dark Mode'}</span>
              </span>
            </li>
            <li className="mt-4" onClick={() => navigate('/login')}>
              <span className="text-danger text-decoration-none d-flex align-items-center" 
               style={{ cursor: 'pointer', fontWeight: 'bold', padding: '10px',
               borderRadius: '4px', transition: '0.3s' }}>
                <FaSignOutAlt size={isSidebarOpen ? 20 : 30} /> 
                <span className={isSidebarOpen ? 'ms-2' : 'd-none'}>Logout</span>
              </span>
            </li>
          </ul>
        </div>
      </div>

      {/* Main Content */}
      <div className="content flex-grow-1 p-4" style={{ marginLeft: isSidebarOpen ? '250px' : '80px', transition: 'margin-left 0.4s ease-in-out', overflowY: 'auto' }}>
        {renderContent()}
      </div>

      <style>
      {`
             /* Sidebar Styles */
             .sidebar.light-mode {
             background: #f8f9fa; /* Dove color for light mode */
             color: #333; /* Dark text for contrast */
             border-right: 1px solid #ddd;
                 }
              .sidebar.dark-mode {
               background: rgba(30, 30, 30, 0.9); /* Blended gray and transparent black */
               color: #f1f1f1; /* Light text for contrast */
               border-right: 1px solid #555;
                 }
                .sidebar span:hover {
                  background: rgba(72, 166, 167, 0.8); /* Slightly transparent teal */
                 transform: scale(1.05);
                 transition: 0.3s ease-in-out;
                 }
                 .sidebar .active span {
                  text-decoration: underline;
                  }

                  /* Admin Dashboard Animation */
                 .admin-dashboard {
                    opacity: 0;
                   transform: translateY(-20px);
                   transition: opacity 0.5s ease-out, transform 0.5s ease-out;
                   }
                    .admin-dashboard.fade-in {
                    opacity: 1;
                    transform: translateY(0);
                  }

                    /* Dark Mode Styles */
                     body.dark-mode {
                     background-color: rgba(172, 171, 171, 0.95); /* Dark gray with slight transparency */
                     color:rgb(0, 0, 0); /* Light gray text */
                 }
                     body.dark-mode .content {
                     background-color: rgba(126, 126, 126, 0.9); /* Slightly lighter gray for content */
                     color:rgb(0, 0, 0); /* White text for readability */
                     border-radius: 0px;
                     padding: 20px;
                     box-shadow: 0 4px 10px rgba(0, 0, 0, 0.2); /* Subtle shadow for depth */
                    }

                                      }
                       }
                             `}
             </style>
             </div>
               );
              };

             export default AdminDash;