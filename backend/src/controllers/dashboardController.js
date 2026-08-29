const { getCoordinatorDashboardStats } = require("../services/dashboardService");

const getDashboardStats = async (req, res) => {
    try {
        const stats = await getCoordinatorDashboardStats(req.user._id);

        res.status(200).json(stats);

    } catch (error) {
        console.log(error);

        res.status(500).json({
            message: error.message
        });
    }
};


module.exports = {
    getDashboardStats
};
