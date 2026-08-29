const Skill = require('../models/Skill');
const StudentSkill = require('../models/StudentSkill');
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
 * Get all available skills
 * GET /api/skills
 */
exports.getAvailableSkills = async (req, res) => {
  try {
    const skills = await Skill.find({ isActive: true }).sort({ category: 1, name: 1 });

    res.status(200).json({
      success: true,
      count: skills.length,
      data: skills,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message || 'Failed to fetch skills',
    });
  }
};

/**
 * Get authenticated student's skills
 * GET /api/skills/me
 */
exports.getMySkills = async (req, res) => {
  try {
    const student = await getAuthenticatedStudent(req);

    const studentSkills = await StudentSkill.find({ studentId: student._id })
      .populate('skillId', 'name category description')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: studentSkills.length,
      data: studentSkills,
    });
  } catch (error) {
    res.status(401).json({
      success: false,
      message: error.message || 'Failed to fetch student skills',
    });
  }
};

/**
 * Add skill to student's profile
 * POST /api/skills/me
 */
exports.addMySkill = async (req, res) => {
  try {
    const student = await getAuthenticatedStudent(req);
    const { skillId, level, score, evidence } = req.body;

    // Verify skill exists
    const skill = await Skill.findById(skillId);
    if (!skill) {
      return res.status(404).json({
        success: false,
        message: 'Skill not found',
      });
    }

    // Check if student already has this skill
    const existingSkill = await StudentSkill.findOne({
      studentId: student._id,
      skillId,
    });
    if (existingSkill) {
      return res.status(409).json({
        success: false,
        message: 'Student already has this skill',
      });
    }

    // Create student skill
    const studentSkill = await StudentSkill.create({
      studentId: student._id,
      skillId,
      level: level || 'BEGINNER',
      score,
      evidence,
      lastAssessedAt: new Date(),
    });

    // Populate skill details
    await studentSkill.populate('skillId', 'name category description');

    res.status(201).json({
      success: true,
      message: 'Skill added successfully',
      data: studentSkill,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message || 'Failed to add skill',
    });
  }
};

/**
 * Update student's skill
 * PUT /api/skills/me/:id
 * id is StudentSkill ID
 */
exports.updateMySkill = async (req, res) => {
  try {
    const student = await getAuthenticatedStudent(req);
    const { id } = req.params;

    const studentSkill = await StudentSkill.findById(id);

    if (!studentSkill) {
      return res.status(404).json({
        success: false,
        message: 'Student skill not found',
      });
    }

    // Verify ownership
    if (studentSkill.studentId.toString() !== student._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Unauthorized: Cannot update another student\'s skill',
      });
    }

    // Update fields
    const { level, score, evidence } = req.body;
    if (level !== undefined) studentSkill.level = level;
    if (score !== undefined) studentSkill.score = score;
    if (evidence !== undefined) studentSkill.evidence = evidence;
    studentSkill.lastAssessedAt = new Date();

    await studentSkill.save();
    await studentSkill.populate('skillId', 'name category description');

    res.status(200).json({
      success: true,
      message: 'Skill updated successfully',
      data: studentSkill,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message || 'Failed to update skill',
    });
  }
};

/**
 * Remove skill from student's profile
 * DELETE /api/skills/me/:id
 * id is StudentSkill ID
 */
exports.removeMySkill = async (req, res) => {
  try {
    const student = await getAuthenticatedStudent(req);
    const { id } = req.params;

    const studentSkill = await StudentSkill.findById(id);

    if (!studentSkill) {
      return res.status(404).json({
        success: false,
        message: 'Student skill not found',
      });
    }

    // Verify ownership
    if (studentSkill.studentId.toString() !== student._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Unauthorized: Cannot delete another student\'s skill',
      });
    }

    await StudentSkill.findByIdAndDelete(id);

    res.status(200).json({
      success: true,
      message: 'Skill removed successfully',
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message || 'Failed to remove skill',
    });
  }
};
