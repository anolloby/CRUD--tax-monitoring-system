import React, { useState } from 'react';
import { FaUser, FaLock, FaUserShield, FaEye, FaEyeSlash } from 'react-icons/fa';
import { useNavigate } from 'react-router-dom';
import './Login.css'; 

const Login = () => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [showPassword, setShowPassword] = useState(false); 
  const navigate = useNavigate();

  const handleRoleChange = (e) => {
    setRole(e.target.value);
  };

  const handleLogin = async (e) => {
    e.preventDefault();

    try {
      const response = await fetch("http://localhost:8000/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password, role }),
      });

      const data = await response.json();
      console.log("Login response:", data);

      if (response.ok) {
        // Find the correct user ID property
        const userId = data.id ?? data.user_id;
        if (!userId || isNaN(Number(userId))) {
          setErrorMessage("Login failed: No user ID returned from server.");
          return;
        }

        // Store user_id and role in localStorage for dashboard access
        localStorage.setItem("user", JSON.stringify(data));
        localStorage.setItem("user_id", userId);

        // Always store role as "User" or "Admin" (capitalize first letter)
        let normalizedRole = data.role;
        if (normalizedRole) {
          normalizedRole = normalizedRole.charAt(0).toUpperCase() + normalizedRole.slice(1).toLowerCase();
          localStorage.setItem("role", normalizedRole);
        } else {
          // fallback: use selected role from dropdown
          localStorage.setItem("role", role.charAt(0).toUpperCase() + role.slice(1).toLowerCase());
        }

        // Debug: check what is stored
        console.log("Stored user_id:", localStorage.getItem("user_id"));
        console.log("Stored role:", localStorage.getItem("role"));

        navigate(normalizedRole === "Admin" ? "/admindash" : "/userdash");
      } else {
        console.error("Login failed:", data.error);
        setErrorMessage(data.error || "Login failed. Please try again.");
      }
    } catch (error) {
      console.error("Error during login:", error);
      setErrorMessage("Something went wrong.");
    }
  };

  const togglePasswordVisibility = () => {
    setShowPassword(!showPassword);
  };

  return (
    <div className="login-container">
      <h2 className="login-title">TAX MONITORING SYSTEM</h2>
      
      <p className="login-info">
        <strong>TAX TIME? RELAX — WE'VE GOT YOUR BACK!</strong> 
     <p>Welcome to our Tax Monitoring System, your learning companion for mastering database <br />
     This platform is designed exclusively for educational purposes — perfect for school projects and system skill testing. <br />
     <br />
      We're here to demonstrate secure, real-world examples 
     using normalized database structures, hashed passwords, and safe, hack-free practices.br <br />
      Your data is safe. We do not collect personal or sensitive information. <br />
     Dive in and explore! <br />
     Want the full experience? Try signing up and see the system in action. <br />
     </p>
      </p>
      
      <div className="login-box">
        <h1 className="login-heading">TAX LOGIN</h1>
        <form onSubmit={handleLogin}>
          {errorMessage && <p className="error-text">{errorMessage}</p>}

          <div className="input-group">
            <div className="input-container">
              <FaUser className="icon" />
              <input
                type="text"
                placeholder="Username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="input-field"
                required
              />
            </div>
          </div>

          <div className="input-group">
            <div className="input-container">
              <FaLock className="icon" />
              <input
                type={showPassword ? "text" : "password"}
                placeholder="Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="input-field"
                required
              />
              <span onClick={togglePasswordVisibility} className="toggle-icon">
                {showPassword ? <FaEyeSlash /> : <FaEye />}
              </span>
            </div>
          </div>

          <div className="input-group">
            <div className="input-container">
              <FaUserShield className="icon" />
              <select
                value={role}
                onChange={handleRoleChange}
                className="select-field"
                required
              >
                <option value="">Select Role</option>
                <option value="admin">Admin</option>
                <option value="user">User</option>
              </select>
            </div>
          </div>

          <p className="login-link">
            Don't have an account? <a href="/signup" className="link"> SIGN UP </a>
          </p>
          <button type="submit" className="login-button">Login</button>
        </form>
      </div>
    </div>
  );
};

export default Login;