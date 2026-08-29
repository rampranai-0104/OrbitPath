const AcademicRecord = require('../models/AcademicRecord');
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
 * Get authenticated student's academic records
 * GET /api/academics/me
 */
exports.getMyAcademicRecords = async (req, res) => {
  try {
    const student = await getAuthenticatedStudent(req);

    const records = await AcademicRecord.find({ studentId: student._id }).sort({
      academicYear: -1,
    });

    res.status(200).json({
      success: true,
      count: records.length,
      data: records,
    });
  } catch (error) {
    res.status(401).json({
      success: false,
      message: error.message || 'Failed to fetch academic records',
    });
  }
};

/**
 * Get specific academic record by ID
 * GET /api/academics/me/:id
 * Ensures student can only access their own record
 */
exports.getMyAcademicRecordById = async (req, res) => {
  try {
    const student = await getAuthenticatedStudent(req);
    const { id } = req.params;

    const record = await AcademicRecord.findById(id);

    if (!record) {
      return res.status(404).json({
        success: false,
        message: 'Academic record not found',
      });
    }

    // Verify ownership
    if (record.studentId.toString() !== student._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Unauthorized: Cannot access another student\'s record',
      });
    }

    res.status(200).json({
      success: true,
      data: record,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message || 'Failed to fetch academic record',
    });
  }
};

/**
 * Create academic record (student self-submission)
 * POST /api/academics
 */
exports.createAcademicRecord = async (req, res) => {
  try {
    const student = await getAuthenticatedStudent(req);
    const { academicYear, className, institution, subjects, percentage, attendance, remarks } =
      req.body;

    // Create record with authenticated student ID
    const record = await AcademicRecord.create({
      studentId: student._id,
      academicYear,
      className,
      institution,
      subjects,
      percentage,
      attendance,
      remarks,
      recordedBy: req.user.id, // Timestamp who recorded it
    });

    res.status(201).json({
      success: true,
      message: 'Academic record created successfully',
      data: record,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message || 'Failed to create academic record',
    });
  }
};

/**
 * Update academic record
 * PUT /api/academics/:id
 * Ensures student can only update their own record
 */
exports.updateAcademicRecord = async (req, res) => {
  try {
    const student = await getAuthenticatedStudent(req);
    const { id } = req.params;

    const record = await AcademicRecord.findById(id);

    if (!record) {
      return res.status(404).json({
        success: false,
        message: 'Academic record not found',
      });
    }

    // Verify ownership
    if (record.studentId.toString() !== student._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Unauthorized: Cannot update another student\'s record',
      });
    }

    // Update fields
    const updateFields = [
      'academicYear',
      'className',
      'institution',
      'subjects',
      'percentage',
      'attendance',
      'remarks',
    ];
    updateFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        record[field] = req.body[field];
      }
    });

    await record.save();

    res.status(200).json({
      success: true,
      message: 'Academic record updated successfully',
      data: record,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message || 'Failed to update academic record',
    });
  }
};
