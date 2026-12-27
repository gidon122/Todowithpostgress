const express = require('express');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const pool = require('./db');

const app = express();
app.use(cors());
app.use(express.json());

// Middleware: Verifies the JWT token on protected routes
const auth = (req, res, next) => {
  const header = req.header('Authorization');
  const token = header && header.startsWith('Bearer ') ? header.slice(7) : null;

  if (!token) {
    return res.status(401).json({ error: 'Please log in to continue' });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.userId = decoded.userId;
    next();
  } catch (err) {
    return res.status(401).json({ error: 'Session expired. Please log in again.' });
  }
};

// ===================== AUTH ROUTES =====================

// SIGN UP
app.post('/auth/signup', async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email?.trim() || !password?.trim()) {
      return res.status(400).json({ error: 'Email and password are required' });
    }

    const cleanEmail = email.trim().toLowerCase();
    const existing = await pool.query('SELECT id FROM users WHERE email = $1', [cleanEmail]);
    if (existing.rows.length > 0) {
      return res.status(409).json({ error: 'An account with this email already exists' });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const result = await pool.query(
      'INSERT INTO users (email, password_hash) VALUES ($1, $2) RETURNING id, email',
      [cleanEmail, passwordHash]
    );
    const user = result.rows[0];
    const token = jwt.sign({ userId: user.id }, process.env.JWT_SECRET, { expiresIn: '7d' });

    res.status(201).json({ token, user });
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ error: 'Server error' });
  }
});

// LOG IN
app.post('/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email?.trim() || !password?.trim()) {
      return res.status(400).json({ error: 'Email and password are required' });
    }

    const cleanEmail = email.trim().toLowerCase();
    const result = await pool.query('SELECT * FROM users WHERE email = $1', [cleanEmail]);
    if (result.rows.length === 0) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    const user = result.rows[0];
    const valid = await bcrypt.compare(password, user.password_hash);
    if (!valid) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    const token = jwt.sign({ userId: user.id }, process.env.JWT_SECRET, { expiresIn: '7d' });
    res.json({ token, user: { id: user.id, email: user.email } });
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ error: 'Server error' });
  }
});

// GET CURRENT USER (helps verify session on page refresh)
app.get('/auth/me', auth, async (req, res) => {
  try {
    const result = await pool.query('SELECT id, email FROM users WHERE id = $1', [req.userId]);
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

// ===================== LIST ROUTES (Protected) =====================

// GET all lists for logged-in user (including open_count!)
app.get('/lists', auth, async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT l.id, l.name, l.created_at,
              COUNT(t.id) FILTER (WHERE t.completed = FALSE)::int AS open_count
       FROM lists l
       LEFT JOIN todos t ON t.list_id = l.id
       WHERE l.user_id = $1
       GROUP BY l.id
       ORDER BY l.id ASC`,
      [req.userId]
    );
    res.json(result.rows);
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ error: 'Server error' });
  }
});

// CREATE a list
app.post('/lists', auth, async (req, res) => {
  try {
    const { name } = req.body;
    if (!name?.trim()) {
      return res.status(400).json({ error: 'List name is required' });
    }
    const result = await pool.query(
      'INSERT INTO lists (user_id, name) VALUES ($1, $2) RETURNING id, name, created_at',
      [req.userId, name.trim()]
    );
    res.status(201).json({ ...result.rows[0], open_count: 0 });
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ error: 'Server error' });
  }
});

// RENAME a list
app.put('/lists/:id', auth, async (req, res) => {
  try {
    const { name } = req.body;
    if (!name?.trim()) {
      return res.status(400).json({ error: 'List name is required' });
    }
    const result = await pool.query(
      'UPDATE lists SET name = $1 WHERE id = $2 AND user_id = $3 RETURNING id, name, created_at',
      [name.trim(), req.params.id, req.userId]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'List not found' });
    }
    res.json(result.rows[0]);
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ error: 'Server error' });
  }
});

// DELETE a list (ON DELETE CASCADE automatically deletes its todos!)
app.delete('/lists/:id', auth, async (req, res) => {
  try {
    const result = await pool.query(
      'DELETE FROM lists WHERE id = $1 AND user_id = $2 RETURNING id',
      [req.params.id, req.userId]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'List not found' });
    }
    res.json({ message: 'List deleted' });
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ error: 'Server error' });
  }
});

// ===================== TODO ITEM ROUTES (Protected) =====================

// GET all todos in a list (only if the list belongs to req.userId)
app.get('/lists/:listId/todos', auth, async (req, res) => {
  try {
    const listCheck = await pool.query(
      'SELECT id FROM lists WHERE id = $1 AND user_id = $2',
      [req.params.listId, req.userId]
    );
    if (listCheck.rows.length === 0) {
      return res.status(404).json({ error: 'List not found' });
    }

    const result = await pool.query(
      'SELECT * FROM todos WHERE list_id = $1 ORDER BY completed ASC, id ASC',
      [req.params.listId]
    );
    res.json(result.rows);
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ error: 'Server error' });
  }
});

// CREATE a todo in a list
app.post('/lists/:listId/todos', auth, async (req, res) => {
  try {
    const { description } = req.body;
    if (!description?.trim()) {
      return res.status(400).json({ error: 'Item text is required' });
    }

    const listCheck = await pool.query(
      'SELECT id FROM lists WHERE id = $1 AND user_id = $2',
      [req.params.listId, req.userId]
    );
    if (listCheck.rows.length === 0) {
      return res.status(404).json({ error: 'List not found' });
    }

    const result = await pool.query(
      'INSERT INTO todos (list_id, description) VALUES ($1, $2) RETURNING *',
      [req.params.listId, description.trim()]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ error: 'Server error' });
  }
});

// UPDATE a todo (edit text and/or toggle completed)
app.put('/todos/:id', auth, async (req, res) => {
  try {
    const { description, completed } = req.body;
    const result = await pool.query(
      `UPDATE todos t
       SET description = $1, completed = $2
       FROM lists l
       WHERE t.id = $3 AND t.list_id = l.id AND l.user_id = $4
       RETURNING t.*`,
      [description.trim(), completed, req.params.id, req.userId]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Todo not found' });
    }
    res.json(result.rows[0]);
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ error: 'Server error' });
  }
});

// DELETE a todo
app.delete('/todos/:id', auth, async (req, res) => {
  try {
    const result = await pool.query(
      `DELETE FROM todos t
       USING lists l
       WHERE t.id = $1 AND t.list_id = l.id AND l.user_id = $2
       RETURNING t.id`,
      [req.params.id, req.userId]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Todo not found' });
    }
    res.json({ message: 'Todo deleted' });
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ error: 'Server error' });
  }
});

const PORT = process.env.PORT || 5000;
if (process.env.NODE_ENV !== 'production') {
  app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

module.exports = app;