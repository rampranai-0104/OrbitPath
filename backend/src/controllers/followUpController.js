const FollowUp = require("../models/FollowUp");
const Coordinator = require("../models/Coordinator");

const createFollowUp = async (req, res) => {
    try {
        const coordinator = await Coordinator.findOne({ user: req.user._id });
        if (!coordinator) {
            return res.status(404).json({
                message: "Coordinator not found"
            });
        }

        const {
            student,
            scheduledDate,
            notes,
            priority,
            status
        } = req.body;

        const newFollowUp = new FollowUp({
            student,
            coordinator: coordinator._id,
            scheduledDate,
            notes,
            priority,
            status
        });

        await newFollowUp.save();

        res.status(201).json({
            message: "Successfully scheduled the follow-up"
        });

    } catch (error) {
        console.log(error);

        res.status(500).json({
            message: error.message
        });
    }
};


const getFollowUps = async (req, res) => {
    try {
        const coordinator = await Coordinator.findOne({ user: req.user._id });
        if (!coordinator) {
            return res.status(404).json({
                message: "Coordinator not found"
            });
        }

        const followUps = await FollowUp
            .find({ coordinator: coordinator._id })
            .populate("student", "firstName lastName rollNo phone")
            .sort({ scheduledDate: 1 });

        res.status(200).json(followUps);

    } catch (error) {
        console.log(error);

        res.status(500).json({
            message: error.message
        });
    }
};


const getFollowUpById = async (req, res) => {
    try {
        const followUp = await FollowUp.findById(req.params.id)
            .populate("student", "firstName lastName rollNo phone");

        if (!followUp) {
            return res.status(404).json({
                message: "Id not found"
            });
        }

        res.status(200).json(followUp);

    } catch (error) {
        console.log(error);

        res.status(500).json({
            message: error.message
        });
    }
};


const updateFollowUpById = async (req, res) => {
    try {
        const followUp = await FollowUp.findByIdAndUpdate(
            req.params.id,
            req.body,
            {
                new: true,
                runValidators: true
            }
        );

        if (!followUp) {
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


const deleteFollowUpById = async (req, res) => {
    try {
        const followUp = await FollowUp.findByIdAndDelete(req.params.id);

        if (!followUp) {
            return res.status(404).json({
                message: "Id not found"
            });
        }

        res.status(200).json({
            message: "Follow-up deleted successfully"
        });

    } catch (error) {
        console.log(error);

        res.status(500).json({
            message: error.message
        });
    }
};


module.exports = {
    createFollowUp,
    getFollowUps,
    getFollowUpById,
    updateFollowUpById,
    deleteFollowUpById
};
