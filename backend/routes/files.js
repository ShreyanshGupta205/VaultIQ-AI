const express = require('express');
const router = express.Router();
const multer = require('multer');
const crypto = require('crypto');
const fs = require('fs');
const path = require('path');
const { verifyToken } = require('./auth');
const File = require('../models/File');
const User = require('../models/User');

const uploadDir = path.join(__dirname, '../uploads');
if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir);
}

const storage = multer.diskStorage({
    destination: (req, file, cb) => cb(null, uploadDir),
    filename: (req, file, cb) => cb(null, Date.now() + '-' + file.originalname)
});
const upload = multer({ storage });

const ENCRYPTION_KEY = process.env.ENCRYPTION_KEY || '12345678901234567890123456789012'; // Must be 32 chars
const IV_LENGTH = 16;

function encryptBuffer(buffer) {
    const iv = crypto.randomBytes(IV_LENGTH);
    const cipher = crypto.createCipheriv('aes-256-cbc', Buffer.from(ENCRYPTION_KEY), iv);
    let encrypted = cipher.update(buffer);
    encrypted = Buffer.concat([encrypted, cipher.final()]);
    return Buffer.concat([iv, encrypted]);
}

function decryptBuffer(buffer) {
    const iv = buffer.slice(0, IV_LENGTH);
    const encryptedText = buffer.slice(IV_LENGTH);
    const decipher = crypto.createDecipheriv('aes-256-cbc', Buffer.from(ENCRYPTION_KEY), iv);
    let decrypted = decipher.update(encryptedText);
    decrypted = Buffer.concat([decrypted, decipher.final()]);
    return decrypted;
}

router.post('/upload', verifyToken, upload.array('files', 50), async (req, res) => {
    try {
        const files = req.files;
        if (!files || files.length === 0) return res.status(400).json({ error: 'No files uploaded' });

        const uploadedFiles = [];

        for (const file of files) {
            // Read file, hash
            const fileBuffer = fs.readFileSync(file.path);
            const hash = crypto.createHash('sha256').update(fileBuffer).digest('hex');

            // Encrypt and overwrite
            const encryptedBuffer = encryptBuffer(fileBuffer);
            fs.writeFileSync(file.path, encryptedBuffer);

            // Call AI service
            let aiData = { category: 'Others', tags: [], is_sensitive: false };
            try {
                const aiResponse = await fetch('http://localhost:8000/analyze', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        filename: file.originalname,
                        mimetype: file.mimetype,
                        size: file.size
                    })
                });
                if (aiResponse.ok) aiData = await aiResponse.json();
            } catch (err) {
                console.log('AI Service unreachable:', err);
            }

            const newFile = new File({
                userId: req.user.userId,
                originalName: file.originalname,
                filename: file.filename,
                mimetype: file.mimetype,
                size: file.size,
                sha256Hash: hash,
                category: aiData.category || 'Others',
                tags: aiData.tags || [],
                isSensitive: aiData.is_sensitive || false
            });

            await newFile.save();

            // Update user storage
            await User.findByIdAndUpdate(req.user.userId, { $inc: { totalStorageUsed: file.size } });

            uploadedFiles.push(newFile);
        }

        res.status(201).json(uploadedFiles);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

router.get('/', verifyToken, async (req, res) => {
    try {
        const files = await File.find({ userId: req.user.userId }).sort({ createdAt: -1 });
        res.json(files);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

router.get('/dupes', verifyToken, async (req, res) => {
    try {
        const files = await File.find({ userId: req.user.userId });

        // Group by hash
        const hashGroups = {};
        files.forEach(f => {
            if (!hashGroups[f.sha256Hash]) hashGroups[f.sha256Hash] = [];
            hashGroups[f.sha256Hash].push(f);
        });

        const duplicates = Object.values(hashGroups).filter(group => group.length > 1);

        res.json(duplicates);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

router.get('/download/:id', verifyToken, async (req, res) => {
    try {
        const fileRecord = await File.findOne({ _id: req.params.id, userId: req.user.userId });
        if (!fileRecord) return res.status(404).json({ error: 'File not found' });

        const filePath = path.join(uploadDir, fileRecord.filename);
        if (!fs.existsSync(filePath)) return res.status(404).json({ error: 'File missing on server' });

        const encryptedBuffer = fs.readFileSync(filePath);
        const decryptedBuffer = decryptBuffer(encryptedBuffer);

        res.setHeader('Content-Disposition', `attachment; filename="${fileRecord.originalName}"`);
        res.setHeader('Content-Type', fileRecord.mimetype);
        res.send(decryptedBuffer);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

router.delete('/:id', verifyToken, async (req, res) => {
    try {
        const fileRecord = await File.findOne({ _id: req.params.id, userId: req.user.userId });
        if (!fileRecord) return res.status(404).json({ error: 'File not found' });

        const filePath = path.join(uploadDir, fileRecord.filename);
        if (fs.existsSync(filePath)) {
            fs.unlinkSync(filePath);
        }

        await File.deleteOne({ _id: req.params.id });
        await User.findByIdAndUpdate(req.user.userId, { $inc: { totalStorageUsed: -fileRecord.size } });

        res.json({ message: 'File deleted successfully' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

module.exports = router;
