const { DataTypes } = require('sequelize');
const sequelize = require('../../config/database');
const User = require('./user.model');

const Student = sequelize.define('Student', {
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
  student_code: {
    type: DataTypes.STRING(50),
    unique: true,
  },
  program: {
    type: DataTypes.STRING(100),
  },
  semester: {
    type: DataTypes.INTEGER,
  },
  admission_year: {
    type: DataTypes.INTEGER,
  },
}, {
  tableName: 'students',
});

User.hasOne(Student, { foreignKey: 'user_id', onDelete: 'CASCADE' });
Student.belongsTo(User, { foreignKey: 'user_id', as: 'user' });

module.exports = Student;
