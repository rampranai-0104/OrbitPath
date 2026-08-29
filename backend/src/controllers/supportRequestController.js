const SupportRequest = require('../models/SupportRequest');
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
 * Create support request
 * POST /api/support-requests
 */
exports.createSupportRequest = async (req, res) => {
  try {
    const student = await getAuthenticatedStudent(req);
    const { category, subject, description, priority } = req.body;

    const supportRequest = await SupportRequest.create({
      studentId: student._id,
      category,
      subject,
      description,
      priority: priority || 'MEDIUM',
      status: 'OPEN',
    });

    res.status(201).json({
      success: true,
      message: 'Support request created successfully',
      data: supportRequest,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message || 'Failed to create support request',
    });
  }
};

/**
 * Get authenticated student's support requests
 * GET /api/support-requests/me
 */
exports.getMySupportRequests = async (req, res) => {
  try {
    const student = await getAuthenticatedStudent(req);

    // Optional filtering
    const filters = { studentId: student._id };
    if (req.query.status) {
      filters.status = req.query.status;
    }
    if (req.query.category) {
      filters.category = req.query.category;
    }

    const requests = await SupportRequest.find(filters).sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: requests.length,
      data: requests,
    });
  } catch (error) {
    res.status(401).json({
      success: false,
      message: error.message || 'Failed to fetch support requests',
    });
  }
};

/**
 * Get specific support request by ID
 * GET /api/support-requests/me/:id
 */
exports.getMySupportRequestById = async (req, res) => {
  try {
    const student = await getAuthenticatedStudent(req);
    const { id } = req.params;

    const request = await SupportRequest.findById(id);

    if (!request) {
      return res.status(404).json({
        success: false,
        message: 'Support request not found',
      });
    }

    // Verify ownership
    if (request.studentId.toString() !== student._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Unauthorized: Cannot access another student\'s support request',
      });
    }

    res.status(200).json({
      success: true,
      data: request,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message || 'Failed to fetch support request',
    });
  }
};
