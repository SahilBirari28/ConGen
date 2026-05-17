import React from 'react';
import type { ConversionOptions } from '../services/ProcessorService';
import styles from './AdvancedControls.module.css';

interface Props {
  options: ConversionOptions;
  setOptions: React.Dispatch<React.SetStateAction<ConversionOptions>>;
}

const AdvancedControls: React.FC<Props> = ({ options, setOptions }) => {
  const handleChange = (e: React.ChangeEvent<HTMLSelectElement | HTMLInputElement>) => {
    const { name, value, type } = e.target;
    setOptions(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? (e.target as HTMLInputElement).checked : value
    }));
  };

  return (
    <div className={styles.container}>
      <h3>Advanced Controls</h3>
      
      <div className={styles.group}>
        <label>Resolution (DPI)</label>
        <select name="dpi" value={options.dpi} onChange={handleChange}>
          <option value={72}>72 DPI (Standard)</option>
          <option value={150}>150 DPI (Print Ready)</option>
          <option value={300}>300 DPI (High Resolution)</option>
        </select>
      </div>

      <div className={styles.group}>
        <label>Page Size</label>
        <select name="pageSize" value={options.pageSize} onChange={handleChange}>
          <option value="Auto">Auto (Original)</option>
          <option value="A4">A4</option>
          <option value="Letter">Letter</option>
          <option value="Instagram-Post">Instagram Post (Square)</option>
          <option value="Instagram-Story">Instagram Story</option>
        </select>
      </div>

      <div className={styles.group}>
        <label>Background</label>
        <div className={styles.row}>
          <select name="background" value={options.background} onChange={handleChange}>
            <option value="transparent">Transparent</option>
            <option value="white">White</option>
            <option value="custom">Custom Color</option>
          </select>
          {options.background !== 'transparent' && options.background !== 'white' && (
             <input type="color" name="background" onChange={handleChange} />
          )}
        </div>
      </div>

      <div className={styles.group}>
        <label>AI Enhancements</label>
        <div className={styles.checkboxRow}>
          <input type="checkbox" name="clarityEnhance" checked={options.clarityEnhance} onChange={handleChange} />
          <span>Text Clarity Boost</span>
        </div>
        <div className={styles.checkboxRow}>
          <input type="checkbox" name="smartCrop" checked={options.smartCrop} onChange={handleChange} />
          <span>Smart Whitespace Cropping</span>
        </div>
      </div>

      <div className={styles.group}>
        <label>Watermark</label>
        <input 
          type="text" 
          placeholder="Watermark text..." 
          onChange={(e) => setOptions(prev => ({ 
            ...prev, 
            watermark: { ...prev.watermark!, text: e.target.value, opacity: 0.5, position: 'bottom-right' } 
          }))} 
        />
      </div>
    </div>
  );
};

export default AdvancedControls;
