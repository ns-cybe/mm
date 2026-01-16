export interface FileMetadata {
  id: string;
  name: string;
  size: number;
  type: string;
  uploadDate: number;
  description?: string;
  aiAnalyzing: boolean;
  category?: string;
  blobUrl?: string; // In-memory blob URL for the session
  fileReference?: File; // Reference to the actual file object (memory only)
}

export enum FileCategory {
  DOCUMENT = 'Document',
  IMAGE = 'Image',
  VIDEO = 'Video',
  AUDIO = 'Audio',
  ARCHIVE = 'Archive',
  CODE = 'Code',
  OTHER = 'Other'
}

export interface AIGenerationResult {
  description: string;
  category: string;
}
