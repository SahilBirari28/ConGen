import React from 'react';
import styles from './DownloadSection.module.css';

interface DownloadSectionProps {
  onConvert: () => void;
  onDownload: () => void;
  onReset: () => void;
  isConverting: boolean;
  convertedUrl: string | null;
}

const DownloadSection: React.FC<DownloadSectionProps> = ({
  onConvert,
  onDownload,
  onReset,
  isConverting,
  convertedUrl,
}) => {
  return (
    <div className={styles.container}>
      {!convertedUrl ? (
        <button 
          className={styles.convertButton} 
          onClick={onConvert}
          disabled={isConverting}
        >
          {isConverting ? 'Converting...' : 'Convert Image'}
        </button>
      ) : (
        <div className={styles.actionGroup}>
          <button className={styles.downloadButton} onClick={onDownload}>
            Download Converted File
          </button>
          <button className={styles.resetButton} onClick={onReset}>
            Convert Another
          </button>
        </div>
      )}
    </div>
  );
};

export default DownloadSection;
