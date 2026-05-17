const simpleGit = require('simple-git');
const path = require('path');
const fs = require('fs').promises;
const fsSync = require('fs');
const { v4: uuidv4 } = require('uuid');
const repositoryParser = require('../services/repositoryParser');
const cacheManager = require('../cache/cacheManager');

/**
 * Fetch and analyze a GitHub repository
 */
const fetchGithubRepository = async (req, res, next) => {
  const tempDir = path.join(__dirname, '../../temp');
  let clonePath = null;

  try {
    const { githubUrl } = req.body;

    if (!githubUrl) {
      return res.status(400).json({
        success: false,
        error: {
          code: 'MISSING_URL',
          message: 'GitHub repository URL is required'
        }
      });
    }

    // Validate GitHub URL format
    const githubRegex = /^https?:\/\/(www\.)?github\.com\/[\w-]+\/[\w.-]+\/?$/;
    if (!githubRegex.test(githubUrl.trim())) {
      return res.status(400).json({
        success: false,
        error: {
          code: 'INVALID_URL',
          message: 'Invalid GitHub repository URL format'
        }
      });
    }

    // Extract repository name from URL
    const urlParts = githubUrl.trim().replace(/\/$/, '').split('/');
    const repoName = urlParts[urlParts.length - 1].replace('.git', '');
    const repositoryId = uuidv4();

    // Create uploads directory if it doesn't exist
    const uploadsDir = path.join(__dirname, '../../uploads');
    await fs.mkdir(uploadsDir, { recursive: true });

    // Clone path in uploads directory (same as ZIP uploads)
    clonePath = path.join(uploadsDir, repositoryId);

    console.log(`Cloning repository from ${githubUrl}...`);

    // Clone the repository
    const git = simpleGit();
    await git.clone(githubUrl, clonePath, ['--depth', '1']);

    console.log('Repository cloned successfully, parsing...');

    // Parse the cloned repository
    const parseResult = await repositoryParser.parseStructure(clonePath);
    console.log(`Parsed ${parseResult.stats.totalFiles} files`);

    // Prepare repository data
    const repositoryData = {
      id: repositoryId,
      repositoryId: repositoryId,
      name: repoName,
      source: 'github',
      githubUrl: githubUrl,
      uploadedAt: new Date().toISOString(),
      extractPath: path.resolve(clonePath),
      structure: parseResult.structure,
      technologies: parseResult.technologies,
      stats: parseResult.stats
    };

    // Store in cache (keep files for analysis and documentation)
    cacheManager.set(`repo:${repositoryId}`, repositoryData);
    console.log(`Repository cached with ID: ${repositoryId}`);

    // Persist metadata to disk so it survives server restarts
    const metaPath = path.join(path.resolve(clonePath), '.repomind-meta.json');
    fsSync.writeFileSync(metaPath, JSON.stringify(repositoryData, null, 2));

    console.log('Repository parsed and cleaned up successfully');

    // Return response in the same format as upload endpoint
    res.json({
      success: true,
      repositoryId: repositoryData.repositoryId,
      name: repositoryData.name,
      structure: repositoryData.structure,
      technologies: repositoryData.technologies,
      stats: repositoryData.stats
    });

  } catch (error) {
    console.error('GitHub fetch error:', error);

    // Clean up on error (only if clone was started)
    if (clonePath) {
      try {
        await fs.rm(clonePath, { recursive: true, force: true });
        console.log('Cleaned up failed clone');
      } catch (cleanupError) {
        console.error('Cleanup error:', cleanupError);
      }
    }

    // Handle specific git errors
    if (error.message.includes('not found') || error.message.includes('404')) {
      return res.status(404).json({
        success: false,
        error: {
          code: 'REPO_NOT_FOUND',
          message: 'Repository not found. Please check the URL and ensure the repository is public.'
        }
      });
    }

    if (error.message.includes('Authentication') || error.message.includes('403')) {
      return res.status(403).json({
        success: false,
        error: {
          code: 'ACCESS_DENIED',
          message: 'Access denied. The repository may be private or require authentication.'
        }
      });
    }

    next(error);
  }
};

module.exports = {
  fetchGithubRepository
};

// Made with Bob