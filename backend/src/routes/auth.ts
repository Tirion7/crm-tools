import { Router } from 'express'
import { createClient } from '@supabase/supabase-js'
import { verifyTelegramAuth } from '../telegram'

const router = Router()
const supabase = createClient(
  process.env.SUPABASE_URL!,
  process.env.SUPABASE_ANON_KEY!
)

// POST /auth/telegram
// Приймає дані від Telegram Login і створює або знаходить користувача
router.post('/telegram', async (req, res) => {
  try {
    const data = req.body

    // Верифікація
    if (!verifyTelegramAuth(data)) {
      return res.status(401).json({ error: 'Invalid Telegram auth data' })
    }

    const telegramId = data.id
    const firstName = data.first_name || ''
    const lastName = data.last_name || ''
    const username = data.username || ''
    const photoUrl = data.photo_url || ''

    // Знайти або створити користувача
    let { data: user, error } = await supabase
      .from('users')
      .select('*')
      .eq('telegram_id', telegramId)
      .single()

    if (!user) {
      const { data: newUser, error: createError } = await supabase
        .from('users')
        .insert({
          telegram_id: telegramId,
          first_name: firstName,
          last_name: lastName,
          username: username,
          photo_url: photoUrl,
          rating: 5.0,
          balance: 0
        })
        .select()
        .single()

      if (createError) throw createError
      user = newUser
    }

    res.json({ 
      success: true, 
      user,
      message: 'Авторизація успішна'
    })

  } catch (error) {
    console.error('Auth error:', error)
    res.status(500).json({ error: 'Помилка авторизації' })
  }
})

// GET /auth/me/:telegramId
router.get('/me/:telegramId', async (req, res) => {
  try {
    const { telegramId } = req.params
    const { data: user, error } = await supabase
      .from('users')
      .select('*')
      .eq('telegram_id', telegramId)
      .single()

    if (error || !user) {
      return res.status(404).json({ error: 'Користувач не знайдений' })
    }

    res.json(user)
  } catch (error) {
    res.status(500).json({ error: 'Помилка сервера' })
  }
})

export default router
