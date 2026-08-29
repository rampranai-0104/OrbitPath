const SupportRequest = require("../models/SupportRequest");
const Student = require("../models/Student");

const createSupportRequest = async (req, res) => {
    try {
        const userId = req.user._id || req.user.id;
        const student = await Student.findOne({
            $or: [{ user: userId }, { userId: userId }]
        });

        if (!student) {
            return res.status(404).json({
                message: "Student not found"
            });
        }

        const {
            category,
            subject,
            description,
            priority
        } = req.body;

        const newRequest = new SupportRequest({
            student: student._id,
            category,
            subject,
            description,
            priority
        });

        await newRequest.save();

        res.status(201).json({
            message: "Successfully saved the support request"
        });

    } catch (error) {
        console.log(error);

        res.status(500).json({
            message: error.message
        });
    }
};


const getMySupportRequests = async (req, res) => {
    try {
        const userId = req.user._id || req.user.id;
        const student = await Student.findOne({
            $or: [{ user: userId }, { userId: userId }]
        });

        if (!student) {
            return res.status(404).json({
                message: "Student not found"
            });
        }

        const filter = { student: student._id };
        if (req.query.status) {
            filter.status = req.query.status.toUpperCase();
        }

        const requests = await SupportRequest
            .find(filter)
            .sort({ createdAt: -1 });

        res.status(200).json(requests);

    } catch (error) {
        console.log(error);

        res.status(500).json({
            message: error.message
        });
    }
};


const getMySupportRequestById = async (req, res) => {
    try {
        const request = await SupportRequest.findById(req.params.id);

        if (!request) {
            return res.status(404).json({
                message: "Id not found"
            });
        }

        res.status(200).json(request);

    } catch (error) {
        console.log(error);

        res.status(500).json({
            message: error.message
        });
    }
};


module.exports = {
    createSupportRequest,
    getMySupportRequests,
    getMySupportRequestById
};
