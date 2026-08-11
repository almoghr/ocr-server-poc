export declare class AppService {
    validateReceiptTotal(fileBuffer: Buffer, mimetype: string, expectedTotal: string): Promise<{
        match: boolean;
        message?: string;
        extractedText?: string;
    }>;
}
