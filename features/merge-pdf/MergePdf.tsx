import React, { useState, useCallback, useRef } from 'react';
import { PDFDocument } from 'pdf-lib';
import styles from './MergePdf.module.css';

const MergePdf: React.FC = () => {
  const [pdfFiles, setPdfFiles] = useState<File[]>([]);
  const [isMerging, setIsMerging] = useState(false);
  const [mergedBlobUrl, setMergedBlobUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [progress, setProgress] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  // ── Helpers ──
  const formatSize = (bytes: number): string => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  // ── Add files ──
  const addFiles = useCallback((files: FileList | File[]) => {
    const validFiles = Array.from(files).filter(
      (f) => f.type === 'application/pdf'
    );
    if (validFiles.length === 0) {
      setError('Please select valid PDF files only.');
      return;
    }
    setError(null);
    setMergedBlobUrl(null);
    setPdfFiles((prev) => [...prev, ...validFiles]);
  }, []);

  // ── Drag & Drop ──
  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  }, []);

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setIsDragging(false);
      if (e.dataTransfer.files.length > 0) {
        addFiles(e.dataTransfer.files);
      }
    },
    [addFiles]
  );

  // ── File input ──
  const handleFileInput = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      if (e.target.files && e.target.files.length > 0) {
        addFiles(e.target.files);
      }
      // Reset input so same file can be re-selected
      if (inputRef.current) inputRef.current.value = '';
    },
    [addFiles]
  );

  // ── Reorder ──
  const moveFile = useCallback((index: number, direction: -1 | 1) => {
    setPdfFiles((prev) => {
      const copy = [...prev];
      const target = index + direction;
      if (target < 0 || target >= copy.length) return prev;
      [copy[index], copy[target]] = [copy[target], copy[index]];
      return copy;
    });
  }, []);

  // ── Remove single ──
  const removeFile = useCallback((index: number) => {
    setPdfFiles((prev) => prev.filter((_, i) => i !== index));
    setMergedBlobUrl(null);
  }, []);

  // ── Clear all ──
  const clearAll = useCallback(() => {
    setPdfFiles([]);
    setMergedBlobUrl(null);
    setError(null);
    setProgress(0);
  }, []);

  // ── Merge PDFs using pdf-lib ──
  const handleMerge = useCallback(async () => {
    if (pdfFiles.length < 2) {
      setError('Please add at least 2 PDF files to merge.');
      return;
    }

    setIsMerging(true);
    setError(null);
    setProgress(0);

    try {
      const mergedPdf = await PDFDocument.create();

      for (let i = 0; i < pdfFiles.length; i++) {
        const fileBytes = await pdfFiles[i].arrayBuffer();
        const srcDoc = await PDFDocument.load(fileBytes, {
          ignoreEncryption: true,
        });
        const pages = await mergedPdf.copyPages(
          srcDoc,
          srcDoc.getPageIndices()
        );
        pages.forEach((page) => mergedPdf.addPage(page));
        setProgress(Math.round(((i + 1) / pdfFiles.length) * 100));
      }

      const mergedBytes = await mergedPdf.save();
      const blob = new Blob([mergedBytes as unknown as BlobPart], { type: 'application/pdf' });
      setMergedBlobUrl(URL.createObjectURL(blob));
    } catch (err) {
      console.error(err);
      setError('Failed to merge PDFs. Please ensure all files are valid PDFs.');
    } finally {
      setIsMerging(false);
    }
  }, [pdfFiles]);

  // ── Download merged file ──
  const handleDownload = useCallback(() => {
    if (!mergedBlobUrl) return;
    const link = document.createElement('a');
    link.href = mergedBlobUrl;
    link.download = 'congen_merged.pdf';
    link.click();
  }, [mergedBlobUrl]);

  return (
    <div className={styles.mergeContainer}>
      {/* Section Header */}
      <div className={styles.sectionHeader}>
        <h2>Merge PDF</h2>
        <p>Combine multiple PDF files into one document</p>
      </div>

      {/* Dropzone */}
      <div
        className={`${styles.dropzone} ${isDragging ? styles.dragging : ''}`}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
      >
        <input
          type="file"
          id="pdfMergeInput"
          ref={inputRef}
          className={styles.hiddenInput}
          onChange={handleFileInput}
          accept="application/pdf"
          multiple
        />
        <label htmlFor="pdfMergeInput" className={styles.dropLabel}>
          <div className={styles.dropIcon}>
            <svg
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
              <polyline points="14 2 14 8 20 8" />
              <line x1="12" y1="18" x2="12" y2="12" />
              <line x1="9" y1="15" x2="15" y2="15" />
            </svg>
          </div>
          <span className={styles.dropTitle}>
            Drop your PDF files here
          </span>
          <span className={styles.dropSubtitle}>
            or click to browse · select multiple files at once
          </span>
        </label>
      </div>

      {/* File List */}
      {pdfFiles.length > 0 && (
        <>
          <div className={styles.actionsBar}>
            <span className={styles.fileCount}>
              <strong>{pdfFiles.length}</strong> PDF{pdfFiles.length > 1 ? 's' : ''} added
            </span>
            <button className={styles.clearAllBtn} onClick={clearAll}>
              Clear All
            </button>
          </div>

          <div className={styles.fileList}>
            {pdfFiles.map((file, idx) => (
              <div key={`${file.name}-${idx}`} className={styles.fileItem}>
                <span className={styles.fileIndex}>{idx + 1}</span>
                <span className={styles.fileIcon}>
                  <svg
                    width="20"
                    height="20"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                    <polyline points="14 2 14 8 20 8" />
                  </svg>
                </span>
                <div className={styles.fileDetails}>
                  <div className={styles.fileName}>{file.name}</div>
                  <div className={styles.fileSize}>{formatSize(file.size)}</div>
                </div>
                <div className={styles.fileActions}>
                  <button
                    className={styles.moveBtn}
                    onClick={() => moveFile(idx, -1)}
                    disabled={idx === 0}
                    title="Move up"
                  >
                    ↑
                  </button>
                  <button
                    className={styles.moveBtn}
                    onClick={() => moveFile(idx, 1)}
                    disabled={idx === pdfFiles.length - 1}
                    title="Move down"
                  >
                    ↓
                  </button>
                  <button
                    className={styles.removeBtn}
                    onClick={() => removeFile(idx)}
                    title="Remove"
                  >
                    ✕
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Progress bar */}
          {isMerging && (
            <div className={styles.progressContainer}>
              <div
                className={styles.progressBar}
                style={{ width: `${progress}%` }}
              />
            </div>
          )}

          {/* Merge / Result */}
          {!mergedBlobUrl ? (
            <button
              className={styles.mergeBtn}
              onClick={handleMerge}
              disabled={isMerging || pdfFiles.length < 2}
            >
              {isMerging
                ? `Merging... ${progress}%`
                : `Merge ${pdfFiles.length} PDFs`}
            </button>
          ) : (
            <div className={styles.resultSection}>
              <div className={styles.successBanner}>
                <svg
                  width="20"
                  height="20"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <polyline points="20 6 9 17 4 12" />
                </svg>
                PDFs merged successfully!
              </div>
              <button className={styles.downloadBtn} onClick={handleDownload}>
                Download Merged PDF
              </button>
              <button className={styles.resetBtn} onClick={clearAll}>
                Merge More PDFs
              </button>
            </div>
          )}
        </>
      )}

      {/* Error */}
      {error && <div className={styles.error}>{error}</div>}
    </div>
  );
};

export default MergePdf;
