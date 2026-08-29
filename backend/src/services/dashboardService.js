const Coordinator = require('../models/Coordinator');
const Student = require('../models/Student');
const Interaction = require('../models/Interaction');
const SupportPlan = require('../models/SupportPlan');
const FollowUp = require('../models/FollowUp');
const Alert = require('../models/Alert');
const ActionItem = require('../models/ActionItem');

const getCoordinatorDashboardStats = async (coordinatorUserId) => {
    const coordinator = await Coordinator.findOne({ user: coordinatorUserId });
    if (!coordinator) {
        throw new Error('Coordinator profile not found');
    }

    const assignedStudents = await Student.find({ assignedCoordinator: coordinator._id });
    const studentIds = assignedStudents.map(s => s._id);

    const totalStudents = assignedStudents.length;
    const criticalRiskCount = assignedStudents.filter(s => s.riskLevel === 'CRITICAL').length;
    const highRiskCount = assignedStudents.filter(s => s.riskLevel === 'HIGH').length;
    const mediumRiskCount = assignedStudents.filter(s => s.riskLevel === 'MEDIUM').length;
    const lowRiskCount = assignedStudents.filter(s => s.riskLevel === 'LOW').length;

    const pendingFollowUpsCount = await FollowUp.countDocuments({
        coordinator: coordinator._id,
        status: 'PENDING'
    });

    const activeSupportPlansCount = await SupportPlan.countDocuments({
        coordinator: coordinator._id,
        status: { $in: ['PLANNED', 'IN_PROGRESS'] }
    });

    const openActionItemsCount = await ActionItem.countDocuments({
        coordinator: coordinator._id,
        status: { $ne: 'COMPLETED' }
    });

    const unreadAlertsCount = await Alert.countDocuments({
        coordinator: coordinator._id,
        isRead: false
    });

    const recentInteractions = await Interaction.find({ coordinator: coordinator._id })
        .sort({ date: -1 })
        .limit(5)
        .populate('student', 'firstName lastName rollNo grade');

    const upcomingFollowUps = await FollowUp.find({
        coordinator: coordinator._id,
        status: 'PENDING'
    })
        .sort({ scheduledDate: 1 })
        .limit(5)
        .populate('student', 'firstName lastName rollNo');

    return {
        totalStudents,
        riskDistribution: {
            critical: criticalRiskCount,
            high: highRiskCount,
            medium: mediumRiskCount,
            low: lowRiskCount
        },
        pendingFollowUpsCount,
        activeSupportPlansCount,
        openActionItemsCount,
        unreadAlertsCount,
        recentInteractions,
        upcomingFollowUps
    };
};

module.exports = {
    getCoordinatorDashboardStats
};
