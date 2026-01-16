import { FileText, Image, Film, Music, Box, Code, File } from 'lucide-react';

export const MAX_FILE_SIZE_MB = 50; // 50MB limit for demo

export const APP_NAME = "OrbitShare AI";

// Helper to map mime types to icons
export const getIconForType = (mimeType: string, fileName: string) => {
  if (mimeType.startsWith('image/')) return Image;
  if (mimeType.startsWith('video/')) return Film;
  if (mimeType.startsWith('audio/')) return Music;
  if (mimeType.includes('pdf') || mimeType.includes('document') || mimeType.includes('text')) return FileText;
  if (fileName.endsWith('.zip') || fileName.endsWith('.rar') || fileName.endsWith('.7z')) return Box;
  if (fileName.endsWith('.js') || fileName.endsWith('.ts') || fileName.endsWith('.tsx') || fileName.endsWith('.html') || fileName.endsWith('.json')) return Code;
  return File;
};
