import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { motion } from 'framer-motion';

const Taxes = () => {
  const [paymentMethods, setPaymentMethods] = useState([]);
  const [newPaymentMethod, setNewPaymentMethod] = useState('');
  const [methodToDelete, setMethodToDelete] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalAction, setModalAction] = useState('');
  const [taxes, setTaxes] = useState([]);

  useEffect(() => {
    const fetchPaymentMethods = async () => {
      try {
        const response = await axios.get('http://localhost:8000/api/payment-methods');
        setPaymentMethods(response.data);
      } catch (error) {
        console.error('Error fetching payment methods:', error);
      }
    };

    fetchPaymentMethods();
  }, []);

  useEffect(() => {
    const fetchTaxes = async () => {
      try {
        const response = await axios.get('http://localhost:8000/api/taxes');
        console.log(response.data); // Debugging
        setTaxes(response.data);
      } catch (error) {
        console.error('Error fetching taxes:', error);
      }
    };
  
    fetchTaxes();
  }, []);

  const handleAddPaymentMethod = async () => {
  if (!newPaymentMethod.trim()) {
    alert('Please enter a payment method name.');
    return;
  }

  try {
    const response = await axios.post('http://localhost:8000/api/payment-methods', {
      pay_name: newPaymentMethod,
    });

    // Fetch the updated list of payment methods
    const updatedPaymentMethods = await axios.get('http://localhost:8000/api/payment-methods');
    setPaymentMethods(updatedPaymentMethods.data);

    // Clear the input field
    setNewPaymentMethod('');
  } catch (error) {
    console.error('Error adding payment method:', error);
    alert('Failed to add payment method. Please try again.');
  }
};

  const handleDeleteClick = (method) => {
    setMethodToDelete(method);
    setModalAction('delete');
    setIsModalOpen(true);
  };

  const handleConfirmAction = async () => {
    if (modalAction === 'delete' && methodToDelete) {
      try {
        await axios.delete(`http://localhost:8000/api/payment-methods/${methodToDelete.id}`);
        setPaymentMethods(paymentMethods.filter((method) => method.id !== methodToDelete.id));
      } catch (error) {
        console.error('Error deleting payment method:', error);
      }
    }
    setIsModalOpen(false);
    setModalAction('');
    setMethodToDelete(null);
  };

  const handleCancelAction = () => {
    setIsModalOpen(false);
    setModalAction('');
    setMethodToDelete(null);
  };

  // Animation variants
  const containerVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: 0.6,
        ease: "easeOut",
        when: "beforeChildren",
        staggerChildren: 0.1
      }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 10 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: 0.5
      }
    }
  };

  return (
    <motion.div 
      initial="hidden"
      animate="visible"
      variants={containerVariants}
      style={{ 
        padding: '20px',
        fontFamily: "'Poppins', sans-serif"
      }}
    >
      {/* Header Section */}
      <motion.div 
        variants={itemVariants}
        style={headerStyle}
      >
        <h1 style={headerTitleStyle}>Payment Methods & Taxes</h1>
        <p style={headerSubtitleStyle}>Manage your payment methods and view taxes below.</p>
      </motion.div>

      {/* Add New Payment Method */}
      <motion.div 
        variants={itemVariants}
        style={addContainerStyle}
      >
        <input
          type="text"
          value={newPaymentMethod}
          onChange={(e) => setNewPaymentMethod(e.target.value)}
          placeholder="Enter payment method name"
          style={inputStyle}
        />
        <motion.button 
          whileHover={{ scale: 1.05, backgroundColor: '#218838' }}
          whileTap={{ scale: 0.95 }}
          style={addButtonStyle} 
          onClick={handleAddPaymentMethod}
        >
          Add
        </motion.button>
      </motion.div>

{/* Payment Methods Table */}
<motion.div variants={itemVariants}>
  <h2 style={headerTitleStyle}>Payment Methods</h2>
  {paymentMethods.length === 0 ? (
    <p style={{ textAlign: "center", color: "#555", marginTop: "20px" }}>
      No payment methods available.
    </p>
  ) : (
    <table style={tableStyle}>
      <thead>
        <tr>
          <th style={thStyle}>Payment Method</th>
          <th style={thStyle}>Actions</th>
        </tr>
      </thead>
      <tbody>
        {paymentMethods.map((method, index) => (
          <motion.tr
            key={method.id}
            style={trStyle}
            variants={itemVariants}
            custom={index}
            initial="hidden"
            animate="visible"
            whileHover={{ backgroundColor: "#f8f9fa" }}
          >
            <td style={tdStyle}>{method.pay_name}</td>
            <td style={tdStyle}>
              <motion.button
                whileHover={{ scale: 1.05, backgroundColor: "#c82333" }}
                whileTap={{ scale: 0.95 }}
                style={deleteButtonStyle}
                onClick={() => handleDeleteClick(method)}
              >
                Delete
              </motion.button>
            </td>
          </motion.tr>
        ))}
      </tbody>
    </table>
  )}
</motion.div>

{/* Taxes Table */}
<motion.div variants={itemVariants} style={{ marginTop: "40px" }}>
  <h2 style={headerTitleStyle}>Taxes Table</h2>
  {taxes.length === 0 ? (
    <p style={{ textAlign: "center", color: "#555", marginTop: "20px" }}>
      No taxes available.
    </p>
  ) : (
    <table style={tableStyle}>
      <thead>
        <tr>
          <th style={thStyle}>Tax Name</th>
          <th style={thStyle}>Percentage</th>
        </tr>
      </thead>
      <tbody>
        {taxes.map((tax, index) => (
          <motion.tr
            key={tax.id}
            style={trStyle}
            variants={itemVariants}
            custom={index}
            initial="hidden"
            animate="visible"
            whileHover={{ backgroundColor: "#f8f9fa" }}
          >
            <td style={tdStyle}>{tax.tax_name}</td>
            <td style={tdStyle}>{tax.percentage}</td>
          </motion.tr>
        ))}
      </tbody>
    </table>
  )}
</motion.div>

      {/* Business Tax Calculator */}
      <motion.div 
        variants={itemVariants}
        style={{ marginTop: '90px' }}
      >
        <TaxCalculator />
      </motion.div>

      {/* Confirmation Modal */}
      {isModalOpen && (
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          style={modalOverlayStyle}
        >
          <motion.div
            initial={{ scale: 0.9 }}
            animate={{ scale: 1 }}
            style={modalStyle}
          >
            <h3 style={modalHeaderStyle}>Confirm Action</h3>
            <p style={modalTextStyle}>
              Are you sure you want to delete "{methodToDelete?.pay_name}"?
            </p>
            <div style={modalButtonContainerStyle}>
              <motion.button 
                whileHover={{ scale: 1.05, backgroundColor: '#218838' }}
                whileTap={{ scale: 0.95 }}
                style={confirmButtonStyle} 
                onClick={handleConfirmAction}
              >
                Confirm
              </motion.button>
              <motion.button
                whileHover={{ scale: 1.05, backgroundColor: '#5a6268' }}
                whileTap={{ scale: 0.95 }}
                style={cancelButtonStyle} 
                onClick={handleCancelAction}
              >
                Cancel
              </motion.button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </motion.div>
  );
};

// Tax Calculator Component
const TaxCalculator = () => {
  const [income, setIncome] = useState(0);
  const [taxType, setTaxType] = useState("incomeTax");
  const [businessType, setBusinessType] = useState("small");
  const [taxAmount, setTaxAmount] = useState(null);

  const calculateIncomeTax = (income) => {
    let tax = 0;
    
    if (businessType === "small") {
      if (income <= 250000) {
        tax = 0;
      } else if (income <= 400000) {
        tax = (income - 250000) * 0.15;
      } else if (income <= 800000) {
        tax = 22500 + (income - 400000) * 0.2;
      } else if (income <= 2000000) {
        tax = 102500 + (income - 800000) * 0.25;
      } else {
        tax = 402500 + (income - 2000000) * 0.3;
      }
    } else {
      if (income <= 250000) {
        tax = 0;
      } else if (income <= 400000) {
        tax = (income - 250000) * 0.2;
      } else if (income <= 800000) {
        tax = 30000 + (income - 400000) * 0.25;
      } else if (income <= 2000000) {
        tax = 130000 + (income - 800000) * 0.3;
      } else {
        tax = 490000 + (income - 2000000) * 0.32;
      }
    }
    return tax;
  };

  const calculateVAT = (income) => income * 0.12;
  const calculatePercentageTax = (income) => income * 0.03;
  const calculateLBT = (income) => income * 0.01;
  const calculateExciseTax = (income) => income * 0.1;
  const calculateDST = (income) => income * 0.01;

  const handleTaxCalculation = () => {
    let result = 0;
    switch (taxType) {
      case "incomeTax":
        result = calculateIncomeTax(income);
        break;
      case "vat":
        result = calculateVAT(income);
        break;
      case "percentageTax":
        result = calculatePercentageTax(income);
        break;
      case "lbt":
        result = calculateLBT(income);
        break;
      case "exciseTax":
        result = calculateExciseTax(income);
        break;
      case "dst":
        result = calculateDST(income);
        break;
      default:
        break;
    }
    setTaxAmount(result);
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.2 }}
      style={styles.calculator}
    >
      <h1 style={styles.heading}>Business Tax Calculator</h1>

      <div style={styles.inputContainer}>
        <label style={styles.label}>Enter Gross Annual Income: ₱</label>
        <input
          type="number"
          value={income}
          onChange={(e) => setIncome(parseFloat(e.target.value))}
          style={styles.input}
        />
      </div>

      <div style={styles.inputContainer}>
        <label style={styles.label}>Select Business Type: </label>
        <select
          value={businessType}
          onChange={(e) => setBusinessType(e.target.value)}
          style={styles.input}
        >
          <option value="small">Small Business</option>
          <option value="big">Big Business</option>
        </select>
      </div>

      <div style={styles.inputContainer}>
        <label style={styles.label}>Select Tax Type: </label>
        <select
          value={taxType}
          onChange={(e) => setTaxType(e.target.value)}
          style={styles.input}
        >
          <option value="incomeTax">Income Tax</option>
          <option value="vat">VAT (12%)</option>
          <option value="percentageTax">Percentage Tax (3%)</option>
          <option value="lbt">Local Business Tax (1%)</option>
          <option value="exciseTax">Excise Tax (10%)</option>
          <option value="dst">Documentary Stamp Tax (1%)</option>
        </select>
      </div>

      <motion.button 
        whileHover={{ scale: 1.05, backgroundColor: '#0069d9' }}
        whileTap={{ scale: 0.95 }}
        onClick={handleTaxCalculation} 
        style={styles.button}
      >
        Calculate Tax
      </motion.button>

      {taxAmount !== null && (
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          style={styles.resultContainer}
        >
          <h2 style={styles.result}>Tax Amount: ₱{taxAmount.toFixed(2)}</h2>
        </motion.div>
      )}
    </motion.div>
  );
};

