// Home Assistant over MQTT: announces ESPectacle with MQTT discovery (a light for all the lights, a light
// per prop, a show select, a schedules switch, a message text, a stop button and a "now playing" sensor)
// and follows their commands.
// Configure the broker on the website (Settings tab); HA's Mosquitto add-on works out of the box.
import mqtt, { type MqttClient } from 'mqtt';
import type { Actions } from './actions.js';
import type { Settings, ServerSettings } from './settings.js';

const BASE = 'espectacle';
const OLD_BASE = 'treelights';        // before the rename: its entities are removed on connect
const NONE = 'None';
const SCHEDULED = 'Scheduled';      // the Scene select: back to the schedule

export class HomeAssistant {
  private client: MqttClient | null = null;
  private last = new Map<string, string>();
  private status = 'Off';
  private configKey = '';
  private timer?: NodeJS.Timeout;

  constructor(private settings: Settings, private actions: Actions, private timeZone: () => string = () => 'UTC') {}

  start() {
    this.settings.onChange(s => this.reconnect(s));
    this.actions.onChange(() => this.publishState());
    this.reconnect(this.settings.get());
    // Shows can be added or renamed in the app or website: refresh the discovery now and then.
    let n = 0;
    this.timer = setInterval(() => { if (++n % 12 === 0) this.publishDiscovery(); this.publishState(); }, 5000);
  }

  get statusText() { return this.status; }

  private reconnect(s: ServerSettings) {
    const m = s.mqtt;
    const key = JSON.stringify(m);
    if (key === this.configKey && this.client) return;
    this.configKey = key;
    this.client?.end(true);
    this.client = null;
    this.last.clear();
    if (!m.enabled || !m.host) { this.status = 'Off'; return; }
    this.status = 'Connecting…';
    const url = /^\w+:\/\//.test(m.host) ? m.host : `mqtt://${m.host}:${m.port || 1883}`;
    const c = mqtt.connect(url, {
      username: m.username || undefined, password: m.password || undefined,
      clientId: `espectacle-${Math.random().toString(16).slice(2, 8)}`, reconnectPeriod: 5000,
      will: { topic: `${BASE}/status`, payload: Buffer.from('offline'), retain: true, qos: 1 },
    });
    this.client = c;
    c.on('connect', () => {
      this.status = 'Connected';
      this.last.clear();
      c.publish(`${BASE}/status`, 'online', { retain: true, qos: 1 });
      c.subscribe([`${BASE}/+/set`, `${BASE}/prop/+/set`, `${BASE}/prop/+/+/set`, `${BASE}/stop/press`, `${m.prefix || 'homeassistant'}/status`]);
      this.removeOld();
      this.publishDiscovery();
      this.publishState();
    });
    c.on('error', e => { this.status = `Error: ${e.message}`; });
    c.on('close', () => { if (this.client === c && this.status === 'Connected') this.status = 'Reconnecting…'; });
    c.on('message', (topic, payload) => { void this.command(topic, payload.toString()); });
  }

  private get prefix() { return this.settings.get().mqtt.prefix || 'homeassistant'; }

  private device = { identifiers: ['espectacle_server'], name: 'ESPectacle', manufacturer: 'ESPectacle', model: 'Server' };

