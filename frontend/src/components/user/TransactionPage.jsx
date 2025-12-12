import React, { useEffect, useState } from "react";
import axios from "axios";

const TransactionPage = () => {
  const [transactions, setTransactions] = useState([]);
  // Get user_id from localStorage (same as Userdash)
  const user_id = Number(localStorage.getItem("user_id"));

  useEffect(() => {
    const fetchTransactions = async () => {
      try {
        console.log("Fetching transactions for user_id:", user_id);
        const res = await axios.get(`http://localhost:8000/api/payments/${user_id}`);
        console.log("Transactions response:", res.data); 
        setTransactions(res.data);
      } catch (error) {
        console.error("Error fetching transactions:", error);
      }
    };

    if (user_id) {
      fetchTransactions();
    }
  }, [user_id]);

  // Filter to show only approved transactions
  const approvedTransactions = transactions.filter(tx => tx.status === "Approved");

  return (
    <div className="container mt-4">
      <h2 className="fw-bold text-center">Transaction History</h2>
      <table className="table">
        <thead>
          <tr>
            <th>ID</th>
            <th>Tax</th>
            <th>Payment Method</th>
            <th>Amount</th>
            <th>Date</th>
            <th>Status</th>
          </tr>
        </thead>
        <tbody>
          {approvedTransactions.length === 0 ? (
            <tr>
              <td colSpan="6" className="text-center">No approved transactions found.</td>
            </tr>
          ) : (
            approvedTransactions.map((tx) => (
              <tr key={tx.id}>
                <td>{tx.id}</td>
                <td>{tx.tax_name}</td>
                <td>{tx.payment_method}</td>
                <td>₱{Number(tx.amount).toFixed(2)}</td>
                <td>{new Date(tx.transaction_date).toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' })}</td>
                <td>{tx.status}</td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
};

export default TransactionPage;