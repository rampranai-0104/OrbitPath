const SupportPlan = require("../models/SupportPlan");
const Coordinator = require("../models/Coordinator");

const createSupportPlan = async (req, res) => {
    try {
        const coordinator = await Coordinator.findOne({ user: req.user._id });
        if (!coordinator) {
            return res.status(404).json({
                message: "Coordinator not found"
            });
        }

        const {
            student,
            objective,
            description,
            actions,
            priority,
            status,
            targetDate
        } = req.body;

        const newSupportPlan = new SupportPlan({
            student,
            coordinator: coordinator._id,
            objective,
            description,
            actions,
            priority,
            status,
            targetDate
        });

        await newSupportPlan.save();

        res.status(201).json({
            message: "Successfully saved the support plan"
        });

    } catch (error) {
        console.log(error);

        res.status(500).json({
            message: error.message
        });
    }
};


const getSupportPlans = async (req, res) => {
    try {
        const coordinator = await Coordinator.findOne({ user: req.user._id });
        if (!coordinator) {
            return res.status(404).json({
                message: "Coordinator not found"
            });
        }

        const filter = { coordinator: coordinator._id };
        if (req.query.studentId) {
            filter.student = req.query.studentId;
        }

        const supportPlans = await SupportPlan
            .find(filter)
            .populate("student", "firstName lastName rollNo grade riskLevel")
            .sort({ createdAt: -1 });

        res.status(200).json(supportPlans);

    } catch (error) {
        console.log(error);

        res.status(500).json({
            message: error.message
        });
    }
};


const getSupportPlanById = async (req, res) => {
    try {
        const supportPlan = await SupportPlan.findById(req.params.id)
            .populate("student", "firstName lastName rollNo grade riskLevel");

        if (!supportPlan) {
            return res.status(404).json({
                message: "Id not found"
            });
        }

        res.status(200).json(supportPlan);

    } catch (error) {
        console.log(error);

        res.status(500).json({
            message: error.message
        });
    }
};


const updateSupportPlanById = async (req, res) => {
    try {
        const supportPlan = await SupportPlan.findByIdAndUpdate(
            req.params.id,
            req.body,
            {
                new: true,
                runValidators: true
            }
        );

        if (!supportPlan) {
            return res.status(404).json({
                message: "Id not found"
            });
        }

        res.status(200).json({
            message: "Updated successfully"
        });

    } catch (error) {
        console.log(error);

        res.status(500).json({
            message: error.message
        });
    }
};


const deleteSupportPlanById = async (req, res) => {
    try {
        const supportPlan = await SupportPlan.findByIdAndDelete(req.params.id);

        if (!supportPlan) {
            return res.status(404).json({
                message: "Id not found"
            });
        }

        res.status(200).json({
            message: "Support plan deleted successfully"
        });

    } catch (error) {
        console.log(error);

        res.status(500).json({
            message: error.message
        });
    }
};


module.exports = {
    createSupportPlan,
    getSupportPlans,
    getSupportPlanById,
    updateSupportPlanById,
    deleteSupportPlanById
};
