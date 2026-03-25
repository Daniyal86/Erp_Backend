const bcrypt = require('bcryptjs');
const { Op } = require('sequelize');
const sequelize = require('../../config/database');
const User = require('./user.model');
const Role = require('../roles/role.model');
const Student = require('./student.model');
const Faculty = require('./faculty.model');
const Staff = require('./staff.model');

const getAllUsers = async (req, res) => {
  try {
    const users = await User.findAll({
      attributes: { exclude: ['password'] },
      include: [
        { model: Role, as: 'role', attributes: ['name'] },
        { model: Student },
        { model: Faculty },
        { model: Staff }
      ]
    });
    res.json({ success: true, message: 'Users retrieved', data: users });
  } catch (error) {
    console.error('Get all users error:', error);
    res.status(500).json({ success: false, message: 'Server error', data: null });
  }
};

const createUser = async (req, res) => {
  const transaction = await sequelize.transaction();
  try {
    const { name, email, password, role_name, ...extraData } = req.body;

    // 1. Validation
    if (!name || !email || !password || !role_name) {
      return res.status(400).json({ success: false, message: 'Missing required fields', data: null });
    }

    // 2. Find Role
    const role = await Role.findOne({ where: { name: role_name } });
    if (!role) {
      await transaction.rollback();
      return res.status(400).json({ success: false, message: 'Invalid role', data: null });
    }

    // 3. Create User
    const hashedPassword = await bcrypt.hash(password, 10);
    const user = await User.create({
      name,
      email,
      password: hashedPassword,
      role_id: role.id,
      status: 'active'
    }, { transaction });

    // 4. Handle Role-Specific Data
    if (role_name === 'student') {
      await Student.create({ user_id: user.id, ...extraData }, { transaction });
    } else if (role_name === 'faculty') {
      await Faculty.create({ user_id: user.id, ...extraData }, { transaction });
    } else if (['hr', 'librarian'].includes(role_name)) {
      await Staff.create({ user_id: user.id, ...extraData, role_name: role_name }, { transaction });
    }

    await transaction.commit();
    res.status(201).json({ 
      success: true, 
      message: 'User created successfully', 
      data: { id: user.id, name, email, role: role_name } 
    });
  } catch (error) {
    await transaction.rollback();
    console.error('Create user error:', error);
    res.status(500).json({ success: false, message: error.message || 'Server error', data: null });
  }
};

const getUserById = async (req, res) => {
  try {
    const user = await User.findByPk(req.params.id, {
      attributes: { exclude: ['password'] },
      include: [
        { model: Role, as: 'role', attributes: ['name'] },
        { model: Student },
        { model: Faculty },
        { model: Staff }
      ]
    });
    if (!user) return res.status(404).json({ success: false, message: 'User not found', data: null });
    res.json({ success: true, message: 'User details', data: user });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error', data: null });
  }
};

const updateUser = async (req, res) => {
  // Update logic here... simplifying for Phase 1
  try {
    const { name, status } = req.body;
    const user = await User.findByPk(req.params.id);
    if (!user) return res.status(404).json({ success: false, message: 'User not found', data: null });
    
    await user.update({ name, status });
    res.json({ success: true, message: 'User updated', data: user });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error', data: null });
  }
};

const deleteUser = async (req, res) => {
  try {
    const user = await User.findByPk(req.params.id);
    if (!user) return res.status(404).json({ success: false, message: 'User not found', data: null });
    
    await user.destroy();
    res.json({ success: true, message: 'User deleted', data: null });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error', data: null });
  }
};

const bulkImportFaculty = async (req, res) => {
  const { facultyData } = req.body;
  if (!facultyData || !Array.isArray(facultyData)) {
    return res.status(400).json({ success: false, message: 'Invalid faculty data' });
  }

  const results = {
    success: [],
    errors: []
  };

  const transaction = await sequelize.transaction();
  try {
    for (const data of facultyData) {
      try {
        const result = await processFacultyImport(data, transaction);
        results.success.push({ name: data.name, employeeCode: result.employeeCode });
      } catch (error) {
        results.errors.push({ name: data.name || 'Unknown', message: error.message });
      }
    }

    if (results.errors.length > 0 && results.success.length === 0) {
      await transaction.rollback();
      return res.status(400).json({
        success: false,
        message: 'All imports failed',
        errors: results.errors
      });
    }

    await transaction.commit();
    res.status(201).json({
      success: true,
      message: `Successfully imported ${results.success.length} faculty members. ${results.errors.length} failed.`,
      data: results
    });
  } catch (error) {
    if (transaction) await transaction.rollback();
    console.error('Bulk import faculty error:', error);
    res.status(500).json({ success: false, message: 'Server error during bulk import', error: error.message });
  }
};

const processFacultyImport = async (data, transaction) => {
  const { name, email, employeeCode, department, designation } = data;

  if (!name || !email || !employeeCode) {
    throw new Error(`Missing required fields for faculty: ${name || 'Unknown'}`);
  }

  const existingUser = await User.findOne({ where: { email }, transaction });
  if (existingUser) {
    throw new Error(`User with email ${email} already exists`);
  }

  const facultyRole = await Role.findOne({ where: { name: 'faculty' }, transaction });
  if (!facultyRole) {
    throw new Error('Faculty role not found');
  }

  const tempPassword = Math.random().toString(36).slice(-8);
  const hashedPassword = await bcrypt.hash(tempPassword, 10);

  const user = await User.create({
    name,
    email,
    password: hashedPassword,
    role_id: facultyRole.id,
    status: 'active'
  }, { transaction });

  await Faculty.create({
    user_id: user.id,
    employee_code: employeeCode,
    department: department || 'General',
    designation: designation || 'Assistant Professor'
  }, { transaction });

  return {
    employeeCode,
    email,
    password: tempPassword
  };
};

module.exports = {
  getAllUsers,
  createUser,
  getUserById,
  updateUser,
  deleteUser,
  bulkImportFaculty
};
