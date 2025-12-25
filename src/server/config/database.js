// database.js
const { Pool } = require('pg');
require('dotenv').config();

console.log('Попытка подключения к БД PostgreSQL...');
console.log('Параметры подключения:');
console.log('  Хост:', process.env.DB_HOST);
console.log('  Порт:', process.env.DB_PORT);
console.log('  База данных:', process.env.DB_NAME);
console.log('  Пользователь:', process.env.DB_USER);

const pool = new Pool({
    host: process.env.DB_HOST || 'localhost',
    port: parseInt(process.env.DB_PORT) || 5432,
    user: process.env.DB_USER || 'postgres',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'B6',
    max: 20, // максимальное количество клиентов в пуле
    idleTimeoutMillis: 30000,
    connectionTimeoutMillis: 5000,
});

// Тестовое подключение
pool.on('connect', () => {
    console.log('Успешное подключение к базе данных');
});

pool.on('error', (err) => {
    console.error('Ошибка подключения к базе данных:', err.message);
    console.error('Проверьте настройки в .env файле');
});

// Функция проверки подключения
const testConnection = async () => {
    try {
        const result = await pool.query('SELECT version()');
        console.log('PostgreSQL версия:', result.rows[0].version);
        
        // Проверка существования таблиц
        const tables = await pool.query(`
            SELECT table_name 
            FROM information_schema.tables 
            WHERE table_schema = 'public'
            ORDER BY table_name
        `);
        console.log('Найдено таблиц:', tables.rows.length);
        tables.rows.forEach(row => {
            console.log('  -', row.table_name);
        });
        
        return true;
    } catch (error) {
        console.error('Не удалось подключиться к БД:', error.message);

    }
};

module.exports = {
    query: (text, params) => pool.query(text, params),
    pool,
    testConnection
};
