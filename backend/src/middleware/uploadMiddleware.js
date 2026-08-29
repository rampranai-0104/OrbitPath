const upload = require('../config/multer');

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
            next();
        });
    };
};

module.exports = { singleUpload };
