import React, { useMemo, useState } from 'react';
import { AlertTriangle, ChevronDown, ChevronUp, Crosshair, EyeOff, XCircle } from 'lucide-react';
import { lintProject } from '../core/lint';
import type { EffectCatalogEntry } from '../core/types';
import { EFFECTS_LIST } from '../effects/registry.generated';
import { resolveStyleDef } from '../styles/registry.generated';
import { useStudioStore } from './store';

export const LintPopover: React.FC = () => {
  const { project, selectItem, setCurrentFrame, updateEffect } = useStudioStore();
  const [collapsed, setCollapsed] = useState(false);

  const catalogMap = useMemo(() => {
    const map = new Map<string, EffectCatalogEntry>();
    for (const d of EFFECTS_LIST) {
      map.set(d.id, {
        ...d,
        controlKeys: d.controls.map((c) => c.key),
        defaults: d.defaults,
      });
    }
    return map;
  }, []);

  const activeStyle = resolveStyleDef(project.styleId || project.theme);
  const issues = useMemo(
    () => lintProject(project, catalogMap, activeStyle),
    [project, catalogMap, activeStyle]
  );

  if (issues.length === 0) return null;

  const errors = issues.filter((i) => i.severity === 'error');
  const warnings = issues.filter((i) => i.severity === 'warning');

  const ignoreIssue = (targetId: string | undefined, rule: string) => {
    if (!targetId) return;
    const eff = project.effects.find((e) => e.id === targetId);
    if (!eff) return;
    const prev = eff.lintOff;
    if (prev === true) return;
    const next = Array.isArray(prev) ? Array.from(new Set([...prev, rule])) : [rule];
    updateEffect(targetId, { lintOff: next });
  };

  return (
    <div
      style={{
        position: 'absolute',
        left: 312,
        bottom: 234,
        width: 340,
        background: 'rgba(19, 22, 30, 0.96)',
        border: `1px solid ${errors.length ? 'rgba(248,113,113,0.5)' : 'rgba(245,184,46,0.45)'}`,
        borderRadius: 10,
        boxShadow: '0 16px 40px rgba(0,0,0,0.55)',
        zIndex: 25,
        overflow: 'hidden',
      }}
    >
      <div
        onClick={() => setCollapsed(!collapsed)}
        style={{
          padding: '8px 12px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          cursor: 'pointer',
          background: 'rgba(255,255,255,0.03)',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 12, fontWeight: 800 }}>
          {errors.length ? (
            <XCircle size={14} color="#f87171" />
          ) : (
            <AlertTriangle size={14} color="#f5b82e" />
          )}
          <span>
            编排体检：{errors.length} 必修 · {warnings.length} 建议
          </span>
        </div>
        {collapsed ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
      </div>

      {!collapsed ? (
        <div style={{ maxHeight: 210, overflowY: 'auto', padding: 8, display: 'flex', flexDirection: 'column', gap: 6 }}>
          {issues.map((issue) => (
            <div
              key={issue.id}
              style={{
                padding: '7px 9px',
                borderRadius: 7,
                background: 'var(--bg)',
                border: '1px solid var(--border)',
                fontSize: 11,
                display: 'flex',
                flexDirection: 'column',
                gap: 6,
              }}
            >
              <div style={{ lineHeight: 1.4, color: issue.severity === 'error' ? '#fca5a5' : 'var(--ink)' }}>
                {issue.message}
              </div>
              <div style={{ display: 'flex', gap: 6 }}>
                {issue.targetId ? (
                  <button
                    className="ms-btn"
                    style={{ padding: '2px 7px', fontSize: 10 }}
                    onClick={() => {
                      if (issue.targetType === 'effect' || issue.targetType === 'layout') {
                        selectItem(issue.targetType, issue.targetId!);
                      }
                      if (issue.timeSec !== undefined) {
                        setCurrentFrame(Math.round(issue.timeSec * (project.fps || 30)));
                      }
                    }}
                  >
                    <Crosshair size={10} /> 定位
                  </button>
                ) : null}
                {issue.targetType === 'effect' && issue.targetId ? (
                  <button
                    className="ms-btn"
                    style={{ padding: '2px 7px', fontSize: 10 }}
                    onClick={() => ignoreIssue(issue.targetId, issue.rule)}
                  >
                    <EyeOff size={10} /> 忽略
                  </button>
                ) : null}
              </div>
            </div>
          ))}
        </div>
      ) : null}
    </div>
  );
};
