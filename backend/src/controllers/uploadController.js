const multer = require('multer');
const path = require('path');
const fs = require('fs');
const { v4: uuidv4 } = require('uuid');
const zipExtractor = require('../utils/zipExtractor');
const repositoryParser = require('../services/repositoryParser');
const cacheManager = require('../cache/cacheManager');

// Configure multer for file uploads
// On Vercel serverless, use /tmp (only writable directory)
const uploadDir = process.env.VERCEL ? '/tmp/uploads' : './uploads';

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const fs = require('fs');
    if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueName = `${uuidv4()}.zip`;
    cb(null, uniqueName);
  }
});

const upload = multer({
  storage,
  limits: { 
    fileSize: parseInt(process.env.MAX_FILE_SIZE) || 100 * 1024 * 1024 // 100MB default
  },
  fileFilter: (req, file, cb) => {
    if (path.extname(file.originalname).toLowerCase() === '.zip') {
      cb(null, true);
    } else {
      cb(new Error('Only ZIP files are allowed'));
    }
  }
});

/**
 * Upload and process repository
 */
const uploadRepository = async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        error: {
          code: 'NO_FILE',
          message: 'No file uploaded'
        }
      });
    }

    const file = req.file;
    const repoId = uuidv4();
    const uploadDir = process.env.VERCEL ? '/tmp/uploads' : './uploads';
    const extractPath = path.join(uploadDir, repoId);

    console.log(`Processing upload: ${file.originalname} (${file.size} bytes)`);

    // Extract ZIP file
    await zipExtractor.extract(file.path, extractPath);
    console.log(`Extracted to: ${extractPath}`);

    // Parse repository structure
    const parseResult = await repositoryParser.parseStructure(extractPath);
    console.log(`Parsed ${parseResult.stats.totalFiles} files`);

    // Store in cache
    const repositoryData = {
      id: repoId,
      repositoryId: repoId,
      name: path.basename(file.originalname, '.zip'),
      uploadedAt: new Date().toISOString(),
      extractPath: path.resolve(extractPath),
      ...parseResult
    };

    cacheManager.set(`repo:${repoId}`, repositoryData);

    // Persist metadata to disk so it survives server restarts
    const metaPath = path.join(path.resolve(extractPath), '.repomind-meta.json');
    fs.writeFileSync(metaPath, JSON.stringify(repositoryData, null, 2));

    // Return response
    res.json({
      success: true,
      repositoryId: repoId,
      name: repositoryData.name,
      structure: parseResult.structure,
      technologies: parseResult.technologies,
      stats: parseResult.stats
    });

  } catch (error) {
    console.error('Upload error:', error);
    next(error);
  }
};

module.exports = {
  upload,
  uploadRepository
};

// Made with Bob
