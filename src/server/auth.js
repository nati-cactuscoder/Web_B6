// middleware/auth.js
const jwt = require('jsonwebtoken');
require('dotenv').config();

const auth = (req, res, next) => {
    try {
        // Получаем токен из заголовка
        const authHeader = req.headers.authorization;
        
        if (!authHeader) {
            return res.status(401).json({ error: 'Токен не предоставлен' });
        }

        // Проверяем формат "Bearer <token>"
        const parts = authHeader.split(' ');
        
        if (parts.length !== 2) {
            return res.status(401).json({ error: 'Неверный формат токена' });
        }

        const [scheme, token] = parts;

        if (!/^Bearer$/i.test(scheme)) {
            return res.status(401).json({ error: 'Неверный формат токена' });
        }

        // Проверяем токен
        jwt.verify(token, process.env.JWT_SECRET, (err, decoded) => {
            if (err) {
                return res.status(401).json({ error: 'Недействительный токен' });
            }
            
            // Добавляем данные пользователя в запрос
            req.user = {
                userId: decoded.userId,
                email: decoded.email
            };
            
            next();
        });

    } catch (error) {
        console.error('Ошибка аутентификации:', error);
        res.status(500).json({ error: 'Ошибка аутентификации' });
    }
};

module.exports = auth;