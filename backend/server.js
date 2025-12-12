import express from 'express';
import cors from 'cors';
import bodyParser from 'body-parser';
import mysql from 'mysql';
import bcrypt from 'bcrypt';

const app = express();

app.use(cors({
  origin: ["http://localhost:5173"],
  methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
  credentials: true,
}));

app.use(bodyParser.json());

const db = mysql.createConnection({
  host: 'localhost',
  user: 'root',
  password: '',
  database: 'tax_final',
});

db.connect((err) => {
  if (err) {
    console.error('DATABASE connection error:', err.stack);
    process.exit(1);
  }
  console.log('DATABASE connected');
});

// ------------------- AUTH ROUTES -------------------

// SIGNUP ROUTE
app.post('/auth/signup', async (req, res) => {
  const { username, email, password, role, status, address, contact } = req.body;
  if (!username || !email || !password || !role || !status || !address || !contact) {
    return res.status(400).json({ error: 'All fields are required' });
  }
  try {
    const [existingUser] = await new Promise((resolve, reject) => {
      db.query('SELECT * FROM pending_users WHERE username = ?', [username], (err, results) => {
        if (err) reject(err);
        resolve(results);
      });
    });
    if (existingUser) {
      return res.status(400).json({ error: 'Username already exists' });
    }
    const saltRounds = 10;
    const hashedPassword = await bcrypt.hash(password, saltRounds);
    await new Promise((resolve, reject) => {
      db.query(
        'INSERT INTO pending_users (username, email, password, role, status, address, contact) VALUES (?, ?, ?, ?, ?, ?, ?)',
        [username, email, hashedPassword, role, status, address, contact],
        (err, result) => {
          if (err) reject(err);
          resolve(result);
        }
      );
    });
    console.log(`New signup: ${username} (${role}) - Pending approval`);
    res.status(201).json({ message: 'Signup successful, pending approval' });
  } catch (err) {
    console.error('Error during signup:', err);
    res.status(500).json({ error: 'email add already exist.' });
  }
});

// LOGIN ROUTE
app.post('/auth/login', (req, res) => {
  const { username, password, role } = req.body;
  if (!username || !password || !role) {
    return res.status(400).json({ error: 'All fields are required' });
  }
  db.query('SELECT * FROM users WHERE username = ?', [username], (err, results) => {
    if (err) {
      console.error('Database error:', err);
      return res.status(500).json({ error: 'Database error' });
    }
    if (results.length === 0) {
      return res.status(400).json({ error: 'User not found' });
    }
    const user = results[0];
    bcrypt.compare(password, user.password, (err, isMatch) => {
      if (err) {
        console.error('Error comparing passwords:', err);
        return res.status(500).json({ error: 'Internal server error' });
      }
      if (!isMatch) {
        console.log('Incorrect password');
        return res.status(400).json({ error: 'Invalid credentials' });
      }
      if (user.role !== role) {
        return res.status(400).json({ error: 'Invalid role' });
      }
      console.log(`Login successful for: ${user.username} (${user.role})`);
      res.json({
        id: user.id,
        username: user.username,
        role: user.role
      });
    });
  });
});


// Fetch pending users
app.get('/management/pending-users', (req, res) => {
  db.query('SELECT id, username, email, role FROM pending_users', (err, results) => {
    if (err) {
      console.error('Database error:', err);
      return res.status(500).json({ error: 'Database error' });
    }
    res.json(results);
  });
});

// Fetch all users
app.get('/management/all-users', (req, res) => {
  db.query('SELECT id, username, email, role FROM users', (err, results) => {
    if (err) {
      console.error('Database error:', err);
      return res.status(500).json({ error: 'Database error' });
    }
    res.json(results);
  });
});

app.get('/management/transactions', (req, res) => {
  const sql = `
    SELECT pay.id, users.username, taxtables.tax_name, payment_methods.pay_name AS payment_method, pay.amount, pay.transaction_date, pay.status
    FROM pay
    JOIN users ON pay.user_id = users.id
    JOIN taxtables ON pay.tax_name = taxtables.tax_id
    JOIN payment_methods ON pay.payment_method = payment_methods.id
  `;
  db.query(sql, (err, results) => {
    if (err) {
      console.error('Error fetching transactions:', err);
      return res.status(500).json({ error: 'Internal server error' });
    }
    res.json(results);
  });
});

app.get('/management/money-collections', (req, res) => {
  const sql = `
    SELECT SUM(pay.amount) AS total_approved
    FROM pay
    WHERE pay.status = 'Approved'
  `;
  db.query(sql, (err, results) => {
    if (err) {
      console.error('Error fetching money collections:', err);
      return res.status(500).json({ error: 'Internal server error' });
    }
    // Return 0 if no approved payments
    const total = results[0].total_approved || 0;
    res.json({ total_approved: total });
  });
});

