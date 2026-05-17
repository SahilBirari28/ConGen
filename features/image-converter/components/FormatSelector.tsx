import React from 'react';
import type { OutputFormat } from '../../../utils/image-processing';
import styles from './FormatSelector.module.css';

interface FormatSelectorProps {
  selectedFormat: OutputFormat;
  onFormatChange: (format: OutputFormat) => void;
}

const formatGroups = [
  {
    title: 'Image Tools',
    formats: [
      { label: 'PNG', value: 'image/png' as OutputFormat },
      { label: 'JPG', value: 'image/jpeg' as OutputFormat },
      { label: 'WEBP', value: 'image/webp' as OutputFormat },
      { label: 'SVG', value: 'image/svg+xml' as OutputFormat },
    ],
  },
  {
    title: 'Document Tools',
    formats: [
      { label: 'PDF', value: 'application/pdf' as OutputFormat },
      { label: 'DOCX', value: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' as OutputFormat },
      { label: 'TXT', value: 'text/plain' as OutputFormat },
    ],
  }
];

const FormatSelector: React.FC<FormatSelectorProps> = ({ selectedFormat, onFormatChange }) => {
  return (
    <div className={styles.container}>
      <span className={styles.label}>Select Output Format:</span>
      <div className={styles.groupsContainer}>
        {formatGroups.map((group) => (
          <div key={group.title} className={styles.formatGroup}>
            <div className={styles.groupTitle}>{group.title}</div>
            <div className={styles.options}>
              {group.formats.map((format) => (
                <button
                  key={format.value}
                  className={`${styles.button} ${selectedFormat === format.value ? styles.active : ''}`}
                  onClick={() => onFormatChange(format.value)}
                >
                  {format.label}
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default FormatSelector;
