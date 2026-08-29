const mongoose = require('mongoose');

const SubjectSchema = new mongoose.Schema({
    name: {
        type: String,
        required: [true, "Subject name is required"]
    },
    marksObtained: {
        type: Number,
        required: true
    },
    maxMarks: {
        type: Number,
        default: 100
    },
    grade: {
        type: String,
        enum: ["A+", "A", "B+", "B", "C+", "C", "D", "F"]
    }
});

const AcademicRecordSchema = new mongoose.Schema({
    student: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Student',
        required: [true, "Student is required"]
    },
    term: {
        type: String,
        required: [true, "Term is required"]
    },
    academicYear: {
        type: String,
        required: [true, "Academic year is required"]
    },
    subjects: [SubjectSchema],
    totalMarks: {
        type: Number
    },
    maxTotalMarks: {
        type: Number
    },
    percentage: {
        type: Number
    },
    gpa: {
        type: Number
    },
    attendance: {
        type: Number,
        default: 100
    },
    remarks: {
        type: String
    },
    createdAt: {
        type: Date,
        default: Date.now
    },
    updatedAt: {
        type: Date,
        default: Date.now
    }
}, { timestamps: true });

module.exports = mongoose.model("AcademicRecord", AcademicRecordSchema);