// Delete a user
// Delete a user from users or pending_users
app.post('/management/delete-user', (req, res) => {
  const { id } = req.body;
  // Try to delete from users first
  db.query('DELETE FROM users WHERE id = ?', [id], (err, result) => {
    if (err) {
      console.error('Database error:', err);
      return res.status(500).json({ error: 'Database error' });
    }
    if (result.affectedRows > 0) {
      return res.status(200).json({ message: 'User deleted successfully' });
    }
    // If not found in users, try pending_users
    db.query('DELETE FROM pending_users WHERE id = ?', [id], (err2, result2) => {
      if (err2) {
        console.error('Database error:', err2);
        return res.status(500).json({ error: 'Database error' });
      }
      if (result2.affectedRows > 0) {
        return res.status(200).json({ message: 'User deleted successfully' });
      }
      return res.status(404).json({ error: 'User not found' });
    });
  });
});


//___________________ pending users routes ________________
// for the pending users management
app.post('/management/reject-user', (req, res) => {
  const { id } = req.body;
  db.query('DELETE FROM pending_users WHERE id = ?', [id], (err) => {
    if (err) {
      console.error('Database error:', err);
      return res.status(500).json({ error: 'Database error' });
    }
    res.status(200).json({ message: 'User rejected' });
  });
});


app.post('/management/approve-user', (req, res) => {
  const { id } = req.body;
  db.query('SELECT * FROM pending_users WHERE id = ?', [id], (err, results) => {
    if (err) {
      console.error('Database error:', err);
      return res.status(500).json({ error: 'Database error' });
    }
    if (results.length === 0) {
      return res.status(400).json({ error: 'User not found' });
    }
    const user = results[0];
    db.query(
      'INSERT INTO users (username, email, password, role) VALUES (?, ?, ?, ?)',
      [user.username, user.email, user.password, user.role],
      (err) => {
        if (err) {
          console.error('Database error:', err);
          return res.status(500).json({ error: 'Database error' });
        }
        db.query('DELETE FROM pending_users WHERE id = ?', [id], (err) => {
          if (err) {
            console.error('Database error:', err);
            return res.status(500).json({ error: 'Database error' });
          }
          res.status(200).json({ message: 'User approved' });
        });
      }
    );
  });
});

// ------------------- PAYMENT METHODS ROUTES -------------------

// Fetch all payment methods
app.get('/api/payment-methods', (req, res) => {
  db.query("SELECT id, pay_name FROM payment_methods", (err, results) => {
    if (err) {
      console.error("Database error:", err);
      return res.status(500).json({ error: "Database error" });
    }
    res.json(results);
  });
});

// Add a new payment method
app.post('/api/payment-methods', (req, res) => {
  const { pay_name } = req.body;
  if (!pay_name) {
    return res.status(400).json({ error: 'Payment method name is required' });
  }
  db.query(
    'INSERT INTO payment_methods (pay_name) VALUES (?)',
    [pay_name],
    (err, results) => {
      if (err) {
        console.error('Database error:', err);
        return res.status(500).json({ error: 'Failed to add payment method' });
      }
      res.status(201).json({ message: 'Payment method added successfully', id: results.insertId });
    }
  );
});

// Delete a payment method by ID
app.delete('/api/payment-methods/:id', (req, res) => {
  const { id } = req.params;
  db.query('DELETE FROM payment_methods WHERE id = ?', [id], (err, results) => {
    if (err) {
      console.error('Database error:', err);
      return res.status(500).json({ error: 'Database error' });
    }
    if (results.affectedRows === 0) {
      return res.status(404).json({ error: 'Payment method not found' });
    }
    res.status(200).json({ message: 'Payment method deleted successfully' });
  });
});

// ------------------- TAX ROUTES -------------------

// Fetch all taxes
app.get('/api/taxes', (req, res) => {
  db.query("SELECT tax_id, tax_name, percentage FROM taxtables", (err, results) => {
    if (err) {
      console.error("Database error:", err);
      return res.status(500).json({ error: "Database error" });
    }
    res.json(results);
  });
});

// ------------------- PAYMENTS ROUTES -------------------

