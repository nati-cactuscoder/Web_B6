// src/server/index.js - ПРОСТОЙ РАБОЧИЙ СЕРВЕР

const express = require('express');
const cors = require('cors');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Статические файлы
app.use(express.static(path.join(__dirname, '../../public')));
app.use('/html', express.static(path.join(__dirname, '../client/html')));

// Тестовые данные
const mockProducts = [
    {
        id: 1,
        name: "iPhone 15 Pro",
        description: "Флагманский смартфон Apple с чипом A17 Pro",
        price: 99999,
        category_name: "Смартфоны",
        stock_quantity: 15,
        is_active: true,
        image_url: "https://images.unsplash.com/photo-1695048133142-1a20484d2569?auto=format&fit=crop&w=600",
        category_id: 1,
        specifications: { brand: "Apple", ram: "8GB", storage: "256GB" }
    },
    {
        id: 2,
        name: "MacBook Air M2",
        description: "Легкий и мощный ноутбук с дисплеем Liquid Retina",
        price: 129999,
        category_name: "Ноутбуки",
        stock_quantity: 8,
        is_active: true,
        image_url: "https://images.unsplash.com/photo-1517336714731-489689fd1ca8?auto=format&fit=crop&w=600",
        category_id: 2,
        specifications: { brand: "Apple", processor: "M2", ram: "16GB" }
    },
    {
        id: 3,
        name: "Samsung Odyssey G7",
        description: "Игровой монитор 27\" с частотой 240Hz",
        price: 69999,
        category_name: "Телевизоры",
        stock_quantity: 5,
        is_active: true,
        image_url: "https://images.unsplash.com/photo-1593640408182-31c70c8268f5?auto=format&fit=crop&w=600",
        category_id: 3,
        specifications: { brand: "Samsung", refresh_rate: "240Hz", resolution: "2560x1440" }
    },
    {
        id: 4,
        name: "Sony WH-1000XM5",
        description: "Беспроводные наушники с шумоподавлением",
        price: 29999,
        category_name: "Наушники",
        stock_quantity: 20,
        is_active: true,
        image_url: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=600",
        category_id: 4,
        specifications: { brand: "Sony", type: "over-ear", battery_life: "30h" }
    },
    {
        id: 5,
        name: "Apple Watch Series 9",
        description: "Умные часы с функцией измерения ЭКГ",
        price: 49999,
        category_name: "Аксессуары",
        stock_quantity: 12,
        is_active: true,
        image_url: "https://images.unsplash.com/photo-1434493650001-5d43a6fea0a5?auto=format&fit=crop&w=600",
        category_id: 5,
        specifications: { brand: "Apple", screen: "1.9\"", water_resistance: "50m" }
    },
    {
        id: 6,
        name: "Xiaomi Robot Vacuum",
        description: "Робот-пылесос с навигацией и мойкой",
        price: 34999,
        category_name: "Аксессуары",
        stock_quantity: 7,
        is_active: true,
        image_url: "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?auto=format&fit=crop&w=600",
        category_id: 5,
        specifications: { brand: "Xiaomi", suction_power: "4000Pa", battery: "5200mAh" }
    }
];

const mockCategories = [
    { id: 1, name: "Смартфоны", slug: "smartphones" },
    { id: 2, name: "Ноутбуки", slug: "laptops" },
    { id: 3, name: "Телевизоры", slug: "tvs" },
    { id: 4, name: "Наушники", slug: "headphones" },
    { id: 5, name: "Аксессуары", slug: "accessories" }
];

// Middleware для логирования
app.use((req, res, next) => {
    console.log(`${new Date().toISOString()} - ${req.method} ${req.url}`);
    next();
});

