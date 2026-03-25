const { DataTypes } = require('sequelize');
const sequelize = require('../../../config/database');
const BookIssue = require('./issue.model');

const Fine = sequelize.define('Fine', {
  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true
  },
  issue_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'book_issues',
      key: 'id'
    }
  },
  amount: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false
  },
  days_late: {
    type: DataTypes.INTEGER,
    allowNull: true
  },
  status: {
    type: DataTypes.ENUM('paid', 'unpaid', 'waived'),
    defaultValue: 'unpaid'
  },
  payment_date: {
    type: DataTypes.DATEONLY,
    allowNull: true
  }
}, {
  tableName: 'fines',
  timestamps: true,
  underscored: true
});

// Associations
Fine.belongsTo(BookIssue, { foreignKey: 'issue_id', as: 'issue' });

module.exports = Fine;