  private publishDiscovery() {
    const c = this.client;
    if (!c?.connected) return;
    const st = this.actions.state();
    const common = { availability_topic: `${BASE}/status`, device: this.device };
    const conf = (component: string, id: string, body: object) => {
      const payload = JSON.stringify({ ...common, unique_id: `espectacle_${id}`, object_id: `espectacle_${id}`, ...body });
      this.pub(`${this.prefix}/${component}/${BASE}/${id}/config`, payload, true);
    };
    conf('light', 'lights', {
      name: 'Lights', schema: 'json', command_topic: `${BASE}/light/set`, state_topic: `${BASE}/light/state`,
      brightness: true, effect: true, effect_list: this.actions.effectNames, supported_color_modes: ['rgb'],
    });
    conf('select', 'show', {
      name: 'Show', icon: 'mdi:movie-play', command_topic: `${BASE}/show/set`, state_topic: `${BASE}/show/state`,
      options: [NONE, ...st.shows],
    });
    conf('select', 'scene', {
      name: 'Scene', icon: 'mdi:palette-swatch-variant', command_topic: `${BASE}/scene/set`, state_topic: `${BASE}/scene/state`,
      options: [SCHEDULED, NONE, ...st.scenes],
    });
    conf('switch', 'schedules', {
      name: 'Schedules', icon: 'mdi:calendar-clock', command_topic: `${BASE}/schedules/set`, state_topic: `${BASE}/schedules/state`,
    });
    conf('text', 'message', {
      name: 'Message', icon: 'mdi:message-text', command_topic: `${BASE}/message/set`, state_topic: `${BASE}/message/state`, max: 200,
    });
    conf('button', 'stop', { name: 'Stop show', icon: 'mdi:stop', command_topic: `${BASE}/stop/press` });
    conf('sensor', 'playing', { name: 'Now playing', icon: 'mdi:play-circle', state_topic: `${BASE}/playing/state` });

    // A light per prop (the first 30 with LEDs): its own look, or "Same as all lights".
    const looks = this.actions.propLooks;
    const now = st.props.map(p => propKey(p.id));
    for (const p of st.props) {
      const k = propKey(p.id);
      const payload = JSON.stringify({ ...common, unique_id: `espectacle_prop_${k}`, object_id: `espectacle_${slug(p.name) || k}`,
        name: p.name, icon: 'mdi:string-lights', schema: 'json', command_topic: `${BASE}/prop/${k}/set`, state_topic: `${BASE}/prop/${k}/state`,
        brightness: true, effect: true, effect_list: this.actions.propEffectNames, supported_color_modes: ['rgb'] });
      this.pub(`${this.prefix}/light/${BASE}/prop_${k}/config`, payload, true);
      // Its text (Marquee / Countdown), font, countdown target and whether its look stays when the main
      // look changes.
      for (const [component, sub, body] of propExtras(p.name)) {
        this.pub(`${this.prefix}/${component}/${BASE}/prop_${k}_${sub}/config`, JSON.stringify({ ...common,
          unique_id: `espectacle_prop_${k}_${sub}`, object_id: `espectacle_${slug(p.name) || k}_${sub}`,
          command_topic: `${BASE}/prop/${k}/${sub}/set`, state_topic: `${BASE}/prop/${k}/${sub}/state`, ...body }), true);
      }
    }
    // Props that were deleted (or are no longer among the first 30): remove them from Home Assistant.
    const gone = looks.announced.filter(k => !now.includes(k));
    for (const k of gone) {
      c.publish(`${this.prefix}/light/${BASE}/prop_${k}/config`, '', { retain: true, qos: 1 });
      c.publish(`${BASE}/prop/${k}/state`, '', { retain: true, qos: 1 });
      this.last.delete(`${this.prefix}/light/${BASE}/prop_${k}/config`);
      this.last.delete(`${BASE}/prop/${k}/state`);
      for (const [component, sub] of propExtras('')) {
        c.publish(`${this.prefix}/${component}/${BASE}/prop_${k}_${sub}/config`, '', { retain: true, qos: 1 });
        c.publish(`${BASE}/prop/${k}/${sub}/state`, '', { retain: true, qos: 1 });
        this.last.delete(`${this.prefix}/${component}/${BASE}/prop_${k}_${sub}/config`);
        this.last.delete(`${BASE}/prop/${k}/${sub}/state`);
      }
    }
    if (gone.length || now.some(k => !looks.announced.includes(k))) {
      looks.announced = now;
      void looks.save();
    }
  }

  /**
   * Removes the entities announced under the old name (treelights_…) and their retained state, so Home
   * Assistant doesn't keep a second, unavailable set. Empty retained messages delete them.
   */
  private removeOld() {
    const c = this.client;
    if (!c?.connected) return;
    const old: [string, string][] = [['light', 'lights'], ['select', 'show'], ['switch', 'schedules'], ['text', 'message'], ['button', 'stop'], ['sensor', 'playing']];
    for (const [component, id] of old) c.publish(`${this.prefix}/${component}/${OLD_BASE}/${id}/config`, '', { retain: true, qos: 1 });
    for (const t of ['status', 'light/state', 'show/state', 'schedules/state', 'message/state', 'playing/state']) c.publish(`${OLD_BASE}/${t}`, '', { retain: true, qos: 1 });
  }

