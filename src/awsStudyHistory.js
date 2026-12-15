// AWS history is kept separate from existing JLPT/Firebase exam records.
export function awsHistoryKey(uid) { return `aws-mock-history:${uid || 'local'}:v1`; }
export function readAwsHistory(storage, uid) {
  try {
    const records=JSON.parse(storage.getItem(awsHistoryKey(uid)) || '[]');
    return Array.isArray(records) ? records.filter(record=>record && typeof record.id==='string' && Number.isFinite(record.completedAt) && Number.isFinite(record.total)).slice(0,100) : [];
  } catch { return []; }
}
export function appendAwsHistory(storage, uid, record) {
  const records=[record,...readAwsHistory(storage,uid).filter(previous=>previous.id!==record.id)].slice(0,100);
  storage.setItem(awsHistoryKey(uid),JSON.stringify(records));
  return records;
}
