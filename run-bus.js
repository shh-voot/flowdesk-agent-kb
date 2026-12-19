// 每个 run 一条事件总线：订阅者（SSE 连接）+ 环形缓冲（Last-Event-ID 断线补发）。
const RING_SIZE = 256;

export function createRunBus() {
  const channels = new Map(); // runId -> { seq, buffer: [], subscribers: Set<fn> }

  function channel(runId) {
    let entry = channels.get(runId);
    if (!entry) {
      entry = { seq: 0, buffer: [], subscribers: new Set() };
      channels.set(runId, entry);
    }
    return entry;
  }

  return {
    emit(runId, type, payload) {
      const entry = channel(runId);
      entry.seq += 1;
      const event = { seq: entry.seq, type, at: new Date().toISOString(), ...payload };
      entry.buffer.push(event);
      if (entry.buffer.length > RING_SIZE) entry.buffer.shift();
      for (const notify of entry.subscribers) {
        try { notify(event); } catch {}
      }
      return event;
    },

    // afterSeq 之后的缓冲事件（断线重连补缺口）
    replay(runId, afterSeq = 0) {
      const entry = channels.get(runId);
      if (!entry) return [];
      return entry.buffer.filter((event) => event.seq > afterSeq);
    },

    subscribe(runId, notify) {
      const entry = channel(runId);
      entry.subscribers.add(notify);
      return () => entry.subscribers.delete(notify);
    },

    // run 终态后延迟释放，给最后一批订阅者留出读缓冲的时间
    release(runId, delayMs = 60_000) {
      setTimeout(() => {
        const entry = channels.get(runId);
        if (entry && entry.subscribers.size === 0) channels.delete(runId);
      }, delayMs).unref?.();
    },
  };
}
