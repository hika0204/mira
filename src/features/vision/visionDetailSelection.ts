let selectedDetailRecordId: string | null = null

export function setVisionDetailRecordId(id: string) {
  selectedDetailRecordId = id
}

export function getVisionDetailRecordId() {
  return selectedDetailRecordId
}
