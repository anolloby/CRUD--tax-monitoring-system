import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { FaGithub, FaFacebook, FaYoutube, FaTwitter, FaUserCircle, FaEdit } from 'react-icons/fa';
import { motion } from 'framer-motion';

const Profile = () => {
  const [userData, setUserData] = useState(null);
  const [error, setError] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editData, setEditData] = useState({});
  const [profilePic, setProfilePic] = useState(null);
  const [showConfirmation, setShowConfirmation] = useState(false);

  useEffect(() => {
    const storedUser = JSON.parse(localStorage.getItem('user'));
    if (storedUser && storedUser.username) {
      fetchUserData(storedUser.username);
    } else {
      setError('No user is logged in.');
    }
  }, []);

  const fetchUserData = async (username) => {
    try {
      const response = await axios.get(`http://localhost:8000/api/users/logged-in-user/${username}`);
      setUserData(response.data);
      setEditData(response.data);
    } catch (err) {
      console.error('Error fetching user data:', err);
      setError('Failed to fetch user data.');
    }
  };

  const handleEditClick = () => {
    setIsModalOpen(true);
    setShowConfirmation(false);
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setEditData({ ...editData, [name]: value });
  };


  const handleSaveChanges = async () => {
    if (!showConfirmation) {
      setShowConfirmation(true);
      return;
    }
  
    try {
      await axios.put(`http://localhost:8000/api/users/update`, editData); // Ensure this matches the backend endpoint
      fetchUserData(editData.username); // Refresh the user data after saving
      setIsModalOpen(false);
      setShowConfirmation(false);
      alert('Profile updated successfully!');
    } catch (err) {
      console.error('Error updating user data:', err);
      setError('Failed to update user data.');
      setShowConfirmation(false);
    }
  };
  // Animation variants
  const containerVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: 0.6,
        ease: "easeOut"
      }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 10 },
    visible: (i) => ({
      opacity: 1,
      y: 0,
      transition: {
        delay: i * 0.1,
        duration: 0.5
      }
    })
  };

  return (
    <motion.div 
      initial="hidden"
      animate="visible"
      variants={containerVariants}
      style={profileContainerStyle}
    >
      <motion.div 
        custom={0}
        variants={itemVariants}
        style={profilePicContainerStyle}
      >
        <div style={profilePicWrapperStyle}>
          {profilePic ? (
            <img src={profilePic} alt="Profile" style={profileImageStyle} />
          ) : (
            <FaUserCircle style={defaultProfileIconStyle} />
          )}
          <label htmlFor="" style={uploadLabelStyle}>
          </label>
          <input
            style={{ display: 'none' }}
          />
        </div>
      </motion.div>

      <motion.h1 
        custom={1}
        variants={itemVariants}
        style={welcomeMessageStyle}
      >
        Welcome, {userData?.username || 'Guest'}!
      </motion.h1>
      
      <motion.p 
        custom={2}
        variants={itemVariants}
        style={descriptionStyle}
      >
        This is your profile page. Below is your account information:
      </motion.p>

      {error ? (
        <motion.p 
          custom={3}
          variants={itemVariants}
          style={errorStyle}
        >
          {error}
        </motion.p>
      ) : userData ? (
        <motion.div 
          custom={3}
          variants={itemVariants}
          style={userInfoContainerStyle}
        >
          <div style={infoBoxStyle}>
            <h3 style={sectionTitleStyle}>Account Information</h3>
            <div style={userInfoItemStyle}>
              <strong style={labelStyle}>Username:</strong> {userData.username || 'Not provided'}
            </div>
            <div style={userInfoItemStyle}>
              <strong style={labelStyle}>Email:</strong> {userData.email || 'Not provided'}
            </div>
            <div style={userInfoItemStyle}>
              <strong style={labelStyle}>Role:</strong> {userData.role || 'Not provided'}
            </div>
            
          </div>

          <div style={infoBoxStyle}>
            <h3 style={sectionTitleStyle}>Personal Details</h3>
            <div style={userInfoItemStyle}>
              <strong style={labelStyle}>Status:</strong> {userData.status || 'Not provided'}
            </div>
            <div style={userInfoItemStyle}>
              <strong style={labelStyle}>Contact:</strong> {userData.contact || 'Not provided'}
            </div>
            <div style={userInfoItemStyle}>
              <strong style={labelStyle}>Address:</strong> {userData.address || 'Not provided'}
            </div>
          </div>

          <motion.button 
            whileHover={{ scale: 1.05, backgroundColor: '#0069d9' }}
            whileTap={{ scale: 0.95 }}
            style={editButtonStyle}
            onClick={handleEditClick}
          >
            Edit Profile
          </motion.button>
        </motion.div>
      ) : (
        <motion.p 
          custom={3}
          variants={itemVariants}
          style={descriptionStyle}
        >
          Loading user data...
        </motion.p>
      )}

      {/* Rules and Regulations Section */}
      <motion.div 
        custom={4}
        variants={itemVariants}
        style={rulesContainerStyle}
      >
        <h3 style={sectionTitleStyle}>System Rules & Regulations</h3>
        <ul style={rulesListStyle}>
          <li style={ruleItemStyle}>All users must maintain respectful communication</li>
          <li style={ruleItemStyle}>Profile information must be accurate and up-to-date</li>
          <li style={ruleItemStyle}>Unauthorized access to other accounts is prohibited</li>
          <li style={ruleItemStyle}>Users are responsible for maintaining password security</li>
          <li style={ruleItemStyle}>Any suspicious activity should be reported immediately</li>
        </ul>
      </motion.div>

      {/* Gradient Footer with Social Icons */}
      <motion.footer 
        custom={5}
        variants={itemVariants}
        style={footerStyle}
      >
        <div style={footerContentStyle}>
          <p style={footerTextStyle}>© 2025 Our System. All rights reserved.</p>
          <div style={socialIconsStyle}>
            <a href="https://github.com/kienthsalas" style={iconLinkStyle}><FaGithub /></a>
          </div>
        </div>
      </motion.footer>

      {/* Modal for Editing */}
      {isModalOpen && (
        <div style={modalOverlayStyle}>
          <motion.div 
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            style={modalStyle}
          >
            {!showConfirmation ? (
              <>
                <h2 style={modalTitleStyle}>Edit Profile</h2>
                <div style={modalInputContainerStyle}>
                  <label style={modalLabelStyle}>Username:</label>
                  <input
                    type="text"
                    name="username"
                    value={editData.username || ''}
                    onChange={handleInputChange}
                    style={modalInputStyle}
                  />
                </div>
                <div style={modalInputContainerStyle}>
                  <label style={modalLabelStyle}>Email:</label>
                  <input
                    type="email"
                    name="email"
                    value={editData.email || ''}
                    onChange={handleInputChange}
                    style={modalInputStyle}
                  />
                </div>
                <div style={modalInputContainerStyle}>
                  <label style={modalLabelStyle}>annualincome:</label>
                  <input
                    type="number"
                    name="annualincome"
                    value={editData.annualincome || ''}
                    onChange={handleInputChange}
                    style={modalInputStyle}
                  />
                </div>
                <div style={modalInputContainerStyle}>
                  <label style={modalLabelStyle}>Role:</label>
                  <input
                    type="text"
                    name="role"
                    value={editData.role || ''}
                    onChange={handleInputChange}
                    style={modalInputStyle}
                  />
                </div>
                <div style={modalInputContainerStyle}>
                  <label style={modalLabelStyle}>Status:</label>
                  <input
                    type="text"
                    name="status"
                    value={editData.status || ''}
                    onChange={handleInputChange}
                    style={modalInputStyle}
                  />
                </div>
                <div style={modalInputContainerStyle}>
                  <label style={modalLabelStyle}>Contact:</label>
                  <input
                    type="text"
                    name="contact"
                    value={editData.contact || ''}
                    onChange={handleInputChange}
                    style={modalInputStyle}
                  />
                </div>
                <div style={modalInputContainerStyle}>
                  <label style={modalLabelStyle}>Address:</label>
                  <input
                    type="text"
                    name="address"
                    value={editData.address || ''}
                    onChange={handleInputChange}
                    style={modalInputStyle}
                  />
                </div>
                <div style={modalButtonsContainer}>
                  <motion.button 
                    whileHover={{ scale: 1.03 }}
                    whileTap={{ scale: 0.97 }}
                    style={saveButtonStyle}
                    onClick={handleSaveChanges}
                  >
                    Continue
                  </motion.button>
                  <motion.button 
                    whileHover={{ scale: 1.03 }}
                    whileTap={{ scale: 0.97 }}
                    style={cancelButtonStyle}
                    onClick={() => setIsModalOpen(false)}
                  >
                    Cancel
                  </motion.button>
                </div>
              </>
            ) : (
              <>
                <h2 style={modalTitleStyle}>Confirm Changes</h2>
                <p style={confirmationTextStyle}>
                  Are you sure you want to save these changes to your profile?
                </p>
                <div style={modalButtonsContainer}>
                  <motion.button 
                    whileHover={{ scale: 1.03 }}
                    whileTap={{ scale: 0.97 }}
                    style={saveButtonStyle}
                    onClick={handleSaveChanges}
                  >
                    Yes, Save Changes
                  </motion.button>
                  <motion.button 
                    whileHover={{ scale: 1.03 }}
                    whileTap={{ scale: 0.97 }}
                    style={cancelButtonStyle}
                    onClick={() => setShowConfirmation(false)}
                  >
                    No, Go Back
                  </motion.button>
                </div>
              </>
            )}
          </motion.div>
        </div>
      )}
    </motion.div>
  );
};

