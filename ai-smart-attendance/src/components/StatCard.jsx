/* C:/Users/HP/.gemini/antigravity/scratch/ai-smart-attendance/src/components/StatCard.jsx */
import React from 'react';
import { ArrowUpRight, ArrowDownRight } from 'lucide-react';
import styles from './StatCard.module.css';

const StatCard = ({ label, value, icon: Icon, trend, trendDirection, color = 'blue' }) => {
  return (
    <div className={`glass-panel ${styles.card} ${styles[color]}`}>
      <div className={styles.info}>
        <span className={styles.label}>{label}</span>
        <span className={styles.value}>{value}</span>
        {trend && (
          <span className={`${styles.trend} ${trendDirection === 'up' ? styles.trendUp : styles.trendDown}`}>
            {trendDirection === 'up' ? <ArrowUpRight size={14} /> : <ArrowDownRight size={14} />}
            <span>{trend}</span>
          </span>
        )}
      </div>
      <div className={styles.iconContainer}>
        <Icon size={24} />
      </div>
    </div>
  );
};

export default StatCard;
