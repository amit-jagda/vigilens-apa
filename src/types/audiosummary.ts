export interface TranscriptSegment {
  start_sec: number;
  end_sec: number;
  timestamp_label: string;
  speaker?: string | null;
  text: string;
}

export interface VideoTranscript {
  id: string;
  tenant_id: string;
  gallery_media_id?: string | null;
  session_id?: string | null;
  camera_node_id?: string | null;
  video_name: string;
  camera_name?: string | null;
  recorded_at: string;
  recording_date: string;
  duration_seconds?: number | null;
  has_audio: boolean;
  status:
    | 'pending'
    | 'processing'
    | 'completed'
    | 'no_audio'
    | 'no_meaningful_speech'
    | 'failed';
  clean_transcript?: string | null;
  segments?: TranscriptSegment[] | null;
  language?: string | null;
  model_used?: string | null;
  error_message?: string | null;
  transcribed_at?: string | null;
  created_at: string;
}

export interface PendingVideoInfo {
  source_type: 'gallery_media' | 'session';
  gallery_media_id?: string | null;
  session_id?: string | null;
  camera_node_id?: string | null;
  camera_name?: string | null;
  video_name: string;
  recorded_at: string;
  status: 'unprocessed' | 'pending' | 'processing' | 'failed';
}

export interface DailyHighlightItem {
  time_label: string;
  camera_name?: string | null;
  topic: string;
  summary: string;
}

export interface DailyAudioSummary {
  id: string;
  tenant_id: string;
  summary_date: string;
  status: 'pending' | 'processing' | 'completed' | 'no_speech' | 'failed';
  summary_markdown?: string | null;
  key_topics?: string[] | null;
  highlights?: DailyHighlightItem[] | null;
  video_count: number;
  transcribed_video_count: number;
  model_used?: string | null;
  generation_mode: 'manual' | 'cron';
  error_message?: string | null;
  generated_at?: string | null;
}

export interface AudioSummarySettings {
  auto_transcribe_enabled: boolean;
  auto_summary_enabled: boolean;
  transcribe_time: string;
  summary_time: string;
  timezone: string;
}

export interface DayListItem {
  date: string;
  total_videos: number;
  transcribed_count: number;
  meaningful_count: number;
  pending_count: number;
  no_audio_count: number;
  failed_count: number;
  summary_status?: string | null;
  summary_generated_at?: string | null;
}

export interface DayDetailResponse {
  date: string;
  summary?: DailyAudioSummary | null;
  transcripts: VideoTranscript[];
  pending_videos: PendingVideoInfo[];
  settings: AudioSummarySettings;
}

export interface ForceTranscribeResponse {
  date: string;
  queued_count: number;
  task_id?: string | null;
  message: string;
}
