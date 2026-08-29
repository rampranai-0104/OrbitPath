const Student = require('../models/Student');
const StudentProgress = require('../models/StudentProgress');

/**
 * Helper function to get authenticated student
 * TODO: Once authMiddleware is implemented, req.user will contain authenticated user info
 * This function will resolve the student from the authenticated user ID
 */
const getAuthenticatedStudent = async (req) => {
  // TEMPORARY: This assumes req.user.id is set by authMiddleware
  // Once implemented, this will verify user authentication
  if (!req.user || !req.user.id) {
    throw new Error('Unauthorized: No authenticated user');
  }

  const student = await Student.findOne({ userId: req.user.id });
  if (!student) {
    throw new Error('Student profile not found for authenticated user');
  }

  return student;
};

/**
 * Get authenticated student's profile
 * GET /api/students/me
 */
exports.getMyProfile = async (req, res) => {
  try {
    const student = await getAuthenticatedStudent(req);
    res.status(200).json({
      success: true,
      data: student,
    });
  } catch (error) {
    res.status(401).json({
      success: false,
      message: error.message || 'Failed to fetch student profile',
    });
  }
};

/**
 * Update authenticated student's profile
 * PUT /api/students/me
 */
exports.updateMyProfile = async (req, res) => {
  try {
    const student = await getAuthenticatedStudent(req);

    // Update allowed fields
    const allowedFields = [
      'dateOfBirth',
      'gender',
      'phone',
      'address',
      'state',
      'learningCenter',
      'programme',
      'educationLevel',
      'currentClass',
      'institution',
      'interests',
      'strengths',
      'challenges',
      'aspirations',
      'profileCompletion',
    ];

    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        student[field] = req.body[field];
      }
    });

    // Update profile completion percentage
    const completionFields = [
      'dateOfBirth',
      'gender',
      'phone',
      'address',
      'state',
      'learningCenter',
      'educationLevel',
      'currentClass',
      'institution',
    ];
    const filledFields = completionFields.filter((field) => student[field]);
    student.profileCompletion = Math.round((filledFields.length / completionFields.length) * 100);

    await student.save();

    res.status(200).json({
      success: true,
      message: 'Profile updated successfully',
      data: student,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message || 'Failed to update profile',
    });
  }
};

/**
 * Get authenticated student's full data (profile + progress)
 * GET /api/students/me/data
 */
exports.getMyStudentData = async (req, res) => {
  try {
    const student = await getAuthenticatedStudent(req);

    // Fetch student progress
    let progress = await StudentProgress.findOne({ studentId: student._id });
    if (!progress) {
      // Create initial progress record if doesn't exist
      progress = await StudentProgress.create({ studentId: student._id });
    }

    res.status(200).json({
      success: true,
      data: {
        profile: student,
        progress: progress,
      },
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message || 'Failed to fetch student data',
    });
  }
};
