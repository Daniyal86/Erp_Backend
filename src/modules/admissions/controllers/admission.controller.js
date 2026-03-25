const { Op } = require('sequelize');
const bcrypt = require('bcryptjs');
const AdmissionApplication = require('../models/application.model');
const Course = require('../models/course.model');
const User = require('../../users/user.model');
const Student = require('../../users/student.model');
const Role = require('../../roles/role.model');
const sequelize = require('../../../config/database');

const AdmissionController = {
  // GET /api/admissions/applications
  getAllApplications: async (req, res) => {
    try {
      const { page = 1, limit = 10, status, search, course_id } = req.query;
      const offset = (page - 1) * limit;

      const where = {};
      if (status && status !== 'all') {
        where.status = status.toUpperCase();
      }
      if (course_id && course_id !== 'all') {
        where.course_id = course_id;
      }
      if (search) {
        where[Op.or] = [
          { full_name: { [Op.like]: `%${search}%` } },
          { email: { [Op.like]: `%${search}%` } }
        ];
      }

      const { count, rows } = await AdmissionApplication.findAndCountAll({
        where,
        limit: parseInt(limit),
        offset: parseInt(offset),
        include: [{ model: Course, as: 'course', attributes: ['name', 'department'] }],
        order: [['created_at', 'DESC']]
      });

      res.json({
        success: true,
        message: 'Applications fetched successfully',
        data: {
          applications: rows,
          total: count,
          currentPage: parseInt(page),
          totalPages: Math.ceil(count / limit)
        }
      });
    } catch (error) {
      res.status(500).json({ success: false, message: error.message });
    }
  },

  // GET /api/admissions/applications/:id
  getApplicationById: async (req, res) => {
    try {
      const application = await AdmissionApplication.findByPk(req.params.id, {
        include: [{ model: Course, as: 'course' }]
      });

      if (!application) {
        return res.status(404).json({ success: false, message: 'Application not found' });
      }

      res.json({
        success: true,
        message: 'Application details fetched successfully',
        data: application
      });
    } catch (error) {
      res.status(500).json({ success: false, message: error.message });
    }
  },

  // PATCH /api/admissions/applications/:id/approve
  approveApplication: async (req, res) => {
    const transaction = await sequelize.transaction();
    try {
      const application = await AdmissionApplication.findByPk(req.params.id, {
        include: [{ model: Course, as: 'course' }]
      });

      if (!application) {
        await transaction.rollback();
        return res.status(404).json({ success: false, message: 'Application not found' });
      }

      if (application.status === 'APPROVED') {
        await transaction.rollback();
        return res.status(400).json({ success: false, message: 'Application is already approved' });
      }

      // 1. Get Student Role
      const studentRole = await Role.findOne({ where: { name: 'student' } });
      if (!studentRole) {
        throw new Error('Student role not found in system');
      }

      // 2. Generate Student Code (STU1001, STU1002...)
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
      const studentCode = `STU${nextNumber}`;

      // 3. Generate Random Password
      const tempPassword = Math.random().toString(36).slice(-8);
      const hashedPassword = await bcrypt.hash(tempPassword, 10);

      // 4. Create User Account
      const user = await User.create({
        name: application.full_name,
        email: application.email,
        password: hashedPassword,
        role_id: studentRole.id,
        status: 'active'
      }, { transaction });

      // 5. Create Student Profile
      await Student.create({
        user_id: user.id,
        student_code: studentCode,
        program: application.course?.name || 'General',
        semester: 1, // Default starting semester
        admission_year: new Date().getFullYear()
      }, { transaction });

      // 6. Update Application Status
      await application.update({ status: 'APPROVED' }, { transaction });

      await transaction.commit();

      res.json({
        success: true,
        message: 'Application approved and student account created.',
        data: {
          application,
          credentials: {
            username: studentCode,
            email: application.email,
            password: tempPassword // Send temp password to admin once
          }
        }
      });
    } catch (error) {
      if (transaction) await transaction.rollback();
      console.error('Approval Error:', error.message, error.stack);
      res.status(500).json({ success: false, message: `Internal Server Error: ${error.message}` });
    }
  },

  // PATCH /api/admissions/applications/:id/reject
  rejectApplication: async (req, res) => {
    try {
      const { remarks } = req.body;
      const application = await AdmissionApplication.findByPk(req.params.id);
      if (!application) {
        return res.status(404).json({ success: false, message: 'Application not found' });
      }

      await application.update({ 
        status: 'REJECTED',
        remarks: remarks || application.remarks 
      });

      res.json({
        success: true,
        message: 'Application rejected successfully',
        data: application
      });
    } catch (error) {
      res.status(500).json({ success: false, message: error.message });
    }
  },

  // GET /api/admissions/courses (utility for filters)
  getCourses: async (req, res) => {
    try {
      const courses = await Course.findAll({
        attributes: ['id', 'name', 'department', 'code']
      });
      res.json({
        success: true,
        data: courses
      });
    } catch (error) {
      res.status(500).json({ success: false, message: error.message });
    }
  }
};

module.exports = AdmissionController;
