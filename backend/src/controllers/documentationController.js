const cacheManager = require('../cache/cacheManager');
const ibmBobAdapter = require('../services/ibmBobAdapter');

/**
 * Generate documentation for repository using IBM Bob
 */
const generateDocumentation = async (req, res, next) => {
  try {
    const { id } = req.params;

    // Get repository from cache
    const repository = cacheManager.get(`repo:${id}`);
    
    if (!repository) {
      return res.status(404).json({
        success: false,
        error: {
          code: 'REPOSITORY_NOT_FOUND',
          message: 'Repository not found or expired'
        }
      });
    }

    // Check if documentation already exists in cache
    const cachedDocs = cacheManager.get(`docs:${id}`);
    if (cachedDocs) {
      return res.json({
        success: true,
        documentation: cachedDocs,
        cached: true
      });
    }

    console.log(`Generating documentation for: ${repository.name}`);

    // Prepare context for IBM Bob
    const repoContext = {
      name: repository.name,
      structure: repository.structure,
      technologies: repository.technologies,
      stats: repository.stats,
      extractPath: repository.extractPath
    };

    // Generate documentation with IBM Bob
    const documentation = await ibmBobAdapter.generateDocumentation(repoContext);

    // Cache the documentation
    cacheManager.set(`docs:${id}`, documentation);

    res.json({
      success: true,
      documentation,
      cached: false
    });

  } catch (error) {
    console.error('Documentation generation error:', error);
    next(error);
  }
};

module.exports = {
  generateDocumentation
};

// Made with Bob
