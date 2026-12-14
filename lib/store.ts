import { SHEETS, type Row, type SheetName } from './schema';

// 저장소 인터페이스: live는 서버에서 Sheets/Supabase를 선택하고 demo는 localStorage를 사용합니다.
export interface Store {
  list<T extends Row = Row>(sheet: SheetName): Promise<T[]>;
  insert<T extends Row>(sheet: SheetName, row: T): Promise<T>;
  update<T extends Row = Row>(sheet: SheetName, id: string, patch: Partial<T>): Promise<T>;
  // Conditional update for consent-sensitive workflows. A stale reader must not
  // reintroduce content after withdrawal or overwrite a concurrent role update.
  compareAndUpdate?<T extends Row>(sheet: SheetName, id: string, expected: T, patch: Partial<T>): Promise<T | null>;
}

// ---- Apps Script 어댑터 (서버 전용) ----
export function gasStore(url: string, secret: string): Store {
  const cache = new Map<SheetName, Row[]>();
  async function call(body: Record<string, unknown>) {
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify({ ...body, secret }),
      redirect: 'follow',
      cache: 'no-store',
    });
    const text = await res.text();
    let data: { ok: boolean; error?: string; result?: unknown };
    try {
      data = JSON.parse(text);
    } catch {
      throw new Error(`Apps Script 응답을 읽을 수 없습니다 (HTTP ${res.status}). 배포 URL과 접근 권한을 확인하세요.`);
    }
    if (!data.ok) throw new Error(data.error || 'Apps Script 오류');
    return data.result;
  }
  return {
    async list<T extends Row>(sheet: SheetName) {
      if (!cache.has(sheet)) {
        try {
          cache.set(sheet, (await call({ op: 'list', sheet })) as Row[]);
        } catch (e) {
          // 새로 추가된 시트가 아직 없으면 빈 목록으로 본다 (/setup 을 다시 실행하면 만들어진다)
          if (String((e as Error).message).includes('시트 없음')) cache.set(sheet, []);
          else throw e;
        }
      }
      return cache.get(sheet) as T[];
    },
    async insert<T extends Row>(sheet: SheetName, row: T) {
      cache.delete(sheet);
      return (await call({ op: 'insert', sheet, row, headers: SHEETS[sheet] })) as T;
    },
    async update<T extends Row>(sheet: SheetName, id: string, patch: Partial<T>) {
      cache.delete(sheet);
      return (await call({ op: 'update', sheet, id, patch, headers: SHEETS[sheet] })) as T;
    },
    async compareAndUpdate<T extends Row>(sheet: SheetName, id: string, expected: T, patch: Partial<T>) {
      cache.delete(sheet);
      return (await call({ op: 'compare_update', sheet, id, patch, expected: { updated_at: expected.updated_at, ng_revision: expected.ng_revision }, headers: SHEETS[sheet] })) as T | null;
    },
  };
}

export async function gasSetup(url: string, secret: string) {
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'text/plain;charset=utf-8' },
    body: JSON.stringify({ op: 'setup', secret, sheets: SHEETS }),
    redirect: 'follow',
  });
  return res.json();
}

// ---- localStorage 어댑터 (데모) ----
const LS_KEY = 'keepmentor-demo-v1';

type DB = Partial<Record<SheetName, Row[]>>;

function readDb(): DB {
  try {
    const raw = window.localStorage.getItem(LS_KEY);
    return raw ? (JSON.parse(raw) as DB) : {};
  } catch {
    return {};
  }
}
function writeDb(db: DB) {
  try {
    window.localStorage.setItem(LS_KEY, JSON.stringify(db));
  } catch {
    /* 저장 불가(사생활 보호 모드 등) — 메모리에서만 유지 */
  }
}

let memDb: DB | null = null;
function db(): DB {
  if (!memDb) memDb = readDb();
  return memDb;
}

export function localStore(): Store {
  return {
    async list<T extends Row>(sheet: SheetName) {
      return ((db()[sheet] ?? []) as T[]).map((r) => ({ ...r }));
    },
    async insert<T extends Row>(sheet: SheetName, row: T) {
      const d = db();
      if ((d[sheet] ?? []).some((existing) => existing.id === row.id)) throw new Error('같은 ID의 기록이 이미 존재합니다.');
      d[sheet] = [...(d[sheet] ?? []), row];
      writeDb(d);
      return row;
    },
    async update<T extends Row>(sheet: SheetName, id: string, patch: Partial<T>) {
      const d = db();
      const rows = d[sheet] ?? [];
      const i = rows.findIndex((r) => r.id === id);
      if (i < 0) throw new Error(`${sheet}에서 ${id}를 찾을 수 없습니다`);
      rows[i] = { ...rows[i], ...patch };
      writeDb(d);
      return rows[i] as T;
    },
    async compareAndUpdate<T extends Row>(sheet: SheetName, id: string, expected: T, patch: Partial<T>) {
      const d = db();
      const rows = d[sheet] ?? [];
      const i = rows.findIndex((r) => r.id === id);
      if (i < 0 || rows[i].updated_at !== expected.updated_at || rows[i].ng_revision !== expected.ng_revision) return null;
      rows[i] = { ...rows[i], ...patch, id };
      writeDb(d);
      return structuredClone(rows[i]) as T;
    },
  };
}

export function localIsEmpty() {
  return !(db().Users ?? []).length;
}
export function localReset() {
  memDb = {};
  writeDb({});
}
