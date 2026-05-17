import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

const api = axios.create({
  baseURL: `${API_URL}/api`,
  headers: {
    'Content-Type': 'application/json'
  }
});

/**
 * Upload repository ZIP file
 */
export const uploadRepository = async (file, onProgress) => {
  const formData = new FormData();
  formData.append('file', file);

  const response = await api.post('/upload', formData, {
    headers: {
      'Content-Type': 'multipart/form-data'
    },
    onUploadProgress: (progressEvent) => {
      if (onProgress) {
        const percentCompleted = Math.round((progressEvent.loaded * 100) / progressEvent.total);
        onProgress(percentCompleted);
      }
    }
  });

  return response.data;
};

/**
 * Fetch and analyze GitHub repository
 */
export const fetchGithubRepository = async (githubUrl, onProgress) => {
  const response = await api.post('/github/fetch', {
    githubUrl
  }, {
    onDownloadProgress: (progressEvent) => {
      if (onProgress && progressEvent.total) {
        const percentCompleted = Math.round((progressEvent.loaded * 100) / progressEvent.total);
        onProgress(percentCompleted);
      }
    }
  });

  return response.data;
};

/**
 * Analyze repository with IBM Bob
 */
export const analyzeRepository = async (repositoryId) => {
  const response = await api.post(`/analyze/${repositoryId}`);
  return response.data;
};

/**
 * Get repository insights
 */
export const getRepositoryInsights = async (repositoryId) => {
  const response = await api.get(`/repository/${repositoryId}/insights`);
  return response.data;
};

/**
 * Explain a specific file
 */
export const explainFile = async (repositoryId, filePath) => {
  const response = await api.post('/explain/file', {
    repositoryId,
    filePath
  });
  return response.data;
};

/**
 * Generate documentation for repository
 */
export const generateDocumentation = async (repositoryId) => {
  const response = await api.post(`/generate/documentation/${repositoryId}`);
  return response.data;
};

/**
 * Chat with IBM watsonx about the repository
 */
export const chatWithRepo = async (repositoryId, message, history = []) => {
  const response = await api.post('/chat', { repositoryId, message, history });
  return response.data;
};

/**
 * Get suggested questions for a repository
 */
export const getChatSuggestions = async (repositoryId) => {
  const response = await api.get(`/chat/suggestions/${repositoryId}`);
  return response.data;
};

export default api;

// Made with Bob
