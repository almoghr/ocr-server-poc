import { Controller, Post, UseInterceptors, UploadedFile, Body, BadRequestException } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { AppService } from './app.service';

@Controller('ocr')
export class AppController {
  constructor(private readonly appService: AppService) {}

  @Post('validate')
  @UseInterceptors(FileInterceptor('image'))
  async validateReceipt(
    @UploadedFile() file: Express.Multer.File,
    @Body('expectedTotal') expectedTotal: string,
  ) {
    if (!file) {
      throw new BadRequestException('Image file is required');
    }
    if (!expectedTotal) {
      throw new BadRequestException('expectedTotal is required');
    }

    return this.appService.validateReceiptTotal(file.buffer, file.mimetype, expectedTotal);
  }
}
