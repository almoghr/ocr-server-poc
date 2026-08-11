import { AppService } from './app.service';
export declare class AppController {
    private readonly appService;
    constructor(appService: AppService);
    validateReceipt(file: Express.Multer.File, expectedTotal: string): Promise<{
        match: boolean;
        message?: string;
        extractedText?: string;
    }>;
}