// Styles
const styles = {
  calculator: {
    backgroundColor: '#ffffff',
    padding: '30px',
    borderRadius: '12px',
    boxShadow: '0 4px 20px rgba(0, 0, 0, 0.08)',
    maxWidth: '600px',
    margin: '0 auto',
    fontFamily: "'Poppins', sans-serif",
  },
  heading: {
    fontSize: '24px',
    color: '#2c3e50',
    marginBottom: '25px',
    fontWeight: '600',
    textAlign: 'center',
  },
  inputContainer: {
    marginBottom: '20px',
  },
  label: {
    fontSize: '16px',
    color: '#555',
    display: 'block',
    marginBottom: '8px',
    fontWeight: '500',
  },
  input: {
    width: '100%',
    padding: '12px',
    fontSize: '16px',
    border: '1px solid #ddd',
    borderRadius: '8px',
    transition: 'border-color 0.3s',
    ':focus': {
      borderColor: '#007BFF',
      outline: 'none',
      boxShadow: '0 0 0 3px rgba(0, 123, 255, 0.1)',
    },
  },
  button: {
    padding: '14px 24px',
    backgroundColor: '#007BFF',
    color: 'white',
    border: 'none',
    borderRadius: '8px',
    cursor: 'pointer',
    fontSize: '16px',
    fontWeight: '600',
    width: '100%',
    marginTop: '10px',
    transition: 'all 0.3s',
  },
  resultContainer: {
    marginTop: '25px',
    padding: '15px',
    backgroundColor: '#f8f9fa',
    borderRadius: '8px',
    textAlign: 'center',
  },
  result: {
    fontSize: '18px',
    fontWeight: '600',
    color: '#2c3e50',
    margin: '0',
  },
};

