const { processBulkStudentImport } = require("../services/importService");

const importStudents = async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({
                message: "Please upload a CSV or Excel file"
            });
        }

        const result = await processBulkStudentImport(req.file.path, req.user._id);

        res.status(200).json({
            message: "Bulk student data processed successfully",
            summary: result
        });

    } catch (error) {
        console.log(error);

        res.status(500).json({
            message: error.message
        });
    }
};


module.exports = {
    importStudents
};
