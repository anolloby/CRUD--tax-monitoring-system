import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { FaHome, FaMoneyBill, FaExchangeAlt, FaSignOutAlt, FaUserCircle } from "react-icons/fa";
import axios from "axios";
import "bootstrap/dist/css/bootstrap.min.css";
import Profile from "../profile";
import PayPage from "./Paypage";
import TransactionPage from "./TransactionPage";

const Userdash = () => {
  const [page, setPage] = useState("Home");
  const [taxes, setTaxes] = useState([]);
  const [paymentMethods, setPaymentMethods] = useState([]);
  const [payments, setPayments] = useState([]);
  const [paymentData, setPaymentData] = useState({
    tax_id: 1,
    payment_id: "",
    transaction_date: "",
    amount: 0,
    status: "Pending",
  });
  const navigate = useNavigate();

  // Always use user_id as a number
  const getUserId = () => Number(localStorage.getItem("user_id"));

  // Restrict access to only users with role "User"
  useEffect(() => {
    const user_id = getUserId();
    const user_role = localStorage.getItem("role");
    if (!user_id || (user_role !== "User" && user_role !== "user")) {
      alert("Access denied. Only users with the 'User' role can access this page.");
      navigate("/login", { replace: true });
    }
  }, [navigate]);

  // Fetch data on mount (only if logged in)
  useEffect(() => {
    const user_id = getUserId();
    if (!user_id) {
      alert("User ID not found. Please log in again.");
      navigate("/login");
      return;
    }

    const fetchData = async () => {
      try {
        const [taxesRes, paymentMethodsRes, paymentsRes] = await Promise.all([
          axios.get("http://localhost:8000/api/taxes"),
          axios.get("http://localhost:8000/api/payment-methods"),
          axios.get(`http://localhost:8000/api/payments/${user_id}`),
        ]);
        setTaxes(taxesRes.data);
        setPaymentMethods(paymentMethodsRes.data);
        setPayments(paymentsRes.data);

        // Set default tax and amount if taxes exist
        if (taxesRes.data.length > 0) {
          const defaultTax = taxesRes.data.find((tax) => tax.tax_id === 1) || taxesRes.data[0];
          const userAnnualIncome = 50000; // Replace with real user income if available
          setPaymentData((prev) => ({
            ...prev,
            tax_id: defaultTax.tax_id,
            amount: userAnnualIncome * defaultTax.percentage,
          }));
        }
      } catch (error) {
        console.error("Error fetching data:", error);
      }
    };

    fetchData();
  }, [navigate]);

  // Handle form input changes
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    let newPaymentData = { ...paymentData, [name]: value };

    if (name === "tax_id") {
      const selectedTax = taxes.find((tax) => tax.tax_id === parseInt(value));
      if (selectedTax) {
        const userAnnualIncome = 50000; // Replace with real user income if available
        newPaymentData.amount = userAnnualIncome * selectedTax.percentage;
        newPaymentData.tax_id = parseInt(value);
      }
    }
    setPaymentData(newPaymentData);
  };

  // Add payment
  const handleAddPayment = async (e) => {
    e.preventDefault();
    const user_id = getUserId();
    if (!user_id) {
      alert("User ID not found. Please log in again.");
      navigate("/login");
      return;
    }
    try {
      await axios.post("http://localhost:8000/api/payments", {
        tax_name: paymentData.tax_id,
        payment_method: paymentData.payment_id,
        amount: paymentData.amount,
        transaction_date: paymentData.transaction_date || new Date().toISOString().split("T")[0],
        status: paymentData.status,
        user_id: user_id,
      });
      // Refetch payments after adding
      const paymentsRes = await axios.get(`http://localhost:8000/api/payments/${user_id}`);
      setPayments(paymentsRes.data);
      alert("Payment added successfully!");
      setPaymentData({
        tax_id: taxes.length > 0 ? taxes[0].tax_id : 1,
        payment_id: "",
        transaction_date: "",
        amount: taxes.length > 0 ? 50000 * taxes[0].percentage : 0,
        status: "Pending",
      });
    } catch (error) {
      console.error("Error adding payment:", error);
    }
  };

  // Delete payment - Fixed version
