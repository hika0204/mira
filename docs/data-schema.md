# データ仕様（確定版 v1）

作成：Claude Code（PM） / 2026-12-01
この型を `src/types/index.ts` にそのまま写す。フィールドを増やす・名前を変える場合は
このファイルを先に更新し、`docs/implementation-notes.md` の「共通データの変更」に理由を書く。

## 原則

- 全レコードに `profileId` を持たせる（ゆきとあきのデータを混ぜない）。
- 日付は `'YYYY-MM-DD'`、日時は `'YYYY-MM-DDTHH:mm:00+09:00'` の文字列で持つ（タイムゾーン固定 JST）。
- 「今」は常に `demoDateTime`。`new Date()` を表示・集計に使わない。
- 集計値（割合・合計・残量・リング状態）は保存しない。`selectors.ts` で毎回計算する。
- 画面にしか無い一時状態（モーダル開閉、タブ内の日/週/月/年など）はストアに入れなくてよい。

## 型

```ts
export type ProfileId = 'yuki' | 'aki'
export type ISODate = string      // '2026-10-29'
export type ISODateTime = string  // '2026-10-29T17:42:00+09:00'

export interface Profile {
  id: ProfileId
  fullName: string        // '鈴木 雪' / '佐藤 あき'
  displayName: string     // 'ゆき' / 'あき'
  birthDate?: ISODate     // ゆき：9歳になる日付で設定（年齢計算に使う）
  grade?: string          // '小学4年生'
  avatar: string          // public/assets/profiles/ 以下のパス
  managedByGuardian: boolean
}

export type DeviceId = 'mira' | 'smartphone' | 'tablet'
export interface Device {
  id: DeviceId
  name: string            // Figmaの表記に従う（例：'mira'、'スマートフォン'、'タブレット'）
  icon: string
}

// 距離の記録：1プロフィール×1デバイス×1日×1時間帯スロット
export type DistanceStatus = 'good' | 'tooClose' | 'unmeasured'
export interface DistanceRecord {
  profileId: ProfileId
  deviceId: DeviceId
  date: ISODate
  hour: number            // 0–23
  goodMin: number         // 目にやさしい距離の分数
  tooCloseMin: number     // 近すぎた分数
  // unmeasured = 使用していたが計測できなかった分数（無ければ0）
  unmeasuredMin: number
}
// 「まだ経過していない時間」はデータに持たない。demoDateTime より後を描画時に未経過として扱う。
// demoDateTime（17:42）より後のスロットにレコードを作らない。17時台は 42分以内に収める。

// 合図（近すぎ通知）と、その後の記録
export interface DistanceEvent {
  id: string
  profileId: ProfileId
  deviceId: DeviceId
  at: ISODateTime
  type: 'alert' | 'returned'   // returned＝合図後に距離が戻った記録。原因は断定しない
}

export interface Medication {
  id: string
  name: string                  // 'ジクアスLX点眼液3%'
  image: string
  bottleVolumeMl: number        // デモ上の容量
  dropsPerBottle: number        // デモ上の推定滴数（実測値ではない）
}

export type DoseSlot = 'morning' | 'noon' | 'night'
export interface MedicationSchedule {
  id: string
  profileId: ProfileId
  medicationId: string
  timesPerDay: 1 | 2 | 3        // リングの分割数
  slots: DoseSlot[]             // length === timesPerDay
  dropsPerDose: number          // 1回の滴数
  startDate: ISODate            // ボトル開封日（残量計算の起点）
  treatmentStartDate?: ISODate  // 点眼を始めた日（カレンダーの予定・点眼チェックの起点）。無いときは startDate。2026-12-03 追加
}

export interface MedicationLog {
  id: string                    // `${scheduleId}_${date}_${slot}`（一意キー。重複防止に使う）
  profileId: ProfileId
  scheduleId: string
  date: ISODate
  slot: DoseSlot
  takenAt: ISODateTime
}

export type VisionSource = 'clinic' | 'school'
export interface VisionRecord {
  id: string                    // `${profileId}_${examDate}_${source}`（同一検査の重複防止）
  profileId: ProfileId
  examDate: ISODate
  source: VisionSource
  clinicName?: string
  // 眼科（数値）。測定していない項目は null。'―' 表示は null から作る
  uncorrected?: { right: number | null; left: number | null }
  corrected?: { right: number | null; left: number | null }
  glasses?: { right: number | null; left: number | null }
  // 学校検診（A〜D判定）。数値とは別に持ち、同じグラフ軸に混ぜない
  schoolGrade?: { right: 'A' | 'B' | 'C' | 'D' | null; left: 'A' | 'B' | 'C' | 'D' | null }
  registeredVia: 'seed' | 'scan'
}

export interface Appointment {
  id: string
  profileId: ProfileId
  clinicName: string            // 'さくら眼科'（架空）
  type: 'inPerson' | 'online'
  at: ISODateTime
  status: 'scheduled' | 'checkedIn' | 'done' | 'cancelled'
}

export interface ConsultationNote {
  id: string
  profileId: ProfileId
  question: string              // 本人または保護者が入力
  answer?: string               // 本人または保護者が受診後にメモする（医師に入力させない）
  appointmentId?: string        // どの受診で聞いたか
  createdAt: ISODateTime
  updatedAt: ISODateTime
}

export type TodoKind = 'medication' | 'appointment' | 'custom' | 'scanFollowUp'
export interface Todo {
  id: string
  profileId: ProfileId
  kind: TodoKind
  title: string                 // Figmaの文言
  date: ISODate
  // medication の場合は MedicationLog と連動（完了状態は todos に持たず、ログの有無で判定）
  refId?: string                // medication: `${scheduleId}_${slot}` / appointment: appointmentId
  done?: boolean                // custom / scanFollowUp のみ使う
}

export type TabId = 'home' | 'records' | 'medication' | 'consultation'

export interface MiraState {
  schemaVersion: 1
  demoDateTime: ISODateTime     // '2026-10-29T17:42:00+09:00' 固定
  activeProfileId: ProfileId
  profiles: Profile[]
  devices: Device[]
  distanceRecords: DistanceRecord[]
  distanceEvents: DistanceEvent[]
  medications: Medication[]
  medicationSchedules: MedicationSchedule[]
  medicationLogs: MedicationLog[]
  visionRecords: VisionRecord[]
  appointments: Appointment[]
  consultationNotes: ConsultationNote[]
  todos: Todo[]
  // 永続化しない
  nav: { tab: TabId; stack: string[] }
}
```

