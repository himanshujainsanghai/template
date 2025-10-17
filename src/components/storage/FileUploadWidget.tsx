import { useSupabaseStorage } from "@/hooks/useSupabaseStorage";
import { FileItem, FileUploadConfig } from "@/types/storage";
import React, { useRef, useState, useEffect } from "react";

interface FileUploadWidgetProps {
  config: FileUploadConfig;
  onUploadComplete?: (result: any) => void;
  onError?: (error: string) => void;
  showFileList?: boolean;
  multiple?: boolean;
  className?: string;
}

export const FileUploadWidget: React.FC<FileUploadWidgetProps> = ({
  config,
  onUploadComplete,
  onError,
  showFileList = true,
  multiple = false,
  className = "",
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [files, setFiles] = useState<FileItem[]>([]);
  const [dragActive, setDragActive] = useState(false);

  const {
    uploadFile,
    uploadMultipleFiles,
    fetchFiles,
    deleteFile,
    getFileUrl,
    isUploading,
    isLoading,
    uploadProgress,
  } = useSupabaseStorage(config);

  useEffect(() => {
    if (showFileList) {
      loadFiles();
    }
  }, [showFileList]);

  const loadFiles = async () => {
    const fileList = await fetchFiles();
    setFiles(fileList);
  };

  const handleFileSelect = async (selectedFiles: File[]) => {
    try {
      if (multiple) {
        const results = await uploadMultipleFiles(selectedFiles);
        const errors = results.filter((r) => !r.success);

        if (errors.length > 0) {
          onError?.(errors.map((e) => e.error).join(", "));
        } else {
          onUploadComplete?.(results);
          if (showFileList) loadFiles();
        }
      } else {
        const result = await uploadFile(selectedFiles[0]);

        if (result.success) {
          onUploadComplete?.(result);
          if (showFileList) loadFiles();
        } else {
          onError?.(result.error || "Upload failed");
        }
      }
    } catch (error) {
      onError?.(error instanceof Error ? error.message : "Upload failed");
    }
  };

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFiles = Array.from(e.target.files || []);
    if (selectedFiles.length > 0) {
      handleFileSelect(selectedFiles);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragActive(false);

    const droppedFiles = Array.from(e.dataTransfer.files);
    if (droppedFiles.length > 0) {
      handleFileSelect(droppedFiles);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setDragActive(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setDragActive(false);
  };

  const handleDelete = async (filePath: string) => {
    const success = await deleteFile(filePath);
    if (success) {
      loadFiles();
    } else {
      console.error("Failed to delete file:", filePath);
    }
  };

  const formatFileSize = (bytes: number): string => {
    if (bytes === 0) return "0 Bytes";
    const k = 1024;
    const sizes = ["Bytes", "KB", "MB", "GB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
  };

  return (
    <div className={`file-upload-widget ${className}`}>
      {/* Upload Area */}
      <div
        className={`upload-area ${dragActive ? "drag-active" : ""} ${
          isUploading ? "uploading" : ""
        }`}
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onClick={() => fileInputRef.current?.click()}
        style={{
          border: "2px dashed #ccc",
          borderRadius: "8px",
          padding: "20px",
          textAlign: "center",
          cursor: isUploading ? "not-allowed" : "pointer",
          backgroundColor: dragActive ? "#f0f0f0" : "transparent",
          transition: "all 0.3s ease",
        }}
      >
        <input
          ref={fileInputRef}
          type="file"
          multiple={multiple}
          onChange={handleFileInput}
          style={{ display: "none" }}
          accept={config.allowedFileTypes?.join(",")}
          disabled={isUploading}
        />

        {isUploading ? (
          <div>
            <p>Uploading...</p>
            <div
              style={{
                width: "100%",
                backgroundColor: "#e0e0e0",
                borderRadius: "4px",
                height: "8px",
                margin: "10px 0",
              }}
            >
              <div
                style={{
                  width: `${uploadProgress}%`,
                  backgroundColor: "#4CAF50",
                  height: "100%",
                  borderRadius: "4px",
                  transition: "width 0.3s ease",
                }}
              />
            </div>
          </div>
        ) : (
          <div>
            <p>📁 Click or drag files to upload</p>
            <p style={{ fontSize: "12px", color: "#666" }}>
              Max size: {config.maxFileSize || 6}MB
              {config.allowedFileTypes &&
                ` • Types: ${config.allowedFileTypes.join(", ")}`}
            </p>
          </div>
        )}
      </div>

      {/* File List */}
      {showFileList && (
        <div className="file-list" style={{ marginTop: "20px" }}>
          <h4>Uploaded Files</h4>
          {isLoading ? (
            <p>Loading files...</p>
          ) : files.length === 0 ? (
            <p style={{ color: "#666" }}>No files uploaded yet</p>
          ) : (
            <div style={{ maxHeight: "300px", overflowY: "auto" }}>
              {files.map((file) => (
                <div
                  key={file.id}
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    padding: "8px",
                    border: "1px solid #eee",
                    borderRadius: "4px",
                    marginBottom: "8px",
                  }}
                >
                  <div>
                    <strong>{file.name}</strong>
                    <br />
                    <small style={{ color: "#666" }}>
                      {formatFileSize(file.size)} •{" "}
                      {new Date(file.created_at).toLocaleDateString()}
                    </small>
                  </div>
                  <div>
                    <button
                      onClick={() => window.open(file.public_url, "_blank")}
                      style={{
                        marginRight: "8px",
                        padding: "4px 8px",
                        backgroundColor: "#007bff",
                        color: "white",
                        border: "none",
                        borderRadius: "4px",
                        cursor: "pointer",
                      }}
                    >
                      View
                    </button>
                    <button
                      onClick={() => handleDelete(file.fullPath)}
                      style={{
                        padding: "4px 8px",
                        backgroundColor: "#dc3545",
                        color: "white",
                        border: "none",
                        borderRadius: "4px",
                        cursor: "pointer",
                      }}
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
