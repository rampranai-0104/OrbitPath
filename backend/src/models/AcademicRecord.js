const mongoose = require('mongoose');

const AcademicRecordSchema = new mongoose.Schema({
    student: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Student',
        required: true
    },
    term: {
        type: String,
        required: true
    },
    academicYear: String,
    subjects: [
        {
            name: String,
            marksObtained: Number,
            maxMarks: Number,
            grade: String
        }
    ],
    totalMarks: Number,
    maxTotalMarks: Number,
    percentage: Number,
    gpa: Number,
    attendance: Number,
    remarks: String
}, { timestamps: true });

module.exports = mongoose.model('AcademicRecord', AcademicRecordSchema);
