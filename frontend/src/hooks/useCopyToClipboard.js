import { useState } from 'react';
import { notify } from '../components/NotificationSystem';

export const useCopyToClipboard = () => {
  const [copied, setCopied] = useState(false);

  const copyToClipboard = async (text, successMessage = 'Copied to clipboard!') => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      notify(successMessage, 'success', 3000);
      
      setTimeout(() => {
        setCopied(false);
      }, 2000);
      
      return true;
    } catch (err) {
      console.error('Failed to copy:', err);
      notify('Failed to copy to clipboard', 'error', 3000);
      return false;
    }
  };

  return { copied, copyToClipboard };
};

// Made with Bob
