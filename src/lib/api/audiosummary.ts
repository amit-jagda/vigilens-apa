import { apiClient, handleApiError } from '../apiClient';
import type { ApiResponse } from '@/types/gallery';
import type {
  AudioSummarySettings,
  DailyAudioSummary,
  DayDetailResponse,
  DayListItem,
  ForceTranscribeResponse,
} from '@/types/audiosummary';

export async function listAudioDays(): Promise<ApiResponse<DayListItem[]>> {
  try {
    const response = await apiClient.get<ApiResponse<DayListItem[]>>('/audio-summaries/days');
    return response.data;
  } catch (error) {
    return handleApiError(error, 'Failed to load daily audio history');
  }
}

export async function getDayAudioDetail(targetDate: string): Promise<ApiResponse<DayDetailResponse>> {
  try {
    const response = await apiClient.get<ApiResponse<DayDetailResponse>>(
      `/audio-summaries/days/${targetDate}`,
    );
    return response.data;
  } catch (error) {
    return handleApiError(error, 'Failed to load transcripts and summary for this day');
  }
}

export async function forceTranscribeDay(
  targetDate: string,
  forceRetranscribe: boolean = false,
): Promise<ApiResponse<ForceTranscribeResponse>> {
  try {
    const response = await apiClient.post<ApiResponse<ForceTranscribeResponse>>(
      `/audio-summaries/days/${targetDate}/transcribe`,
      { force_retranscribe: forceRetranscribe },
    );
    return response.data;
  } catch (error) {
    return handleApiError(error, 'Failed to trigger audio transcription');
  }
}

export async function generateDaySummary(
  targetDate: string,
  forceRegenerate: boolean = true,
): Promise<ApiResponse<DailyAudioSummary>> {
  try {
    const response = await apiClient.post<ApiResponse<DailyAudioSummary>>(
      `/audio-summaries/days/${targetDate}/summarize`,
      { force_regenerate: forceRegenerate },
      { timeout: 120000 },
    );
    return response.data;
  } catch (error) {
    return handleApiError(error, 'Failed to generate daily audio summary');
  }
}

export async function getAudioSummarySettings(): Promise<ApiResponse<AudioSummarySettings>> {
  try {
    const response = await apiClient.get<ApiResponse<AudioSummarySettings>>(
      '/audio-summaries/settings',
    );
    return response.data;
  } catch (error) {
    return handleApiError(error, 'Failed to load audio schedule settings');
  }
}

export async function updateAudioSummarySettings(
  payload: Partial<AudioSummarySettings>,
): Promise<ApiResponse<AudioSummarySettings>> {
  try {
    const response = await apiClient.put<ApiResponse<AudioSummarySettings>>(
      '/audio-summaries/settings',
      payload,
    );
    return response.data;
  } catch (error) {
    return handleApiError(error, 'Failed to update audio schedule settings');
  }
}
