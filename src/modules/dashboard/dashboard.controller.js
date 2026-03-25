const User = require('../users/user.model');
const Student = require('../users/student.model');
const Faculty = require('../users/faculty.model');
const Course = require('../admissions/models/course.model');
const Fine = require('../library/models/fine.model');

const getDashboardStats = async (req, res) => {
  try {
    const totalStudents = await Student.count();
    const totalFaculty = await Faculty.count();
    const totalCourses = await Course.count();
    const activeUsers = await User.count({ where: { status: 'active' } });
    
    // Revenue from library fines as a proxy
    const totalRevenue = await Fine.sum('amount', { where: { status: 'paid' } }) || 0;

    res.json({
      success: true,
      message: 'Dashboard stats retrieved',
      data: {
        totalStudents,
        totalFaculty,
        totalCourses,
        totalRevenue,
        activeUsers
      }
    });
  } catch (error) {
    console.error('Get dashboard stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error retrieving dashboard stats',
      data: null
    });
  }
};

module.exports = {
  getDashboardStats
};
