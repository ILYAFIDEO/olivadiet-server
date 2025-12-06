const express = require('express');
const axios = require('axios');
const cors = require('cors');
const app = express();

app.use(cors());
app.use(express.json());

const TELEGRAM_BOT_TOKEN = process.env.TELEGRAM_BOT_TOKEN;
const TELEGRAM_CHAT_ID = process.env.TELEGRAM_CHAT_ID;

app.get('/health', (req, res) => {
  res.json({ status: 'ok', message: 'Сервер работает' });
});

app.post('/send-order', async (req, res) => {
  try {
    const { type, data } = req.body;

    let message = '';
    if (type === 'order') {
      message = '📦 НОВЫЙ ЗАКАЗ РАЦИОНА\n\n' +
                '👤 Имя: ' + data.name + '\n' +
                '📞 Телефон: ' + data.phone + '\n' +
                '📍 Адрес: ' + data.address + '\n' +
                '⏰ Время доставки: ' + data.time + '\n' +
                '🍽️ Тип меню: ' + data.type + '\n' +
                '🔥 Калорийность: ' + data.cal + '\n' +
                '📅 Срок питания: ' + data.days + '\n' +
                '🗓️ Дата начала: ' + data.start + '\n' +
                '💰 Сумма: ' + data.total + ' ₾\n' +
                '💳 Оплата: ' + data.payment + '\n' +
                '📱 Связь: ' + data.contact + '\n' +
                (data.comment ? '💬 Комментарий: ' + data.comment + '\n' : '');
    } else if (type === 'banquet') {
      message = '🎉 НОВАЯ ЗАЯВКА НА БАНКЕТ\n\n' +
                '👤 Имя: ' + data.name + '\n' +
                '📞 Телефон: ' + data.phone + '\n' +
                '🗓️ Дата мероприятия: ' + data.date + '\n' +
                '📱 Способы связи: ' + data.contact + '\n' +
                (data.comment ? '💬 Детали: ' + data.comment + '\n' : '');
    }

    const encodedMessage = encodeURIComponent(message);
    const telegramUrl = `https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/sendMessage?chat_id=${TELEGRAM_CHAT_ID}&text=${encodedMessage}`;
    
    await axios.post(telegramUrl);
    res.json({ success: true });
    
  } catch (error) {
    console.error('Ошибка:', error);
    res.status(500).json({ error: 'Ошибка отправки' });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`✅ Сервер запущен на порту ${PORT}`);
});