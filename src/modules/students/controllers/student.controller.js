const { Op } = require('sequelize');
const Student = require('../../users/student.model');
const User = require('../../users/user.model');
const Role = require('../../roles/role.model');
const Enrollment = require('../models/enrollment.model');
const Guardian = require('../models/guardian.model');
const AdmissionApplication = require('../../admissions/models/application.model');
const sequelize = require('../../../config/database');
const bcrypt = require('bcryptjs');

const getStudents = async (req, res) => {
  try {
    const { page = 1, limit = 10, search, program, semester } = req.query;
    const offset = (page - 1) * limit;

    const where = {};

    if (program) {
      where.program = { [Op.like]: `%${program}%` };
    }
    if (semester) {
      where.semester = semester;
    }
    if (search) {
      where[Op.or] = [
        { student_code: { [Op.like]: `%${search}%` } },
        { '$user.name$': { [Op.like]: `%${search}%` } },
        { '$user.email$': { [Op.like]: `%${search}%` } }
      ];
    }
    
    const { count, rows } = await Student.findAndCountAll({
      where,
      limit: parseInt(limit),
      offset: parseInt(offset),
      include: [
        { 
          model: User, 
          as: 'user',
          attributes: ['id', 'name', 'email', 'status'] 
        }
      ],
      order: [['id', 'DESC']],
      subQuery: false
    });

    res.json({
      success: true,
      message: 'Students retrieved successfully',
      data: rows,
      total: count,
      currentPage: parseInt(page),
      totalPages: Math.ceil(count / limit)
    });
  } catch (error) {
    console.error('Fetch students error:', error);
    res.status(500).json({ success: false, message: 'Server error', data: null });
  }
};

const getStudentById = async (req, res) => {
  try {
    const student = await Student.findByPk(req.params.id, {
      include: [{ model: User, as: 'user', attributes: ['id', 'name', 'email', 'status'] }]
    });
    if (!student) {
      return res.status(404).json({ success: false, message: 'Student not found' });
    }
    res.json({ success: true, data: student });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const deleteStudent = async (req, res) => {
  const transaction = await sequelize.transaction();
  try {
    const student = await Student.findByPk(req.params.id);
    if (!student) {
      await transaction.rollback();
      return res.status(404).json({ success: false, message: 'Student not found' });
    }

    await User.destroy({ where: { id: student.user_id } }, { transaction });
    await student.destroy({ transaction });

    await transaction.commit();
    res.json({ success: true, message: 'Student and associated user deleted successfully' });
  } catch (error) {
    if (transaction) await transaction.rollback();
    res.status(500).json({ success: false, message: error.message });
  }
};

const enrollStudent = async (req, res) => {
  const transaction = await sequelize.transaction();
  try {
    const result = await processEnrollment(req.body, transaction);
    await transaction.commit();

    res.status(201).json({
      success: true,
      message: 'Student enrolled successfully',
      data: result
    });

  } catch (error) {
    if (transaction) await transaction.rollback();
    console.error('Enrollment error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

const bulkEnrollStudents = async (req, res) => {
  const { students } = req.body;
  if (!students || !Array.isArray(students)) {
    return res.status(400).json({ success: false, message: 'Invalid students data' });
  }

  const results = {
    success: [],
    errors: []
  };

  const transaction = await sequelize.transaction();
  try {
    for (const studentData of students) {
      try {
        const result = await processEnrollment(studentData, transaction);
        results.success.push({ name: studentData.name, studentCode: result.studentCode });
      } catch (error) {
        results.errors.push({ name: studentData.name, message: error.message });
      }
    }

    if (results.errors.length > 0 && results.success.length === 0) {
      await transaction.rollback();
      return res.status(400).json({
        success: false,
        message: 'All enrollments failed',
        errors: results.errors
      });
    }

    await transaction.commit();
    res.status(201).json({
      success: true,
      message: `Successfully enrolled ${results.success.length} students. ${results.errors.length} failed.`,
      data: results
    });
  } catch (error) {
    if (transaction) await transaction.rollback();
    res.status(500).json({ success: false, message: 'Server error during bulk enrollment', error: error.message });
  }
};

const processEnrollment = async (data, transaction) => {
  const {
    name, email, phone, program, semester, academicYear,
    fatherName, motherName, guardianPhone, occupation, income,
    address, dob, gender, applicationId, studentCode: providedStudentCode
  } = data;

  if (!name || (!email && !providedStudentCode) || !program || !semester || !academicYear) {
    throw new Error(`Missing required fields for student: ${name || providedStudentCode || 'Unknown'}`);
  }

  // Use provided email or generate one from student code if missing
  const studentEmail = email || `${providedStudentCode || name.toLowerCase().replace(/\s+/g, '.')}${Math.floor(Math.random() * 1000)}@college.edu`;

  const existingUser = await User.findOne({ where: { email: studentEmail }, transaction });
  if (existingUser) {
    throw new Error(`User with email ${studentEmail} already exists`);
  }

  const studentRole = await Role.findOne({ where: { name: 'student' }, transaction });
  if (!studentRole) {
    throw new Error('Student role not found');
  }

  const tempPassword = Math.random().toString(36).slice(-8);
  const hashedPassword = await bcrypt.hash(tempPassword, 10);

  let studentCode = providedStudentCode;
  if (!studentCode) {
    const lastStudent = await Student.findOne({
      order: [['student_code', 'DESC']],
      transaction
    });

    let nextNumber = 1001;
    if (lastStudent && lastStudent.student_code.startsWith('STU')) {
      const lastNumber = parseInt(lastStudent.student_code.replace('STU', ''));
      if (!isNaN(lastNumber)) {
        nextNumber = lastNumber + 1;
      }
    }
    studentCode = `STU${nextNumber}`;
  }

  const user = await User.create({
    name,
    email: studentEmail,
    password: hashedPassword,
    role_id: studentRole.id,
    status: 'active'
  }, { transaction });

  const student = await Student.create({
    user_id: user.id,
    student_code: studentCode,
    program,
    semester: typeof semester === 'string' ? parseInt(semester.replace(/\D/g, '')) : semester,
    admission_year: new Date().getFullYear()
  }, { transaction });

  await Enrollment.create({
    student_id: student.id,
    program,
    semester: typeof semester === 'string' ? parseInt(semester.replace(/\D/g, '')) : semester,
    academic_year: academicYear,
    admission_date: new Date()
  }, { transaction });

  await Guardian.create({
    student_id: student.id,
    father_name: fatherName || 'N/A',
    mother_name: motherName || 'N/A',
    phone: guardianPhone || phone,
    occupation,
    income
  }, { transaction });

  if (applicationId) {
    await AdmissionApplication.update(
      { status: 'APPROVED' },
      { where: { id: applicationId }, transaction }
    );
  }

  return {
    studentCode,
    email,
    password: tempPassword
  };
};

module.exports = {
  getStudents,
  getStudentById,
  deleteStudent,
  enrollStudent,
  bulkEnrollStudents
};
