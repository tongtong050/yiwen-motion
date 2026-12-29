import { createHash } from 'node:crypto';
import { spawn } from 'node:child_process';
import {
  cpSync,
  createReadStream,
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  rmSync,
  statSync,
  watch,
  writeFileSync,
} from 'node:fs';
import path from 'node:path';
import type { IncomingMessage, ServerResponse } from 'node:http';
import type { Plugin } from 'vite';
import { DEMO_PROJECT } from '../src/core/demoProject';
import type { EffectStatus, MotionProject } from '../src/core/types';

interface StudioState {
  projectPath: string | null;
  recentProjects: string[];
}

interface ExportJob {
  id: string;
  status: 'running' | 'done' | 'error';
  progress: number;
  output: string;
  absOutput: string;
  lastLine: string;
  logTail: string[];
  error?: string;
}

const MIME_MAP: Record<string, string> = {
  '.mp4': 'video/mp4',
  '.webm': 'video/webm',
  '.mov': 'video/quicktime',
  '.mp3': 'audio/mpeg',
  '.wav': 'audio/wav',
  '.m4a': 'audio/mp4',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.svg': 'image/svg+xml',
  '.json': 'application/json',
};

function sha256(str: string): string {
  return createHash('sha256').update(str).digest('hex');
}

function sendJson(res: ServerResponse, code: number, data: unknown) {
  res.statusCode = code;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.end(JSON.stringify(data));
}

function readBody(req: IncomingMessage): Promise<string> {
  return new Promise((resolve, reject) => {
    let raw = '';
    req.on('data', (chunk) => (raw += chunk));
    req.on('end', () => resolve(raw));
    req.on('error', reject);
  });
}

