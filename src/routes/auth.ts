import { Hono } from 'hono'
import bcrypt from 'bcrypt'
import jwt from 'jsonwebtoken'
import { pool } from '../db/connection.js'

const app = new Hono()
const JWT_SECRET = process.env.JWT_SECRET || 'secret'

app.post('/register', async (c) => {
  const { email, password } = await c.req.json()
  const hashed = await bcrypt.hash(password, 10)

  const existing = await pool.query('SELECT * FROM users WHERE email = $1', [email])
  if (existing.rows.length > 0) {
    return c.json({ message: 'Email already registered' }, 400)
  }

  const result = await pool.query(
    'INSERT INTO users (email, password) VALUES ($1, $2) RETURNING id, email',
    [email, hashed]
  )

  return c.json({ user: result.rows[0] })
})

app.post('/login', async (c) => {
  const { email, password } = await c.req.json()

  const result = await pool.query('SELECT * FROM users WHERE email = $1', [email])
  const user = result.rows[0]

  if (!user) return c.json({ message: 'User not found' }, 404)

  const valid = await bcrypt.compare(password, user.password)
  if (!valid) return c.json({ message: 'Invalid password' }, 401)

  const token = jwt.sign({ id: user.id, email: user.email }, JWT_SECRET)
  return c.json({ token })
})

export default app
