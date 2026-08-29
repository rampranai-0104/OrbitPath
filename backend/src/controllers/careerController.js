const CareerGoal = require('../models/CareerGoal');
const Student = require('../models/Student');

/**
 * Helper function to get authenticated student
 * TODO: Once authMiddleware is implemented, req.user will contain authenticated user info
 */
const getAuthenticatedStudent = async (req) => {
  if (!req.user || !req.user.id) {
    throw new Error('Unauthorized: No authenticated user');
  }

  const student = await Student.findOne({ userId: req.user.id });
  if (!student) {
    throw new Error('Student profile not found');
  }

  return student;
};

/**
 * Get authenticated student's career goals
 * GET /api/career-goals/me
 */
exports.getMyCareerGoals = async (req, res) => {
  try {
    const student = await getAuthenticatedStudent(req);

    const goals = await CareerGoal.find({ studentId: student._id })
      .populate('requiredSkills', 'name category')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: goals.length,
      data: goals,
    });
  } catch (error) {
    res.status(401).json({
      success: false,
      message: error.message || 'Failed to fetch career goals',
    });
  }
};

/**
 * Create career goal
 * POST /api/career-goals
 */
exports.createCareerGoal = async (req, res) => {
  try {
    const student = await getAuthenticatedStudent(req);
    const {
      targetCareer,
      targetField,
      targetDegree,
      targetCollege,
      graduationYear,
      motivation,
      requiredSkills,
    } = req.body;

    const goal = await CareerGoal.create({
      studentId: student._id,
      targetCareer,
      targetField,
      targetDegree,
      targetCollege,
      graduationYear,
      motivation,
      requiredSkills: requiredSkills || [],
      status: 'PLANNING',
    });

    await goal.populate('requiredSkills', 'name category');

    res.status(201).json({
      success: true,
      message: 'Career goal created successfully',
      data: goal,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message || 'Failed to create career goal',
    });
  }
};

/**
 * Update career goal
 * PUT /api/career-goals/:id
 */
exports.updateCareerGoal = async (req, res) => {
  try {
    const student = await getAuthenticatedStudent(req);
    const { id } = req.params;

    const goal = await CareerGoal.findById(id);

    if (!goal) {
      return res.status(404).json({
        success: false,
        message: 'Career goal not found',
      });
    }

    // Verify ownership
    if (goal.studentId.toString() !== student._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Unauthorized: Cannot update another student\'s career goal',
      });
    }

    // Update fields
    const updateFields = [
      'targetCareer',
      'targetField',
      'targetDegree',
      'targetCollege',
      'graduationYear',
      'motivation',
      'requiredSkills',
      'status',
    ];
    updateFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        goal[field] = req.body[field];
      }
    });

    await goal.save();
    await goal.populate('requiredSkills', 'name category');

    res.status(200).json({
      success: true,
      message: 'Career goal updated successfully',
      data: goal,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message || 'Failed to update career goal',
    });
  }
};

/**
 * Delete career goal
 * DELETE /api/career-goals/:id
 */
exports.deleteCareerGoal = async (req, res) => {
  try {
    const student = await getAuthenticatedStudent(req);
    const { id } = req.params;

    const goal = await CareerGoal.findById(id);

    if (!goal) {
      return res.status(404).json({
        success: false,
        message: 'Career goal not found',
      });
    }

    // Verify ownership
    if (goal.studentId.toString() !== student._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Unauthorized: Cannot delete another student\'s career goal',
      });
    }

    await CareerGoal.findByIdAndDelete(id);

    res.status(200).json({
      success: true,
      message: 'Career goal deleted successfully',
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message || 'Failed to delete career goal',
    });
  }
};
