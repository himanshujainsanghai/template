// types/storage.ts
export interface FileUploadConfig {
  bucketName: string;
  supabaseUrl: string;
  supabaseKey: string;
  maxFileSize?: number; // in MB, default 6MB
  allowedFileTypes?: string[];
  folderPath?: string;
}

export interface UploadResult {
  success: boolean;
  data?: {
    path: string;
    fullPath: string;
    id: string;
    publicUrl?: string;
  };
  error?: string;
}

export interface FileItem {
  name: string;
  id: string;
  size: number;
  created_at: string;
  updated_at: string;
  public_url?: string;
  fullPath: string;
}
