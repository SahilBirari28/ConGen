export interface ConversionOptions {
  dpi: 72 | 150 | 300;
  pageSize: 'A4' | 'Letter' | 'Instagram-Post' | 'Instagram-Story' | 'Custom';
  customWidth?: number;
  customHeight?: number;
  background: 'transparent' | 'white' | string;
  watermark?: {
    text?: string;
    image?: string;
    opacity: number;
    position: 'center' | 'top-right' | 'bottom-right' | 'bottom-left';
  };
  clarityEnhance: boolean;
  smartCrop: boolean;
  outputFormat?: string;
  quality?: number;
}

export class ProcessorService {
  static async process(
    source: HTMLCanvasElement | string | Blob,
    options: ConversionOptions
  ): Promise<string> {
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Canvas context failed');

    const img = await this.loadImage(source);
    
    // 1. Calculate Dimensions based on DPI and Page Size
    const { width, height } = this.calculateDimensions(img, options);
    
    canvas.width = width;
    canvas.height = height;

    // 2. Background
    if (options.background !== 'transparent') {
      ctx.fillStyle = options.background;
      ctx.fillRect(0, 0, width, height);
    }

    // 3. Draw Main Image (with scaling)
    const scale = Math.min(width / img.width, height / img.height);
    const x = (width - img.width * scale) / 2;
    const y = (height - img.height * scale) / 2;
    
    if (options.clarityEnhance) {
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';
    }

    ctx.drawImage(img, x, y, img.width * scale, img.height * scale);

    // 4. Smart Cropping (Whitespace removal)
    if (options.smartCrop) {
      // Logic for smart cropping would go here (analyzing pixel data)
    }

    // 5. Watermark
    if (options.watermark) {
      await this.applyWatermark(ctx, options.watermark, width, height);
    }

    return canvas.toDataURL(options.outputFormat || 'image/png', options.quality !== undefined ? options.quality : 0.9);
  }

  private static loadImage(source: HTMLCanvasElement | string | Blob): Promise<HTMLImageElement> {
    return new Promise((resolve, reject) => {
      const img = new Image();
      if (typeof source === 'string') {
        img.src = source;
      } else if (source instanceof HTMLCanvasElement) {
        img.src = source.toDataURL();
      } else if (source instanceof Blob) {
        img.src = URL.createObjectURL(source);
      }
      img.onload = () => resolve(img);
      img.onerror = reject;
    });
  }

  private static calculateDimensions(img: HTMLImageElement, options: ConversionOptions) {
    const dpiScale = options.dpi / 72;
    
    switch (options.pageSize) {
      case 'A4': return { width: 595 * dpiScale, height: 842 * dpiScale };
      case 'Letter': return { width: 612 * dpiScale, height: 792 * dpiScale };
      case 'Instagram-Post': return { width: 1080, height: 1080 };
      case 'Instagram-Story': return { width: 1080, height: 1920 };
      case 'Custom': return { 
        width: (options.customWidth || img.width) * dpiScale, 
        height: (options.customHeight || img.height) * dpiScale 
      };
      default: return { width: img.width * dpiScale, height: img.height * dpiScale };
    }
  }

  private static async applyWatermark(
    ctx: CanvasRenderingContext2D, 
    watermark: NonNullable<ConversionOptions['watermark']>,
    w: number, h: number
  ) {
    ctx.save();
    ctx.globalAlpha = watermark.opacity;
    
    if (watermark.text) {
      ctx.font = `${w / 20}px Arial`;
      ctx.fillStyle = 'rgba(0,0,0,0.5)';
      const textWidth = ctx.measureText(watermark.text).width;
      ctx.fillText(watermark.text, w - textWidth - 20, h - 20);
    }
    
    if (watermark.image) {
      const wmImg = await this.loadImage(watermark.image);
      const wmSize = w / 5;
      ctx.drawImage(wmImg, w - wmSize - 20, h - wmSize - 20, wmSize, wmSize);
    }
    
    ctx.restore();
  }
}