## アクション（ストアのメソッド名を固定する）

| 名前 | 動き |
|---|---|
| `setActiveProfile(id)` | プロフィール切替 |
| `toggleDose(scheduleId, date, slot)` | ログがあれば削除、無ければ追加（`takenAt` は demoDateTime）。未来日は無視 |
| `addVisionRecordFromScan(record, { todos }?)` | 同じ `id` の検査と同じプロフィールのスキャンToDoを一度の更新で保存。既存ToDoの完了状態を保持し、登録を促すToDoを完了にする |
| `upsertAppointment(a)` / `cancelAppointment(id)` | 予約の作成・変更・取消 |
| `addNote(q)` / `updateNote(id, patch)` / `deleteNote(id)` | 質問メモ |
| `toggleTodo(id)` | custom / scanFollowUp の完了切替。medication の todo は `toggleDose` に委譲 |
| `switchTab(tab)` / `pushScreen(id)` / `popScreen()` | 画面遷移 |
| `resetDemo()` | seed に戻す |

## セレクタ（`selectors.ts` に作る。画面はこれだけを使う）

| 名前 | 返すもの |
|---|---|
| `selectGoodRatio(profileId, range)` | good ÷ (good＋tooClose)。unmeasured・未経過は分母に入れない |
| `selectDistanceBuckets(profileId, period)` | 日/週/月/年のグラフ用バケット（good/tooClose/unmeasured/notYet） |
| `selectDeviceTotals(profileId, range)` | デバイス別の合計。合計はグラフと一致すること |
| `selectDoseStatus(profileId, date)` | `{ planned: n, taken: k, slots: {slot, taken}[] , kind: 'future' \| 'today' \| 'past' }` |
| `selectYearHeatmap(profileId, year)` | 日ごとの taken/planned |
| `selectRemaining(scheduleId)` | `{ dropsLeft, daysLeft, isEstimate: true }` |
| `selectTodayTodos(profileId)` | medication（スケジュール×スロットから生成）＋ appointment ＋ custom を合成 |
| `selectLatestVision(profileId)` | 最新の clinic 記録 |
| `selectVisionSeries(profileId, eye)` | 折れ線用。測定がある点だけ（補完しない） |

## シードデータの決まりごと（`src/data/seed.ts`）

基準日時：**2026-10-29（木）17:42 JST**

### プロフィール
- `yuki`：鈴木 雪／ゆき／9歳／小学4年生／保護者管理あり
- `aki`：佐藤 あき／あき

### 距離の記録
- 期間：2025-10-30 〜 2026-10-29 の1年分（年表示が成り立つ量）。乱数は**シード固定**で生成し、毎回同じ値になること。
- ゆき：平日は mira（学習）中心＋スマートフォン少し。休日はタブレット多め。
- あき：平日 9–18時に mira（デスクワーク）、夜にスマートフォン。
- 2026-10-29 は 17:42 まで。それ以降のスロットは作らない。
- 当日のホームの割合が Figma に表示されている値と一致するよう、当日分は手で値を決めてよい
  （Figmaの値をメモして notes に記録）。

### 目薬
- あき：ジクアスLX点眼液3%／1日3回（朝・昼・夜）／1回1滴。
  デモ上の値として `bottleVolumeMl: 5`、`dropsPerBottle: 100`、開封日は 2026-10-01 を仮置き
  （Figmaに残量の表示値があればそれに合うよう開封日を調整し、notes に記録）。
- あきの当日（10/29）は 朝・昼 完了、夜 未実施（17:42時点）。Figmaの当日表示と違えば Figma に合わせる。
- 過去は 9割程度実施、ところどころ未実施日を作る（過去未実施の見た目確認のため）。
- ゆき：点眼の薬名・回数は **Figma に従う**。Figmaに無ければ `BLOCKED` としてユーザーに確認。

### 視力
- 最新（ゆき・眼科・さくら眼科・2026-10-27 火）※Figmaで別人ならFigmaに従う
  - 裸眼：右 0.80 / 左 0.70
  - 矯正：右 1.2 / 左 1.2
  - メガネ・CL：右 null / 左 null（表示は「―」）
- 過去の推移は Figma のグラフに描かれている点だけを登録する。Figmaに無い年齢は作らない。
- 平均視力の推移：出典が無い限り `referenceAverage`（参考・デモ）として別ファイル `src/data/referenceAverage.ts` に置く。

### 予約
- 次回：2027-01-27（水）10:30／さくら眼科（架空）／ゆき（Figmaで別人なら Figma に従う）。

### スキャン用サンプル
- `src/data/scanSample.ts` に「読み取ったことにする」結果を1件置く。
  内容は Figma の読み取り結果画面の値に合わせる。報告書に無い処方情報は入れない。
