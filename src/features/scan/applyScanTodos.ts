import { useMiraStore } from '../../store/useMiraStore'
import type { ProfileId, Todo } from '../../types'

/**
 * TODO(root): `addVisionRecordFromScan(record, { todos })` に移す（依頼は .agent-handoff/scan.md）。
 * 仕様: id で upsert（重複させない）／既存の done は保つ／今回選ばなかった項目は削除しない。
 * あわせて、そのプロフィールの「眼科検診の結果を登録」（`${profileId}-scan-follow-up`）を完了にする。
 */
export function applyScanTodos(profileId: ProfileId, incoming: Todo[]) {
  useMiraStore.setState((state) => {
    const byId = new Map(state.todos.map((t) => [t.id, t]))
    for (const t of incoming) byId.set(t.id, { ...t, done: byId.get(t.id)?.done ?? t.done })
    const promptId = `${profileId}-scan-follow-up`
    const prompt = byId.get(promptId)
    if (prompt) byId.set(promptId, { ...prompt, done: true })
    return { todos: [...byId.values()] }
  })
}