  private publishState() {
    if (!this.client?.connected) return;
    const st = this.actions.state();
    this.pub(`${BASE}/light/state`, JSON.stringify({
      state: st.on ? 'ON' : 'OFF', brightness: st.bri, effect: st.effect, color_mode: 'rgb',
      color: { r: st.rgb[0], g: st.rgb[1], b: st.rgb[2] },
    }), true);
    this.pub(`${BASE}/show/state`, st.show && st.shows.includes(st.show) ? st.show : NONE, true);
    this.pub(`${BASE}/schedules/state`, st.schedules ? 'ON' : 'OFF', true);
    this.pub(`${BASE}/scene/state`, st.scheduled ? SCHEDULED : st.scene && st.scenes.includes(st.scene) ? st.scene : NONE, true);
    this.pub(`${BASE}/message/state`, st.message ?? '', true);
    for (const p of st.props) {
      this.pub(`${BASE}/prop/${propKey(p.id)}/state`, JSON.stringify({
        state: p.on && (p.own || st.on) ? 'ON' : 'OFF', brightness: p.bri, effect: p.effect, color_mode: 'rgb',
        color: { r: p.rgb[0], g: p.rgb[1], b: p.rgb[2] },
      }), true);
      const k = propKey(p.id);
      this.pub(`${BASE}/prop/${k}/text/state`, (p.text ?? '').replace('\n', ' | '), true);
      this.pub(`${BASE}/prop/${k}/font/state`, p.font ? 'Thin' : 'Bold', true);
      this.pub(`${BASE}/prop/${k}/target/state`, p.target ? localDateTime(p.target, this.timeZone()) : '', true);
      this.pub(`${BASE}/prop/${k}/fixed/state`, p.fixed ? 'ON' : 'OFF', true);
    }
    this.pub(`${BASE}/playing/state`, st.show ? `${st.show}${st.schedule && !st.showManual ? ` (${st.schedule})` : ''}` : st.on ? st.effect : 'Off', true);
  }

  /** Publishes only when the payload changed. */
  private pub(topic: string, payload: string, retain: boolean) {
    if (this.last.get(topic) === payload) return;
    this.last.set(topic, payload);
    this.client?.publish(topic, payload, { retain, qos: 0 });
  }

  private async command(topic: string, payload: string) {
    try {
      if (topic === `${this.prefix}/status`) {         // Home Assistant restarted: announce again
        if (payload === 'online') { this.last.clear(); this.publishDiscovery(); this.publishState(); }
        return;
      }
      const extra = topic.match(new RegExp(`^${BASE}/prop/([0-9a-f]+)/(text|font|target|fixed)/set$`));
      if (extra) {
        const p = this.actions.state().props.find(x => propKey(x.id) === extra[1]);
        if (!p) return;
        const v = payload.trim();
        // (a text entity has no line break: " | " splits a countdown's two parts)
        if (extra[2] === 'text') await this.actions.setPropLook(p.id, { text: payload.replace(' | ', '\n') });
        else if (extra[2] === 'font') await this.actions.setPropLook(p.id, { font: v.toLowerCase() === 'thin' ? 1 : 0 });
        else if (extra[2] === 'fixed') await this.actions.setPropLook(p.id, { fixed: v === 'ON' });
        else {
          const ms = v ? parseLocalDateTime(v, this.timeZone()) : null;
          if (v && ms == null) throw new Error(`"${v}" isn't a date and time like 2026-12-25 00:00`);
          await this.actions.setPropLook(p.id, { target: ms });
        }
        this.publishState();
        return;
      }
      const prop = topic.match(new RegExp(`^${BASE}/prop/([0-9a-f]+)/set$`));
      if (prop) {
        const p = this.actions.state().props.find(x => propKey(x.id) === prop[1]);
        if (!p) return;
        const j = JSON.parse(payload);
        await this.actions.setPropLook(p.id, {
          on: j.state ? j.state === 'ON' : undefined,
          bri: typeof j.brightness === 'number' ? j.brightness : undefined,
          effect: j.effect, rgb: j.color ? [j.color.r, j.color.g, j.color.b] : undefined,
        });
        this.publishState();
        return;
      }
      switch (topic) {
        case `${BASE}/light/set`: {
          const j = JSON.parse(payload);
          await this.actions.setLook({
            on: j.state ? j.state === 'ON' : undefined,
            bri: typeof j.brightness === 'number' ? j.brightness : undefined,
            effect: j.effect, rgb: j.color ? [j.color.r, j.color.g, j.color.b] : undefined,
          });
          break;
        }
        case `${BASE}/show/set`:
          if (payload === NONE) await this.actions.stopShow(); else await this.actions.playShow(payload);
          break;
        case `${BASE}/schedules/set`: await this.actions.setSchedules(payload === 'ON'); break;
        case `${BASE}/scene/set`:
          if (payload === SCHEDULED) await this.actions.resumeSchedule();
          else await this.actions.setLook({ scene: payload === NONE ? null : payload });
          break;
        case `${BASE}/message/set`: this.actions.message(payload); break;
        case `${BASE}/stop/press`: await this.actions.stopShow(); break;
      }
    } catch (e) {
      console.error(`homeassistant: ${topic}:`, (e as Error).message);
    }
    this.publishState();
  }

