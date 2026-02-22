const express = require('express');
const router = express.Router();
const { verifyToken } = require('./auth');
const File = require('../models/File');
const User = require('../models/User');

router.get('/', verifyToken, async (req, res) => {
    try {
        const userId = req.user.userId;
        const user = await User.findById(userId);
        const files = await File.find({ userId });

        // Category distribution
        const categoryStats = {
            'Images': 0,
            'Videos': 0,
            'Documents': 0,
            'Others': 0
        };

        // Size distribution
        const sizeStats = {
            'Images': 0,
            'Videos': 0,
            'Documents': 0,
            'Others': 0
        };

        let totalFiles = files.length;
        let potentialSavings = 0;
        const hashGroups = {};

        files.forEach(f => {
            if (categoryStats[f.category] !== undefined) {
                categoryStats[f.category]++;
                sizeStats[f.category] += f.size;
            }

            if (!hashGroups[f.sha256Hash]) hashGroups[f.sha256Hash] = [];
            hashGroups[f.sha256Hash].push(f);
        });

        Object.values(hashGroups).forEach(group => {
            if (group.length > 1) {
                // Savings = size of file * number of redundant copies
                potentialSavings += group[0].size * (group.length - 1);
            }
        });

        const largestFiles = [...files].sort((a, b) => b.size - a.size).slice(0, 5);

        res.json({
            totalStorageUsed: user.totalStorageUsed,
            totalFiles,
            categoryStats,
            sizeStats,
            potentialSavings,
            largestFiles
        });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

module.exports = router;
