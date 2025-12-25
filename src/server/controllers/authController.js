// controllers/authController.js
const User = require('../models/User');
const jwt = require('jsonwebtoken');
require('dotenv').config();

class AuthController {
    // Регистрация пользователя
    static async register(req, res) {
        try {
            const { email, password, full_name, phone } = req.body;

            // Проверка обязательных полей
            if (!email || !password || !full_name) {
                return res.status(400).json({
                    error: 'Поля email, пароль и имя обязательны'
                });
            }

            // Проверка длины пароля
            if (password.length < 6) {
                return res.status(400).json({
                    error: 'Пароль должен содержать минимум 6 символов'
                });
            }

            // Проверка существования пользователя
            const existingUser = await User.findByEmail(email);
            if (existingUser) {
                return res.status(400).json({
                    error: 'Пользователь с таким email уже существует'
                });
            }

            // Создание пользователя
            const user = await User.create({
                email,
                password,
                full_name,
                phone
            });

            // Создание JWT токена
            const token = jwt.sign(
                { userId: user.id, email: user.email },
                process.env.JWT_SECRET,
                { expiresIn: process.env.JWT_EXPIRES_IN }
            );

            res.status(201).json({
                message: 'Регистрация успешна',
                token,
                user: {
                    id: user.id,
                    email: user.email,
                    full_name: user.full_name,
                    phone: user.phone
                }
            });

        } catch (error) {
            console.error('Ошибка регистрации:', error);
            res.status(500).json({
                error: 'Внутренняя ошибка сервера при регистрации'
            });
        }
    }

    // Вход пользователя
    static async login(req, res) {
        try {
            const { email, password } = req.body;

            // Проверка обязательных полей
            if (!email || !password) {
                return res.status(400).json({
                    error: 'Email и пароль обязательны'
                });
            }

            // Поиск пользователя
            const user = await User.findByEmail(email);
            if (!user) {
                return res.status(401).json({
                    error: 'Неверный email или пароль'
                });
            }

            // Проверка пароля
            const isValidPassword = await User.comparePassword(password, user.password_hash);
            if (!isValidPassword) {
                return res.status(401).json({
                    error: 'Неверный email или пароль'
                });
            }

            // Создание JWT токена
            const token = jwt.sign(
                { userId: user.id, email: user.email },
                process.env.JWT_SECRET,
                { expiresIn: process.env.JWT_EXPIRES_IN }
            );

            res.json({
                message: 'Вход выполнен успешно',
                token,
                user: {
                    id: user.id,
                    email: user.email,
                    full_name: user.full_name,
                    phone: user.phone
                }
            });

        } catch (error) {
            console.error('Ошибка входа:', error);
            res.status(500).json({
                error: 'Внутренняя ошибка сервера при входе'
            });
        }
    }

    // Выход пользователя (на клиенте)
    static logout(req, res) {
        res.json({
            message: 'Выход выполнен успешно'
        });
    }

    // Проверка токена
    static async verifyToken(req, res) {
        try {
            // Пользователь уже добавлен в req.user middleware auth.js
            if (req.user) {
                const user = await User.findById(req.user.userId);
                if (user) {
                    return res.json({
                        valid: true,
                        user: {
                            id: user.id,
                            email: user.email,
                            full_name: user.full_name,
                            phone: user.phone
                        }
                    });
                }
            }
            res.json({ valid: false });
        } catch (error) {
            console.error('Ошибка проверки токена:', error);
            res.status(500).json({ error: 'Ошибка проверки токена' });
        }
    }
}

module.exports = AuthController;