// Get all pending payments for approval
app.get('/management/pending-payments', (req, res) => {
  const query = `
    SELECT pay.id, users.username, taxtables.tax_name, payment_methods.pay_name AS payment_method, pay.amount, pay.transaction_date, pay.status
    FROM pay
    JOIN users ON pay.user_id = users.id
    JOIN taxtables ON pay.tax_name = taxtables.tax_id
    JOIN payment_methods ON pay.payment_method = payment_methods.id
    WHERE pay.status = 'Pending'
  `;
  db.query(query, (err, results) => {
    if (err) {
      console.error('Database error:', err);
      return res.status(500).json({ error: 'Database error' });
    }
    res.json(results);
  });
});

// Approve a payment
app.post('/management/approve-payment', (req, res) => {
  const { id } = req.body;
  db.query('UPDATE pay SET status = "Approved" WHERE id = ?', [id], (err, result) => {
    if (err) {
      console.error('Database error:', err);
      return res.status(500).json({ error: 'Database error' });
    }
    res.status(200).json({ message: 'Payment approved' });
  });
});

// Get payments for a specific user (JOIN with all referenced tables)
app.get('/api/payments/:user_id', (req, res) => {
  const { user_id } = req.params;
  const query = `
    SELECT 
      pay.id, 
      taxtables.tax_name, 
      payment_methods.pay_name AS payment_method, 
      pay.amount, 
      pay.transaction_date, 
      pay.status,
      users.username
    FROM pay
    JOIN taxtables ON pay.tax_name = taxtables.tax_id
    JOIN payment_methods ON pay.payment_method = payment_methods.id
    JOIN users ON pay.user_id = users.id
    WHERE pay.user_id = ?
  `;
  db.query(query, [user_id], (err, results) => {
    if (err) {
      console.error('Database error:', err);
      return res.status(500).json({ error: 'Database error' });
    }
    res.json(results);
  });
});

// Add a payment to the pay table
app.post('/api/payments', (req, res) => {
  const { user_id, tax_name, payment_method, amount, transaction_date, status } = req.body;
  if (!user_id || !tax_name || !payment_method || !amount || !transaction_date || !status) {
    return res.status(400).json({ error: 'All fields are required' });
  }
  db.query(
    `INSERT INTO pay (user_id, tax_name, payment_method, amount, transaction_date, status)
     VALUES (?, ?, ?, ?, ?, ?)`,
    [user_id, tax_name, payment_method, amount, transaction_date, status],
    (err, results) => {
      if (err) {
        console.error('Database error:', err);
        return res.status(500).json({ error: 'Failed to add payment' });
      }
      res.status(201).json({ message: 'Payment added successfully', id: results.insertId });
    }
  );
});

// Delete a payment by ID
app.delete('/api/payments/:id', (req, res) => {
  const { id } = req.params;
  db.query('DELETE FROM pay WHERE id = ?', [id], (err, results) => {
    if (err) {
      console.error('Database error:', err);
      return res.status(500).json({ error: 'Database error' });
    }
    if (results.affectedRows === 0) {
      return res.status(404).json({ error: 'Payment not found' });
    }
    res.status(200).json({ message: 'Payment deleted successfully' });
  });
});

// ------------------- PROFILE ROUTES -------------------

// Get profile data for a user
app.get('/api/users/logged-in-user/:username', (req, res) => {
  const { username } = req.params;
  if (!username) {
    return res.status(400).json({ error: 'Username is required' });
  }
  db.query(
    'SELECT username, email, role, status, contact, address, annualincome FROM users WHERE username = ?',
    [username],
    (err, results) => {
      if (err) {
        console.error('Database error:', err);
        return res.status(500).json({ error: 'Database error' });
      }
      if (results.length === 0) {
        return res.status(404).json({ error: 'User not found' });
      }
      res.json(results[0]);
    }
  );
});

// Update user profile
app.put('/api/users/update', async (req, res) => {
  try {
    const { username, email, role, status, contact, address, annualincome } = req.body;
    if (!username || !email || !role || !status || !contact || !address || !annualincome) {
      return res.status(400).json({ error: 'All fields are required' });
    }
    db.query(
      'UPDATE users SET email = ?, role = ?, status = ?, contact = ?, address = ?, annualincome=? WHERE username = ?',
      [email, role, status, contact, address, annualincome, username],
      (err, results) => {
        if (err) {
          console.error('Database error:', err);
          return res.status(500).json({ error: 'Failed to update user data.' });
        }
        if (results.affectedRows === 0) {
          return res.status(404).json({ error: 'User not found' });
        }
        res.status(200).json({ message: 'User updated successfully' });
      }
    );
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to update user data.' });
  }
});

// ------------------- ROOT ROUTE -------------------
app.get('/', (req, res) => {
  res.send('API is running...');
});

// Start the server
const PORT = process.env.PORT || 8000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});