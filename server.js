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

// Безопасный endpoint для получения меню
app.get('/api/menu', async (req, res) => {
  try {
    // URL вашего Google Sheets (остается приватным на сервере)
    const sheetUrl = 'https://docs.google.com/spreadsheets/d/1kM5BDnJ7nXm-23KVGp5K81YiSiJumV7hc1IwWwjkK_w/gviz/tq?tqx=out:csv&sheet=Menu';
    
    // Загружаем данные
    const response = await fetch(sheetUrl);
    if (!response.ok) {
      throw new Error(`Google Sheets error: ${response.status}`);
    }
    
    const csvText = await response.text();
    
    // Парсим CSV
    const lines = csvText.trim().split(/\r?\n/);
    const headers = lines[0].split(',').map(h => h.replace(/^"|"$/g, '').toLowerCase().trim());
    
    const menuItems = [];
    for (let i = 1; i < lines.length; i++) {
      const line = lines[i];
      // Простой парсинг - можно улучшить
      const values = line.split(',').map(v => v.replace(/^"|"$/g, '').trim());
      
      const item = {};
      headers.forEach((header, index) => {
        item[header] = values[index] || '';
      });
      
      // Фильтруем только активные позиции
      if (item.active && item.active.toUpperCase() === 'TRUE') {
        menuItems.push(item);
      }
    }
    
    // Возвращаем JSON
    res.json({
      success: true,
      menuItems: menuItems,
      count: menuItems.length,
      timestamp: new Date().toISOString()
    });
    
  } catch (error) {
    console.error('Error fetching menu:', error);
    res.status(500).json({
      success: false,
      error: error.message,
      message: 'Не удалось загрузить меню. Попробуйте позже.'
    });
  }
});
