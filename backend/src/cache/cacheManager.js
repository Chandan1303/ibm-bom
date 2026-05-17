/**
 * Simple in-memory cache manager with disk persistence fallback
 * For production, consider using Redis or similar
 */

const fs = require('fs');
const path = require('path');

// Resolve uploads directory relative to this file's location
const UPLOADS_DIR = path.resolve(__dirname, '../../uploads');

class CacheManager {
  constructor() {
    this.cache = new Map();
    this.ttl = parseInt(process.env.CACHE_TTL) || 3600000; // 1 hour default
  }

  /**
   * Set cache entry
   */
  set(key, value, customTtl = null) {
    const ttl = customTtl || this.ttl;
    const expiresAt = Date.now() + ttl;
    
    this.cache.set(key, {
      value,
      expiresAt
    });
    
    return true;
  }

  /**
   * Get cache entry — falls back to disk if not in memory
   */
  get(key) {
    const entry = this.cache.get(key);
    
    if (entry) {
      // Check if expired
      if (Date.now() > entry.expiresAt) {
        this.cache.delete(key);
      } else {
        return entry.value;
      }
    }

    // Cache miss — try loading from disk (repo metadata persisted on upload)
    if (key.startsWith('repo:')) {
      const repoId = key.slice(5);
      const metaPath = path.join(UPLOADS_DIR, repoId, '.repomind-meta.json');
      try {
        if (fs.existsSync(metaPath)) {
          const data = JSON.parse(fs.readFileSync(metaPath, 'utf-8'));
          // Re-populate in-memory cache
          this.set(key, data);
          console.log(`Cache restored from disk for repo: ${repoId}`);
          return data;
        }
      } catch (err) {
        console.error(`Failed to restore cache from disk for ${key}:`, err.message);
      }
    }

    return null;
  }

  /**
   * Check if key exists and is not expired
   */
  has(key) {
    return this.get(key) !== null;
  }

  /**
   * Delete cache entry
   */
  delete(key) {
    return this.cache.delete(key);
  }

  /**
   * Clear all cache
   */
  clear() {
    this.cache.clear();
    return true;
  }

  /**
   * Clean up expired entries
   */
  cleanup() {
    const now = Date.now();
    let cleaned = 0;
    
    for (const [key, entry] of this.cache.entries()) {
      if (now > entry.expiresAt) {
        this.cache.delete(key);
        cleaned++;
      }
    }
    
    return cleaned;
  }

  /**
   * Get cache statistics
   */
  getStats() {
    return {
      size: this.cache.size,
      ttl: this.ttl
    };
  }
}

// Create singleton instance
const cacheManager = new CacheManager();

// Run cleanup every 10 minutes
setInterval(() => {
  const cleaned = cacheManager.cleanup();
  if (cleaned > 0) {
    console.log(`Cache cleanup: removed ${cleaned} expired entries`);
  }
}, 10 * 60 * 1000);

module.exports = cacheManager;

// Made with Bob
