import { FileFieldsInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import { extname } from 'path';

/**
 * Reusable dynamic file upload interceptor.
 * Example:
 * @UseInterceptors(FileUploadInterceptor(['photo', 'vehiclePhoto']))
 */
export function FileUploadInterceptor(fields: string[], folder = './temp') {
  return FileFieldsInterceptor(
    fields.map((name) => ({ name, maxCount: 1 })),
    {
      storage: diskStorage({
        destination: folder,
        filename: (_req, file, callback) => {
          const uniqueName = `${Date.now()}-${Math.round(
            Math.random() * 1e9,
          )}${extname(file.originalname)}`;
          callback(null, uniqueName);
        },
      }),
      limits: { fileSize: 10 * 1024 * 1024 }, // 10 MB
    },
  );
}