function stripAnsi(s: string): string {
  return s.replace(/\x1b\[[0-9;]*[A-Za-z]/g, '');
}

export function motionStudioApiPlugin(rootDir: string): Plugin {
  const statePath = path.join(rootDir, '.motion-studio-state.json');
  const exportsDir = path.join(rootDir, 'exports');
  const jobs = new Map<string, ExportJob>();
  const sseClients = new Set<ServerResponse>();

  let lastSelfWriteHash = '';
  let lastSelfWriteAt = 0;
  let watcher: ReturnType<typeof watch> | null = null;
  let watchDebounce: ReturnType<typeof setTimeout> | null = null;

  const loadState = (): StudioState => {
    if (!existsSync(statePath)) return { projectPath: null, recentProjects: [] };
    try {
      const parsed = JSON.parse(readFileSync(statePath, 'utf8'));
      return {
        projectPath: parsed.projectPath ?? null,
        recentProjects: Array.isArray(parsed.recentProjects) ? parsed.recentProjects : [],
      };
    } catch {
      return { projectPath: null, recentProjects: [] };
    }
  };

  const saveState = (st: StudioState) => {
    writeFileSync(statePath, JSON.stringify(st, null, 2), 'utf8');
  };

  const getActiveProjectPayload = () => {
    const st = loadState();
    if (st.projectPath && existsSync(st.projectPath)) {
      const raw = readFileSync(st.projectPath, 'utf8');
      const project = JSON.parse(raw) as MotionProject;
      return {
        projectPath: st.projectPath,
        isDemo: false,
        project,
        revision: sha256(raw).slice(0, 12),
        recentProjects: st.recentProjects,
      };
    }
    return {
      projectPath: null,
      isDemo: true,
      project: DEMO_PROJECT,
      revision: 'demo',
      recentProjects: st.recentProjects,
    };
  };

  const broadcastSse = (event: string, data: unknown) => {
    const payload = `event: ${event}\ndata: ${JSON.stringify(data)}\n\n`;
    for (const client of sseClients) {
      try {
        client.write(payload);
      } catch {
        sseClients.delete(client);
      }
    }
  };

  const setupWatcher = () => {
    if (watcher) {
      try {
        watcher.close();
      } catch {
        // ignore
      }
      watcher = null;
    }
    const st = loadState();
    if (!st.projectPath || !existsSync(st.projectPath)) return;
    const targetPath = st.projectPath;
    const targetDir = path.dirname(targetPath);
    const targetBase = path.basename(targetPath);

    try {
      watcher = watch(targetDir, (_eventType, filename) => {
        if (filename && filename !== targetBase) return;
        if (watchDebounce) clearTimeout(watchDebounce);
        watchDebounce = setTimeout(() => {
          if (!existsSync(targetPath)) return;
          try {
            const raw = readFileSync(targetPath, 'utf8');
            const h = sha256(raw);
            if (h === lastSelfWriteHash && Date.now() - lastSelfWriteAt < 1500) {
              return;
            }
            const project = JSON.parse(raw) as MotionProject;
            broadcastSse('external-update', {
              projectPath: targetPath,
              project,
              revision: h.slice(0, 12),
            });
          } catch {
            // ignore transient partial write from external tool
          }
        }, 160);
      });
    } catch {
      // ignore watch error
    }
  };

  const stageProjectMediaForRender = (project: MotionProject, projectPath: string | null) => {
    const renderPublic = path.join(rootDir, '.render-public');
    rmSync(renderPublic, { recursive: true, force: true });
    mkdirSync(path.join(renderPublic, 'sfx'), { recursive: true });
    mkdirSync(path.join(renderPublic, 'project'), { recursive: true });

    const sfxSrc = path.join(rootDir, 'public', 'sfx');
    if (existsSync(sfxSrc)) {
      cpSync(sfxSrc, path.join(renderPublic, 'sfx'), { recursive: true, dereference: true });
    }

    const cursorsSrc = path.join(rootDir, 'public', 'cursors');
    if (existsSync(cursorsSrc)) {
      cpSync(cursorsSrc, path.join(renderPublic, 'cursors'), { recursive: true, dereference: true });
    }

    if (!projectPath) return renderPublic;
    const baseDir = path.dirname(projectPath);

    const refs = new Set<string>();
    const collect = (val?: string) => {
      if (!val || val.startsWith('http') || val.startsWith('sfx://') || val.startsWith('/sfx/') || val.startsWith('data:')) {
        return;
      }
      const rel = val.replace(/^project:\/\//, '').replace(/^[\\/]+/, '');
      if (rel) refs.add(rel);
    };

    collect(project.media?.mainVideo);
    collect(project.media?.bgm?.src);
    for (const seg of project.media?.rvmSegments ?? []) collect(seg.src);
    for (const lay of project.layouts ?? []) collect(lay.mediaSrc);
    const MEDIA_EXT_RE = /\.(mp4|webm|mov|png|jpe?g|webp|mp3|wav|m4a)(\?|$)/i;
    for (const eff of project.effects ?? []) {
      for (const [k, v] of Object.entries(eff.params ?? {})) {
        if (typeof v !== 'string') continue;
        if (
          k === 'mediaSrc' ||
          k.endsWith('Src') ||
          k === 'originImage' ||
          k === 'videoA' ||
          k === 'videoB'
        ) {
          collect(v);
        } else if (k === 'cardImages') {
          for (const item of v.split('|')) {
            collect(item.trim());
          }
        } else if (MEDIA_EXT_RE.test(v)) {
          for (const item of v.split('|')) {
            const trimmed = item.trim();
            if (MEDIA_EXT_RE.test(trimmed)) collect(trimmed);
          }
        }
      }
    }
    const screensDir = path.join(baseDir, 'media', 'screens');
    if (existsSync(screensDir)) {
      const dstScreens = path.resolve(renderPublic, 'project', 'media', 'screens');
      mkdirSync(dstScreens, { recursive: true });
      cpSync(screensDir, dstScreens, { recursive: true, dereference: true });
    }
    for (const cue of project.sfx ?? []) collect(cue.sound);
    for (const eff of project.effects ?? []) {
      if (eff.sfx?.enabled) collect(eff.sfx.sound);
    }

    for (const rel of refs) {
      const srcAbs = path.resolve(baseDir, rel);
      const dstAbs = path.resolve(renderPublic, 'project', rel);
      if (!srcAbs.startsWith(baseDir) || !existsSync(srcAbs)) continue;
      mkdirSync(path.dirname(dstAbs), { recursive: true });
      cpSync(srcAbs, dstAbs, { dereference: true });
    }

    return renderPublic;
  };

  const findEffectMetaPath = (id: string): string | null => {
    const effectsDir = path.join(rootDir, 'src', 'effects');
    for (const cat of readdirSync(effectsDir, { withFileTypes: true })) {
      if (!cat.isDirectory() || cat.name === 'shared') continue;
      const metaPath = path.join(effectsDir, cat.name, id, 'meta.json');
      if (existsSync(metaPath)) return metaPath;
    }
    return null;
  };

  const findMotionMetaPath = (id: string): string | null => {
    const motionsDir = path.join(rootDir, 'src', 'motions');
    if (!existsSync(motionsDir)) return null;
    for (const cat of readdirSync(motionsDir, { withFileTypes: true })) {
      if (!cat.isDirectory() || cat.name === 'shared') continue;
      const metaPath = path.join(motionsDir, cat.name, id, 'meta.json');
      if (existsSync(metaPath)) return metaPath;
    }
    return null;
  };

  return {
    name: 'motion-studio-api',
    configureServer(server) {
      if (existsSync(exportsDir)) {
        for (const f of readdirSync(exportsDir)) {
          if (/^\.props-[a-z0-9]+\.json$/.test(f)) {
            rmSync(path.join(exportsDir, f), { force: true });
          }
        }
      }
      setupWatcher();

      server.middlewares.use('/api/project/events', (req, res) => {
        if (req.method !== 'GET') {
          res.statusCode = 405;
          res.end();
          return;
        }
        res.writeHead(200, {
          'Content-Type': 'text/event-stream; charset=utf-8',
          'Cache-Control': 'no-cache',
          Connection: 'keep-alive',
        });
        res.write('event: connected\ndata: {}\n\n');
        sseClients.add(res);
        req.on('close', () => sseClients.delete(res));
      });

      server.middlewares.use('/api/project/open', async (req, res) => {
        if (req.method !== 'POST') return sendJson(res, 405, { error: 'Method not allowed' });
        try {
          const body = JSON.parse(await readBody(req));
          const st = loadState();
          if (body.demo) {
            st.projectPath = null;
            saveState(st);
            setupWatcher();
            return sendJson(res, 200, getActiveProjectPayload());
          }
          const rawPath = String(body.path ?? '').trim();
          if (!rawPath) return sendJson(res, 400, { error: 'Missing path' });
          const absPath = path.resolve(rawPath);
          if (!existsSync(absPath)) {
            if (body.createIfMissing) {
              mkdirSync(path.dirname(absPath), { recursive: true });
              const initial: MotionProject = {
                ...DEMO_PROJECT,
                name: path.basename(path.dirname(absPath)) || '新口播工程',
                updatedAt: new Date().toISOString(),
              };
              const serialized = JSON.stringify(initial, null, 2) + '\n';
              lastSelfWriteHash = sha256(serialized);
              lastSelfWriteAt = Date.now();
              writeFileSync(absPath, serialized, 'utf8');
            } else {
              return sendJson(res, 404, { error: `文件不存在: ${absPath}` });
            }
          }
          st.projectPath = absPath;
          st.recentProjects = [absPath, ...st.recentProjects.filter((p) => p !== absPath)].slice(0, 8);
          saveState(st);
          setupWatcher();
          const payload = getActiveProjectPayload();
          broadcastSse('external-update', payload);
          return sendJson(res, 200, payload);
        } catch (err) {
          return sendJson(res, 500, { error: err instanceof Error ? err.message : String(err) });
        }
      });

      server.middlewares.use('/api/project', async (req, res) => {
        if (req.method === 'GET') {
          try {
            return sendJson(res, 200, getActiveProjectPayload());
          } catch (err) {
            return sendJson(res, 500, { error: err instanceof Error ? err.message : String(err) });
          }
        }
        if (req.method === 'PUT') {
          try {
            const st = loadState();
            const body = JSON.parse(await readBody(req));
            const project = (body.project ?? body) as MotionProject;
            const targetPath = body.targetPath ? path.resolve(String(body.targetPath)) : st.projectPath;
            if (!targetPath) {
              return sendJson(res, 400, { error: '当前处于内置示例模式，请先打开或新建磁盘工程路径' });
            }
            mkdirSync(path.dirname(targetPath), { recursive: true });
            const nextProject: MotionProject = {
              ...project,
              updatedAt: new Date().toISOString(),
            };
            const serialized = JSON.stringify(nextProject, null, 2) + '\n';
            lastSelfWriteHash = sha256(serialized);
            lastSelfWriteAt = Date.now();
            writeFileSync(targetPath, serialized, 'utf8');
            return sendJson(res, 200, {
              ok: true,
              projectPath: targetPath,
              revision: lastSelfWriteHash.slice(0, 12),
            });
          } catch (err) {
            return sendJson(res, 500, { error: err instanceof Error ? err.message : String(err) });
          }
        }
        return sendJson(res, 405, { error: 'Method not allowed' });
      });

      server.middlewares.use('/api/media/upload-sfx', (req, res) => {
        if (req.method !== 'POST') return sendJson(res, 405, { error: 'Method not allowed' });
        const st = loadState();
        if (!st.projectPath) {
          return sendJson(res, 400, { error: '当前处于内置示例模式，请先打开磁盘工程' });
        }
        const urlObj = new URL(req.url ?? '/', 'http://localhost');
        const rawName = String(urlObj.searchParams.get('name') ?? 'custom.mp3').trim();
        const baseName = path.basename(rawName);
        const ext = path.extname(baseName).toLowerCase();
        const allowedExts = new Set(['.mp3', '.wav', '.m4a', '.ogg', '.aac']);
        if (!allowedExts.has(ext)) {
          return sendJson(res, 400, { error: `不支持的音频格式: ${ext || '未知'}（仅支持 mp3/wav/m4a/ogg/aac）` });
        }
        const stem = baseName
          .slice(0, -ext.length)
          .replace(/[\\/:*?"<>|\s]+/g, '_')
          .replace(/^_+|_+$/g, '') || 'custom_sfx';
        const maxBytes = 10 * 1024 * 1024;
        const chunks: Buffer[] = [];
        let total = 0;
        let aborted = false;
        req.on('data', (chunk: Buffer) => {
          if (aborted) return;
          total += chunk.length;
          if (total > maxBytes) {
            aborted = true;
            sendJson(res, 413, { error: '音频文件过大（上限 10 MB）' });
            req.destroy();
            return;
          }
          chunks.push(chunk);
        });
        req.on('end', () => {
          if (aborted) return;
          if (total === 0) {
            return sendJson(res, 400, { error: '上传内容为空' });
          }
          try {
            const baseDir = path.dirname(st.projectPath!);
            const targetDir = path.join(baseDir, 'media', 'sfx');
            mkdirSync(targetDir, { recursive: true });
            let finalName = `${stem}${ext}`;
            let targetAbs = path.join(targetDir, finalName);
            if (existsSync(targetAbs) && !stem.startsWith('_smoke_test')) {
              finalName = `${stem}-${Date.now().toString(36).slice(-4)}${ext}`;
              targetAbs = path.join(targetDir, finalName);
            }
            writeFileSync(targetAbs, Buffer.concat(chunks));
            return sendJson(res, 200, {
              ok: true,
              rel: `media/sfx/${finalName}`,
              name: finalName,
            });
          } catch (err) {
            return sendJson(res, 500, { error: err instanceof Error ? err.message : String(err) });
          }
        });
        req.on('error', (err) => {
          if (!aborted) {
            aborted = true;
            sendJson(res, 500, { error: err.message });
          }
        });
      });

      server.middlewares.use('/api/media', (req, res) => {
        if (req.method !== 'GET') {
          res.statusCode = 405;
          res.end();
          return;
        }
        const urlObj = new URL(req.url ?? '/', 'http://localhost');
        const rel = urlObj.searchParams.get('rel') ?? '';
        const st = loadState();
        if (!st.projectPath) {
          res.statusCode = 404;
          res.end('No active disk project');
          return;
        }
        const baseDir = path.dirname(st.projectPath);
        const absFile = path.resolve(baseDir, rel);
        if (!absFile.startsWith(baseDir) || !existsSync(absFile)) {
          res.statusCode = 404;
          res.end('Not found');
          return;
        }

        const stat = statSync(absFile);
        const ext = path.extname(absFile).toLowerCase();
        const mime = MIME_MAP[ext] ?? 'application/octet-stream';
        const range = req.headers.range;

        if (range) {
          const match = range.match(/bytes=(\d+)-(\d*)/);
          if (match) {
            const start = Number(match[1]);
            const end = match[2] ? Math.min(stat.size - 1, Number(match[2])) : stat.size - 1;
            const chunkSize = end - start + 1;
            res.writeHead(206, {
              'Content-Range': `bytes ${start}-${end}/${stat.size}`,
              'Accept-Ranges': 'bytes',
              'Content-Length': chunkSize,
              'Content-Type': mime,
            });
            createReadStream(absFile, { start, end }).pipe(res);
            return;
          }
        }

        res.writeHead(200, {
          'Accept-Ranges': 'bytes',
          'Content-Length': stat.size,
          'Content-Type': mime,
        });
        createReadStream(absFile).pipe(res);
      });

      const runSyncEffects = async () => {
        const syncChild = spawn(process.execPath, [path.join(rootDir, 'scripts', 'sync-effects.mjs')], {
          cwd: rootDir,
        });
        await new Promise<void>((resolve, reject) => {
          syncChild.on('close', (code) =>
            code === 0 ? resolve() : reject(new Error(`sync-effects exited ${code}`))
          );
          syncChild.on('error', reject);
        });
      };

      const spawnEffectPosters = (effectIds: string[]) => {
        const missingIds = effectIds.filter(
          (id) => !existsSync(path.join(rootDir, 'public', 'posters', `${id}.png`))
        );
        if (missingIds.length === 0) return;
        const posterChild = spawn(
          process.execPath,
          [path.join(rootDir, 'scripts', 'capture-poster.mjs'), ...missingIds],
          { cwd: rootDir, detached: true, stdio: 'ignore' }
        );
        posterChild.unref();
      };

      server.middlewares.use('/api/effects', async (req, res) => {
        const sub = (req.url ?? '/').split('?')[0];

        if (req.method === 'POST' && sub === '/batch-status') {
          try {
            const body = JSON.parse(await readBody(req));
            const rawIds: unknown[] = Array.isArray(body.ids) ? body.ids : [];
            const ids = Array.from(
              new Set(rawIds.map((v) => String(v ?? '').trim()).filter(Boolean))
            );
            const status = body.status as EffectStatus;
            if (ids.length === 0) {
              return sendJson(res, 400, { error: '请选择至少一个动效' });
            }
            if (!['ready', 'draft', 'archived'].includes(status)) {
              return sendJson(res, 400, { error: 'Invalid status' });
            }

            const updatedIds: string[] = [];
            const notFoundIds: string[] = [];
            for (const effectId of ids) {
              const metaPath = findEffectMetaPath(effectId);
              if (!metaPath) {
                notFoundIds.push(effectId);
                continue;
              }
              const meta = JSON.parse(readFileSync(metaPath, 'utf8'));
              meta.status = status;
              writeFileSync(metaPath, JSON.stringify(meta, null, 2) + '\n', 'utf8');
              updatedIds.push(effectId);
            }

            if (updatedIds.length > 0) {
              await runSyncEffects();
              if (status === 'ready') {
                spawnEffectPosters(updatedIds);
              }
            }

            return sendJson(res, 200, { ok: true, updatedIds, notFoundIds, status });
          } catch (err) {
            return sendJson(res, 500, { error: err instanceof Error ? err.message : String(err) });
          }
        }

        const m = sub.match(/^\/([^/]+)\/status$/);
        if (req.method === 'POST' && m) {
          const effectId = decodeURIComponent(m[1]);
          try {
            const body = JSON.parse(await readBody(req));
            const status = body.status as EffectStatus;
            if (!['ready', 'draft', 'archived'].includes(status)) {
              return sendJson(res, 400, { error: 'Invalid status' });
            }
            const metaPath = findEffectMetaPath(effectId);
            if (!metaPath) return sendJson(res, 404, { error: `Effect not found: ${effectId}` });

            const meta = JSON.parse(readFileSync(metaPath, 'utf8'));
            meta.status = status;
            writeFileSync(metaPath, JSON.stringify(meta, null, 2) + '\n', 'utf8');

            await runSyncEffects();
            if (status === 'ready') {
              spawnEffectPosters([effectId]);
            }

            return sendJson(res, 200, { ok: true, id: effectId, status });
          } catch (err) {
            return sendJson(res, 500, { error: err instanceof Error ? err.message : String(err) });
          }
        }

        const delMatch = sub.match(/^\/([^/]+)$/);
        if (req.method === 'DELETE' && delMatch) {
          const effectId = decodeURIComponent(delMatch[1]);
          try {
            const metaPath = findEffectMetaPath(effectId);
            if (!metaPath) return sendJson(res, 404, { error: `Effect not found: ${effectId}` });

            const effectsRoot = path.resolve(rootDir, 'src', 'effects');
            const effectDir = path.dirname(path.resolve(metaPath));
            if (
              !effectDir.startsWith(effectsRoot + path.sep) ||
              path.basename(effectDir) === 'shared'
            ) {
              return sendJson(res, 400, { error: '非法模板路径，无法删除' });
            }

            let totalCount = 0;
            for (const cat of readdirSync(effectsRoot, { withFileTypes: true })) {
              if (!cat.isDirectory() || cat.name === 'shared') continue;
              const catDir = path.join(effectsRoot, cat.name);
              for (const item of readdirSync(catDir, { withFileTypes: true })) {
                if (
                  item.isDirectory() &&
                  existsSync(path.join(catDir, item.name, 'meta.json')) &&
                  existsSync(path.join(catDir, item.name, 'index.tsx'))
                ) {
                  totalCount++;
                }
              }
            }
            if (totalCount <= 1) {
              return sendJson(res, 400, { error: '至少保留 1 个动效模板，无法删除最后一个' });
            }

            rmSync(effectDir, { recursive: true, force: true });
            const posterPath = path.join(rootDir, 'public', 'posters', `${effectId}.png`);
            if (existsSync(posterPath)) {
              rmSync(posterPath, { force: true });
            }
            await runSyncEffects();
            return sendJson(res, 200, { ok: true, id: effectId });
          } catch (err) {
            return sendJson(res, 500, { error: err instanceof Error ? err.message : String(err) });
          }
        }

        return sendJson(res, 404, { error: 'Not found' });
      });

      const runSyncStyles = async () => {
        const syncChild = spawn(process.execPath, [path.join(rootDir, 'scripts', 'sync-styles.mjs')], {
          cwd: rootDir,
        });
        await new Promise<void>((resolve, reject) => {
          syncChild.on('close', (code) =>
            code === 0 ? resolve() : reject(new Error(`sync-styles exited ${code}`))
          );
          syncChild.on('error', reject);
        });
      };

      const spawnStylePosters = (styleIds: string[]) => {
        const missingIds = styleIds.filter(
          (id) => !existsSync(path.join(rootDir, 'public', 'style-posters', `${id}.png`))
        );
        if (missingIds.length === 0) return;
        const child = spawn(
          process.execPath,
          [path.join(rootDir, 'scripts', 'capture-style-poster.mjs'), ...missingIds],
          { cwd: rootDir, detached: true, stdio: 'ignore' }
        );
        child.unref();
      };

      server.middlewares.use('/api/styles', async (req, res) => {
        const sub = (req.url ?? '/').split('?')[0];

        if (req.method === 'GET' && (sub === '/' || sub === '')) {
          const catalogFile = path.join(rootDir, 'style-catalog.json');
          if (!existsSync(catalogFile)) {
            return sendJson(res, 404, { error: 'style-catalog.json not found' });
          }
          try {
            return sendJson(res, 200, JSON.parse(readFileSync(catalogFile, 'utf8')));
          } catch (err) {
            return sendJson(res, 500, { error: err instanceof Error ? err.message : String(err) });
          }
        }

        if (req.method === 'POST' && sub === '/batch-status') {
          try {
            const body = JSON.parse(await readBody(req));
            const rawIds: unknown[] = Array.isArray(body.ids) ? body.ids : [];
            const ids = Array.from(
              new Set(rawIds.map((v) => String(v ?? '').trim()).filter(Boolean))
            );
            const status = body.status as EffectStatus;
            if (ids.length === 0) {
              return sendJson(res, 400, { error: '请选择至少一套风格' });
            }
            if (!['ready', 'draft', 'archived'].includes(status)) {
              return sendJson(res, 400, { error: 'Invalid status' });
            }

            const updatedIds: string[] = [];
            const notFoundIds: string[] = [];
            for (const styleId of ids) {
              const metaPath = path.join(rootDir, 'src', 'styles', styleId, 'meta.json');
              if (!existsSync(metaPath)) {
                notFoundIds.push(styleId);
                continue;
              }
              const meta = JSON.parse(readFileSync(metaPath, 'utf8'));
              meta.status = status;
              writeFileSync(metaPath, JSON.stringify(meta, null, 2) + '\n', 'utf8');
              updatedIds.push(styleId);
            }

            if (updatedIds.length > 0) {
              await runSyncStyles();
              if (status === 'ready') {
                spawnStylePosters(updatedIds);
              }
            }

            return sendJson(res, 200, { ok: true, updatedIds, notFoundIds, status });
          } catch (err) {
            return sendJson(res, 500, { error: err instanceof Error ? err.message : String(err) });
          }
        }

        if (req.method === 'POST' && sub === '/save-as') {
          try {
            const body = JSON.parse(await readBody(req));
            const rawId = String(body.id ?? '').trim().toLowerCase();
            if (!/^[a-z0-9][a-z0-9-]{1,38}$/.test(rawId)) {
              return sendJson(res, 400, {
                error: '风格 ID 须为 2-39 位小写字母、数字或短横线 (kebab-case)',
              });
            }
            const styleDir = path.join(rootDir, 'src', 'styles', rawId);
            const metaPath = path.join(styleDir, 'meta.json');
            if (existsSync(metaPath) && !body.overwrite) {
              return sendJson(res, 409, { error: `风格 ID "${rawId}" 已存在，请换一个名称` });
            }

            const base = body.meta ?? {};
            const nextMeta = {
              id: rawId,
              name: String(body.name || base.name || rawId).trim(),
              tagline: String(body.tagline || base.tagline || '自定义派生风格').trim(),
              status: 'ready',
              summary: String(body.summary || base.summary || '基于风格库微调保存的自定义风格').trim(),
              stylePrompt: String(body.stylePrompt || base.stylePrompt || base.summary || '自定义风格视觉执行规范：保持色板、材质与画中画构图统一，优先按口播语义匹配或新建贴合模板。').trim(),
              suitableTopics: Array.isArray(base.suitableTopics) ? base.suitableTopics : ['通用口播'],
              tags: Array.isArray(base.tags) ? base.tags : ['自定义'],
              sfxTone: String(base.sfxTone || 'whoosh-soft / pop'),
              densityRange: String(base.densityRange || '10–14 张/分钟'),
              recommendedEffects: Array.isArray(base.recommendedEffects) ? base.recommendedEffects : ['hud-headline', 'stat-counter'],
              compatibleEffects: Array.isArray(base.compatibleEffects) ? base.compatibleEffects : ['*'],
              showcaseEffects: Array.isArray(base.showcaseEffects) ? base.showcaseEffects : ['hud-headline', 'stat-counter', 'versus-split'],
              tokens: {
                ...(base.tokens ?? {}),
                id: rawId,
                name: String(body.name || base.name || rawId).trim(),
              },
            };

            mkdirSync(styleDir, { recursive: true });
            writeFileSync(metaPath, JSON.stringify(nextMeta, null, 2) + '\n', 'utf8');
            await runSyncStyles();
            spawnStylePosters([rawId]);
            return sendJson(res, 200, { ok: true, id: rawId, meta: nextMeta });
          } catch (err) {
            return sendJson(res, 500, { error: err instanceof Error ? err.message : String(err) });
          }
        }

        const m = sub.match(/^\/([^/]+)\/status$/);
        if (req.method === 'POST' && m) {
          const styleId = decodeURIComponent(m[1]);
          try {
            const body = JSON.parse(await readBody(req));
            const status = body.status as EffectStatus;
            if (!['ready', 'draft', 'archived'].includes(status)) {
              return sendJson(res, 400, { error: 'Invalid status' });
            }
            const metaPath = path.join(rootDir, 'src', 'styles', styleId, 'meta.json');
            if (!existsSync(metaPath)) return sendJson(res, 404, { error: `Style not found: ${styleId}` });

            const meta = JSON.parse(readFileSync(metaPath, 'utf8'));
            meta.status = status;
            writeFileSync(metaPath, JSON.stringify(meta, null, 2) + '\n', 'utf8');

            await runSyncStyles();
            if (status === 'ready') spawnStylePosters([styleId]);
            return sendJson(res, 200, { ok: true, id: styleId, status });
          } catch (err) {
            return sendJson(res, 500, { error: err instanceof Error ? err.message : String(err) });
          }
        }

        const delMatch = sub.match(/^\/([^/]+)$/);
        if (req.method === 'DELETE' && delMatch) {
          const styleId = decodeURIComponent(delMatch[1]);
          try {
            if (!/^[a-z0-9][a-z0-9-]{0,60}$/i.test(styleId) || styleId === 'shared') {
              return sendJson(res, 400, { error: '非法风格 ID，无法删除' });
            }
            const stylesRoot = path.resolve(rootDir, 'src', 'styles');
            const styleDir = path.resolve(stylesRoot, styleId);
            const metaPath = path.join(styleDir, 'meta.json');
            if (!styleDir.startsWith(stylesRoot + path.sep) || !existsSync(metaPath)) {
              return sendJson(res, 404, { error: `Style not found: ${styleId}` });
            }

            let totalStyles = 0;
            for (const item of readdirSync(stylesRoot, { withFileTypes: true })) {
              if (
                item.isDirectory() &&
                item.name !== 'shared' &&
                existsSync(path.join(stylesRoot, item.name, 'meta.json'))
              ) {
                totalStyles++;
              }
            }
            if (totalStyles <= 1) {
              return sendJson(res, 400, { error: '至少保留 1 套风格，无法删除最后一套' });
            }

            rmSync(styleDir, { recursive: true, force: true });
            const posterPath = path.join(rootDir, 'public', 'style-posters', `${styleId}.png`);
            if (existsSync(posterPath)) {
              rmSync(posterPath, { force: true });
            }
            await runSyncStyles();
            return sendJson(res, 200, { ok: true, id: styleId });
          } catch (err) {
            return sendJson(res, 500, { error: err instanceof Error ? err.message : String(err) });
          }
        }

        return sendJson(res, 404, { error: 'Not found' });
      });

      const runSyncMotions = async () => {
        const syncChild = spawn(process.execPath, [path.join(rootDir, 'scripts', 'sync-motions.mjs')], {
          cwd: rootDir,
        });
        await new Promise<void>((resolve, reject) => {
          syncChild.on('close', (code) =>
            code === 0 ? resolve() : reject(new Error(`sync-motions exited ${code}`))
          );
          syncChild.on('error', reject);
        });
      };

      server.middlewares.use('/api/motions', async (req, res) => {
        const sub = (req.url ?? '/').split('?')[0];

        if (req.method === 'GET' && (sub === '/' || sub === '')) {
          const catalogFile = path.join(rootDir, 'motion-catalog.json');
          if (!existsSync(catalogFile)) {
            return sendJson(res, 404, { error: 'motion-catalog.json not found' });
          }
          try {
            return sendJson(res, 200, JSON.parse(readFileSync(catalogFile, 'utf8')));
          } catch (err) {
            return sendJson(res, 500, { error: err instanceof Error ? err.message : String(err) });
          }
        }

        if (req.method === 'POST' && sub === '/batch-status') {
          try {
            const body = JSON.parse(await readBody(req));
            const rawIds: unknown[] = Array.isArray(body.ids) ? body.ids : [];
            const ids = Array.from(
              new Set(rawIds.map((v) => String(v ?? '').trim()).filter(Boolean))
            );
            const status = body.status as EffectStatus;
            if (ids.length === 0) {
              return sendJson(res, 400, { error: '请选择至少一个运镜模板' });
            }
            if (!['ready', 'draft', 'archived'].includes(status)) {
              return sendJson(res, 400, { error: 'Invalid status' });
            }

            const updatedIds: string[] = [];
            const notFoundIds: string[] = [];
            for (const motionId of ids) {
              const metaPath = findMotionMetaPath(motionId);
              if (!metaPath) {
                notFoundIds.push(motionId);
                continue;
              }
              const meta = JSON.parse(readFileSync(metaPath, 'utf8'));
              meta.status = status;
              writeFileSync(metaPath, JSON.stringify(meta, null, 2) + '\n', 'utf8');
              updatedIds.push(motionId);
            }

            if (updatedIds.length > 0) {
              await runSyncMotions();
            }

            return sendJson(res, 200, { ok: true, updatedIds, notFoundIds, status });
          } catch (err) {
            return sendJson(res, 500, { error: err instanceof Error ? err.message : String(err) });
          }
        }

        const m = sub.match(/^\/([^/]+)\/status$/);
        if (req.method === 'POST' && m) {
          const motionId = decodeURIComponent(m[1]);
          try {
            const body = JSON.parse(await readBody(req));
            const status = body.status as EffectStatus;
            if (!['ready', 'draft', 'archived'].includes(status)) {
              return sendJson(res, 400, { error: 'Invalid status' });
            }
            const metaPath = findMotionMetaPath(motionId);
            if (!metaPath) return sendJson(res, 404, { error: `Motion not found: ${motionId}` });

            const meta = JSON.parse(readFileSync(metaPath, 'utf8'));
            meta.status = status;
            writeFileSync(metaPath, JSON.stringify(meta, null, 2) + '\n', 'utf8');

            await runSyncMotions();
            return sendJson(res, 200, { ok: true, id: motionId, status });
          } catch (err) {
            return sendJson(res, 500, { error: err instanceof Error ? err.message : String(err) });
          }
        }

        const delMatch = sub.match(/^\/([^/]+)$/);
        if (req.method === 'DELETE' && delMatch) {
          const motionId = decodeURIComponent(delMatch[1]);
          try {
            const metaPath = findMotionMetaPath(motionId);
            if (!metaPath) return sendJson(res, 404, { error: `Motion not found: ${motionId}` });

            const motionsRoot = path.resolve(rootDir, 'src', 'motions');
            const motionDir = path.dirname(path.resolve(metaPath));
            if (
              !motionDir.startsWith(motionsRoot + path.sep) ||
              path.basename(motionDir) === 'shared'
            ) {
              return sendJson(res, 400, { error: '非法运镜路径，无法删除' });
            }

            let totalCount = 0;
            for (const cat of readdirSync(motionsRoot, { withFileTypes: true })) {
              if (!cat.isDirectory() || cat.name === 'shared') continue;
              const catDir = path.join(motionsRoot, cat.name);
              for (const item of readdirSync(catDir, { withFileTypes: true })) {
                if (
                  item.isDirectory() &&
                  existsSync(path.join(catDir, item.name, 'meta.json')) &&
                  existsSync(path.join(catDir, item.name, 'index.tsx'))
                ) {
                  totalCount++;
                }
              }
            }
            if (totalCount <= 1) {
              return sendJson(res, 400, { error: '至少保留 1 个运镜模板，无法删除最后一个' });
            }

            rmSync(motionDir, { recursive: true, force: true });
            const posterPath = path.join(rootDir, 'public', 'motion-posters', `${motionId}.png`);
            if (existsSync(posterPath)) {
              rmSync(posterPath, { force: true });
            }
            await runSyncMotions();
            return sendJson(res, 200, { ok: true, id: motionId });
          } catch (err) {
            return sendJson(res, 500, { error: err instanceof Error ? err.message : String(err) });
          }
        }

        return sendJson(res, 404, { error: 'Not found' });
      });

      server.middlewares.use('/api/export', async (req, res) => {
        const sub = (req.url ?? '/').split('?')[0];
        if (req.method === 'POST' && (sub === '/' || sub === '')) {
          if ([...jobs.values()].some((j) => j.status === 'running')) {
            return sendJson(res, 409, { error: '已有导出任务正在运行，请等待完成' });
          }
          try {
            const body = JSON.parse(await readBody(req));
            const project = body.project as MotionProject;
            const renderQuality: '4k' | '1080p' = body.renderQuality === '1080p' ? '1080p' : '4k';
            if (!project) return sendJson(res, 400, { error: 'Missing project' });

            const st = loadState();
            const id = Date.now().toString(36);
            mkdirSync(exportsDir, { recursive: true });
            const stamp = new Date().toISOString().slice(0, 19).replace(/[:T]/g, '-');
            const safeName = (project.name || 'motion-video').replace(/[^\w\u4e00-\u9fa5-]+/g, '_').slice(0, 40);
            const relOut = `exports/${safeName}-${renderQuality}-${stamp}.mp4`;
            const absOut = path.join(rootDir, relOut);
            const propsFile = path.join(exportsDir, `.props-${id}.json`);
            writeFileSync(propsFile, JSON.stringify({ project, renderQuality }), 'utf8');

            const job: ExportJob = {
              id,
              status: 'running',
              progress: 0,
              output: relOut,
              absOutput: absOut,
              lastLine: '正在准备媒体与 Remotion 渲染引擎...',
              logTail: [],
            };
            jobs.set(id, job);

            const renderPublic = stageProjectMediaForRender(project, st.projectPath);
            const cliEntry = path.join(rootDir, 'node_modules', '@remotion', 'cli', 'remotion-cli.js');
            const child = spawn(
              process.execPath,
              [
                cliEntry,
                'render',
                'src/remotion/index.ts',
                'MainComposition',
                absOut,
                `--props=${propsFile}`,
                `--public-dir=${renderPublic}`,
                '--gl=angle',
                '--hardware-acceleration=required',
                '--codec=h264',
                '--video-bitrate=28M',
                '--concurrency=8',
              ],
              { cwd: rootDir }
            );

            const onData = (buf: Buffer) => {
              const lines = stripAnsi(buf.toString())
                .split(/[\r\n]+/)
                .map((l) => l.trim())
                .filter(Boolean);
              for (const line of lines) {
                job.lastLine = line;
                job.logTail = [...job.logTail, line].slice(-30);
                const m = [...line.matchAll(/(\d+)\/(\d+)/g)].pop();
                if (m && Number(m[2]) > 0) {
                  job.progress = Math.min(0.99, Number(m[1]) / Number(m[2]));
                }
              }
            };

            child.stdout.on('data', onData);
            child.stderr.on('data', onData);
            child.on('error', (err) => {
              rmSync(propsFile, { force: true });
              job.status = 'error';
              job.error = err.message;
              job.lastLine = err.message;
            });
            child.on('close', (code) => {
              rmSync(propsFile, { force: true });
              if (code === 0) {
                job.status = 'done';
                job.progress = 1;
              } else {
                job.status = 'error';
                const errLine = job.logTail.find((l) => /error/i.test(l)) ?? job.lastLine;
                job.error = errLine || `Remotion exited with code ${code}`;
              }
            });

            return sendJson(res, 200, { id });
          } catch (err) {
            return sendJson(res, 500, { error: err instanceof Error ? err.message : String(err) });
          }
        }

        const m = sub.match(/^\/([a-z0-9]+)$/);
        if (req.method === 'GET' && m) {
          const job = jobs.get(m[1]);
          if (!job) return sendJson(res, 404, { error: 'Export job not found' });
          return sendJson(res, 200, job);
        }

        return sendJson(res, 404, { error: 'Not found' });
      });
    },
  };
}
