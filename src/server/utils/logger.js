// src/server/utils/logger.js
const fs = require('fs');
const path = require('path');

class Logger {
    info(message, meta = {}) {
        console.log(`[INFO] ${message}`, Object.keys(meta).length ? meta : '');
    }
    warn(message, meta = {}) {
        console.log(`[WARN] ${message}`, Object.keys(meta).length ? meta : '');
    }
    error(message, meta = {}) {
        console.log(`[ERROR] ${message}`, Object.keys(meta).length ? meta : '');
    }
    debug(message, meta = {}) {
        if (process.env.NODE_ENV === 'development') {
            console.log(`[DEBUG] ${message}`, Object.keys(meta).length ? meta : '');
        }
    }
    sql(query, params, duration) {
        console.log(`[SQL] Запрос (${duration}ms):`, query.substring(0, 150));
    }
    dbConnection(operation, details = {}) {
        console.log(`[DB] ${operation}`, details);
    }
}

module.exports = new Logger();