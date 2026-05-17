const cacheManager = require('../cache/cacheManager');
const ibmBobAdapter = require('../services/ibmBobAdapter');
const repositoryParser = require('../services/repositoryParser');
const path = require('path');

/**
 * POST /api/chat
 * Chat with IBM watsonx about the uploaded repository
 */
const chatWithRepo = async (req, res, next) => {
  try {
    const { repositoryId, message, history = [] } = req.body;

    if (!repositoryId || !message?.trim()) {
      return res.status(400).json({
        success: false,
        error: { code: 'MISSING_PARAMETERS', message: 'repositoryId and message are required' }
      });
    }

    // Load repo from cache (falls back to disk)
    const repository = cacheManager.get(`repo:${repositoryId}`);
    if (!repository) {
      return res.status(404).json({
        success: false,
        error: { code: 'REPOSITORY_NOT_FOUND', message: 'Repository not found or expired' }
      });
    }

    // Always try to read relevant file content for context
    let enrichedMessage = message.trim();
    let fileContent = null;
    let matchedFilePath = null;

    // Match explicit file mentions: "explain app.py", "what does app.py do", "show me app.py"
    const fileMatch = message.match(/(?:explain|show|what(?:\s+is|\s+does)?|describe|open|read|tell me about)\s+[`"']?([^\s`"']+\.\w+)[`"']?/i)
      || message.match(/[`"']([^\s`"']+\.\w+)[`"']/);

    if (fileMatch) {
      const requestedFile = fileMatch[1];
      const matchedFile = repository.structure.files.find(
        f => f.name === requestedFile || f.path.endsWith(requestedFile)
      );
      if (matchedFile) {
        try {
          const fullPath = path.join(repository.extractPath, matchedFile.path);
          fileContent = await repositoryParser.readFile(fullPath);
          matchedFilePath = matchedFile.path;
          if (fileContent) {
            enrichedMessage += `\n\n[File: ${matchedFile.path}]\n\`\`\`\n${fileContent.slice(0, 3000)}\n\`\`\``;
          }
        } catch (_) { /* ignore */ }
      }
    }

    const result = await ibmBobAdapter.chat(enrichedMessage, repository, history, fileContent, matchedFilePath);

    res.json({
      success: true,
      answer: result.answer,
      source: result.source,
      repositoryId
    });

  } catch (error) {
    console.error('Chat error:', error);
    next(error);
  }
};

/**
 * GET /api/chat/suggestions/:id
 * Return suggested questions based on the repo
 */
const getChatSuggestions = async (req, res, next) => {
  try {
    const { id } = req.params;
    const repository = cacheManager.get(`repo:${id}`);

    if (!repository) {
      return res.status(404).json({ success: false, error: { code: 'REPOSITORY_NOT_FOUND', message: 'Repository not found' } });
    }

    const langs  = repository.technologies?.languages || [];
    const files  = repository.structure?.files || [];
    const dirs   = repository.structure?.directories || [];

    const suggestions = [
      `What does the ${repository.name} project do?`,
      `What is the overall architecture of this codebase?`,
      langs.length ? `How is ${langs[0]} used in this project?` : 'What languages are used?',
      dirs.length  ? `What is the purpose of the "${dirs[0]}" directory?` : 'How is the code organized?',
      files.length ? `Explain the file ${files[0].name}` : 'What are the main files?',
      'How do I get started with this project?',
      'What are the main dependencies?',
      'Are there any tests in this project?'
    ].filter(Boolean).slice(0, 6);

    res.json({ success: true, suggestions });
  } catch (error) {
    next(error);
  }
};

module.exports = { chatWithRepo, getChatSuggestions };

// Made with Bob
