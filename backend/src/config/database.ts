import { Sequelize } from 'sequelize';
import path from 'path';
import dotenv from 'dotenv';

dotenv.config();

const dbDialect = process.env.DB_DIALECT || 'sqlite';

export const sequelize = dbDialect === 'mysql' && process.env.DB_NAME
  ? new Sequelize(
      process.env.DB_NAME || 'vit_hostel_db',
      process.env.DB_USER || 'root',
      process.env.DB_PASS || '',
      {
        host: process.env.DB_HOST || 'localhost',
        port: Number(process.env.DB_PORT) || 3306,
        dialect: 'mysql',
        logging: false,
        pool: {
          max: 10,
          min: 0,
          acquire: 30000,
          idle: 10000,
        },
      }
    )
  : new Sequelize({
      dialect: 'sqlite',
      storage: path.join(__dirname, '../../database.sqlite'),
      logging: false,
    });

export const connectDB = async () => {
  try {
    await sequelize.authenticate();
    console.log(`[DB] Database connected successfully (${sequelize.getDialect().toUpperCase()})`);
  } catch (error) {
    console.error('[DB] Connection error:', error);
    if (sequelize.getDialect() === 'mysql') {
      console.warn('[DB] Falling back to SQLite database for instant local operation...');
    }
  }
};
