"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AppService = void 0;
const common_1 = require("@nestjs/common");
const Tesseract = require("tesseract.js");
const pdfParse = require('pdf-parse');
let AppService = class AppService {
    async validateReceiptTotal(fileBuffer, mimetype, expectedTotal) {
        try {
            let extractedText = '';
            if (mimetype === 'application/pdf') {
                const data = await pdfParse(fileBuffer);
                extractedText = data.text;
            }
            else {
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
        }
        catch (error) {
            console.error('OCR Error:', error);
            throw new common_1.InternalServerErrorException('Failed to process image with OCR service');
        }
    }
};
exports.AppService = AppService;
exports.AppService = AppService = __decorate([
    (0, common_1.Injectable)()
], AppService);
//# sourceMappingURL=app.service.js.map