const { DataTypes } = require('sequelize');
const sequelize = require('../../../config/database');
const Student = require('../../users/student.model');

const Guardian = sequelize.define('Guardian', {
  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true,
  },
  student_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: Student,
      key: 'id',
    },
  },
  father_name: {
    type: DataTypes.STRING(100),
    allowNull: false,
  },
  mother_name: {
    type: DataTypes.STRING(100),
    allowNull: false,
  },
  phone: {
    type: DataTypes.STRING(20),
    allowNull: true,
  },
  occupation: {
    type: DataTypes.STRING(100),
    allowNull: true,
  },
  income: {
    type: DataTypes.STRING(50),
    allowNull: true,
  },
}, {
  tableName: 'guardians',
  underscored: true,
});

// Associations
Student.hasOne(Guardian, { foreignKey: 'student_id', as: 'guardian' });
Guardian.belongsTo(Student, { foreignKey: 'student_id', as: 'student' });

module.exports = Guardian;
