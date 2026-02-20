import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { MulterModule } from '@nestjs/platform-express';
import { diskStorage, type StorageEngine } from 'multer';
import { extname } from 'path';
import { v4 as uuidv4 } from 'uuid';

/** Typed wrappers so ESLint can resolve call targets (path/uuid types may be unresolved) */
const getExt = (p: string): string => extname(p);
const nextUuid = (): string => (uuidv4 as () => string)();
import type { S3 } from 'aws-sdk';
import * as multerS3Module from 'multer-s3';
import * as AWS from 'aws-sdk';

/** multer-s3 has no/broken types; treat as factory returning StorageEngine */
const createMulterS3 = multerS3Module as (opts: {
  s3: S3;
  bucket: string | undefined;
  acl: string;
  key: (
    req: unknown,
    file: Express.Multer.File,
    cb: (err: Error | null, key: string) => void,
  ) => void;
}) => StorageEngine;
import { FilesService } from './files.service';

/** Allowed B2 region format (e.g. eu-central-003, us-west-004). Mitigates injection. */
const B2_REGION_REGEX = /^[a-z]{2}-[a-z]+-\d{3}$/;

function getValidB2Region(region: unknown): string {
  if (typeof region !== 'string' || !region) return 'eu-central-003';
  if (!B2_REGION_REGEX.test(region)) return 'eu-central-003';
  return region;
}

/** Build B2 endpoint from region. HTTPS only. */
function getB2Endpoint(region: string): string {
  return `https://s3.${region}.backblazeb2.com`;
}

/** Validate custom B2 endpoint: HTTPS and backblazeb2.com only (SSRF mitigation). */
function getValidB2Endpoint(custom: unknown, fallback: string): string {
  if (typeof custom !== 'string' || !custom.trim()) return fallback;
  try {
    const u = new URL(custom.trim());
    if (u.protocol !== 'https:') return fallback;
    if (!u.hostname.endsWith('.backblazeb2.com')) return fallback;
    return u.origin;
  } catch {
    return fallback;
  }
}

import { FilesController } from './files.controller';
import { PrismaModule } from 'src/modules/shared/database/prisma.module';

@Module({
  imports: [
    MulterModule.registerAsync({
      imports: [ConfigModule],
      useFactory: (configService: ConfigService) => {
        const nodeEnv = configService.get<string>('nodeEnv');
        const maxFileSize = 10 * 1024 * 1024; // 10MB

        const b2KeyId = configService.get<string>('b2.applicationKeyId');

        if (nodeEnv === 'production' && b2KeyId) {
          // Backblaze B2 (S3-compatible)
          const b2Region = getValidB2Region(configService.get('b2.region'));
          const defaultEndpoint = getB2Endpoint(b2Region);
          const endpoint = getValidB2Endpoint(
            configService.get('b2.endpoint'),
            defaultEndpoint,
          );
          const s3 = new AWS.S3({
            accessKeyId: b2KeyId,
            secretAccessKey: configService.get<string>('b2.applicationKey'),
            region: b2Region,
            endpoint,
            s3ForcePathStyle: true,
            signatureVersion: 'v4',
          });

          return {
            storage: createMulterS3({
              s3,
              bucket: configService.get<string>('b2.bucket'),
              acl: 'public-read',
              key: (req, file, cb) => {
                const filename = `${nextUuid()}${getExt(file.originalname)}`;
                cb(null, `uploads/${filename}`);
              },
            }),
            limits: { fileSize: maxFileSize },
            fileFilter: (req, file, cb) => {
              const allowedTypes = /jpeg|jpg|png|gif|pdf|doc|docx/;
              const isValid = allowedTypes.test(
                getExt(file.originalname).toLowerCase(),
              );
              if (isValid) {
                cb(null, true);
              } else {
                cb(new Error('Invalid file type'), false);
              }
            },
          };
        }

        {
          // Local storage for development
          return {
            storage: diskStorage({
              destination: './uploads',
              filename: (req, file, cb) => {
                const filename = `${nextUuid()}${getExt(file.originalname)}`;
                cb(null, filename);
              },
            }),
            limits: { fileSize: maxFileSize },
            fileFilter: (req, file, cb) => {
              const allowedTypes = /jpeg|jpg|png|gif|pdf|doc|docx/;
              const isValid = allowedTypes.test(
                getExt(file.originalname).toLowerCase(),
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
    PrismaModule,
  ],
  controllers: [FilesController],
  providers: [FilesService],
  exports: [FilesService],
})
export class FilesModule {}
