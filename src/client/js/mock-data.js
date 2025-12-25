// mock-data.js - тестовые данные для демонстрации

const mockProducts = [
    {
        id: 1,
        name: "iPhone 15 Pro",
        description: "Флагманский смартфон Apple с чипом A17 Pro",
        price: 99999,
        category_name: "Смартфоны",
        stock_quantity: 15,
        is_active: true,
        image_url: "https://images.unsplash.com/photo-1695048133142-1a20484d2569?auto=format&fit=crop&w=600"
    },
    {
        id: 2,
        name: "MacBook Air M2",
        description: "Легкий и мощный ноутбук с дисплеем Liquid Retina",
        price: 129999,
        category_name: "Ноутбуки",
        stock_quantity: 8,
        is_active: true,
        image_url: "https://images.unsplash.com/photo-1517336714731-489689fd1ca8?auto=format&fit=crop&w=600"
    },
    {
        id: 3,
        name: "Samsung Odyssey G7",
        description: "Игровой монитор 27\" с частотой 240Hz",
        price: 69999,
        category_name: "Телевизоры",
        stock_quantity: 5,
        is_active: true,
        image_url: "https://images.unsplash.com/photo-1593640408182-31c70c8268f5?auto=format&fit=crop&w=600"
    },
    {
        id: 4,
        name: "Sony WH-1000XM5",
        description: "Беспроводные наушники с шумоподавлением",
        price: 29999,
        category_name: "Наушники",
        stock_quantity: 20,
        is_active: true,
        image_url: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=600"
    },
    {
        id: 5,
        name: "Apple Watch Series 9",
        description: "Умные часы с функцией измерения ЭКГ",
        price: 49999,
        category_name: "Аксессуары",
        stock_quantity: 12,
        is_active: true,
        image_url: "https://images.unsplash.com/photo-1434493650001-5d43a6fea0a5?auto=format&fit=crop&w=600"
    },
    {
        id: 6,
        name: "Xiaomi Robot Vacuum",
        description: "Робот-пылесос с навигацией и мойкой",
        price: 34999,
        category_name: "Аксессуары",
        stock_quantity: 7,
        is_active: true,
        image_url: "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?auto=format&fit=crop&w=600"
    }
];

const mockCategories = [
    { id: 1, name: "Смартфоны" },
    { id: 2, name: "Ноутбуки" },
    { id: 3, name: "Телевизоры" },
    { id: 4, name: "Наушники" },
    { id: 5, name: "Аксессуары" }
];

// Функции для работы с тестовыми данными
export function getMockProducts(filters = {}) {
    let products = [...mockProducts];
    
    // Фильтрация по категории
    if (filters.category_id) {
        products = products.filter(p => {
            const categoryName = mockCategories.find(c => c.id == filters.category_id)?.name;
            return p.category_name === categoryName;
        });
    }
    
    // Фильтрация по поиску
    if (filters.search) {
        const searchLower = filters.search.toLowerCase();
        products = products.filter(p => 
            p.name.toLowerCase().includes(searchLower) || 
            p.description.toLowerCase().includes(searchLower)
        );
    }
    
    // Фильтрация по цене
    if (filters.min_price) {
        products = products.filter(p => p.price >= filters.min_price);
    }
    
    if (filters.max_price) {
        products = products.filter(p => p.price <= filters.max_price);
    }
    
    // Сортировка
    if (filters.sort) {
        const [field, order] = filters.sort.split(':');
        products.sort((a, b) => {
            if (field === 'price') {
                return order === 'asc' ? a.price - b.price : b.price - a.price;
            } else if (field === 'name') {
                return order === 'asc' 
                    ? a.name.localeCompare(b.name)
                    : b.name.localeCompare(a.name);
            } else if (field === 'created_at') {
                return order === 'asc' ? a.id - b.id : b.id - a.id;
            }
            return 0;
        });
    }
    
    // Пагинация
    if (filters.page && filters.limit) {
        const start = (filters.page - 1) * filters.limit;
        const end = start + parseInt(filters.limit);
        return products.slice(start, end);
    }
    
    return products;
}

export function getMockProductById(id) {
    return mockProducts.find(p => p.id == id);
}

export function getMockCategories() {
    return mockCategories;
}