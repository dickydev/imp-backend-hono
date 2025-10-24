import { Hono } from 'hono'
import { pool } from '../db/connection.js'
import { authMiddleware } from '../middlewares/authMiddleware.js'

type Variables = { user: any }
const app = new Hono<{ Variables: Variables }>()

app.use('*', authMiddleware)

app.get('/', async (c) => {
  const result = await pool.query(`
    SELECT p.*, u.email AS author_email 
    FROM posts p
    JOIN users u ON p.author_id = u.id
    ORDER BY p.created_at DESC
  `)
  return c.json(result.rows)
})

app.post('/', async (c) => {
  const { title, content } = await c.req.json()
  const user = c.get('user')
  const result = await pool.query(
    'INSERT INTO posts (title, content, author_id) VALUES ($1, $2, $3) RETURNING *',
    [title, content, user.id]
  )
  return c.json(result.rows[0])
})

app.put('/:id', async (c) => {
  const { id } = c.req.param()
  const { title, content } = await c.req.json()
  const result = await pool.query(
    'UPDATE posts SET title=$1, content=$2 WHERE id=$3 RETURNING *',
    [title, content, id]
  )
  return c.json(result.rows[0])
})

app.delete('/:id', async (c) => {
  const { id } = c.req.param()
  await pool.query('DELETE FROM posts WHERE id=$1', [id])
  return c.json({ message: 'Post deleted' })
})

export default app