// Styles
const profileContainerStyle = {
  padding: '20px',
  textAlign: 'center',
  backgroundColor: '#f9f9f9',
  borderRadius: '10px',
  boxShadow: '0 4px 20px rgba(0, 0, 0, 0.23)',
  maxWidth: '100%',
  fontFamily: "'Poppins', sans-serif",
  position: 'relative',
  overflow: 'hidden',
};

const profilePicContainerStyle = {
  marginBottom: '20px',
};

const profilePicWrapperStyle = {
  position: 'relative',
  width: '150px',
  height: '150px',
  margin: '0 auto',
  borderRadius: '50%',
  backgroundColor: '#e0e0e0',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  overflow: 'hidden',
  boxShadow: '0 4px 10px rgba(0, 0, 0, 0.1)',
};

const profileImageStyle = {
  width: '100%',
  height: '100%',
  objectFit: 'cover',
};

const defaultProfileIconStyle = {
  fontSize: '150px',
  color: '#007BFF',
};

const uploadLabelStyle = {
  position: 'absolute',
  bottom: '0',
  left: '0',
  right: '0',
  padding: '8px',
  backgroundColor: 'rgba(0, 123, 255, 0.8)',
  color: 'white',
  cursor: 'pointer',
  fontSize: '14px',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  transition: 'background-color 0.3s',
  ':hover': {
    backgroundColor: 'rgba(0, 86, 179, 0.9)',
  },
};

