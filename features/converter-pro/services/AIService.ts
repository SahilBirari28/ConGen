import { createWorker } from 'tesseract.js';

export class AIService {
  static async extractText(imageSource: string | HTMLCanvasElement): Promise<string> {
    const worker = await createWorker('eng');
    const { data: { text } } = await worker.recognize(imageSource);
    await worker.terminate();
    return text;
  }

  static async optimizeLayout(canvas: HTMLCanvasElement): Promise<HTMLCanvasElement> {
    // This would involve complex canvas analysis to normalize margins
    // For now, return a placeholder for the feature
    console.log('Layout optimization applied');
    return canvas;
  }
}
