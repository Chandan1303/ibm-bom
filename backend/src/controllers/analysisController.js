const cacheManager = require('../cache/cacheManager');
const ibmBobAdapter = require('../services/ibmBobAdapter');
const repositoryParser = require('../services/repositoryParser');

/**
 * Analyze repository using IBM Bob
 */
const analyzeRepository = async (req, res, next) => {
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

    // Check if analysis already exists in cache
    const cachedAnalysis = cacheManager.get(`analysis:${id}`);
    if (cachedAnalysis) {
      return res.json({
        success: true,
        analysis: cachedAnalysis,
        cached: true
      });
    }

    console.log(`Analyzing repository: ${repository.name}`);

    // Prepare context for IBM Bob
    const context = {
      name: repository.name,
      structure: repository.structure,
      technologies: repository.technologies,
      stats: repository.stats,
      extractPath: repository.extractPath
    };

    // Analyze with IBM Bob
    const analysis = await ibmBobAdapter.analyzeCodebase(context);

    // Cache the analysis
    cacheManager.set(`analysis:${id}`, analysis);

    res.json({
      success: true,
      analysis,
      cached: false
    });

  } catch (error) {
    console.error('Analysis error:', error);
    next(error);
  }
};

/**
 * Get repository insights
 */
const getInsights = async (req, res, next) => {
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

    // Get analysis if available
    const analysis = cacheManager.get(`analysis:${id}`);

    res.json({
      success: true,
      repository: {
        id: repository.id,
        name: repository.name,
        uploadedAt: repository.uploadedAt,
        technologies: repository.technologies,
        stats: repository.stats
      },
      analysis: analysis || null
    });

  } catch (error) {
    console.error('Get insights error:', error);
    next(error);
  }
};

module.exports = {
  analyzeRepository,
  getInsights
};

// Made with Bob
