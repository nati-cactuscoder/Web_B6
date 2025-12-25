// test-connection.js
const { Pool } = require('pg');
require('dotenv').config();

console.log('Тестирование подключения к PostgreSQL...');
console.log('Параметры подключения:');
console.log('Хост:', process.env.DB_HOST);
console.log('Порт:', process.env.DB_PORT);
console.log('База данных:', process.env.DB_NAME);
console.log('Пользователь:', process.env.DB_USER);

const pool = new Pool({
    host: process.env.DB_HOST,
    port: process.env.DB_PORT,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
});

async function test() {
    try {
        const client = await pool.connect();
        console.log('Успешное подключение к базе данных!');
        
        const result = await client.query('SELECT NOW() as current_time');
        console.log('Текущее время в БД:', result.rows[0].current_time);
        
        const tables = await client.query(`
            SELECT table_name 
            FROM information_schema.tables 
            WHERE table_schema = 'public'
        `);
        console.log('Найдено таблиц:', tables.rows.length);
        
        client.release();
        await pool.end();
        
        console.log('Тест завершен успешно!');
        process.exit(0);
    } catch (error) {
        console.error('Ошибка подключения:', error.message);
        console.log('\nВозможные причины:');
        console.log('1. PostgreSQL не запущен');
        console.log('2. Неправильные данные в .env файле');
        console.log('3. База данных не существует');
        console.log('4. Неверный логин/пароль');
        process.exit(1);
    }
}

test();