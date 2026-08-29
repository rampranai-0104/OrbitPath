const Alert = require("../models/Alert");
const Coordinator = require("../models/Coordinator");

const getAlerts = async (req, res) => {
    try {
        const coordinator = await Coordinator.findOne({ user: req.user._id });
        if (!coordinator) {
            return res.status(404).json({
                message: "Coordinator not found"
            });
        }

        const alerts = await Alert
            .find({ coordinator: coordinator._id })
            .populate("student", "firstName lastName rollNo riskLevel")
            .sort({ createdAt: -1 });

        res.status(200).json(alerts);

    } catch (error) {
        console.log(error);

        res.status(500).json({
            message: error.message
        });
    }
};


const getAlertById = async (req, res) => {
    try {
        const alert = await Alert.findById(req.params.id)
            .populate("student", "firstName lastName rollNo riskLevel");

        if (!alert) {
            return res.status(404).json({
                message: "Id not found"
            });
        }

        res.status(200).json(alert);

    } catch (error) {
        console.log(error);

        res.status(500).json({
            message: error.message
        });
    }
};


const markAlertRead = async (req, res) => {
    try {
        const alert = await Alert.findByIdAndUpdate(
            req.params.id,
            { isRead: true, ...req.body },
            { new: true }
        );

        if (!alert) {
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


const deleteAlertById = async (req, res) => {
    try {
        const alert = await Alert.findByIdAndDelete(req.params.id);

        if (!alert) {
            return res.status(404).json({
                message: "Id not found"
            });
        }

        res.status(200).json({
            message: "Alert deleted successfully"
        });

    } catch (error) {
        console.log(error);

        res.status(500).json({
            message: error.message
        });
    }
};


module.exports = {
    getAlerts,
    getAlertById,
    markAlertRead,
    deleteAlertById
};
