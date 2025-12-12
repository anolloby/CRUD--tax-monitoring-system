import React, { useEffect, useState } from "react";

const calculateTaxAmount = (income, taxName, businessType = "small") => {
  if (!income || !taxName) return 0;

  switch (taxName.toLowerCase()) {
    case "income tax":
      if (businessType === "small") {
        if (income <= 250000) return 0;
        if (income <= 400000) return (income - 250000) * 0.15;
        if (income <= 800000) return 22500 + (income - 400000) * 0.2;
        if (income <= 2000000) return 102500 + (income - 800000) * 0.25;
        return 402500 + (income - 2000000) * 0.3;
      } else {
        if (income <= 250000) return 0;
        if (income <= 400000) return (income - 250000) * 0.2;
        if (income <= 800000) return 30000 + (income - 400000) * 0.25;
        if (income <= 2000000) return 130000 + (income - 800000) * 0.3;
        return 490000 + (income - 2000000) * 0.32;
      }

    case "vat":
      return income * 0.12;

    case "percentage tax":
      return income * 0.03;

    case "local business tax":
      return income * 0.01;

    default:
      return 0;
  }
};

const PayPage = ({
  userId,
  taxes,
  paymentMethods,
  paymentData,
  payments,
  handleInputChange,
  handleAddPayment,
  handleDeletePayment,
}) => {
  const today = new Date().toISOString().split("T")[0];
  const [annualIncome, setAnnualIncome] = useState("");

  useEffect(() => {
    const selectedTax = taxes.find(t => t.tax_id === Number(paymentData.tax_id));
    if (selectedTax && annualIncome) {
      const calculatedAmount = calculateTaxAmount(Number(annualIncome), selectedTax.tax_name).toFixed(2);
      handleInputChange({ target: { name: "amount", value: calculatedAmount } });
    }
  }, [paymentData.tax_id, annualIncome]);

  return (
    <div className="container mt-4">
      <h2 className="fw-bold text-center">Make a Payment</h2>

      <form
        onSubmit={handleAddPayment}
        className="mb-4"
        style={{ display: "flex", flexDirection: "column", gap: "15px" }}
      >
        {/* Annual Income Input */}
        <div>
          <label htmlFor="income" className="form-label">Enter Annual Income:</label>
          <input
            type="number"
            id="income"
            name="annualIncome"
            className="form-control"
            placeholder="e.g., 500000"
            value={annualIncome}
            onChange={(e) => setAnnualIncome(e.target.value)}
            required
          />
        </div>

        {/* Tax to Pay */}
        <div>
          <label htmlFor="tax" className="form-label">Tax to Pay:</label>
          <select
            id="tax"
            name="tax_id"
            className="form-select"
            value={paymentData.tax_id || ""}
            onChange={handleInputChange}
            required
          >
            <option value="">Select Tax</option>
            {taxes.length === 0 ? (
              <option disabled>No taxes available</option>
            ) : (
              taxes.map((tax) => (
                <option key={tax.tax_id} value={tax.tax_id}>
                  {tax.tax_name}
                </option>
              ))
            )}
          </select>
        </div>

        {/* Payment Method */}
        <div>
          <label htmlFor="paymentMethod" className="form-label">Payment Method:</label>
          <select
            id="paymentMethod"
            name="payment_id"
            className="form-select"
            value={paymentData.payment_id}
            onChange={handleInputChange}
            required
          >
            <option value="">Select Payment Method</option>
            {paymentMethods.map((method) => (
              <option key={method.id} value={method.id}>
                {method.pay_name}
              </option>
            ))}
          </select>
        </div>

        {/* Date */}
        <div>
          <label htmlFor="date" className="form-label">Date:</label>
          <input
            type="date"
            id="date"
            name="transaction_date"
            className="form-control"
            value={paymentData.transaction_date || today}
            readOnly
          />
        </div>

        {/* Amount (read-only) */}
        <div>
          <label htmlFor="amount" className="form-label">Amount:</label>
          <input
            type="number"
            id="amount"
            name="amount"
            className="form-control"
            value={paymentData.amount || ""}
            readOnly
          />
        </div>

        {/* Status */}
       

        <button type="submit" className="btn btn-primary">Add Payment</button>
      </form>

      {/* Payments Table */}
      <table className="table">
        <thead>
          <tr>
            <th>ID</th>
            <th>Username</th>
            <th>Tax</th>
            <th>Payment Method</th>
            <th>Amount</th>
            <th>Date</th>
            <th>Status</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {payments.filter(p => p.status === "Pending").length === 0 ? (
            <tr>
              <td colSpan="8" className="text-center">No pending payments found.</td>
            </tr>
          ) : (
            payments
              .filter(p => p.status === "Pending")
              .map((payment) => (
                <tr key={payment.id}>
                  <td>{payment.id}</td>
                  <td>{payment.username}</td>
                  <td>{payment.tax_name}</td>
                  <td>{payment.payment_method}</td>
                  <td>₱{Number(payment.amount).toFixed(2)}</td>
                  <td>{new Date(payment.transaction_date).toLocaleDateString()}</td>
                  <td>{payment.status}</td>
                  <td>
                    <button
                      className="btn btn-danger btn-sm"
                      onClick={() => handleDeletePayment(payment.id)}
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))
          )}
        </tbody>
      </table>
    </div>
  );
};

export default PayPage;
