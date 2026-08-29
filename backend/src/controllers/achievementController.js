const Achievement = require('../models/Achievement');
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
 * Get authenticated student's achievements
 * GET /api/achievements/me
 */
exports.getMyAchievements = async (req, res) => {
  try {
    const student = await getAuthenticatedStudent(req);

    const achievements = await Achievement.find({ studentId: student._id }).sort({
      date: -1,
    });

    res.status(200).json({
      success: true,
      count: achievements.length,
      data: achievements,
    });
  } catch (error) {
    res.status(401).json({
      success: false,
      message: error.message || 'Failed to fetch achievements',
    });
  }
};

/**
 * Create achievement
 * POST /api/achievements
 */
exports.createAchievement = async (req, res) => {
  try {
    const student = await getAuthenticatedStudent(req);
    const { title, description, category, date, organization, certificateUrl } = req.body;

    const achievement = await Achievement.create({
      studentId: student._id,
      title,
      description,
      category,
      date,
      organization,
      certificateUrl,
    });

    res.status(201).json({
      success: true,
      message: 'Achievement created successfully',
      data: achievement,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message || 'Failed to create achievement',
    });
  }
};

/**
 * Update achievement
 * PUT /api/achievements/:id
 */
exports.updateAchievement = async (req, res) => {
  try {
    const student = await getAuthenticatedStudent(req);
    const { id } = req.params;

    const achievement = await Achievement.findById(id);

    if (!achievement) {
      return res.status(404).json({
        success: false,
        message: 'Achievement not found',
      });
    }

    // Verify ownership
    if (achievement.studentId.toString() !== student._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Unauthorized: Cannot update another student\'s achievement',
      });
    }

    // Update fields
    const updateFields = ['title', 'description', 'category', 'date', 'organization', 'certificateUrl'];
    updateFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        achievement[field] = req.body[field];
      }
    });

    await achievement.save();

    res.status(200).json({
      success: true,
      message: 'Achievement updated successfully',
      data: achievement,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message || 'Failed to update achievement',
    });
  }
};

/**
 * Delete achievement
 * DELETE /api/achievements/:id
 */
exports.deleteAchievement = async (req, res) => {
  try {
    const student = await getAuthenticatedStudent(req);
    const { id } = req.params;

    const achievement = await Achievement.findById(id);

    if (!achievement) {
      return res.status(404).json({
        success: false,
        message: 'Achievement not found',
      });
    }

    // Verify ownership
    if (achievement.studentId.toString() !== student._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Unauthorized: Cannot delete another student\'s achievement',
      });
    }

    await Achievement.findByIdAndDelete(id);

    res.status(200).json({
      success: true,
      message: 'Achievement deleted successfully',
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message || 'Failed to delete achievement',
    });
  }
};
