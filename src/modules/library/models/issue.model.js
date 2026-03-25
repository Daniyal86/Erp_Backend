const { DataTypes } = require('sequelize');
const sequelize = require('../../../config/database');
const Book = require('./book.model');
const User = require('../../users/user.model');

const BookIssue = sequelize.define('BookIssue', {
  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true
  },
  book_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'books',
      key: 'id'
    }
  },
  user_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'users',
      key: 'id'
    }
  },
  issue_date: {
    type: DataTypes.DATEONLY,
    allowNull: false
  },
  due_date: {
    type: DataTypes.DATEONLY,
    allowNull: false
  },
  return_date: {
    type: DataTypes.DATEONLY,
    allowNull: true
  },
  status: {
    type: DataTypes.ENUM('issued', 'returned', 'overdue'),
    defaultValue: 'issued'
  }
}, {
  tableName: 'book_issues',
  timestamps: true,
  underscored: true
});

// Associations
BookIssue.belongsTo(Book, { foreignKey: 'book_id', as: 'book' });
BookIssue.belongsTo(User, { foreignKey: 'user_id', as: 'user' });

module.exports = BookIssue;
