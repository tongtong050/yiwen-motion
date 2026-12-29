import React, { useState } from 'react';
import { FolderOpen, PlayCircle, X } from 'lucide-react';
import { useStudioStore } from './store';

export const ProjectModal: React.FC = () => {
  const {
    projectModalOpen,
    setProjectModalOpen,
    projectPath,
    recentProjects,
    openProjectPath,
    switchToDemo,
  } = useStudioStore();

  const [inputPath, setInputPath] = useState(
    projectPath || './projects/demo-episode/motion-project.json'
  );

  if (!projectModalOpen) return null;

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        background: 'rgba(0,0,0,0.68)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 100,
      }}
    >
      <div
        style={{
          width: 520,
          background: 'var(--panel)',
          border: '1px solid var(--border-strong)',
          borderRadius: 14,
          padding: 20,
          boxShadow: '0 28px 70px rgba(0,0,0,0.75)',
          display: 'flex',
          flexDirection: 'column',
          gap: 14,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ fontSize: 15, fontWeight: 900 }}>打开或新建本地视频工程</div>
          <button className="ms-btn" onClick={() => setProjectModalOpen(false)}>
            <X size={14} />
          </button>
        </div>

        <div style={{ fontSize: 12, color: 'var(--sub)', lineHeight: 1.5 }}>
          输入每期视频文件夹中的 <code className="mono">motion-project.json</code>{' '}
          绝对路径。若文件不存在，会自动以当前结构新建；编辑台与 AI 对话窗将实时双向热同步该文件。
        </div>

        <div style={{ display: 'flex', gap: 8 }}>
          <input
            className="ms-input mono"
            value={inputPath}
            onChange={(e) => setInputPath(e.target.value)}
            placeholder="例如：./projects/ep01/motion-project.json"
          />
          <button
            className="ms-btn ms-btn-primary"
            onClick={() => openProjectPath(inputPath, true)}
          >
            <FolderOpen size={14} /> 打开 / 创建
          </button>
        </div>

        {recentProjects.length > 0 ? (
          <div>
            <div style={{ fontSize: 11, fontWeight: 800, color: 'var(--sub)', marginBottom: 6 }}>
              最近工程
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              {recentProjects.map((rp) => (
                <button
                  key={rp}
                  className="ms-btn"
                  style={{ justifyContent: 'flex-start', fontFamily: 'monospace', fontSize: 11 }}
                  onClick={() => openProjectPath(rp, false)}
                >
                  {rp}
                </button>
              ))}
            </div>
          </div>
        ) : null}

        <div style={{ borderTop: '1px solid var(--border)', paddingTop: 12, display: 'flex', justifyContent: 'space-between' }}>
          <button className="ms-btn" onClick={switchToDemo}>
            <PlayCircle size={14} /> 切回内置 30s 示例工程
          </button>
          <button className="ms-btn" onClick={() => setProjectModalOpen(false)}>
            关闭
          </button>
        </div>
      </div>
    </div>
  );
};
