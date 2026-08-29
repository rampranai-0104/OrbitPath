const { getStudentPerformanceDetails, getCenterPerformanceOverview } = require("../services/performanceService");

const getStudentPerformance = async (req, res) => {
    try {
        const details = await getStudentPerformanceDetails(req.params.studentId);

        res.status(200).json(details);

    } catch (error) {
        console.log(error);

        res.status(500).json({
            message: error.message
        });
    }
};


const getCenterOverview = async (req, res) => {
    try {
        const overview = await getCenterPerformanceOverview(req.params.centerId);

        res.status(200).json(overview);

    } catch (error) {
        console.log(error);

        res.status(500).json({
            message: error.message
        });
    }
};


module.exports = {
    getStudentPerformance,
    getCenterOverview
};
