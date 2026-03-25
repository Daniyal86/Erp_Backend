const mysql = require('mysql2/promise');
const bcrypt = require('bcryptjs');
require('dotenv').config();
const sequelize = require('../config/database');
const Role = require('../modules/roles/role.model');
const User = require('../modules/users/user.model');
const Student = require('../modules/users/student.model');
const Faculty = require('../modules/users/faculty.model');
const Staff = require('../modules/users/staff.model');
const Book = require('../modules/library/models/book.model');
const BookIssue = require('../modules/library/models/issue.model');
const Fine = require('../modules/library/models/fine.model');
const Course = require('../modules/admissions/models/course.model');
const AdmissionApplication = require('../modules/admissions/models/application.model');

async function initDB() {
  try {
    // 1. Create database if not exists
    const connection = await mysql.createConnection({
      host: process.env.DB_HOST,
      user: process.env.DB_USER,
      password: process.env.DB_PASS,
    });
    await connection.query(`CREATE DATABASE IF NOT EXISTS \`${process.env.DB_NAME}\`;`);
    await connection.end();

    console.log(`Database '${process.env.DB_NAME}' verified/created.`);

    // 2. Sync all models
    await sequelize.authenticate();
    console.log('Connection has been established successfully.');
    
    // Force sync to ensure fresh start
    // Disable foreign key checks to avoid DROP TABLE errors
    await sequelize.query('SET FOREIGN_KEY_CHECKS = 0');
    await sequelize.sync({ force: true });
    await sequelize.query('SET FOREIGN_KEY_CHECKS = 1');
    console.log('All models were synchronized successfully.');

    // 3. Seed Roles
    const roles = [
      { name: 'super-admin', description: 'System Administrator' },
      { name: 'admin', description: 'Academic & General Administration' },
      { name: 'faculty', description: 'Teaching Staff' },
      { name: 'student', description: 'Enrolled Students' },
      { name: 'hr', description: 'Human Resources & Staff Management' },
      { name: 'finance', description: 'Finance & Accounts Management' },
      { name: 'library', description: 'Library Management' },
      { name: 'placement', description: 'Training & Placement Officer' },
    ];

    const createdRoles = await Role.bulkCreate(roles);
    console.log('Default roles seeded.');

    // 4. Seed Demo Users
    const hashedAdminPassword = await bcrypt.hash('admin123', 10);
    const hashedStandardPassword = await bcrypt.hash('password123', 10);

    const usersToSeed = [
      {
        name: 'Super Admin',
        email: 'admin@jmct.com',
        password: hashedAdminPassword,
        role_id: createdRoles.find(r => r.name === 'super-admin').id,
        status: 'active',
      },
      {
        name: 'Academic Admin',
        email: 'admin@jmct.edu.in',
        password: hashedStandardPassword,
        role_id: createdRoles.find(r => r.name === 'admin').id,
        status: 'active',
      },
      {
        name: 'John Faculty',
        email: 'faculty@jmct.edu.in',
        password: hashedStandardPassword,
        role_id: createdRoles.find(r => r.name === 'faculty').id,
        status: 'active',
      },
      {
        name: 'Alex Student',
        email: 'student@jmct.edu.in',
        password: hashedStandardPassword,
        role_id: createdRoles.find(r => r.name === 'student').id,
        status: 'active',
      },
      {
        name: 'Sarah HR',
        email: 'hr@jmct.edu.in',
        password: hashedStandardPassword,
        role_id: createdRoles.find(r => r.name === 'hr').id,
        status: 'active',
      },
      {
        name: 'Mike Finance',
        email: 'finance@jmct.edu.in',
        password: hashedStandardPassword,
        role_id: createdRoles.find(r => r.name === 'finance').id,
        status: 'active',
      },
      {
        name: 'Lisa Librarian',
        email: 'library@jmct.edu.in',
        password: hashedStandardPassword,
        role_id: createdRoles.find(r => r.name === 'library').id,
        status: 'active',
      },
      {
        name: 'David Placement',
        email: 'placement@jmct.edu.in',
        password: hashedStandardPassword,
        role_id: createdRoles.find(r => r.name === 'placement').id,
        status: 'active',
      }
    ];

    await User.bulkCreate(usersToSeed);
    console.log('Demo users seeded for all roles.');

    // 5. Seed Books
    const books = [
      {
        title: 'Introduction to Algorithms',
        author: 'Thomas H. Cormen',
        category: 'Computer Science',
        isbn: '9780262033848',
        publisher: 'MIT Press',
        publication_year: 2009,
        total_copies: 5,
        available_copies: 5,
        shelf_location: 'CS-01-A'
      },
      {
        title: 'Clean Code: A Handbook of Agile Software Craftsmanship',
        author: 'Robert C. Martin',
        category: 'Software Engineering',
        isbn: '9780132350884',
        publisher: 'Prentice Hall',
        publication_year: 2008,
        total_copies: 3,
        available_copies: 3,
        shelf_location: 'SE-02-B'
      },
      {
        title: 'The Pragmatic Programmer',
        author: 'Andrew Hunt',
        category: 'Software Engineering',
        isbn: '9780201616224',
        publisher: 'Addison-Wesley',
        publication_year: 1999,
        total_copies: 4,
        available_copies: 4,
        shelf_location: 'SE-03-C'
      }
    ];

    await Book.bulkCreate(books);
    console.log('Initial books seeded.');

    // 6. Seed Courses
    const courses = [
      { name: 'Diploma in Computer Science', code: 'DCS', department: 'Computer Science', duration: '3 Years' },
      { name: 'Diploma in Civil Engineering', code: 'DCE', department: 'Civil Engineering', duration: '3 Years' },
      { name: 'Diploma in Mechanical Engineering', code: 'DME', department: 'Mechanical Engineering', duration: '3 Years' },
      { name: 'Diploma in Information Technology', code: 'DIT', department: 'Information Technology', duration: '3 Years' },
      { name: 'Certificate in AutoCAD', code: 'CAC', department: 'Civil Engineering', duration: '6 Months' }
    ];

    const createdCourses = await Course.bulkCreate(courses);
    console.log('Initial courses seeded.');

    // 7. Seed Admission Applications
    const applications = [
      { 
        full_name: 'Rahul Sharma', 
        email: 'rahul.sharma@example.com', 
        phone: '9876543210', 
        course_id: createdCourses[0].id, 
        status: 'PENDING' 
      },
      { 
        full_name: 'Priya Patel', 
        email: 'priya.patel@example.com', 
        phone: '8765432109', 
        course_id: createdCourses[1].id, 
        status: 'APPROVED' 
      },
      { 
        full_name: 'Amit Singh', 
        email: 'amit.singh@example.com', 
        phone: '7654321098', 
        course_id: createdCourses[2].id, 
        status: 'REJECTED',
        remarks: 'Incomplete document submission'
      },
      { 
        full_name: 'Sneha Gupta', 
        email: 'sneha.gupta@example.com', 
        phone: '6543210987', 
        course_id: createdCourses[3].id, 
        status: 'PENDING' 
      }
    ];

    await AdmissionApplication.bulkCreate(applications);
    console.log('Initial admission applications seeded.');

    console.log('Database initialization completed successfully!');
    process.exit(0);
  } catch (error) {
    console.error('Unable to initialize database:', error);
    process.exit(1);
  }
}

initDB();
