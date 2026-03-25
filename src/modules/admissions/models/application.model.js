const { DataTypes } = require('sequelize');
const sequelize = require('../../../config/database');
const Course = require('./course.model');

const AdmissionApplication = sequelize.define('AdmissionApplication', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
  },
  full_name: {
    type: DataTypes.STRING(150),
    allowNull: false
  },
  email: {
    type: DataTypes.STRING(150),
    allowNull: false,
    unique: true
  },
  phone: {
    type: DataTypes.STRING(20),
    allowNull: false
  },
  course_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'courses',
      key: 'id'
    }
  },
  status: {
    type: DataTypes.ENUM('PENDING', 'APPROVED', 'REJECTED'),
    defaultValue: 'PENDING'
  },
  remarks: {
    type: DataTypes.TEXT,
    allowNull: true
  }
}, {
  tableName: 'admission_applications',
  timestamps: true,
  underscored: true
});

// Associations
AdmissionApplication.belongsTo(Course, { foreignKey: 'course_id', as: 'course' });
Course.hasMany(AdmissionApplication, { foreignKey: 'course_id' });

module.exports = AdmissionApplication;
