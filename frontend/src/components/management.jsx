import React, { useEffect, useState } from "react";
import axios from "axios";
import { Pie } from "react-chartjs-2";
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from "chart.js";
import { motion, AnimatePresence } from "framer-motion";
import styled, { keyframes } from "styled-components";

// Register ChartJS
ChartJS.register(ArcElement, Tooltip, Legend);

const Container = styled.div`
  padding: 2rem;
  font-family: 'Poppins', sans-serif;
  background: linear-gradient(135deg, #f5f7fa 0%, #e4e8f0 100%);
  min-height: 100vh;
`;

const Title = styled(motion.h2)`
  text-align: center;
  margin-bottom: 2rem;
  font-family: 'Montserrat', sans-serif;
  font-weight: 700;
  color: #2d3748;
  font-size: 2.5rem;
  background: linear-gradient(to right, #4f46e5, #7c3aed);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  text-shadow: 0 2px 4px rgba(0,0,0,0.05);
`;

const DashboardGrid = styled(motion.div)`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 1.5rem;
  margin-top: 2rem;
`;

const StatBox = styled(motion.div)`
  background: white;
  padding: 1.5rem;
  border-radius: 16px;
  text-align: center;
  cursor: pointer;
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.05);
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  border: 1px solid #e2e8f0;
  position: relative;
  overflow: hidden;
  &:hover {
    transform: translateY(-5px);
    box-shadow: 0 10px 25px rgba(0, 0, 0, 0.1);
    &::before { opacity: 1; }
  }
  &::before {
    content: '';
    position: absolute;
    top: 0; left: 0; right: 0;
    height: 4px;
    background: linear-gradient(to right, #4f46e5, #7c3aed);
    opacity: 0.7;
    transition: opacity 0.3s ease;
  }
  h3 {
    font-size: 1.25rem;
    margin-bottom: 0.5rem;
    color: #2d3748;
    font-weight: 600;
  }
  p {
    font-size: 1.75rem;
    font-weight: 700;
    margin: 0;
    color: #4f46e5;
  }
`;

const BottomSection = styled(motion.div)`
  display: flex;
  flex-wrap: wrap;
  gap: 2rem;
  margin-top: 3rem;
  justify-content: center;
`;

const ChartContainer = styled(motion.div)`
  flex: 1;
  min-width: 300px;
  max-width: 450px;
  padding: 1.5rem;
  background: white;
  border-radius: 16px;
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.05);
  border: 1px solid #e2e8f0;
  h3 {
    text-align: center;
    margin-bottom: 1rem;
    color: #2d3748;
    font-weight: 600;
  }
`;

const StatsContainer = styled(motion.div)`
  flex: 1;
  min-width: 300px;
  max-width: 450px;
  padding: 1.5rem;
  background: white;
  border-radius: 16px;
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.05);
  border: 1px solid #e2e8f0;
  h3 {
    margin-bottom: 1.5rem;
    color: #2d3748;
    font-weight: 600;
    text-align: center;
  }
  p {
    font-size: 1.1rem;
    margin-bottom: 1rem;
    display: flex;
    justify-content: space-between;
    align-items: center;
    strong {
      color: #4f46e5;
      font-weight: 600;
    }
    span {
      background: #f0f5ff;
      padding: 0.25rem 0.75rem;
      border-radius: 9999px;
      color: #4f46e5;
      font-weight: 600;
    }
  }
`;

const ModalOverlay = styled(motion.div)`
  position: fixed;
  top: 0; left: 0; right: 0; bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 1000;
  backdrop-filter: blur(5px);
`;

const ModalContent = styled(motion.div)`
  background: white;
  padding: 2rem;
  border-radius: 16px;
  box-shadow: 0 10px 25px rgba(0, 0, 0, 0.1);
  width: 90%;
  max-width: 1000px;
  max-height: 80vh;
  overflow-y: auto;
  h3 {
    font-size: 1.5rem;
    margin-bottom: 1.5rem;
    color: #2d3748;
    text-align: center;
    font-weight: 700;
    position: relative;
    padding-bottom: 0.5rem;
    &::after {
      content: '';
      position: absolute;
      bottom: 0; left: 25%; right: 25%;
      height: 3px;
      background: linear-gradient(to right, #4f46e5, #7c3aed);
      border-radius: 3px;
    }
  }
`;

