import express from 'express'
import cors from 'cors'
import './telegram'
import authRouter from './routes/auth'

const app = express()
const PORT = process.env.PORT || 3000

app.use(cors())
app.use(express.json())

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok', service: 'Zmogu API' })
})

// Routes
app.use('/auth', authRouter)

// Orders
app.get('/orders/nearby', async (req, res) => {
  const { createClient } = await import('@supabase/supabase-js')
  const supabase = createClient(
    process.env.SUPABASE_URL!,
    process.env.SUPABASE_ANON_KEY!
  )
  const { lat, lng, radius = 1000 } = req.query
  const { data, error } = await supabase
    .from('orders')
    .select('*')
    .eq('status', 'active')
  if (error) return res.status(500).json({ error })
  res.json(data || [])
})

app.post('/orders', async (req, res) => {
  const { createClient } = await import('@supabase/supabase-js')
  const supabase = createClient(
    process.env.SUPABASE_URL!,
    process.env.SUPABASE_ANON_KEY!
  )
  const { user_id, category_id, description, kudos, lat, lng, floor, leave_at_door, minutes } = req.body
  const { data, error } = await supabase
    .from('orders')
    .insert({
      user_id,
      category_id,
      description,
      kudos,
      lat,
      lng,
      floor,
      leave_at_door,
      minutes,
      status: 'active'
    })
    .select()
    .single()
  if (error) return res.status(500).json({ error })
  res.json(data)
})

app.listen(PORT, () => {
  console.log(`🚀 Zmogu API запущено на порту ${PORT}`)
})
