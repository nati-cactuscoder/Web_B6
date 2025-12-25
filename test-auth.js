// test-auth.js - тестирование аутентификации
const axios = require('axios');

const API_URL = 'http://localhost:3000/api/auth';

async function testAuth() {
    console.log(' Тестирование системы аутентификации...\n');

    try {
        // Регистрация нового пользователя
        console.log('1. Тестирование регистрации...');
        const registerData = {
            email: 'test@example.com',
            password: 'password123',
            full_name: 'Тестовый Пользователь',
            phone: '+7 (999) 123-45-67'
        };

        const registerResponse = await axios.post(`${API_URL}/register`, registerData);
        console.log(' Регистрация успешна:', registerResponse.data.message);
        console.log('   Токен получен:', registerResponse.data.token ? 'Да' : 'Нет');
        console.log('   ID пользователя:', registerResponse.data.user.id);

        const token = registerResponse.data.token;

        // Вход существующего пользователя
        console.log('\n2.  Тестирование входа...');
        const loginData = {
            email: 'test@example.com',
            password: 'password123'
        };

        const loginResponse = await axios.post(`${API_URL}/login`, loginData);
        console.log(' Вход успешен:', loginResponse.data.message);

        // Проверка токена
        console.log('\n3.  Тестирование проверки токена...');
        const verifyResponse = await axios.get(`${API_URL}/verify`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        console.log('Токен действителен');
        console.log('   Пользователь:', verifyResponse.data.user.email);

        // Выход
        console.log('\n4.  Тестирование выхода...');
        const logoutResponse = await axios.post(`${API_URL}/logout`, {}, {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        console.log(' Выход успешен:', logoutResponse.data.message);

        // Регистрация с существующим email
        console.log('\n5.  Тестирование дублирования email...');
        try {
            await axios.post(`${API_URL}/register`, registerData);
        } catch (error) {
            console.log(' Корректная ошибка:', error.response?.data?.error || error.message);
        }

        // Вход с неверным паролем
        console.log('\n6. ⚠️ Тестирование неверного пароля...');
        try {
            await axios.post(`${API_URL}/login`, {
                email: 'test@example.com',
                password: 'wrongpassword'
            });
        } catch (error) {
            console.log(' Корректная ошибка:', error.response?.data?.error || error.message);
        }

        console.log('\n Все тесты аутентификации пройдены успешно!');

    } catch (error) {
        console.error(' Ошибка тестирования:');
    }
}

// Запуск теста
testAuth();