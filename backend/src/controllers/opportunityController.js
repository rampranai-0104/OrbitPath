const Opportunity = require("../models/Opportunity");
const Coordinator = require("../models/Coordinator");

const createOpportunity = async (req, res) => {
    try {
        const coordinator = await Coordinator.findOne({ user: req.user._id });
        if (!coordinator) {
            return res.status(404).json({
                message: "Coordinator not found"
            });
        }

        const {
            title,
            description,
            type,
            provider,
            deadline,
            eligibilityCriteria,
            link,
            associatedStudents
        } = req.body;

        const newOpportunity = new Opportunity({
            title,
            description,
            type,
            provider,
            deadline,
            eligibilityCriteria,
            link,
            associatedStudents,
            createdBy: coordinator._id
        });

        await newOpportunity.save();

        res.status(201).json({
            message: "Successfully saved the opportunity"
        });

    } catch (error) {
        console.log(error);

        res.status(500).json({
            message: error.message
        });
    }
};


const getOpportunities = async (req, res) => {
    try {
        const coordinator = await Coordinator.findOne({ user: req.user._id });
        if (!coordinator) {
            return res.status(404).json({
                message: "Coordinator not found"
            });
        }

        const opportunities = await Opportunity
            .find({ createdBy: coordinator._id })
            .populate("associatedStudents", "firstName lastName rollNo")
            .sort({ deadline: 1 });

        res.status(200).json(opportunities);

    } catch (error) {
        console.log(error);

        res.status(500).json({
            message: error.message
        });
    }
};


const getOpportunityById = async (req, res) => {
    try {
        const opportunity = await Opportunity.findById(req.params.id)
            .populate("associatedStudents", "firstName lastName rollNo");

        if (!opportunity) {
            return res.status(404).json({
                message: "Id not found"
            });
        }

        res.status(200).json(opportunity);

    } catch (error) {
        console.log(error);

        res.status(500).json({
            message: error.message
        });
    }
};


const updateOpportunityById = async (req, res) => {
    try {
        const opportunity = await Opportunity.findByIdAndUpdate(
            req.params.id,
            req.body,
            {
                new: true,
                runValidators: true
            }
        );

        if (!opportunity) {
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


const deleteOpportunityById = async (req, res) => {
    try {
        const opportunity = await Opportunity.findByIdAndDelete(req.params.id);

        if (!opportunity) {
            return res.status(404).json({
                message: "Id not found"
            });
        }

        res.status(200).json({
            message: "Opportunity deleted successfully"
        });

    } catch (error) {
        console.log(error);

        res.status(500).json({
            message: error.message
        });
    }
};


module.exports = {
    createOpportunity,
    getOpportunities,
    getOpportunityById,
    updateOpportunityById,
    deleteOpportunityById
};