  stop() { clearInterval(this.timer); this.client?.end(true); }
}

/** The extra entities of each prop: [component, topic part, discovery fields]. */
function propExtras(name: string): [string, string, Record<string, unknown>][] {
  return [
    // Marquee's text; a countdown's "<while counting> | <when it gets there>"
    ['text', 'text', { name: `${name} text`, icon: 'mdi:format-text', max: 131 }],
    ['select', 'font', { name: `${name} font`, icon: 'mdi:format-font', options: ['Bold', 'Thin'] }],
    ['text', 'target', { name: `${name} countdown to`, icon: 'mdi:calendar-clock', max: 16,
      pattern: '^$|^\\d{4}-\\d{2}-\\d{2}[ T]\\d{2}:\\d{2}$' }],
    ['switch', 'fixed', { name: `${name} keep own look`, icon: 'mdi:pin' }],
  ];
}

/** Wall-clock ms as "YYYY-MM-DD HH:MM" in a time zone. */
function localDateTime(ms: number, timeZone: string): string {
  const f = new Intl.DateTimeFormat('en-CA', { timeZone, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' });
  const p = Object.fromEntries(f.formatToParts(new Date(ms)).map(x => [x.type, x.value]));
  return `${p.year}-${p.month}-${p.day} ${p.hour}:${p.minute}`;
}

/** "YYYY-MM-DD HH:MM" in a time zone as wall-clock ms (null: not one). */
function parseLocalDateTime(v: string, timeZone: string): number | null {
  const m = v.match(/^(\d{4})-(\d{2})-(\d{2})[ T](\d{2}):(\d{2})$/);
  if (!m) return null;
  const guess = Date.UTC(+m[1], +m[2] - 1, +m[3], +m[4], +m[5]);
  // The zone's offset at that moment: format the guess there and see how far off it is (twice, for DST).
  let t = guess;
  for (let i = 0; i < 2; i++) {
    const shown = localDateTime(t, timeZone).match(/^(\d{4})-(\d{2})-(\d{2}) (\d{2}):(\d{2})$/)!;
    t += guess - Date.UTC(+shown[1], +shown[2] - 1, +shown[3], +shown[4], +shown[5]);
  }
  return t;
}

/** A prop's id as it appears in topics and Home Assistant ids (lower-case hex, no dashes). */
const propKey = (id: string) => id.toLowerCase().replace(/[^0-9a-f]/g, '');
/** A name as part of an entity id ("Mega tree" -> "mega_tree"). */
const slug = (name: string) => name.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g, '_').replace(/^_+|_+$/g, '').slice(0, 40);
