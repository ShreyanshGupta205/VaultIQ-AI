const mongoose = require('mongoose');

const fileSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
    },
    originalName: {
        type: String,
        required: true,
    },
    filename: {
        type: String,
        required: true,
    },
    mimetype: {
        type: String,
        required: true,
    },
    size: {
        type: Number,
        required: true,
    },
    sha256Hash: {
        type: String,
        required: true,
    },
    category: {
        type: String,
        default: 'Others',
    },
    tags: [{
        type: String,
    }],
    isSensitive: {
        type: Boolean,
        default: false,
    }
}, { timestamps: true });

module.exports = mongoose.model('File', fileSchema);
