/* C:/Users/HP/.gemini/antigravity/scratch/ai-smart-attendance/src/components/Avatar.jsx */
import React from 'react';
import styles from './Avatar.module.css';

// Selection of modern professional gradients
const GRADIENTS = [
  'linear-gradient(135deg, #2563eb 0%, #1d4ed8 100%)',   // Enterprise Blue
  'linear-gradient(135deg, #10b981 0%, #047857 100%)',   // SaaS Green
  'linear-gradient(135deg, #3b82f6 0%, #10b981 100%)',   // Blue-Green
  'linear-gradient(135deg, #6366f1 0%, #4f46e5 100%)',   // Corporate Indigo
  'linear-gradient(135deg, #0ea5e9 0%, #0369a1 100%)',   // Sky Blue
  'linear-gradient(135deg, #14b8a6 0%, #0f766e 100%)',   // Corporate Teal
  'linear-gradient(135deg, #f59e0b 0%, #b45309 100%)',   // Corporate Orange
  'linear-gradient(135deg, #64748b 0%, #475569 100%)'    // Slate Grey
];

const getGradientByName = (name = '') => {
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash);
  }
  const index = Math.abs(hash) % GRADIENTS.length;
  return GRADIENTS[index];
};

const getInitialsByName = (name = '') => {
  if (!name) return '?';
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].substring(0, Math.min(2, parts[0].length)).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
};

const Avatar = ({ name = '', photoUrl = '', size = 'md', style = {} }) => {
  // Determine whether to display the image or show initials.
  // We only show the image if photoUrl exists AND is a base64 string (meaning uploaded by the user).
  // AI-generated Unsplash images and empty strings will fall back to dynamic initials.
  const hasUploadedPhoto = photoUrl && photoUrl.startsWith('data:image/');

  if (hasUploadedPhoto) {
    return (
      <div 
        className={`${styles.avatarContainer} ${styles[size]}`} 
        style={style}
        title={name}
      >
        <img 
          src={photoUrl} 
          alt={name} 
          className={styles.avatarImage} 
        />
      </div>
    );
  }

  // Fallback initials avatar with linear gradients
  const gradient = getGradientByName(name);
  const initials = getInitialsByName(name);

  return (
    <div 
      className={`${styles.avatarContainer} ${styles[size]}`}
      style={{ 
        background: gradient,
        ...style 
      }}
      title={name}
    >
      <span>{initials}</span>
    </div>
  );
};

export default Avatar;
