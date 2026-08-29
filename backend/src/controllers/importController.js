const { processBulkStudentImport } = require("../services/importService");

const importStudents = async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({
                success: false,
                message: "Please upload a CSV or Excel file"
            });
        }

        const result = await processBulkStudentImport(req.file.path, req.user._id || req.user.id);

        res.status(200).json({
            success: true,
            summary: {
                total: result.total,
                created: result.created,
                skipped: result.skipped,
                emailsSent: result.emailsSent,
                emailFailures: result.emailFailures
            },
            errors: result.errors
        });

    } catch (error) {
        console.log(error);

        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

module.exports = {
    importStudents
};
