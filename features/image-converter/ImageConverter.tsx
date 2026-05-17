import React, { useState, useCallback } from 'react';
import FileUpload from './components/FileUpload';
import FormatSelector from './components/FormatSelector';
import DownloadSection from './components/DownloadSection';
import AdvancedControls from '../converter-pro/components/AdvancedControls';
import { ParserService } from '../converter-pro/services/ParserService';
import { ProcessorService } from '../converter-pro/services/ProcessorService';
import type { ConversionOptions } from '../converter-pro/services/ProcessorService';
import { AIService } from '../converter-pro/services/AIService';
import { ExportService } from '../converter-pro/services/ExportService';
import { getFileExtension } from '../../utils/image-processing';
import type { OutputFormat } from '../../utils/image-processing';
import JSZip from 'jszip';
import styles from './ImageConverter.module.css';

const ImageConverter: React.FC = () => {
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [previews, setPreviews] = useState<string[]>([]);
  const [outputFormat, setOutputFormat] = useState<OutputFormat>('image/png');
  const [isConverting, setIsConverting] = useState(false);
  const [convertedUrls, setConvertedUrls] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [options, setOptions] = useState<ConversionOptions>({
    dpi: 150,
    pageSize: 'Custom',
    background: 'white',
    clarityEnhance: true,
    smartCrop: false
  });

  const handleFileSelect = useCallback(async (file: File) => {
    setError(null);
    setSelectedFiles(prev => [...prev, file]);
    const url = URL.createObjectURL(file);
    setPreviews(prev => [...prev, url]);
  }, []);

  const handleConvert = useCallback(async () => {
    if (selectedFiles.length === 0) return;
    
    setIsConverting(true);
    setError(null);
    try {
      const results: string[] = [];
      const allProcessedImages: string[] = [];
      let extractedText: string = "";

      for (const file of selectedFiles) {
        const pages = await ParserService.parseFile(file);
        for (const page of pages) {
          const processOpts = { ...options, outputFormat };
          const processed = await ProcessorService.process(page.content, processOpts);
          allProcessedImages.push(processed);
          
          if (outputFormat === 'text/plain' || outputFormat.includes('wordprocessingml.document')) {
             extractedText += await AIService.extractText(processed) + "\n\n";
          }
        }
      }

      if (outputFormat === 'application/pdf') {
         const pdfBlob = await ExportService.exportToPDF(allProcessedImages);
         results.push(URL.createObjectURL(pdfBlob));
      } else if (outputFormat === 'text/plain') {
         const txtBlob = ExportService.exportToTxt(extractedText);
         results.push(URL.createObjectURL(txtBlob));
      } else if (outputFormat.includes('wordprocessingml.document')) {
         const docxBlob = await ExportService.exportToDocx(extractedText);
         results.push(URL.createObjectURL(docxBlob));
      } else {
         results.push(...allProcessedImages);
      }

      setConvertedUrls(results);
    } catch (err) {
      setError('Failed to convert one or more files');
      console.error(err);
    } finally {
      setIsConverting(false);
    }
  }, [selectedFiles, outputFormat, options]);

  const handleDownload = useCallback(async () => {
    if (convertedUrls.length === 0) return;
    
    if (convertedUrls.length === 1) {
      const link = document.createElement('a');
      link.href = convertedUrls[0];
      link.download = `congen_output.${getFileExtension(outputFormat)}`;
      link.click();
    } else {
      const zip = new JSZip();
      convertedUrls.forEach((url, i) => {
        // Blob URLs (PDF, DOCX, TXT shouldn't hit this path as they generate single URLs)
        const base64 = url.split(',')[1];
        if (base64) {
          zip.file(`congen_file_${i + 1}.${getFileExtension(outputFormat)}`, base64, { base64: true });
        }
      });
      const content = await zip.generateAsync({ type: 'blob' });
      const link = document.createElement('a');
      link.href = URL.createObjectURL(content);
      link.download = 'congen_batch_output.zip';
      link.click();
    }
  }, [convertedUrls, outputFormat]);

  const handleReset = useCallback(() => {
    setSelectedFiles([]);
    setPreviews([]);
    setConvertedUrls([]);
    setError(null);
  }, []);

  const handleOCR = async () => {
    if (previews.length === 0) return;
    try {
      const text = await AIService.extractText(previews[0]);
      alert(`Extracted Text:\n\n${text}`);
    } catch {
      setError('OCR Failed');
    }
  };

  return (
    <div className={styles.batchContainer}>
      <div className={styles.card}>
        <FileUpload onFileSelect={handleFileSelect} />
        
        {selectedFiles.length > 0 && (
          <div className={styles.fileList}>
            <p>{selectedFiles.length} files selected</p>
            <button onClick={handleReset} className={styles.resetBtn}>Clear All</button>
          </div>
        )}

        <AdvancedControls options={options} setOptions={setOptions} />
        
        <div className={styles.controls}>
          <FormatSelector 
            selectedFormat={outputFormat} 
            onFormatChange={setOutputFormat} 
          />
          
          <button onClick={handleOCR} className={styles.ocrBtn}>
            Run AI OCR (Extract Text)
          </button>

          <DownloadSection 
            onConvert={handleConvert}
            onDownload={handleDownload}
            onReset={handleReset}
            isConverting={isConverting}
            convertedUrl={convertedUrls.length > 0 ? convertedUrls[0] : null}
          />
        </div>
        
        {error && <div className={styles.error}>{error}</div>}
      </div>

      {previews.length > 0 && (
        <div className={styles.previewGrid}>
          {previews.map((url, i) => (
            <div key={i} className={styles.previewItem}>
              <img src={url} alt={`Preview ${i}`} />
              <p>{selectedFiles[i]?.name}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default ImageConverter;
