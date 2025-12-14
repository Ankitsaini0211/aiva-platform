import {
    Controller,
    Post,
    UseInterceptors,
    UploadedFile,
    UseGuards,
    Request,
    Get,
    Param,
    Res,
    BadRequestException
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import { extname, join } from 'path';
import { v4 as uuidv4 } from 'uuid';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { Response } from 'express';
import { existsSync } from 'fs';

@Controller('files')
export class FilesController {
    private uploadPath = join(process.cwd(), 'uploads');

    @Post('upload')
    @UseGuards(JwtAuthGuard)
    @UseInterceptors(
        FileInterceptor('file', {
            storage: diskStorage({
                destination: './uploads',
                filename: (req, file, cb) => {
                    const uniqueName = `${uuidv4()}${extname(file.originalname)}`;
                    cb(null, uniqueName);
                },
            }),
            limits: {
                fileSize: 10 * 1024 * 1024, // 10MB limit
            },
            fileFilter: (req, file, cb) => {
                // Accept images only
                if (file.mimetype.match(/\/(jpg|jpeg|png|gif)$/)) {
                    cb(null, true);
                } else {
                    cb(new BadRequestException('Only image files are allowed'), false);
                }
            },
        }),
    )
    async uploadFile(@UploadedFile() file: Express.Multer.File, @Request() req) {
        if (!file) {
            throw new BadRequestException('No file uploaded');
        }

        const fileUrl = `http://localhost:3002/files/${file.filename}`;

        return {
            filename: file.filename,
            originalName: file.originalname,
            size: file.size,
            mimetype: file.mimetype,
            url: fileUrl,
        };
    }

    @Get(':filename')
    async getFile(@Param('filename') filename: string, @Res() res: Response) {
        const filePath = join(this.uploadPath, filename);

        if (!existsSync(filePath)) {
            throw new BadRequestException('File not found');
        }

        return res.sendFile(filePath);
    }
}