const headerStyle = {
  backgroundColor: '#007BFF',
  background: 'linear-gradient(135deg, #007BFF 0%, #00BFFF 100%)',
  color: 'white',
  padding: '25px',
  textAlign: 'center',
  borderRadius: '12px',
  marginBottom: '30px',
  boxShadow: '0 4px 15px rgba(0, 123, 255, 0.3)',
};

const headerTitleStyle = {
  margin: '0',
  fontSize: '32px',
  fontWeight: '700',
  fontFamily: "'Montserrat', sans-serif",
};

const headerSubtitleStyle = {
  margin: '10px 0 0',
  fontSize: '16px',
  opacity: '0.9',
};

const addContainerStyle = {
  display: 'flex',
  justifyContent: 'center',
  alignItems: 'center',
  marginBottom: '30px',
  gap: '10px',
};

const inputStyle = {
  padding: '12px 15px',
  fontSize: '16px',
  border: '1px solid #ddd',
  borderRadius: '8px',
  width: '100%',
  maxWidth: '400px',
  transition: 'border-color 0.3s, box-shadow 0.3s',
  ':focus': {
    borderColor: '#007BFF',
    outline: 'none',
    boxShadow: '0 0 0 3px rgba(0, 123, 255, 0.1)',
  },
};

const addButtonStyle = {
  padding: '12px 24px',
  backgroundColor: '#28a745',
  color: 'white',
  border: 'none',
  borderRadius: '8px',
  cursor: 'pointer',
  fontSize: '16px',
  fontWeight: '600',
  transition: 'all 0.3s',
};

