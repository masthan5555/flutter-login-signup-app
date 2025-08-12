const express = require('express');
const mysql = require('mysql2');
const bodyParser = require('body-parser');
const bcrypt = require('bcrypt');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(bodyParser.json());

// MySQL connection setup
const db = mysql.createConnection({
  host: 'localhost',
  user: 'root',          // update if needed
  password: 'W6301@msmn#',  // your MySQL password
  database: 'flutter_auth'
});

db.connect(err => {
  if (err) {
    console.error('MySQL connection error:', err);
    process.exit(1);  // exit if DB not connected
  }
  console.log('MySQL Connected...');
});

// Signup API
app.post('/signup', async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ success: false, message: 'Email and password required' });
  }

  try {
    // Check if user exists
    db.query("SELECT * FROM users WHERE email = ?", [email], async (err, results) => {
      if (err) {
        console.error('DB error:', err);
        return res.status(500).json({ success: false, message: 'Database error' });
      }
      if (results.length > 0) {
        return res.status(409).json({ success: false, message: 'Email already registered' });
      }

      // Hash password
      const hashedPassword = await bcrypt.hash(password, 10);

      // Insert new user
      db.query("INSERT INTO users (email, password) VALUES (?, ?)", [email, hashedPassword], (err2) => {
        if (err2) {
          console.error('Insert error:', err2);
          return res.status(500).json({ success: false, message: 'Failed to register user' });
        }
        res.json({ success: true, message: 'User registered successfully' });
      });
    });
  } catch (error) {
    console.error('Signup error:', error);
    res.status(500).json({ success: false, message: 'Internal server error' });
  }
});
app.post('/login', (req, res) => {
  const { email, password } = req.body;
  console.log('Login attempt:', email);

  if (!email || !password) {
    return res.status(400).json({ success: false, message: 'Email and password required' });
  }

  db.query("SELECT * FROM users WHERE email = ?", [email], async (err, results) => {
    if (err) {
      console.error('DB error:', err);
      return res.status(500).json({ success: false, message: 'Database error' });
    }
    if (results.length === 0) {
      console.log('User not found');
      return res.status(401).json({ success: false, message: 'User not found' });
    }

    const user = results[0];
    console.log('User found:', user.email);

    try {
      const isMatch = await bcrypt.compare(password, user.password);
      if (!isMatch) {
        console.log('Password mismatch');
        return res.status(401).json({ success: false, message: 'Invalid credentials' });
      }
      console.log('Login successful');
      res.json({ success: true, message: 'Login successful' });
    } catch (error) {
      console.error('bcrypt error:', error);
      res.status(500).json({ success: false, message: 'Internal server error' });
    }
  });
});
