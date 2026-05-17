import { jsPDF } from 'jspdf';
import { Document, Packer, Paragraph, TextRun } from 'docx';

export class ExportService {
  static async exportToPDF(images: string[]): Promise<Blob> {
    const pdf = new jsPDF();
    
    for (let i = 0; i < images.length; i++) {
      if (i > 0) pdf.addPage();
      const imgProps = pdf.getImageProperties(images[i]);
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = (imgProps.height * pdfWidth) / imgProps.width;
      pdf.addImage(images[i], 'JPEG', 0, 0, pdfWidth, pdfHeight);
    }
    
    return pdf.output('blob');
  }

  static async exportToDocx(text: string): Promise<Blob> {
    const doc = new Document({
      sections: [
        {
          properties: {},
          children: text.split('\n').map(line => 
            new Paragraph({
              children: [new TextRun(line)],
            })
          ),
        },
      ],
    });
    return Packer.toBlob(doc);
  }

  static exportToTxt(text: string): Blob {
    return new Blob([text], { type: 'text/plain' });
  }
}
