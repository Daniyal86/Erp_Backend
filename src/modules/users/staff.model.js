const { DataTypes } = require('sequelize');
const sequelize = require('../../config/database');
const User = require('./user.model');

const Staff = sequelize.define('Staff', {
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
  role_name: { // renamed from role to avoid conflict with Role model
    type: DataTypes.STRING(100),
  },
}, {
  tableName: 'staff',
});

User.hasOne(Staff, { foreignKey: 'user_id', onDelete: 'CASCADE' });
Staff.belongsTo(User, { foreignKey: 'user_id' });

module.exports = Staff;
