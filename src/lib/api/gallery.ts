import axios from 'axios';
import { apiClient, handleApiError } from '../apiClient';
import type { GalleryMedia, ApiResponse } from '@/types/gallery';

const BACKEND_URL =
  process.env.NEXT_PUBLIC_BACKEND_URL ||
  (typeof window !== 'undefined'
    ? `${window.location.protocol}//${window.location.hostname}:8000`
    : 'http://localhost:8000');

/** Upload one or more photo/video files directly to FastAPI (/api/v1/gallery/media),
 *  bypassing the Next.js rewrite proxy so 10+ GB (24h) footage uploads stream without body-size or proxy-timeout limits. */
export async function uploadGalleryMedia(
  files: File[] | File,
  mediaType: 'photo' | 'video' = 'video',
): Promise<ApiResponse<GalleryMedia[]>> {
  try {
    const fileArray = Array.isArray(files) ? files : [files];
    const formData = new FormData();
    fileArray.forEach((f) => formData.append('files', f));
    formData.append('media_type', mediaType);

    const headers: Record<string, string> = {};
    if (typeof window !== 'undefined') {
      const token =
        localStorage.getItem('vigilens_access_token') ||
        localStorage.getItem('access_token');
      if (token) {
        headers.Authorization = `Bearer ${token}`;
      }
    }

    const response = await axios.post<ApiResponse<GalleryMedia[]>>(
      `${BACKEND_URL}/api/v1/gallery/media`,
      formData,
      {
        headers,
        withCredentials: true,
        timeout: 0, // No timeout for multi-GB (up to 24h) video uploads
        maxBodyLength: Infinity,
        maxContentLength: Infinity,
      },
    );
    return response.data;
  } catch (error) {
    return handleApiError(error, 'Failed to upload video media to gallery');
  }
}

/** List all uploaded gallery media for the current tenant */
export async function listGalleryMedia(
  mediaType?: 'photo' | 'video',
): Promise<ApiResponse<GalleryMedia[]>> {
  try {
    const params = mediaType ? { media_type: mediaType } : {};
    const response = await apiClient.get<ApiResponse<GalleryMedia[]>>('/gallery/media', { params });
    return response.data;
  } catch (error) {
    return handleApiError(error, 'Failed to list gallery media');
  }
}

/** Delete a single gallery media item */
export async function deleteGalleryMedia(mediaId: string): Promise<ApiResponse<null>> {
  try {
    const response = await apiClient.delete<ApiResponse<null>>(`/gallery/media/${mediaId}`);
    return response.data;
  } catch (error) {
    return handleApiError(error, 'Failed to delete gallery media');
  }
}

/** Sync mounted local footage folder into GalleryMedia without copying files */
export async function syncLocalFootageFolder(): Promise<ApiResponse<GalleryMedia[]>> {
  try {
    const response = await apiClient.post<ApiResponse<GalleryMedia[]>>('/gallery/local-folder/sync');
    return response.data;
  } catch (error) {
    return handleApiError(error, 'Failed to sync local footage folder');
  }
}

/** Returns the display URL for a gallery media asset */
export function getGalleryMediaUrl(filePath: string): string {
  const normalized = filePath.replace(/\\/g, '/');
  return `${BACKEND_URL}/${normalized}`;
}
