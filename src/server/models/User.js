
// models/User.js
const db = require('../config/database');
const bcrypt = require('bcryptjs');

class User {
    // Найти пользователя по email
    static async findByEmail(email) {
        try {
            const result = await db.query(
                'SELECT * FROM customers WHERE email = $1',
                [email]
            );
            return result.rows[0];
        } catch (error) {
            console.error('Ошибка поиска пользователя по email:', error);
            throw error;
        }
    }

    // Найти пользователя по ID
    static async findById(id) {
        try {
            const result = await db.query(
                'SELECT id, email, full_name, phone, created_at FROM customers WHERE id = $1',
                [id]
            );
            return result.rows[0];
        } catch (error) {
            console.error('Ошибка поиска пользователя по ID:', error);
            throw error;
        }
    }

    // Создать нового пользователя
    static async create({ email, password, full_name, phone }) {
        try {
            const hashedPassword = await bcrypt.hash(password, 10);
            const result = await db.query(
                `INSERT INTO customers (email, password_hash, full_name, phone) 
                 VALUES ($1, $2, $3, $4) 
                 RETURNING id, email, full_name, phone, created_at`,
                [email, hashedPassword, full_name, phone || null]
            );
            return result.rows[0];
        } catch (error) {
            console.error('Ошибка создания пользователя:', error);
            throw error;
        }
    }

    // Обновить профиль пользователя
    static async updateProfile(id, { full_name, phone }) {
        try {
            const result = await db.query(
                `UPDATE customers 
                 SET full_name = $1, phone = $2, updated_at = CURRENT_TIMESTAMP 
                 WHERE id = $3 
                 RETURNING id, email, full_name, phone, updated_at`,
                [full_name, phone || null, id]
            );
            return result.rows[0];
        } catch (error) {
            console.error('Ошибка обновления профиля:', error);
            throw error;
        }
    }

    // Получить всех пользователей
    static async getAll() {
        try {
            const result = await db.query(
                'SELECT id, email, full_name, phone, created_at FROM customers ORDER BY created_at DESC'
            );
            return result.rows;
        } catch (error) {
            console.error('Ошибка получения пользователей:', error);
            throw error;
        }
    }

    // Проверить пароль
    static async comparePassword(password, hashedPassword) {
        try {
            return await bcrypt.compare(password, hashedPassword);
        } catch (error) {
            console.error('Ошибка проверки пароля:', error);
            throw error;
        }
    }
}

module.exports = User;