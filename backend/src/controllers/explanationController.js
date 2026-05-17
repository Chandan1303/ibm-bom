const cacheManager = require('../cache/cacheManager');
const ibmBobAdapter = require('../services/ibmBobAdapter');
const repositoryParser = require('../services/repositoryParser');
const path = require('path');

/**
 * Explain a specific file using IBM Bob
 */
const explainFile = async (req, res, next) => {
  try {
    const { repositoryId, filePath } = req.body;

    if (!repositoryId || !filePath) {
      return res.status(400).json({
        success: false,
        error: {
          code: 'MISSING_PARAMETERS',
          message: 'repositoryId and filePath are required'
        }
      });
    }

    // Get repository from cache
    const repository = cacheManager.get(`repo:${repositoryId}`);
    
    if (!repository) {
      return res.status(404).json({
        success: false,
        error: {
          code: 'REPOSITORY_NOT_FOUND',
          message: 'Repository not found or expired'
        }
      });
    }

    // Check cache for this file explanation
    const cacheKey = `explanation:${repositoryId}:${filePath}`;
    const cachedExplanation = cacheManager.get(cacheKey);
    
    if (cachedExplanation) {
      return res.json({
        success: true,
        explanation: cachedExplanation,
        cached: true
      });
    }

    console.log(`Explaining file: ${filePath}`);

    // Read file content
    const fullPath = path.join(repository.extractPath, filePath);
    const content = await repositoryParser.readFile(fullPath);

    if (!content) {
      return res.status(404).json({
        success: false,
        error: {
          code: 'FILE_NOT_FOUND',
          message: 'File not found or cannot be read'
        }
      });
    }

    // Prepare context for IBM Bob
    const fileContext = {
      filePath,
      content,
      repoName: repository.name,
      repoContext: {
        technologies: repository.technologies,
        structure: repository.structure
      }
    };

    // Get explanation from IBM Bob
    const explanation = await ibmBobAdapter.explainFile(fileContext);

    // Cache the explanation
    cacheManager.set(cacheKey, explanation);

    res.json({
      success: true,
      explanation,
      cached: false
    });

  } catch (error) {
    console.error('Explanation error:', error);
    next(error);
  }
};

module.exports = {
  explainFile
};

// Made with Bob
