
export enum SlideType {
  TITLE = 'TITLE',
  BULLETS = 'BULLETS',
  CHART = 'CHART',
  DEFINITION = 'DEFINITION',
  CODE = 'CODE',
  SUMMARY = 'SUMMARY',
  VISUAL = 'VISUAL',
  GENERATED_VISUAL = 'GENERATED_VISUAL',
  INFOGRAPHIC = 'INFOGRAPHIC',
  STUDENT_WELCOME = 'STUDENT_WELCOME',
  COMPARISON = 'COMPARISON'
}

export interface SlideData {
  type: SlideType;
  title: string;
  subtitle?: string;
  content?: string;
  points?: string[];
  data?: { name: string; value: number }[];
  term?: string;
  definition?: string;
  codeSnippet?: string;
  language?: string;
  imageUrl?: string;
  imagePrompt?: string;
  screenshotUrl?: string;
  isGenerated?: boolean;
}

export interface StudentInfo {
  name: string;
  photoUrl?: string;
}

export interface RecapData {
  meetingTitle: string;
  date: string;
  summary: string;
  keyPoints: string[];
  slides: SlideData[];
  driveUrl?: string;
  emailSent?: boolean;
  student?: StudentInfo;
}

export interface RecordingState {
  isRecording: boolean;
  duration: number;
  blobUrl: string | null;
}
