import * as mammoth from 'mammoth';
import * as pdfjs from 'pdfjs-dist';
import { marked } from 'marked';
import heic2any from 'heic2any';

// Configure PDF.js worker
pdfjs.GlobalWorkerOptions.workerSrc = `//cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjs.version}/pdf.worker.min.js`;

export interface ParsedPage {
  content: string | HTMLCanvasElement | Blob;
  pageNumber: number;
  type: 'html' | 'canvas' | 'text' | 'image';
}

export class ParserService {
  static async parseFile(file: File): Promise<ParsedPage[]> {
    const extension = file.name.split('.').pop()?.toLowerCase();

    switch (extension) {
      case 'docx':
        return this.parseDocx(file);
      case 'pdf':
        return this.parsePdf(file);
      case 'md':
        return this.parseMarkdown(file);
      case 'html':
        return this.parseHtml(file);
      case 'heic':
        return this.parseHeic(file);
      default:
        // For images or unsupported, wrap as single page
        return [{ content: file, pageNumber: 1, type: 'image' }];
    }
  }

  private static async parseHeic(file: File): Promise<ParsedPage[]> {
    const convertedBlob = await heic2any({
      blob: file,
      toType: 'image/jpeg',
    });
    const blob = Array.isArray(convertedBlob) ? convertedBlob[0] : convertedBlob;
    return [{ content: blob, pageNumber: 1, type: 'image' }];
  }

  private static async parseDocx(file: File): Promise<ParsedPage[]> {
    const arrayBuffer = await file.arrayBuffer();
    const result = await mammoth.convertToHtml({ arrayBuffer });
    return [{ content: result.value, pageNumber: 1, type: 'html' }];
  }

  private static async parsePdf(file: File): Promise<ParsedPage[]> {
    const arrayBuffer = await file.arrayBuffer();
    const loadingTask = pdfjs.getDocument({ data: arrayBuffer });
    const pdf = await loadingTask.promise;
    const pages: ParsedPage[] = [];

    for (let i = 1; i <= pdf.numPages; i++) {
      const page = await pdf.getPage(i);
      const viewport = page.getViewport({ scale: 2 }); // High res default
      const canvas = document.createElement('canvas');
      const context = canvas.getContext('2d');
      canvas.height = viewport.height;
      canvas.width = viewport.width;

      if (context) {
        await page.render({ canvasContext: context, viewport, canvas: canvas }).promise;
        pages.push({ content: canvas, pageNumber: i, type: 'canvas' });
      }
    }
    return pages;
  }

  private static async parseMarkdown(file: File): Promise<ParsedPage[]> {
    const text = await file.text();
    const html = await marked(text);
    return [{ content: html, pageNumber: 1, type: 'html' }];
  }

  private static async parseHtml(file: File): Promise<ParsedPage[]> {
    const html = await file.text();
    return [{ content: html, pageNumber: 1, type: 'html' }];
  }
}
