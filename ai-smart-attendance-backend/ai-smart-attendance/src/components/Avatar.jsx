/* C:/Users/HP/.gemini/antigravity/scratch/ai-smart-attendance/src/components/Avatar.jsx */
import React from 'react';
import styles from './Avatar.module.css';

// Selection of modern professional gradients
const GRADIENTS = [
  'linear-gradient(135deg, #00f2fe 0%, #4facfe 100%)',   // Blue Sky
  'linear-gradient(135deg, #00f5a0 0%, #00d9f6 100%)',   // Teal-Cyan
  'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',   // Orchid-Rose
  'linear-gradient(135deg, #ff0844 0%, #ffb199 100%)',   // Coral-Pink
  'linear-gradient(135deg, #b12af9 0%, #7d00f9 100%)',   // Neon Violet
  'linear-gradient(135deg, #fa709a 0%, #fee140 100%)',   // Sunset Gold
  'linear-gradient(135deg, #2af598 0%, #009efd 100%)',   // Emerald-Ocean
  'linear-gradient(135deg, #f857a6 0%, #ff5858 100%)'    // Watermelon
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
