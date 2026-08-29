const ActionItem = require("../models/ActionItem");
const Coordinator = require("../models/Coordinator");

const createActionItem = async (req, res) => {
    try {
        const coordinator = await Coordinator.findOne({ user: req.user._id });
        if (!coordinator) {
            return res.status(404).json({
                message: "Coordinator not found"
            });
        }

        const {
            student,
            title,
            description,
            priority,
            dueDate,
            status,
            tags
        } = req.body;

        const newActionItem = new ActionItem({
            student,
            coordinator: coordinator._id,
            title,
            description,
            priority,
            dueDate,
            status,
            tags
        });

        await newActionItem.save();

        res.status(201).json({
            message: "Successfully saved the action item"
        });

    } catch (error) {
        console.log(error);

        res.status(500).json({
            message: error.message
        });
    }
};


const getActionItems = async (req, res) => {
    try {
        const coordinator = await Coordinator.findOne({ user: req.user._id });
        if (!coordinator) {
            return res.status(404).json({
                message: "Coordinator not found"
            });
        }

        const actionItems = await ActionItem
            .find({ coordinator: coordinator._id })
            .populate("student", "firstName lastName rollNo")
            .sort({ dueDate: 1 });

        res.status(200).json(actionItems);

    } catch (error) {
        console.log(error);

        res.status(500).json({
            message: error.message
        });
    }
};


const getActionItemById = async (req, res) => {
    try {
        const actionItem = await ActionItem.findById(req.params.id)
            .populate("student", "firstName lastName rollNo");

        if (!actionItem) {
            return res.status(404).json({
                message: "Id not found"
            });
        }

        res.status(200).json(actionItem);

    } catch (error) {
        console.log(error);

        res.status(500).json({
            message: error.message
        });
    }
};


const updateActionItemById = async (req, res) => {
    try {
        const actionItem = await ActionItem.findByIdAndUpdate(
            req.params.id,
            req.body,
            {
                new: true,
                runValidators: true
            }
        );

        if (!actionItem) {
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


const deleteActionItemById = async (req, res) => {
    try {
        const actionItem = await ActionItem.findByIdAndDelete(req.params.id);

        if (!actionItem) {
            return res.status(404).json({
                message: "Id not found"
            });
        }

        res.status(200).json({
            message: "Action item deleted successfully"
        });

    } catch (error) {
        console.log(error);

        res.status(500).json({
            message: error.message
        });
    }
};


module.exports = {
    createActionItem,
    getActionItems,
    getActionItemById,
    updateActionItemById,
    deleteActionItemById
};
