import React from 'react';
import styles from './ImagePreview.module.css';

interface ImagePreviewProps {
  file: File;
  previewUrl: string;
}

const ImagePreview: React.FC<ImagePreviewProps> = ({ file, previewUrl }) => {
  const fileSize = (file.size / 1024).toFixed(2);

  return (
    <div className={styles.container}>
      <div className={styles.imageWrapper}>
        <img src={previewUrl} alt="Preview" className={styles.image} />
      </div>
      <div className={styles.info}>
        <span className={styles.fileName}>{file.name}</span>
        <span className={styles.fileDetails}>
          {file.type.split('/')[1].toUpperCase()} • {fileSize} KB
        </span>
      </div>
    </div>
  );
};

export default ImagePreview;