const Table = styled.table`
  width: 100%;
  border-collapse: collapse;
  margin-top: 1rem;
  thead tr { background: #f8fafc; }
  th {
    padding: 1rem;
    text-align: left;
    font-weight: 600;
    color: #4a5568;
    border-bottom: 2px solid #e2e8f0;
  }
  td {
    padding: 1rem;
    border-bottom: 1px solid #e2e8f0;
    color: #4a5568;
  }
  tr {
    transition: background 0.2s ease;
    &:hover { background: #f0f5ff; }
  }
`;

const Button = styled(motion.button)`
  padding: 0.75rem 1.5rem;
  border: none;
  border-radius: 8px;
  font-weight: 600;
  cursor: pointer;
  font-size: 0.9rem;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  transition: all 0.2s ease;
  &:disabled {
    opacity: 0.7;
    cursor: not-allowed;
  }
`;

const PrimaryButton = styled(Button)`
  background: linear-gradient(to right, #4f46e5, #7c3aed);
  color: white;
  &:hover {
    transform: translateY(-2px);
    box-shadow: 0 4px 12px rgba(79, 70, 229, 0.3);
  }
`;

const DangerButton = styled(Button)`
  background: linear-gradient(to right, #ef4444, #dc2626);
  color: white;
  margin-left: 0.5rem;
  &:hover {
    transform: translateY(-2px);
    box-shadow: 0 4px 12px rgba(239, 68, 68, 0.3);
  }
`;

const SuccessModal = styled(motion.div)`
  background: white;
  padding: 1.5rem 2rem;
  border-radius: 12px;
  box-shadow: 0 10px 25px rgba(0, 0, 0, 0.1);
  text-align: center;
  max-width: 400px;
  font-weight: 600;
  color: #10b981;
  border: 2px solid #10b981;
  animation: ${keyframes`
    0% { transform: scale(1); }
    50% { transform: scale(1.05); }
    100% { transform: scale(1); }
  `} 2s infinite;
`;

const SearchInput = styled.input`
  padding: 0.75rem 1.25rem;
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  font-size: 1rem;
  width: 100%;
  max-width: 300px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
  transition: all 0.2s ease;
  &:focus {
    outline: none;
    border-color: #4f46e5;
    box-shadow: 0 0 0 3px rgba(79, 70, 229, 0.1);
  }
`;

