// TODO(root): data-schema の `src/data/scanSample.ts` ができたらそちらに移す。
// デモスキャン用に「読み取ったことにする」結果。受診報告書に記載のある項目だけを持つ（処方情報は含めない）。
export const SCAN_SAMPLE = {
  profileId: 'yuki' as const,
  examDate: '2026-10-27',
  clinicName: 'さくら眼科',
  uncorrected: { right: 0.8, left: 0.7 },
  corrected: { right: 1.2, left: 1.2 },
  glasses: { right: null, left: null },
}

export interface ScanFollowUpTemplate {
  key: 'submit' | 'bedtime' | 'reserve'
  title: string
  note: string
}

// Figma 20:14251 の文言
export const SCAN_FOLLOW_UPS: ScanFollowUpTemplate[] = [
  { key: 'submit', title: '受診報告書を担任に提出', note: '用紙をゆきに持たせる' },
  { key: 'bedtime', title: '寝る前の点眼', note: '毎晩21:00ごろにお知らせ' },
  { key: 'reserve', title: '次の診断を予約', note: '医師の目安は3か月後' },
]

export const scanAsset = (name: string) => `${import.meta.env.BASE_URL}assets/documents/scan/${name}`
