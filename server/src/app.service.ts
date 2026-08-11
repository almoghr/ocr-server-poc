import { Injectable, InternalServerErrorException } from '@nestjs/common';
import * as Tesseract from 'tesseract.js';
const pdfParse = require('pdf-parse');

@Injectable()
export class AppService {
  async validateReceiptTotal(fileBuffer: Buffer, mimetype: string, expectedTotal: string): Promise<{ match: boolean; message?: string; extractedText?: string }> {
    try {
      let extractedText = '';

      if (mimetype === 'application/pdf') {
        const data = await pdfParse(fileBuffer);
        extractedText = data.text;
      } else {
        // Run OCR on the image buffer, using Hebrew and English to catch numbers and text
        const result = await Tesseract.recognize(fileBuffer, 'heb', {
          logger: m => console.log(m)
        });
        extractedText = result.data.text;
      }

      console.log('--- Extracted Text ---');
      console.log(extractedText);
      console.log('----------------------');
      console.log(`Expected Total: ${expectedTotal}`);

      let textToSearch = extractedText;
      const lines = extractedText.split('\n');
      const totalLine = lines.find(line => line.search(/סה["״]כ/) !== -1);
      if (totalLine) {
        textToSearch = totalLine;
      }

      // Extract all numbers from the text
      const numberRegex = /\d+([\.,]\d+)?/g;
      const foundNumbers = textToSearch.match(numberRegex);
      
      const expectedNum = parseFloat(expectedTotal.replace(',', '.'));

      if (foundNumbers) {
        for (const numStr of foundNumbers) {
          const num = parseFloat(numStr.replace(',', '.'));
          if (num === expectedNum) {
            return { match: true, extractedText };
          }
        }
      }

      return {
        match: false,
        message: `Could not find the total "${expectedTotal}" in the receipt.`,
        extractedText
      };

    } catch (error) {
      console.error('OCR Error:', error);
      throw new InternalServerErrorException('Failed to process image with OCR service');
    }
  }
}
