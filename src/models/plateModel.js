import { Sequelize, DataTypes } from 'sequelize';
import path from 'path';
import { fileURLToPath } from 'url';

// --- Path Setup ---
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const dbPath = path.join(__dirname, '..', 'db', 'database.sqlite');

// 1. Database Connection Setup
const sequelize = new Sequelize({
  dialect: 'sqlite',
  storage: dbPath,
  logging: false,
});

// 2. Data Model Definition (`Plate`)
const Plate = sequelize.define('Plate', {
  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true,
  },
  plateNumber: {
    type: DataTypes.STRING,
    allowNull: false,
    unique: true,
  },
  description: { // Added field for plate description
    type: DataTypes.TEXT,
    allowNull: true, // Description is optional
  },
  timestamp: {
      type: DataTypes.DATE,
      defaultValue: Sequelize.NOW
  }
});

// 3. Database Initialization Function
const initDb = async () => {
  try {
    // Using `alter: true` will check the current state of the table in the database 
    // (which columns it has, what are their data types, etc), and then performs the 
    // necessary changes in the table to make it match the model.
    await sequelize.sync({ force: false });
    console.log('✅ Database and plate table have been synchronized successfully.');
  } catch (error) {
    console.error('❌ Error initializing the database:', error);
  }
};

// Export the connection (sequelize), the model (Plate), and the initialization function
export { sequelize, Plate, initDb };