const welcomeMessageStyle = {
  fontSize: '32px',
  color: '#2c3e50',
  marginBottom: '15px',
  fontWeight: '600',
  fontFamily: "'Montserrat', sans-serif",
};

const descriptionStyle = {
  fontSize: '16px',
  color: '#555',
  marginBottom: '25px',
};

const errorStyle = {
  fontSize: '16px',
  color: '#e74c3c',
  padding: '10px',
  backgroundColor: '#fdecea',
  borderRadius: '5px',
  margin: '20px 0',
};

const userInfoContainerStyle = {
  marginTop: '20px',
  textAlign: 'left',
  display: 'grid',
  gridTemplateColumns: '1fr 1fr',
  gap: '20px',
  '@media (max-width: 600px)': {
    gridTemplateColumns: '1fr',
  },
};

const infoBoxStyle = {
  backgroundColor: '#ffffff',
  padding: '20px',
  borderRadius: '8px',
  boxShadow: '0 2px 8px rgba(0, 0, 0, 0.05)',
  transition: 'transform 0.3s, box-shadow 0.3s',
  ':hover': {
    transform: 'translateY(-5px)',
    boxShadow: '0 5px 15px rgba(0, 0, 0, 0.1)',
  },
};

const sectionTitleStyle = {
  fontSize: '18px',
  color: '#007BFF',
  marginBottom: '15px',
  paddingBottom: '8px',
  borderBottom: '1px solid #eee',
  fontWeight: '500',
};

const userInfoItemStyle = {
  marginBottom: '12px',
  fontSize: '15px',
  color: '#555',
  lineHeight: '1.5',
};

const labelStyle = {
  color: '#2c3e50',
  fontWeight: '500',
  transition: 'color 0.3s',
  ':hover': {
    color: '#007BFF',
  },
};

