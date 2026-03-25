const { DataTypes } = require('sequelize');
const sequelize = require('../../config/database');
const User = require('./user.model');

const Faculty = sequelize.define('Faculty', {
  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true,
  },
  user_id: {
    type: DataTypes.INTEGER,
    unique: true,
    allowNull: false,
    references: {
      model: User,
      key: 'id',
    },
  },
  employee_code: {
    type: DataTypes.STRING(50),
    unique: true,
  },
  department: {
    type: DataTypes.STRING(100),
  },
  designation: {
    type: DataTypes.STRING(100),
  },
}, {
  tableName: 'faculty',
});

User.hasOne(Faculty, { foreignKey: 'user_id', onDelete: 'CASCADE' });
Faculty.belongsTo(User, { foreignKey: 'user_id' });

module.exports = Faculty;