const tableStyle = {
  width: '100%',
  borderCollapse: 'separate',
  borderSpacing: '0',
  marginTop: '20px',
  borderRadius: '12px',
  overflow: 'hidden',
  boxShadow: '0 4px 12px rgba(0, 0, 0, 0.08)',
};

const thStyle = {
  padding: '16px',
  textAlign: 'left',
  backgroundColor: '#2c3e50',
  color: 'white',
  fontWeight: '600',
  fontSize: '16px',
};

const tdStyle = {
  padding: '14px 16px',
  borderBottom: '1px solid #eee',
  textAlign: 'left',
  fontSize: '15px',
};

const trStyle = {
  backgroundColor: 'white',
  transition: 'background-color 0.3s',
};

const deleteButtonStyle = {
  padding: '8px 16px',
  backgroundColor: '#dc3545',
  color: 'white',
  border: 'none',
  borderRadius: '6px',
  cursor: 'pointer',
  fontSize: '14px',
  fontWeight: '600',
  transition: 'all 0.3s',
};

const modalOverlayStyle = {
  position: 'fixed',
  top: '0',
  left: '0',
  width: '100%',
  height: '100%',
  backgroundColor: 'rgba(0, 0, 0, 0.7)',
  display: 'flex',
  justifyContent: 'center',
  alignItems: 'center',
  zIndex: '1000',
};

const modalStyle = {
  backgroundColor: 'white',
  padding: '30px',
  borderRadius: '12px',
  textAlign: 'center',
  boxShadow: '0 10px 25px rgba(0, 0, 0, 0.2)',
  width: '100%',
  maxWidth: '450px',
};

const modalHeaderStyle = {
  fontSize: '22px',
  fontWeight: '600',
  marginBottom: '15px',
  color: '#2c3e50',
};

const modalTextStyle = {
  fontSize: '16px',
  marginBottom: '25px',
  color: '#555',
  lineHeight: '1.5',
};

const modalButtonContainerStyle = {
  display: 'flex',
  justifyContent: 'center',
  gap: '15px',
};

const confirmButtonStyle = {
  padding: '12px 24px',
  backgroundColor: '#28a745',
  color: 'white',
  border: 'none',
  borderRadius: '8px',
  cursor: 'pointer',
  fontSize: '16px',
  fontWeight: '600',
  transition: 'all 0.3s',
};

const cancelButtonStyle = {
  padding: '12px 24px',
  backgroundColor: '#6c757d',
  color: 'white',
  border: 'none',
  borderRadius: '8px',
  cursor: 'pointer',
  fontSize: '16px',
  fontWeight: '600',
  transition: 'all 0.3s',
};

export default Taxes;