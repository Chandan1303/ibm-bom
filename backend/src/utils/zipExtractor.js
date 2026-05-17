const AdmZip = require('adm-zip');
const fs = require('fs').promises;
const path = require('path');

/**
 * Extract ZIP file to specified directory
 */
async function extract(zipPath, extractPath) {
  try {
    // Create extract directory if it doesn't exist
    await fs.mkdir(extractPath, { recursive: true });

    // Extract ZIP
    const zip = new AdmZip(zipPath);
    zip.extractAllTo(extractPath, true);

    // Delete the ZIP file after extraction
    await fs.unlink(zipPath);

    return extractPath;
  } catch (error) {
    throw new Error(`Failed to extract ZIP file: ${error.message}`);
  }
}

/**
 * Clean up extracted repository directory
 */
async function cleanup(extractPath) {
  try {
    await fs.rm(extractPath, { recursive: true, force: true });
  } catch (error) {
    console.error(`Failed to cleanup directory ${extractPath}:`, error);
  }
}

module.exports = {
  extract,
  cleanup
};

// Made with Bob
