// hooks/useSupabaseStorage.ts
import { FileItem, FileUploadConfig, UploadResult } from "@/types/storage";
import { createClient, SupabaseClient } from "@supabase/supabase-js";
import { useState, useCallback, useMemo } from "react";

export const useSupabaseStorage = (config: FileUploadConfig) => {
  const [isUploading, setIsUploading] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);

  const supabase: SupabaseClient = useMemo(
    () => createClient(config.supabaseUrl, config.supabaseKey),
    [config.supabaseUrl, config.supabaseKey]
  );

  const validateFile = useCallback(
    (file: File): string | null => {
      const maxSize = (config.maxFileSize || 6) * 1024 * 1024;
      if (file.size > maxSize) {
        return `File size must be less than ${config.maxFileSize || 6}MB`;
      }

      if (config.allowedFileTypes?.length) {
        const fileType = file.type;
        const fileExtension = `.${file.name.split(".").pop()?.toLowerCase()}`;

        const isAllowed = config.allowedFileTypes.some((type) =>
          type.includes("/") ? fileType === type : fileExtension === type
        );

        if (!isAllowed) {
          return `File type not allowed. Allowed types: ${config.allowedFileTypes.join(
            ", "
          )}`;
        }
      }

      return null;
    },
    [config.maxFileSize, config.allowedFileTypes]
  );

  const generateFilePath = useCallback(
    (fileName: string): string => {
      const timestamp = Date.now();
      const randomId = Math.random().toString(36).substring(2, 15);
      const extension = fileName.split(".").pop();
      const sanitizedName = fileName.replace(/[^a-zA-Z0-9.-]/g, "_");

      const uniqueFileName = `${timestamp}_${randomId}_${sanitizedName}`;

      // Security: Using user UUID as folder path ensures automatic isolation
      // Each user's files are stored in their own folder: {user_id}/{filename}
      // This works with Supabase RLS policies for secure access control
      return config.folderPath
        ? `${config.folderPath}/${uniqueFileName}`
        : uniqueFileName;
    },
    [config.folderPath]
  );

  const uploadFile = useCallback(
    async (file: File): Promise<UploadResult> => {
      setIsUploading(true);
      setUploadProgress(0);

      try {
        const validationError = validateFile(file);
        if (validationError) {
          return { success: false, error: validationError };
        }

        const filePath = generateFilePath(file.name);

        // Log the file path for debugging (remove in production)
        console.log(`Uploading file to path: ${filePath}`);

        const { data, error } = await supabase.storage
          .from(config.bucketName)
          .upload(filePath, file, {
            cacheControl: "3600",
            upsert: false,
          });

        if (error) {
          console.error("Upload error:", error);
          return { success: false, error: error.message };
        }

        // Get public URL if bucket is public
        const {
          data: { publicUrl },
        } = supabase.storage.from(config.bucketName).getPublicUrl(filePath);

        console.log(`File uploaded successfully: ${filePath}`);
        return {
          success: true,
          data: {
            path: data.path,
            fullPath: data.fullPath,
            id: data.id,
            publicUrl: publicUrl,
          },
        };
      } catch (error) {
        console.error("Upload exception:", error);
        return {
          success: false,
          error: error instanceof Error ? error.message : "Upload failed",
        };
      } finally {
        setIsUploading(false);
        setUploadProgress(0);
      }
    },
    [supabase, config.bucketName, validateFile, generateFilePath]
  );

  const uploadMultipleFiles = useCallback(
    async (files: File[]): Promise<UploadResult[]> => {
      const results: UploadResult[] = [];

      for (let i = 0; i < files.length; i++) {
        setUploadProgress((i / files.length) * 100);
        const result = await uploadFile(files[i]);
        results.push(result);
      }

      return results;
    },
    [uploadFile]
  );

  const fetchFiles = useCallback(
    async (folderPath?: string): Promise<FileItem[]> => {
      setIsLoading(true);

      try {
        // Use the user's folder path for secure file listing
        const targetFolder = folderPath || config.folderPath || "";
        console.log(`Fetching files from folder: ${targetFolder}`);

        const { data, error } = await supabase.storage
          .from(config.bucketName)
          .list(targetFolder, {
            limit: 100,
            offset: 0,
          });

        if (error) {
          console.error("Fetch files error:", error);
          throw new Error(error.message);
        }

        return (
          data?.map((file) => {
            const fileFullPath = `${targetFolder}/${file.name}`;
            return {
              name: file.name,
              id: file.id || file.name,
              size: file.metadata?.size || 0,
              created_at: file.created_at || "",
              updated_at: file.updated_at || "",
              public_url: supabase.storage
                .from(config.bucketName)
                .getPublicUrl(fileFullPath).data.publicUrl,
              // Add the full path for deletion
              fullPath: fileFullPath,
            };
          }) || []
        );
      } catch (error) {
        console.error("Error fetching files:", error);
        return [];
      } finally {
        setIsLoading(false);
      }
    },
    [supabase, config.bucketName, config.folderPath]
  );

  const deleteFile = useCallback(
    async (filePath: string): Promise<boolean> => {
      try {
        console.log(`Attempting to delete file: ${filePath}`);
        const { error } = await supabase.storage
          .from(config.bucketName)
          .remove([filePath]);

        if (error) {
          console.error("Delete error:", error);
          return false;
        }

        console.log(`File deleted successfully: ${filePath}`);
        return true;
      } catch (error) {
        console.error("Error deleting file:", error);
        return false;
      }
    },
    [supabase, config.bucketName]
  );

  const getFileUrl = useCallback(
    (filePath: string): string => {
      return supabase.storage.from(config.bucketName).getPublicUrl(filePath)
        .data.publicUrl;
    },
    [supabase, config.bucketName]
  );

  return {
    uploadFile,
    uploadMultipleFiles,
    fetchFiles,
    deleteFile,
    getFileUrl,
    isUploading,
    isLoading,
    uploadProgress,
  };
};
