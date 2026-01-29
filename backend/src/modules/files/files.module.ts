import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { MulterModule } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import { extname } from 'path';
import { v4 as uuidv4 } from 'uuid';
import * as multerS3 from 'multer-s3';
import * as AWS from 'aws-sdk';
import { FilesService } from './files.service';

/** Validate AWS region to mitigate GHSA-j965-2qgj-vjmq (region parameter). */
function getValidAwsRegion(region: unknown): string {
  if (typeof region !== 'string' || !region) return 'eu-central-1';
  // AWS region format: xx-xxxx-n (e.g. eu-central-1, us-east-1)
  if (!/^[a-z]{2}-[a-z]+-\d{1,2}$/.test(region)) return 'eu-central-1';
  return region;
}
import { FilesController } from './files.controller';
import { PrismaModule } from 'src/modules/shared/database/prisma.module';

@Module({
  imports: [
    MulterModule.registerAsync({
      imports: [ConfigModule],
      useFactory: async (configService: ConfigService) => {
        const nodeEnv = configService.get('nodeEnv');
        const maxFileSize = 10 * 1024 * 1024; // 10MB

        if (nodeEnv === 'production' && configService.get('aws.accessKeyId')) {
          // S3 storage for production
          const s3 = new AWS.S3({
            accessKeyId: configService.get('aws.accessKeyId'),
            secretAccessKey: configService.get('aws.secretAccessKey'),
            region: getValidAwsRegion(configService.get('aws.region')),
          });

          return {
            storage: multerS3({
              s3,
              bucket: configService.get('aws.s3Bucket'),
              acl: 'public-read',
              key: (req, file, cb) => {
                const filename = `${uuidv4()}${extname(file.originalname)}`;
                cb(null, `uploads/${filename}`);
              },
            }),
            limits: { fileSize: maxFileSize },
            fileFilter: (req, file, cb) => {
              const allowedTypes = /jpeg|jpg|png|gif|pdf|doc|docx/;
              const isValid = allowedTypes.test(
                extname(file.originalname).toLowerCase(),
              );
              if (isValid) {
                cb(null, true);
              } else {
                cb(new Error('Invalid file type'), false);
              }
            },
          };
        } else {
          // Local storage for development
          return {
            storage: diskStorage({
              destination: './uploads',
              filename: (req, file, cb) => {
                const filename = `${uuidv4()}${extname(file.originalname)}`;
                cb(null, filename);
              },
            }),
            limits: { fileSize: maxFileSize },
            fileFilter: (req, file, cb) => {
              const allowedTypes = /jpeg|jpg|png|gif|pdf|doc|docx/;
              const isValid = allowedTypes.test(
                extname(file.originalname).toLowerCase(),
              );
              if (isValid) {
                cb(null, true);
              } else {
                cb(new Error('Invalid file type'), false);
              }
            },
          };
        }
      },
      inject: [ConfigService],
    }),
     ConfigModule,
     PrismaModule, // ДОБАВИТЬ этот импорт
  ],
  controllers: [FilesController],
  providers: [FilesService],
  exports: [FilesService],
})
export class FilesModule {}