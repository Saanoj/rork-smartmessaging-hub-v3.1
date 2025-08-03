import { LanguageOption, ToneOption } from '@/types/message';

export const toneOptions: ToneOption[] = [
  {
    id: 'professional',
    label: 'Professional',
    description: 'Formal and business-like',
  },
  {
    id: 'friendly',
    label: 'Friendly',
    description: 'Warm and conversational',
  },
  {
    id: 'casual',
    label: 'Casual',
    description: 'Relaxed and informal',
  },
  {
    id: 'enthusiastic',
    label: 'Enthusiastic',
    description: 'Upbeat and energetic',
  },
  {
    id: 'concise',
    label: 'Concise',
    description: 'Brief and to the point',
  },
];

export const languageOptions: LanguageOption[] = [
  {
    id: 'en',
    label: 'English',
    nativeName: 'English',
  },
  {
    id: 'fr',
    label: 'French',
    nativeName: 'Français',
  },
  {
    id: 'es',
    label: 'Spanish',
    nativeName: 'Español',
  },
  {
    id: 'de',
    label: 'German',
    nativeName: 'Deutsch',
  },
  {
    id: 'it',
    label: 'Italian',
    nativeName: 'Italiano',
  },
  {
    id: 'zh',
    label: 'Chinese',
    nativeName: '中文',
  },
  {
    id: 'ja',
    label: 'Japanese',
    nativeName: '日本語',
  },
];