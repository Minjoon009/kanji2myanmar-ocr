export interface TranslationItem {
  kanji: string;
  hiragana: string;
  myanmar: string;
}

export interface ExtractionResult {
  items: TranslationItem[];
}

export type LoadingState = 'idle' | 'analyzing' | 'translating' | 'complete' | 'error';