// API для товаров
app.get('/api/products', (req, res) => {
    const { 
        search, 
        category_id, 
        min_price, 
        max_price, 
        page = 1, 
        limit = 10,
        sort = 'created_at:desc'
    } = req.query;
    
    console.log('Запрос товаров с параметрами:', req.query);
    
    let products = [...mockProducts];
    
    // Фильтрация
    if (search) {
        const searchLower = search.toLowerCase();
        products = products.filter(p => 
            p.name.toLowerCase().includes(searchLower) || 
            p.description.toLowerCase().includes(searchLower)
        );
    }
    
    if (category_id) {
        products = products.filter(p => p.category_id == category_id);
    }
    
    if (min_price) {
        products = products.filter(p => p.price >= parseFloat(min_price));
    }
    
    if (max_price) {
        products = products.filter(p => p.price <= parseFloat(max_price));
    }
    
    // Сортировка
    const [sortField, sortOrder] = sort.split(':');
    products.sort((a, b) => {
        if (sortField === 'price') {
            return sortOrder === 'asc' ? a.price - b.price : b.price - a.price;
        } else if (sortField === 'name') {
            return sortOrder === 'asc' 
                ? a.name.localeCompare(b.name)
                : b.name.localeCompare(a.name);
        }
        // По умолчанию сортируем по ID (created_at)
        return sortOrder === 'asc' ? a.id - b.id : b.id - a.id;
    });
    
    // Пагинация
    const pageNum = parseInt(page);
    const limitNum = parseInt(limit);
    const startIndex = (pageNum - 1) * limitNum;
    const endIndex = startIndex + limitNum;
    
    const paginatedProducts = products.slice(startIndex, endIndex);
    
    res.json(paginatedProducts);
});

app.get('/api/products/:id', (req, res) => {
    const product = mockProducts.find(p => p.id == req.params.id);
    if (product) {
        res.json(product);
    } else {
        res.status(404).json({ error: 'Товар не найден' });
    }
});

app.get('/api/products/categories', (req, res) => {
    res.json(mockCategories);
});

// API для аутентификации (демо-режим)
app.post('/api/auth/register', (req, res) => {
    console.log('Регистрация:', req.body);
    
    // Имитация успешной регистрации
    res.json({
        success: true,
        message: 'Регистрация успешна',
        user: {
            id: Date.now(),
            email: req.body.email,
            full_name: req.body.full_name,
            phone: req.body.phone
        },
        token: 'demo-jwt-token-' + Date.now()
    });
});

app.post('/api/auth/login', (req, res) => {
    console.log('Вход:', req.body);
    
    // Имитация успешного входа
    res.json({
        success: true,
        user: {
            id: 1,
            email: req.body.email,
            full_name: 'Тестовый Пользователь',
            phone: '+7 (999) 123-45-67'
        },
        token: 'demo-jwt-token-' + Date.now()
    });
});

// API для CRUD операций (демо-режим)
app.post('/api/products', (req, res) => {
    console.log('Добавление товара:', req.body);
    
    const newProduct = {
        id: mockProducts.length + 1,
        ...req.body,
        created_at: new Date().toISOString(),
        is_active: true,
        category_name: mockCategories.find(c => c.id == req.body.category_id)?.name || 'Неизвестно'
    };
    
    // В демо-режиме просто возвращаем новый товар
    res.json({
        success: true,
        message: 'Товар успешно добавлен',
        product: newProduct
    });
});

app.put('/api/products/:id', (req, res) => {
    console.log('Обновление товара:', req.params.id, req.body);
    
    // Имитация обновления товара
    const updatedProduct = { 
        id: parseInt(req.params.id), 
        ...req.body,
        category_name: mockCategories.find(c => c.id == req.body.category_id)?.name || 'Неизвестно'
    };
    
    res.json({
        success: true,
        message: 'Товар успешно обновлен',
        product: updatedProduct
    });
});

app.delete('/api/products/:id', (req, res) => {
    console.log('Удаление товара:', req.params.id);
    
    // Имитация удаления товара
    res.json({
        success: true,
        message: 'Товар успешно удален'
    });
});

// Главная страница
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, '../../public/index.html'));
});

// Все остальные маршруты - отдаем 404
app.use((req, res) => {
    res.status(404).json({ error: 'Маршрут не найден' });
});

// Обработка ошибок
app.use((err, req, res, next) => {
    console.error('Ошибка сервера:', err.stack);
    res.status(500).json({ error: 'Внутренняя ошибка сервера' });
});

// Запуск сервера
app.listen(PORT, () => {
    console.log(` Сервер запущен на порту ${PORT}`);
    console.log(` Окружение: ${process.env.NODE_ENV || 'development'}`);
    console.log(` Доступно по адресу: http://localhost:${PORT}`);
    console.log(` API доступно: http://localhost:${PORT}/api`);

});