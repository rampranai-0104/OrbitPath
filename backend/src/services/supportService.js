const SupportPlan = require('../models/SupportPlan');
const FollowUp = require('../models/FollowUp');
const ActionItem = require('../models/ActionItem');

const createSupportPlanWithActions = async (planData, actionsList = []) => {
    const plan = await SupportPlan.create({
        ...planData,
        actions: actionsList
    });
    return plan;
};

const createFollowUpSchedule = async (followUpData) => {
    return await FollowUp.create(followUpData);
};

const createActionItemForStudent = async (actionData) => {
    return await ActionItem.create(actionData);
};

module.exports = {
    createSupportPlanWithActions,
    createFollowUpSchedule,
    createActionItemForStudent
};
