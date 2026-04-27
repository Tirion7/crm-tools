import TelegramBot from 'node-telegram-bot-api'
import crypto from 'crypto'

const TOKEN = process.env.TELEGRAM_BOT_TOKEN!
export const bot = new TelegramBot(TOKEN, { polling: true })

// Верифікація даних від Telegram Login Widget
export function verifyTelegramAuth(data: Record<string, string>): boolean {
  const { hash, ...rest } = data
  const secret = crypto.createHash('sha256').update(TOKEN).digest()
  const checkString = Object.keys(rest)
    .sort()
    .map(k => `${k}=${rest[k]}`)
    .join('\n')
  const hmac = crypto.createHmac('sha256', secret).update(checkString).digest('hex')
  return hmac === hash
}

// Команда /start
bot.onText(/\/start/, async (msg) => {
  const chatId = msg.chat.id
  const name = msg.from?.first_name || 'Сусід'
  await bot.sendMessage(chatId, 
    `👋 Привіт, ${name}!\n\nЯ бот Zmogu — допомагаю сусідам допомагати одне одному.\n\n🤝 *Разом більше*\n\nЗавантаж застосунок Zmogu щоб побачити заявки поруч.`,
    { parse_mode: 'Markdown' }
  )
})

// Команда /help
bot.onText(/\/help/, async (msg) => {
  const chatId = msg.chat.id
  await bot.sendMessage(chatId,
    `📋 *Команди Zmogu:*\n\n/start — Почати\n/help — Допомога\n/status — Мій статус\n\nДля повного функціоналу використовуй застосунок Zmogu 📱`,
    { parse_mode: 'Markdown' }
  )
})

console.log('🤖 ZmoguBot запущено')