const editButtonStyle = {
  marginTop: '25px',
  padding: '12px 25px',
  backgroundColor: '#007BFF',
  color: 'white',
  border: 'none',
  borderRadius: '30px',
  cursor: 'pointer',
  fontSize: '16px',
  fontWeight: '500',
  transition: 'all 0.3s',
  gridColumn: '1 / -1',
  justifySelf: 'center',
  boxShadow: '0 4px 10px rgba(0, 123, 255, 0.3)',
};

const rulesContainerStyle = {
  marginTop: '30px',
  backgroundColor: '#ffffff',
  padding: '20px',
  borderRadius: '8px',
  boxShadow: '0 2px 8px rgba(0, 0, 0, 0.05)',
};

const rulesListStyle = {
  listStyleType: 'none',
  paddingLeft: '0',
};

const ruleItemStyle = {
  padding: '10px 15px',
  marginBottom: '8px',
  backgroundColor: '#f8f9fa',
  borderRadius: '5px',
  transition: 'all 0.3s',
  ':hover': {
    backgroundColor: '#e9ecef',
    paddingLeft: '20px',
  },
};

const footerStyle = {
  marginTop: '40px',
  background: 'linear-gradient(135deg, #007BFF 0%, #00BFFF 100%)',
  color: 'white',
  padding: '20px',
  borderRadius: '8px',
};

const footerContentStyle = {
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center',
  maxWidth: '800px',
  margin: '0 auto',
};

const footerTextStyle = {
  margin: '0',
  fontSize: '14px',
};

const socialIconsStyle = {
  display: 'flex',
  gap: '15px',
};

const iconLinkStyle = {
  color: 'white',
  fontSize: '20px',
  transition: 'transform 0.3s',
  ':hover': {
    transform: 'translateY(-3px)',
  },
};


const modalOverlayStyle = {
  position: 'fixed',
  top: 0, // Ensure it starts from the top
  left: 0, // Ensure it starts from the left
  width: '100%',
  height: '100%', // Cover the entire viewport
  backgroundColor: 'rgba(0, 0, 0, 0.7)', // Dim the background
  display: 'flex',
  justifyContent: 'center', // Center horizontally
  alignItems: 'center', // Center vertically
  zIndex: 100,
};



const modalStyle = {
  backgroundColor: 'white',
  padding: '25px',
  borderRadius: '12px',
  width: '900px',
  maxWidth: '100%',
  maxHeight: '80vh', // Set a maximum height for the modal
  overflowY: 'auto', // Enable vertical scrolling
  boxShadow: '0 10px 25px rgba(0, 0, 0, 0.2)',
};

const modalTitleStyle = {
  fontSize: '22px',
  color: '#007BFF',
  marginBottom: '20px',
  textAlign: 'center',
};

const modalInputContainerStyle = {
  marginBottom: '18px',
};

const modalLabelStyle = {
  display: 'block',
  marginBottom: '8px',
  fontWeight: '500',
  color: '#555',
};

const modalInputStyle = {
  width: '100%',
  padding: '10px 12px',
  borderRadius: '6px',
  border: '1px solid #ddd',
  fontSize: '15px',
  transition: 'border-color 0.3s',
  ':focus': {
    borderColor: '#007BFF',
    outline: 'none',
    boxShadow: '0 0 0 3px rgba(0, 123, 255, 0.1)',
  },
};

const modalButtonsContainer = {
  display: 'flex',
  justifyContent: 'center',
  gap: '15px',
  marginTop: '20px',
};

const saveButtonStyle = {
  padding: '10px 25px',
  backgroundColor: '#28a745',
  color: 'white',
  border: 'none',
  borderRadius: '6px',
  cursor: 'pointer',
  fontSize: '16px',
  fontWeight: '500',
  transition: 'all 0.3s',
};

const cancelButtonStyle = {
  padding: '10px 25px',
  backgroundColor: '#dc3545',
  color: 'white',
  border: 'none',
  borderRadius: '6px',
  cursor: 'pointer',
  fontSize: '16px',
  fontWeight: '500',
  transition: 'all 0.3s',
};

const confirmationTextStyle = {
  fontSize: '16px',
  color: '#555',
  marginBottom: '25px',
  textAlign: 'center',
  lineHeight: '1.6',
};

export default Profile;