const handleDeletePayment = async (paymentId) => {
  const user_id = getUserId();
  if (!user_id) {
    alert("User ID not found. Please log in again.");
    navigate("/login");
    return;
  }

  if (!window.confirm("Are you sure you want to delete this payment?")) {
    return;
  }

  try {
    // If your backend does NOT require user_id in the body:
    await axios.delete(`http://localhost:8000/api/payments/${paymentId}`);

    // Optimistic UI update
    setPayments(prevPayments => prevPayments.filter(payment => payment.id !== paymentId));
    alert("Payment deleted successfully!");

    // Optional: Refetch to ensure consistency
    const paymentsRes = await axios.get(`http://localhost:8000/api/payments/${user_id}`);
    setPayments(paymentsRes.data);

  } catch (error) {
    console.error("Error deleting payment:", error);

    if (error.response) {
      switch (error.response.status) {
        case 401:
          alert("Session expired. Please log in again.");
          navigate("/login");
          break;
        case 403:
          alert("You don't have permission to delete this payment.");
          break;
        case 404:
          alert("Payment not found or already deleted.");
          // Refresh the list if the payment wasn't found
          const paymentsRes = await axios.get(`http://localhost:8000/api/payments/${user_id}`);
          setPayments(paymentsRes.data);
          break;
        default:
          alert(`Error deleting payment: ${error.response.data.message || 'Please try again.'}`);
      }
    } else if (error.request) {
      alert("Network error. Please check your connection and try again.");
    } else {
      alert("An unexpected error occurred. Please try again.");
    }
  }
};
  const handleLogout = () => {
    localStorage.removeItem("user_id");
    localStorage.removeItem("role");
    navigate("/login");
  };

  const renderContent = () => {
    switch (page) {
      case "Home":
        return (
          <div className="container mt-4">
            <Profile />
          </div>
        );
      case "Pay":
        return (
          <PayPage
            userId={getUserId()}
            taxes={taxes}
            paymentMethods={paymentMethods}
            paymentData={paymentData}
            payments={payments}
            handleInputChange={handleInputChange}
            handleAddPayment={handleAddPayment}
            handleDeletePayment={handleDeletePayment}
          />
        );
      case "Transact":
        return <TransactionPage />;
      default:
        return (
          <div className="container mt-4">
            <h2 className="fw-bold text-center">Page Not Found</h2>
          </div>
        );
    }
  };

  return (
    <div className="d-flex vh-100">
      {/* Sidebar */}
      <div
        className="d-flex flex-column p-4 text-white sidebar"
        style={{
          width: "250px",
          backgroundColor: "#343a40",
          position: "fixed",
          height: "100vh",
          overflow: "hidden",
          transition: "background 0.3s",
        }}
      >
        <h2 className="text-center mb-4 fw-bold">User Dashboard</h2>
        <ul className="nav flex-column">
          {[
            { name: "Home", icon: <FaHome /> },
            { name: "Pay", icon: <FaMoneyBill /> },
            { name: "Transact", icon: <FaExchangeAlt /> },
          ].map(({ name, icon }) => (
            <li className="nav-item mb-3" key={name}>
              <a
                href="#"
                className={`nav-link text-white p-2 rounded d-flex align-items-center ${
                  page === name ? "bg-primary" : ""
                }`}
                onClick={() => setPage(name)}
                style={{ transition: "background 0.3s" }}
                onMouseEnter={(e) => (e.target.style.backgroundColor = "#495057")}
                onMouseLeave={(e) => (e.target.style.backgroundColor = page === name ? "#0d6efd" : "")}
              >
                {icon} <span className="ms-2">{name}</span>
              </a>
            </li>
          ))}
          <li className="nav-item mb-3">
            <a
              href="#"
              className="nav-link text-white p-2 rounded d-flex align-items-center bg-danger"
              onClick={handleLogout}
              style={{ transition: "background 0.3s" }}
              onMouseEnter={(e) => (e.target.style.backgroundColor = "#dc3545")}
              onMouseLeave={(e) => (e.target.style.backgroundColor = "")}
            >
              <FaSignOutAlt /> <span className="ms-2">Logout</span>
            </a>
          </li>
        </ul>
      </div>

      {/* Main Content */}
      <div
        className="flex-grow-1"
        style={{
          marginLeft: "250px",
          overflowY: "auto",
        }}
      >
        {/* Top Navigation */}
        <div
          className="d-flex justify-content-between align-items-center p-3"
          style={{
            backgroundColor: "#f8f9fa",
            borderBottom: "1px solid #dee2e6",
          }}
        >
          <h1 className="fw-bold">{page}</h1>
          <div className="d-flex align-items-center">
            <FaUserCircle size={30} className="me-2" />
            <span className="fw-bold">User</span>
          </div>
        </div>

        {/* Page Content */}
        <div className="p-4">{renderContent()}</div>
      </div>
    </div>
  );
};

export default Userdash;