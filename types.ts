
export interface ValentineDay {
  id: number;
  name: string;
  date: string;
  emoji: string;
  defaultMessage: string;
  color: string;
}

export interface GeneratedLine {
  text: string;
  type: 'romantic' | 'flirty';
}
