// models/Product.js
const db = require('../config/database');

class Product {
    // Получить все продукты с пагинацией
    static async findAll({ 
        category_id, 
        min_price, 
        max_price, 
        search, 
        page = 1, 
        limit = 10 
    } = {}) {
        try {
            console.log('Поиск продуктов с параметрами:', {
                category_id, min_price, max_price, search, page, limit
            });
            
            let query = `
                SELECT 
                    p.id,
                    p.name,
                    p.slug,
                    p.description,
                    p.price,
                    p.category_id,
                    p.stock_quantity,
                    p.specifications,
                    p.image_url,
                    p.is_active,
                    p.created_at,
                    p.updated_at,
                    c.name as category_name
                FROM products p
                LEFT JOIN categories c ON p.category_id = c.id
                WHERE p.is_active = true
            `;
            
            const params = [];
            let paramCount = 0;

            if (category_id) {
                paramCount++;
                query += ` AND p.category_id = $${paramCount}`;
                params.push(parseInt(category_id));
            }

            if (min_price) {
                paramCount++;
                query += ` AND p.price >= $${paramCount}`;
                params.push(parseFloat(min_price));
            }

            if (max_price) {
                paramCount++;
                query += ` AND p.price <= $${paramCount}`;
                params.push(parseFloat(max_price));
            }

            if (search) {
                paramCount++;
                query += ` AND (p.name ILIKE $${paramCount} OR p.description ILIKE $${paramCount})`;
                params.push(`%${search}%`);
            }

            // Добавляем ORDER BY и LIMIT/OFFSET
            query += ` ORDER BY p.created_at DESC`;
            
            // Пагинация
            if (limit) {
                paramCount++;
                query += ` LIMIT $${paramCount}`;
                params.push(parseInt(limit));
                
                if (page && page > 1) {
                    paramCount++;
                    const offset = (page - 1) * limit;
                    query += ` OFFSET $${paramCount}`;
                    params.push(offset);
                }
            }

            console.log('SQL запрос:', query);
            console.log('Параметры:', params);

            const result = await db.query(query, params);
            console.log(`Найдено товаров: ${result.rows.length}`);
            
            return result.rows;
            
        } catch (error) {
            console.error('Ошибка в Product.findAll:', error);
            console.error('Детали ошибки:', error.message);
            console.error('Stack trace:', error.stack);
            throw error;
        }
    }

    // Получить все категории
    static async getCategories() {
        try {
            console.log('Получение категорий...');
            const result = await db.query(
                'SELECT id, name, slug, description, created_at FROM categories ORDER BY name'
            );
            console.log(`Найдено категорий: ${result.rows.length}`);
            return result.rows;
        } catch (error) {
            console.error('Ошибка получения категорий:', error);
            throw error;
        }
    }

    // Получить товар по ID
    static async findById(id) {
        try {
            const result = await db.query(
                `SELECT 
                    p.*,
                    c.name as category_name
                 FROM products p
                 LEFT JOIN categories c ON p.category_id = c.id
                 WHERE p.id = $1`,
                [id]
            );
            return result.rows[0];
        } catch (error) {
            console.error('Ошибка поиска товара по ID:', error);
            throw error;
        }
    }

    // Получить товары по категории
    static async findByCategory(categoryId, limit = 10) {
        try {
            const result = await db.query(
                `SELECT 
                    p.*,
                    c.name as category_name
                 FROM products p
                 LEFT JOIN categories c ON p.category_id = c.id
                 WHERE p.category_id = $1 AND p.is_active = true
                 ORDER BY p.created_at DESC
                 LIMIT $2`,
                [categoryId, limit]
            );
            return result.rows;
        } catch (error) {
            console.error('Ошибка поиска товаров по категории:', error);
            throw error;
        }
    }
}

module.exports = Product;