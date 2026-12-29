import React, { useEffect, useState } from 'react';
import { CheckCircle2, Loader2, X, XCircle } from 'lucide-react';
import { useStudioStore } from './store';

interface JobState {
  id: string;
  status: 'running' | 'done' | 'error';
  progress: number;
  output: string;
  absOutput: string;
  lastLine: string;
  error?: string;
}

export const ExportToast: React.FC = () => {
  const { exportJobId, setExportJobId } = useStudioStore();
  const [job, setJob] = useState<JobState | null>(null);

  useEffect(() => {
    if (!exportJobId) {
      setJob(null);
      return;
    }
    let alive = true;
    const poll = async () => {
      try {
        const res = await fetch(`/api/export/${exportJobId}`);
        if (!res.ok) return;
        const data = (await res.json()) as JobState;
        if (alive) setJob(data);
        if (data.status === 'running' && alive) {
          setTimeout(poll, 700);
        }
      } catch {
        if (alive) setTimeout(poll, 1200);
      }
    };
    poll();
    return () => {
      alive = false;
    };
  }, [exportJobId]);

  if (!exportJobId || !job) return null;

  return (
    <div
      style={{
        position: 'absolute',
        right: 348,
        bottom: 234,
        width: 340,
        background: 'rgba(19, 22, 30, 0.96)',
        border: '1px solid var(--border-strong)',
        borderRadius: 10,
        padding: 12,
        boxShadow: '0 16px 40px rgba(0,0,0,0.6)',
        zIndex: 30,
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 800, fontSize: 12 }}>
          {job.status === 'running' ? (
            <Loader2 size={14} color="#2dd4bf" />
          ) : job.status === 'done' ? (
            <CheckCircle2 size={14} color="#34d399" />
          ) : (
            <XCircle size={14} color="#f87171" />
          )}
          <span>
            {job.status === 'running'
              ? `4K GPU 渲染中 (${Math.round(job.progress * 100)}%)`
              : job.status === 'done'
              ? '4K MP4 导出完成'
              : '导出失败'}
          </span>
        </div>
        {job.status !== 'running' ? (
          <button
            className="ms-btn"
            style={{ padding: 2 }}
            onClick={() => setExportJobId(null)}
          >
            <X size={12} />
          </button>
        ) : null}
      </div>

      <div
        style={{
          height: 6,
          borderRadius: 99,
          background: 'var(--bg)',
          overflow: 'hidden',
          marginBottom: 8,
        }}
      >
        <div
          style={{
            height: '100%',
            width: `${Math.round(job.progress * 100)}%`,
            background: job.status === 'error' ? '#f87171' : '#2dd4bf',
            transition: 'width 0.3s',
          }}
        />
      </div>

      <div className="mono" style={{ fontSize: 10, color: 'var(--sub)', wordBreak: 'break-all' }}>
        {job.status === 'done'
          ? `输出文件：${job.absOutput}`
          : job.status === 'error'
          ? job.error || job.lastLine
          : job.lastLine}
      </div>
    </div>
  );
};
