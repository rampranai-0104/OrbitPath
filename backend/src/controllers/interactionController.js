const Interaction = require("../models/Interaction");
const Coordinator = require("../models/Coordinator");

const createInteraction = async (req, res) => {
    try {
        const coordinator = await Coordinator.findOne({ user: req.user._id });
        if (!coordinator) {
            return res.status(404).json({
                message: "Coordinator not found"
            });
        }

        const {
            student,
            type,
            date,
            notes,
            outcome,
            tags
        } = req.body;

        const newInteraction = new Interaction({
            student,
            coordinator: coordinator._id,
            type,
            date,
            notes,
            outcome,
            tags
        });

        await newInteraction.save();

        res.status(201).json({
            message: "Successfully saved the interaction"
        });

    } catch (error) {
        console.log(error);

        res.status(500).json({
            message: error.message
        });
    }
};


const getInteractions = async (req, res) => {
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

        const interactions = await Interaction
            .find(filter)
            .populate("student", "firstName lastName rollNo grade")
            .sort({ date: -1 });

        res.status(200).json(interactions);

    } catch (error) {
        console.log(error);

        res.status(500).json({
            message: error.message
        });
    }
};


const getInteractionById = async (req, res) => {
    try {
        const interaction = await Interaction.findById(req.params.id)
            .populate("student", "firstName lastName rollNo grade");

        if (!interaction) {
            return res.status(404).json({
                message: "Id not found"
            });
        }

        res.status(200).json(interaction);

    } catch (error) {
        console.log(error);

        res.status(500).json({
            message: error.message
        });
    }
};


const updateInteractionById = async (req, res) => {
    try {
        const interaction = await Interaction.findByIdAndUpdate(
            req.params.id,
            req.body,
            {
                new: true,
                runValidators: true
            }
        );

        if (!interaction) {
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


const deleteInteractionById = async (req, res) => {
    try {
        const interaction = await Interaction.findByIdAndDelete(req.params.id);

        if (!interaction) {
            return res.status(404).json({
                message: "Id not found"
            });
        }

        res.status(200).json({
            message: "Interaction deleted successfully"
        });

    } catch (error) {
        console.log(error);

        res.status(500).json({
            message: error.message
        });
    }
};


module.exports = {
    createInteraction,
    getInteractions,
    getInteractionById,
    updateInteractionById,
    deleteInteractionById
};
