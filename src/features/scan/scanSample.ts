// TODO(root): data-schema の `src/data/scanSample.ts` ができたらそちらに移す。
// デモスキャン用に「読み取ったことにする」結果。受診報告書に記載のある項目だけを持つ（処方情報は含めない）。
export const SCAN_SAMPLE = {
  examDate: '2026-10-27',
  clinicName: 'さくら眼科',
  uncorrected: { right: 0.8, left: 0.7 },
  corrected: { right: 1.2, left: 1.2 },
  glasses: { right: null, left: null },
}

export interface ScanFollowUpTemplate {
  key: 'submit' | 'reserve'
  title: string
  note: string
}

// Figma 20:14251 の文言。報告書に書かれた内容（担任への提出・再診の目安）だけを ToDo にする。
// 点眼は報告書に処方が無いため、スキャンからは作らない（目薬タブで利用者が設定する）。
export const SCAN_FOLLOW_UPS: ScanFollowUpTemplate[] = [
  { key: 'submit', title: '受診報告書を担任に提出', note: '用紙をゆきに持たせる' },
  { key: 'reserve', title: '次の診断を予約', note: '医師の目安は3か月後' },
]

export const scanAsset = (name: string) => `${import.meta.env.BASE_URL}assets/documents/scan/${name}`
