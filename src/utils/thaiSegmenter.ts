/**
 * Splits Thai and multilingual text into proper visual grapheme clusters using Intl.Segmenter
 * so combining vowels and tone marks never separate from base consonants during typewriter playback.
 */
export function segmentGraphemes(text: string): string[] {
  if (typeof Intl !== 'undefined' && 'Segmenter' in Intl) {
    const SegmenterCtor = Intl.Segmenter as new (
      locale?: string,
      options?: { granularity: 'grapheme' | 'word' | 'sentence' }
    ) => {
      segment(input: string): Iterable<{ segment: string }>;
    };
    const segmenter = new SegmenterCtor('th', { granularity: 'grapheme' });
    return Array.from(segmenter.segment(text), (entry) => entry.segment);
  }
  return Array.from(text);
}

export const SANEA_LETTER_BODY =
  'สุขสันต์วันเกิดนะเจ้าซาเนียย 16 แล้วหรอเนี่ยไวจังเลยเนอะ โตขึ้นแล้วน้า ขอให้สุขภาพแข็งแรง ตั้งใจทำสิ่งที่ตัวเองอยากทำให้ถึงที่สุด ขอให้สมหวังกับทุกสิ่งที่ตั้งใจนะ พักผ่อนเยอะๆ กินข้าวให้อร่อย นอนให้เต็มที่ ใช้ชีวิตให้คุ้ม ออกไปเที่ยว เปิดโลกเปิดตาบ้าง 16 แล้ว ร้องไห้ให้น้อยลงหน่อยเข้าใจไหม คุณพระอาทิตย์ ที่สำคัญที่สุด อย่าลืมรักพ่อแม่ให้เยอะๆนะน้อง อย่าลืมน้าวันนี่น่ะ เป็นวันที่แม่แกเจ็บที่สุดในชีวิตเลยนะ🤍';
