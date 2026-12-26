declare module 'multer' {
  export interface StorageEngine {}
  export interface Options { storage?: any; limits?: any; fileFilter?: any; }
  export interface MulterOptions extends Options {}
  export interface FileFilterCallback { (error: Error | null, acceptFile?: boolean): void; }
  export interface File { fieldname: string; originalname: string; encoding: string; mimetype: string; size: number; destination: string; filename: string; path: string; }
  export function diskStorage(options: any): any;
  const multer: any; export default multer;
}
