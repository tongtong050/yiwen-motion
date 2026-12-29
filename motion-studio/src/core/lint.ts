import type { EffectCatalogEntry, LintIssue, MotionProject, StyleMeta } from './types';

function isRuleIgnored(
  lintOff: boolean | string[] | undefined,
  rule: string
): boolean {
  if (lintOff === true) return true;
  if (Array.isArray(lintOff)) return lintOff.includes(rule);
  return false;
}

const PLACEHOLDER_RE = /(TODO|待填|示例文案|placeholder|xxx)/i;

export function lintProject(
  project: MotionProject,
  catalogMap: Map<string, EffectCatalogEntry>,
  activeStyle?: StyleMeta
): LintIssue[] {
  const issues: LintIssue[] = [];
  const compatList = activeStyle?.compatibleEffects ?? [];
  const enforceStyleCompat =
    compatList.length > 0 && !compatList.includes('*');

  // 1. Validate effects
  for (const eff of project.effects) {
    const def = catalogMap.get(eff.kind);

    if (!def && !isRuleIgnored(eff.lintOff, 'invalid-kind')) {
      issues.push({
        id: `invalid-kind-${eff.id}`,
        rule: 'invalid-kind',
        severity: 'error',
        message: `卡片 ${eff.id} 引用了不存在的动效类型 "${eff.kind}"`,
        targetType: 'effect',
        targetId: eff.id,
        timeSec: eff.start,
      });
    }

    if (
      (eff.start < 0 || eff.end > project.durationSec || eff.end <= eff.start) &&
      !isRuleIgnored(eff.lintOff, 'out-of-bounds')
    ) {
      issues.push({
        id: `oob-${eff.id}`,
        rule: 'out-of-bounds',
        severity: 'error',
        message: `卡片 ${eff.id} 时间范围 [${eff.start}s, ${eff.end}s] 越界或无效（总时长 ${project.durationSec}s）`,
        targetType: 'effect',
        targetId: eff.id,
        timeSec: Math.max(0, eff.start),
      });
    }

    const dur = eff.end - eff.start;
    const layer = eff.layer ?? def?.layer ?? 'front';
    if (
      layer !== 'transition' &&
      dur < 0.8 &&
      !isRuleIgnored(eff.lintOff, 'short-duration')
    ) {
      issues.push({
        id: `short-${eff.id}`,
        rule: 'short-duration',
        severity: 'warning',
        message: `卡片 ${eff.id} 时长仅 ${dur.toFixed(2)}s，读者可能来不及看清`,
        targetType: 'effect',
        targetId: eff.id,
        timeSec: eff.start,
      });
    }

    // Style compatibility soft check
    if (
      enforceStyleCompat &&
      def &&
      !compatList.includes(eff.kind) &&
      !isRuleIgnored(eff.lintOff, 'style-mismatch')
    ) {
      issues.push({
        id: `style-mismatch-${eff.id}`,
        rule: 'style-mismatch',
        severity: 'warning',
        message: `卡片 ${eff.id} (${def.name}) 不在当前风格「${activeStyle?.name}」的建议适配池中（可保留或换用推荐卡）`,
        targetType: 'effect',
        targetId: eff.id,
        timeSec: eff.start,
      });
    }

    // Placeholder check
    const paramValues = Object.values(eff.params ?? {})
      .filter((v): v is string => typeof v === 'string')
      .join(' ');
    if (
      PLACEHOLDER_RE.test(paramValues) &&
      !isRuleIgnored(eff.lintOff, 'placeholder-text')
    ) {
      issues.push({
        id: `placeholder-${eff.id}`,
        rule: 'placeholder-text',
        severity: 'error',
        message: `卡片 ${eff.id} (${def?.name ?? eff.kind}) 仍包含占位文案（TODO/待填/示例）`,
        targetType: 'effect',
        targetId: eff.id,
        timeSec: eff.start,
      });
    }

    // Required media check
    if (def?.requiredMedia?.length && !isRuleIgnored(eff.lintOff, 'missing-media')) {
      for (const reqKey of def.requiredMedia) {
        const val = eff.params?.[reqKey];
        if (!val || (typeof val === 'string' && val.trim() === '')) {
          issues.push({
            id: `media-${eff.id}-${reqKey}`,
            rule: 'missing-media',
            severity: 'warning',
            message: `卡片 ${eff.id} (${def.name}) 缺少媒体素材字段 "${reqKey}"`,
            targetType: 'effect',
            targetId: eff.id,
            timeSec: eff.start,
          });
        }
      }
    }

    // Behind effect without RVM cutout when mainVideo is present
    if (
      layer === 'behind' &&
      eff.kind !== 'brand-watermark-bg' &&
      project.media.mainVideo &&
      !isRuleIgnored(eff.lintOff, 'behind-without-rvm')
    ) {
      const rvmList = project.media.rvmSegments ?? [];
      const covered = rvmList.some(
        (seg) => seg.start <= eff.start + 0.15 && seg.end >= eff.end - 0.15
      );
      if (!covered) {
        issues.push({
          id: `rvm-${eff.id}`,
          rule: 'behind-without-rvm',
          severity: 'warning',
          message: `背后层动效 ${eff.id} 在 [${eff.start}s, ${eff.end}s] 有主口播但缺少对应 RVM 透明人像前景`,
          targetType: 'effect',
          targetId: eff.id,
          timeSec: eff.start,
        });
      }
    }
  }

  // 2. Front overlap at similar position (excluding persistent bars like chapter-bar / side-vertical-rail)
  const PERSISTENT_KINDS = new Set([
    'chapter-bar',
    'monitor-timecode-bar',
    'side-vertical-rail',
    'brand-watermark-bg',
  ]);
  const frontCards = project.effects.filter((e) => {
    const layer = e.layer ?? catalogMap.get(e.kind)?.layer ?? 'front';
    return (layer === 'front' || layer === 'fullscreen') && !PERSISTENT_KINDS.has(e.kind);
  });

  for (let i = 0; i < frontCards.length; i++) {
    for (let j = i + 1; j < frontCards.length; j++) {
      const a = frontCards[i];
      const b = frontCards[j];
      if (isRuleIgnored(a.lintOff, 'front-overlap') || isRuleIgnored(b.lintOff, 'front-overlap')) {
        continue;
      }
      const overlap = Math.min(a.end, b.end) - Math.max(a.start, b.start);
      if (overlap > 0.25) {
        const posA = String(a.params?.position ?? 'left');
        const posB = String(b.params?.position ?? 'left');
        const dxDiff = Math.abs((a.offsetX ?? 0) - (b.offsetX ?? 0));
        if (posA === posB && dxDiff < 220) {
          issues.push({
            id: `overlap-${a.id}-${b.id}`,
            rule: 'front-overlap',
            severity: 'warning',
            message: `${a.id} 与 ${b.id} 在 ${Math.max(a.start, b.start).toFixed(1)}s 处于同一侧 (${posA}) 重叠，建议错开落位或时间`,
            targetType: 'effect',
            targetId: b.id,
            timeSec: Math.max(a.start, b.start),
          });
        }
      }
    }
  }

  // 3. Peak concurrency check (> 4 non-persistent effects at same second)
  const stepSec = 0.5;
  let maxConcurrent = 0;
  let peakAt = 0;
  for (let t = 0; t <= project.durationSec; t += stepSec) {
    const active = project.effects.filter(
      (e) => !PERSISTENT_KINDS.has(e.kind) && t >= e.start && t < e.end
    ).length;
    if (active > maxConcurrent) {
      maxConcurrent = active;
      peakAt = t;
    }
  }
  if (maxConcurrent > 4) {
    issues.push({
      id: 'peak-high',
      rule: 'peak-high',
      severity: 'warning',
      message: `在 ${peakAt.toFixed(1)}s 同屏出现 ${maxConcurrent} 张内容卡（建议 ≤ 4 张以免画面拥挤）`,
      targetType: 'project',
      timeSec: peakAt,
    });
  }

  // 4. Layout & B-roll validation
  const sortedLayouts = [...(project.layouts ?? [])].sort((a, b) => a.start - b.start);
  for (const seg of sortedLayouts) {
    if (
      (seg.start < 0 || seg.end <= seg.start || seg.end > project.durationSec + 0.05) &&
      !isRuleIgnored(seg.locked, 'layout-out-of-bounds')
    ) {
      issues.push({
        id: `layout-oob-${seg.id}`,
        rule: 'layout-out-of-bounds',
        severity: 'error',
        message: `布局段 ${seg.id} 时间范围 [${seg.start}s, ${seg.end}s] 越界或无效（总时长 ${project.durationSec}s）`,
        targetType: 'layout',
        targetId: seg.id,
        timeSec: Math.max(0, seg.start),
      });
    }

    if (
      seg.mediaPlaybackRate !== undefined &&
      (!Number.isFinite(seg.mediaPlaybackRate) ||
        seg.mediaPlaybackRate < 0.2 ||
        seg.mediaPlaybackRate > 4)
    ) {
      issues.push({
        id: `layout-rate-${seg.id}`,
        rule: 'invalid-playback-rate',
        severity: 'error',
        message: `布局段 ${seg.id} 播放倍速 (${seg.mediaPlaybackRate}) 超出合法范围 [0.2, 4]`,
        targetType: 'layout',
        targetId: seg.id,
        timeSec: seg.start,
      });
    }

    if (
      seg.mediaKind === 'broll' &&
      seg.mediaSrc?.trim() &&
      project.captionsStyle?.enabled !== false &&
      (seg.mediaDim ?? 0) < 0.15
    ) {
      issues.push({
        id: `broll-dim-${seg.id}`,
        rule: 'broll-dim-hint',
        severity: 'warning',
        message: `AI B-roll 段 ${seg.id} 未设置底部护字压暗 (mediaDim)，建议设为 0.20–0.40 保障字幕可读性`,
        targetType: 'layout',
        targetId: seg.id,
        timeSec: seg.start,
      });
    }
  }

  // 5. Long visual gap check (> 14s continuous fullscreen talking head without non-persistent effect or media)
  if (project.durationSec >= 18) {
    let gapStart: number | null = null;
    for (let t = 0; t <= project.durationSec; t += stepSec) {
      const hasContentEffect = project.effects.some(
        (e) => !PERSISTENT_KINDS.has(e.kind) && t >= e.start && t < e.end
      );
      let activeSeg = undefined;
      for (const seg of sortedLayouts) {
        if (t >= seg.start && t < seg.end) activeSeg = seg;
      }
      const hasMediaLayout = Boolean(activeSeg && activeSeg.mode !== 'fullscreen' && activeSeg.mediaSrc?.trim());
      const isBlank = !hasContentEffect && !hasMediaLayout;

      if (isBlank && gapStart === null) {
        gapStart = t;
      } else if (!isBlank && gapStart !== null) {
        const gapDur = t - gapStart;
        if (gapDur > 14) {
          issues.push({
            id: `gap-${gapStart.toFixed(1)}`,
            rule: 'long-visual-gap',
            severity: 'warning',
            message: `[${gapStart.toFixed(1)}s - ${t.toFixed(1)}s] 连续 ${gapDur.toFixed(1)}s 仅纯口播且无动效/B-roll，建议适当补充视觉变化`,
            targetType: 'project',
            timeSec: gapStart,
          });
        }
        gapStart = null;
      }
    }
    if (gapStart !== null) {
      const gapDur = project.durationSec - gapStart;
      if (gapDur > 14) {
        issues.push({
          id: `gap-${gapStart.toFixed(1)}`,
          rule: 'long-visual-gap',
          severity: 'warning',
          message: `[${gapStart.toFixed(1)}s - ${project.durationSec.toFixed(1)}s] 连续 ${gapDur.toFixed(1)}s 仅纯口播且无动效/B-roll，建议适当补充视觉变化`,
          targetType: 'project',
          timeSec: gapStart,
        });
      }
    }
  }

  // 6. Camera variation & motion continuity checks (non-blocking warnings)
  if (project.media?.mainVideo && project.durationSec >= 25 && sortedLayouts.length > 0) {
    const hasCameraVariation = sortedLayouts.some(
      (seg) =>
        (seg.cameraScale ?? 1) > 1.03 ||
        (seg.cameraMotion && seg.cameraMotion !== 'none') ||
        seg.mode.startsWith('split-') ||
        seg.mode.startsWith('pip-') ||
        (seg.transitionIn && seg.transitionIn !== 'auto' && seg.transitionIn !== 'smooth')
    );
    if (!hasCameraVariation) {
      issues.push({
        id: 'no-speaker-camera-variation',
        rule: 'no-speaker-camera-variation',
        severity: 'warning',
        message:
          '全片人物画面缺少景别切换、脉冲放大再缩小(zoom-pulse)或分屏/画中画运镜，建议在重点句段补充人物镜头变化',
        targetType: 'project',
        timeSec: 0,
      });
    }
  }

  for (const seg of sortedLayouts) {
    if (seg.locked) continue;
    const segDur = seg.end - seg.start;
    if (
      seg.mode === 'fullscreen' &&
      segDur > 12 &&
      (!seg.cameraMotion || seg.cameraMotion === 'none') &&
      (seg.cameraScale ?? 1) <= 1.03
    ) {
      issues.push({
        id: `static-fullscreen-${seg.id}`,
        rule: 'static-fullscreen-too-long',
        severity: 'warning',
        message: `全屏段 ${seg.id} 连续 ${segDur.toFixed(1)}s 无推拉/脉冲运镜，建议加 zoom-pulse 或切近景景别`,
        targetType: 'layout',
        targetId: seg.id,
        timeSec: seg.start,
      });
    }
  }

  const orderedContentCards = [...frontCards].sort((a, b) => a.start - b.start);
  let hardCutStreak = 0;
  for (let i = 0; i < orderedContentCards.length; i++) {
    const eff = orderedContentCards[i];
    if (isRuleIgnored(eff.lintOff, 'hard-cut-effect-chain')) {
      hardCutStreak = 0;
      continue;
    }
    const disabled =
      (eff.enterMotion === 'none' && eff.exitMotion === 'none') ||
      eff.bridgeNext === false;
    if (disabled) {
      hardCutStreak += 1;
      if (hardCutStreak === 3) {
        issues.push({
          id: `hard-cut-chain-${eff.id}`,
          rule: 'hard-cut-effect-chain',
          severity: 'warning',
          message: `在 ${eff.start.toFixed(1)}s 附近连续 3 张及以上内容卡关闭了进出场运镜或接力，可能产生 PPT 硬切感`,
          targetType: 'effect',
          targetId: eff.id,
          timeSec: eff.start,
        });
      }
    } else {
      hardCutStreak = 0;
    }
  }

  return issues;
}