const Management = () => {
  const [pendingUsers, setPendingUsers] = useState([]);
  const [allUsers, setAllUsers] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [moneyCollections, setMoneyCollections] = useState({ total_approved: 0 });
  const [pendingPayments, setPendingPayments] = useState([]);
  const [modal, setModal] = useState({ isOpen: false, title: "", data: [] });
  const [confirmModal, setConfirmModal] = useState({ isOpen: false, action: null, userId: null });
  const [successModal, setSuccessModal] = useState({ isOpen: false, message: "" });
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {
    fetchAllData();
  }, []);

  const fetchAllData = async () => {
    setLoading(true);
    try {
      await Promise.all([
        fetchPendingUsers(),
        fetchAllUsers(),
        fetchTransactions(),
        fetchMoneyCollections(),
        fetchPendingPayments()
      ]);
    } finally {
      setLoading(false);
    }
  };

  const fetchPendingUsers = async () => {
    try {
      const response = await axios.get("http://localhost:8000/management/pending-users");
      setPendingUsers(response.data);
    } catch (error) {
      console.error("Error fetching pending users:", error);
    }
  };

  const fetchAllUsers = async () => {
    try {
      const response = await axios.get("http://localhost:8000/management/all-users");
      setAllUsers(response.data);
    } catch (error) {
      console.error("Error fetching all users:", error);
    }
  };

  const fetchTransactions = async () => {
    try {
      const response = await axios.get("http://localhost:8000/management/transactions");
      setTransactions(response.data);
    } catch (error) {
      console.error("Error fetching transactions:", error);
    }
  };

  const fetchMoneyCollections = async () => {
    try {
      const response = await axios.get("http://localhost:8000/management/money-collections");
      setMoneyCollections(response.data);
    } catch (error) {
      console.error("Error fetching money collections:", error);
    }
  };

  const fetchPendingPayments = async () => {
    try {
      const response = await axios.get("http://localhost:8000/management/pending-payments");
      setPendingPayments(response.data);
    } catch (error) {
      console.error("Error fetching pending payments:", error);
    }
  };

  const handleApproveUser = async (id) => {
    try {
      await axios.post("http://localhost:8000/management/approve-user", { id });
      openSuccessModal("User approved successfully!");
      setModal((prevModal) => ({
        ...prevModal,
        data: prevModal.data.filter((user) => user.id !== id),
      }));
      await fetchAllData();
    } catch (error) {
      console.error("Error approving user:", error);
      openSuccessModal("Failed to approve user. Please try again.");
    }
  };

  const handleDeleteUser = async (id) => {
    try {
      await axios.post("http://localhost:8000/management/delete-user", { id });
      openSuccessModal("User deleted successfully!");
      setModal((prevModal) => ({
        ...prevModal,
        data: prevModal.data.filter((user) => user.id !== id),
      }));
      await fetchAllData();
    } catch (error) {
      console.error("Error deleting user:", error);
      openSuccessModal("Failed to delete user. Please try again.");
    }
  };

  const handleApprovePayment = async (id) => {
    try {
      await axios.post("http://localhost:8000/management/approve-payment", { id });
      openSuccessModal("Payment approved successfully!");
      setModal((prevModal) => ({
        ...prevModal,
        data: prevModal.data.filter((payment) => payment.id !== id),
      }));
      await fetchPendingPayments();
      await fetchAllData();
    } catch (error) {
      console.error("Error approving payment:", error);
      openSuccessModal("Failed to approve payment. Please try again.");
    }
  };

  const openConfirmModal = (action, userId) => {
    setConfirmModal({ isOpen: true, action, userId });
  };

  const closeConfirmModal = () => {
    setConfirmModal({ isOpen: false, action: null, userId: null });
  };

  const handleConfirmAction = () => {
    const { action, userId } = confirmModal;
    if (action === "approve") {
      handleApproveUser(userId);
    } else if (action === "delete") {
      handleDeleteUser(userId);
    }
    closeConfirmModal();
  };

  const getFilteredModalData = () => {
    if (!searchTerm.trim()) return modal.data;
    const term = searchTerm.toLowerCase();

    if (modal.title === "Pending Payments" || modal.title === "Transactions") {
      return modal.data.filter(item =>
        (item.username && item.username.toLowerCase().includes(term)) ||
        (item.tax_name && item.tax_name.toLowerCase().includes(term)) ||
        (item.payment_method && item.payment_method.toLowerCase().includes(term)) ||
        (item.status && item.status.toLowerCase().includes(term)) ||
        (item.amount && String(item.amount).includes(term))
      );
    } else if (modal.title === "Pending Users" || modal.title === "All Users") {
      return modal.data.filter(user =>
        (user.username && user.username.toLowerCase().includes(term)) ||
        (user.email && user.email.toLowerCase().includes(term)) ||
        (user.role && user.role.toLowerCase().includes(term))
      );
    }
    return modal.data;
  };

  const openModal = (title, data) => {
    setSearchTerm("");
    setModal({ isOpen: true, title, data });
  };

  const closeModal = () => {
    setModal({ isOpen: false, title: "", data: [] });
  };

  const openSuccessModal = (message) => {
    setSuccessModal({ isOpen: true, message });
    setTimeout(() => {
      setSuccessModal({ isOpen: false, message: "" });
    }, 2000);
  };

  // Pie chart data
  const pieData = {
    labels: ["Pending Users", "All Users", "Transactions", "Pending Payments"],
    datasets: [
      {
        data: [pendingUsers.length, allUsers.length, transactions.length, pendingPayments.length],
        backgroundColor: ["#EF4444", "#4F46E5", "#F59E0B", "#10b981"],
        hoverBackgroundColor: ["#F87171", "#6366F1", "#FBBF24", "#34d399"],
        borderWidth: 0,
      },
    ],
  };

  const stats = [
    { label: "Pending Users", value: pendingUsers.length },
    { label: "All Users", value: allUsers.length },
    { label: "Transactions", value: transactions.length },
    { label: "Pending Payments", value: pendingPayments.length },
    { label: "Total Collections", value: `₱${Number(moneyCollections.total_approved).toLocaleString()}` },
  ];

  return (
    <Container>
      <Title
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        Management Dashboard
      </Title>

      <DashboardGrid
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ staggerChildren: 0.1 }}
      >
        <StatBox
          whileHover={{ y: -5 }}
          onClick={() => openModal("Pending Users", pendingUsers)}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
        >
          <h3>Pending Users</h3>
          <p>{pendingUsers.length}</p>
        </StatBox>

        <StatBox
          whileHover={{ y: -5 }}
          onClick={() => openModal("All Users", allUsers)}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.1 }}
        >
          <h3>All Users</h3>
          <p>{allUsers.length}</p>
        </StatBox>

        <StatBox
          whileHover={{ y: -5 }}
          onClick={() => openModal("Transactions", transactions.filter(txn => txn.status === "Approved"))}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.2 }}
        >
          <h3>Transactions</h3>
          <p>{transactions.filter(txn => txn.status === "Approved").length}</p>
        </StatBox>

        <StatBox
          whileHover={{ y: -5 }}
          onClick={() => openModal("Pending Payments", pendingPayments)}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.3 }}
        >
          <h3>Pending Payments</h3>
          <p>{pendingPayments.length}</p>
        </StatBox>

        <StatBox
          whileHover={{ y: -5 }}
          onClick={() => openModal("Money Collections", moneyCollections)}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.4 }}
        >
          <h3>Money Collections</h3>
          <p>₱{Number(moneyCollections.total_approved).toLocaleString()}</p>
        </StatBox>
      </DashboardGrid>

      <BottomSection
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.4 }}
      >
        <ChartContainer
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5 }}
        >
          <h3>System Overview</h3>
          <Pie
            data={pieData}
            options={{
              plugins: {
                legend: {
                  position: 'bottom',
                  labels: {
                    font: { family: 'Poppins', size: 12 },
                    padding: 20
                  }
                }
              },
              cutout: '65%',
              animation: { animateScale: true, animateRotate: true }
            }}
          />
        </ChartContainer>

        <StatsContainer
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5 }}
        >
          <h3>Key Statistics</h3>
          {stats.map((stat, index) => (
            <p key={index}>
              <strong>{stat.label}:</strong>
              <span>{stat.value}</span>
            </p>
          ))}
        </StatsContainer>
      </BottomSection>

      {/* Modals */}
      <AnimatePresence>
        {modal.isOpen && (
          <ModalOverlay
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closeModal}
          >
            <ModalContent
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
            >
              <h3>{modal.title}</h3>
              {modal.title !== "Money Collections" && (
                <div style={{ marginBottom: "1rem", textAlign: "right" }}>
                  <SearchInput
                    type="text"
                    placeholder={`Search ${modal.title.toLowerCase()}...`}
                    value={searchTerm}
                    onChange={e => setSearchTerm(e.target.value)}
                  />
                </div>
              )}
              <div style={{ maxHeight: '60vh', overflowY: 'auto' }}>
                {modal.title === "Money Collections" ? (
                  <div style={{ textAlign: "center", padding: "2rem" }}>
                    <h2 style={{ color: "#10b981" }}>
                      Total Approved Collections: ₱{Number(moneyCollections.total_approved).toLocaleString()}
                    </h2>
                  </div>
                ) : getFilteredModalData().length > 0 ? (
                  <Table>
                    <thead>
                      <tr>
                        {modal.title === "Pending Payments" ? (
                          <>
                            <th>ID</th>
                            <th>User</th>
                            <th>Tax</th>
                            <th>Payment Method</th>
                            <th>Amount</th>
                            <th>Date</th>
                            <th>Status</th>
                            <th>Actions</th>
                          </>
                        ) : modal.title === "Transactions" ? (
                          <>
                            <th>ID</th>
                            <th>User</th>
                            <th>Tax</th>
                            <th>Payment Method</th>
                            <th>Amount</th>
                            <th>Date</th>
                            <th>Status</th>
                          </>
                        ) : (
                          <>
                            <th>ID</th>
                            <th>Username</th>
                            {modal.title === "Pending Users" && <th>Email</th>}
                            <th>Role</th>
                            <th>Actions</th>
                          </>
                        )}
                      </tr>
                    </thead>
                    <tbody>
                      {modal.title === "Pending Payments"
                        ? getFilteredModalData().map((payment) => (
                            <tr key={payment.id}>
                              <td>{payment.id}</td>
                              <td>{payment.username}</td>
                              <td>{payment.tax_name}</td>
                              <td>{payment.payment_method}</td>
                              <td>{payment.amount}</td>
                              <td>{new Date(payment.transaction_date).toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' })}</td>
                              <td>{payment.status}</td>
                              <td>
                                {payment.status === "Pending" && (
                                  <PrimaryButton
                                    whileHover={{ scale: 1.05 }}
                                    whileTap={{ scale: 0.95 }}
                                    onClick={() => handleApprovePayment(payment.id)}
                                  >
                                    Approve
                                  </PrimaryButton>
                                )}
                              </td>
                            </tr>
                          ))
                        : modal.title === "Transactions"
                        ? getFilteredModalData()
                            .filter((txn) => txn.status === "Approved")
                            .map((txn) => (
                              <tr key={txn.id}>
                                <td>{txn.id}</td>
                                <td>{txn.username}</td>
                                <td>{txn.tax_name}</td>
                                <td>{txn.payment_method}</td>
                                <td>{txn.amount}</td>
                                <td>{new Date(txn.transaction_date).toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' })}</td>
                                <td>{txn.status}</td>
                              </tr>
                            ))
                        : getFilteredModalData().map((user) => (
                            <tr key={user.id}>
                              <td>{user.id}</td>
                              <td>{user.username}</td>
                              {modal.title === "Pending Users" && <td>{user.email}</td>}
                              <td>{user.role}</td>
                              <td>
                                {modal.title === "Pending Users" ? (
                                  <>
                                    <PrimaryButton
                                      whileHover={{ scale: 1.05 }}
                                      whileTap={{ scale: 0.95 }}
                                      onClick={() => openConfirmModal("approve", user.id)}
                                    >
                                      Approve
                                    </PrimaryButton>
                                    <DangerButton
                                      whileHover={{ scale: 1.05 }}
                                      whileTap={{ scale: 0.95 }}
                                      onClick={() => openConfirmModal("delete", user.id)}
                                    >
                                      Delete
                                    </DangerButton>
                                  </>
                                ) : (
                                  <DangerButton
                                    whileHover={{ scale: 1.05 }}
                                    whileTap={{ scale: 0.95 }}
                                    onClick={() => openConfirmModal("delete", user.id)}
                                  >
                                    Delete
                                  </DangerButton>
                                )}
                              </td>
                            </tr>
                          ))}
                    </tbody>
                  </Table>
                ) : (
                  <p style={{ textAlign: 'center', padding: '2rem' }}>No data available{searchTerm && ` matching "${searchTerm}"`}</p>
                )}
              </div>
              <div style={{ marginTop: '1.5rem', textAlign: 'center' }}>
                <PrimaryButton
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={closeModal}
                >
                  Close
                </PrimaryButton>
              </div>
            </ModalContent>
          </ModalOverlay>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {confirmModal.isOpen && (
          <ModalOverlay
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closeConfirmModal}
          >
            <ModalContent
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
            >
              <h3>Confirm Action</h3>
              <p style={{ textAlign: 'center', marginBottom: '2rem' }}>
                Are you sure you want to {confirmModal.action === "approve" ? "approve" : "delete"} this user?
              </p>
              <div style={{ display: 'flex', justifyContent: 'center', gap: '1rem' }}>
                <PrimaryButton
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={handleConfirmAction}
                >
                  Yes, Confirm
                </PrimaryButton>
                <DangerButton
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={closeConfirmModal}
                >
                  Cancel
                </DangerButton>
              </div>
            </ModalContent>
          </ModalOverlay>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {successModal.isOpen && (
          <ModalOverlay
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            style={{ alignItems: 'flex-start', paddingTop: '5rem' }}
          >
            <SuccessModal
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
            >
              {successModal.message}
            </SuccessModal>
          </ModalOverlay>
        )}
      </AnimatePresence>
    </Container>
  );  
};

export default Management;