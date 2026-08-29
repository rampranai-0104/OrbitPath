const Notification = require("../models/Notification");
const Coordinator = require("../models/Coordinator");

const getNotifications = async (req, res) => {
    try {
        const coordinator = await Coordinator.findOne({ user: req.user._id });
        if (!coordinator) {
            return res.status(404).json({
                message: "Coordinator not found"
            });
        }

        const notifications = await Notification
            .find({ coordinator: coordinator._id })
            .sort({ createdAt: -1 });

        res.status(200).json(notifications);

    } catch (error) {
        console.log(error);

        res.status(500).json({
            message: error.message
        });
    }
};


const getNotificationById = async (req, res) => {
    try {
        const notification = await Notification.findById(req.params.id);

        if (!notification) {
            return res.status(404).json({
                message: "Id not found"
            });
        }

        res.status(200).json(notification);

    } catch (error) {
        console.log(error);

        res.status(500).json({
            message: error.message
        });
    }
};


const markNotificationRead = async (req, res) => {
    try {
        const notification = await Notification.findByIdAndUpdate(
            req.params.id,
            { isRead: true, ...req.body },
            { new: true }
        );

        if (!notification) {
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


const deleteNotificationById = async (req, res) => {
    try {
        const notification = await Notification.findByIdAndDelete(req.params.id);

        if (!notification) {
            return res.status(404).json({
                message: "Id not found"
            });
        }

        res.status(200).json({
            message: "Notification deleted successfully"
        });

    } catch (error) {
        console.log(error);

        res.status(500).json({
            message: error.message
        });
    }
};


module.exports = {
    getNotifications,
    getNotificationById,
    markNotificationRead,
    deleteNotificationById
};
