// Scenes: what each prop (or group of props) shows, with no timeline or music – the show editor's tracks,
// each with one effect that runs until something else takes over. The normal look can be a scene
// (LightState.scene), and schedules can play scenes as well as shows. The server plays a scene on the
// controllers as a long show that loops (firmware with "scenes" in /api/info; older firmware gets it
// restarted before it ends). Stored in the project (AppData.scenes); the app keeps them when it saves.
import type { AppData, UUID } from './project.js';
import { newClip, uuid, type Show, type ShowClip } from './show.js';

/** A track's effect: a show clip's settings without its timing. */
export type SceneLook = Omit<ShowClip, 'id' | 'start' | 'duration' | 'beats'>;

export interface SceneTrack {
  id: UUID;
  targets: UUID[];        // empty = every prop
  together: boolean;      // the props treated as one big prop
  muted: boolean;
  look: SceneLook;
}

export interface Scene {
  id: UUID;
  name: string;
  tracks: SceneTrack[];   // lower in the list wins where tracks share a prop
}

/** How long a scene runs as a show (24 h; the server starts it again before it ends). */
export const SCENE_SECONDS = 86400;

export const scenesOf = (data: AppData) => (Array.isArray(data.scenes) ? data.scenes : []) as Scene[];

export function newSceneLook(template?: Partial<SceneLook>): SceneLook {
  const { id: _i, start: _s, duration: _d, beats: _b, ...look } = newClip(0, 1, template as Partial<ShowClip>);
  return look;
}

export const newSceneTrack = (look?: Partial<SceneLook>): SceneTrack => ({ id: uuid(), targets: [], together: false, muted: false, look: newSceneLook(look) });

export const newScene = (name: string): Scene => ({ id: uuid(), name, tracks: [newSceneTrack({ fx: 1, pal: 2 })] });

/** Fills in anything missing (older or hand-edited data). */
export function normaliseScene(s: Partial<Scene> & { id: UUID }): Scene {
  return {
    id: s.id, name: s.name ?? 'Scene',
    tracks: (s.tracks ?? []).map(t => ({
      id: t.id ?? uuid(), targets: t.targets ?? [], together: t.together ?? false, muted: t.muted ?? false,
      look: newSceneLook(t.look ?? {}),
    })),
  };
}

/** The scene as a show (no music): each track one clip from 0 to SCENE_SECONDS. */
export function sceneAsShow(s: Scene): Show {
  return {
    id: s.id, name: s.name, audioFile: null, audioName: null, duration: SCENE_SECONDS, bpm: null, beatOffset: 0, latencyMs: 0,
    tracks: s.tracks.map(t => ({
      id: t.id, targets: t.targets, together: t.together, muted: t.muted,
      clips: [{ ...newClip(0, SCENE_SECONDS), ...t.look, id: t.id, start: 0, duration: SCENE_SECONDS, beats: null }],
    })),
  };
}

/** A scene by id or name (case ignored). */
export function findScene(data: AppData, idOrName: string | null | undefined): Scene | undefined {
  if (!idOrName) return undefined;
  const k = String(idOrName).trim().toLowerCase();
  const list = scenesOf(data);
  return list.find(s => s.id.toLowerCase() === k) ?? list.find(s => s.name.toLowerCase() === k);
}
