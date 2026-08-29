const upload = require('../config/multer');
const path = require('path');
const fs = require('fs');

const singleUpload = (fieldname) => {
    return (req, res, next) => {
        const uploadSingle = upload.single(fieldname);
        uploadSingle(req, res, (err) => {
            if (err) {
                return res.status(400).json({
                    success: false,
                    message: err.message
                });
            }

            if (req.file) {
                const ext = path.extname(req.file.originalname).toLowerCase();
                const allowed = ['.csv', '.xlsx', '.xls'];
                if (!allowed.includes(ext)) {
                    if (fs.existsSync(req.file.path)) fs.unlinkSync(req.file.path);
                    return res.status(400).json({
                        success: false,
                        message: "Invalid file type. Allowed formats: .csv, .xlsx, .xls"
                    });
                }
            }

            next();
        });
    };
};

module.exports = { singleUpload };
