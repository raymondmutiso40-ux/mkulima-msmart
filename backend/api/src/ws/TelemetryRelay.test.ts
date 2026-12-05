import { describe, expect, it } from 'vitest';
import { telemetrySchema, serverMessageSchema } from '@droneverse/shared';
import { TelemetryRelay } from './TelemetryRelay.js';

const telemetry = {
  droneId: 'sim-drone',
  t: 1,
  bridgeTimeMs: 1,
  position: { lat: -1.3, lon: 36.8, altM: 0 },
  velocity: { eastMps: 0, northMps: 0, upMps: 0, yawRateDegPerSec: 0 },
  headingDeg: 0,
  speedKmh: 0,
  batteryPct: 100,
  gpsSats: 14,
  linkQuality: 95,
  mode: 'disarmed' as const,
  simulated: true,
  motorsOk: [true, true, true, true],
};

function socket() {
  const messages: string[] = [];
  return {
    messages,
    send: (message: string) => messages.push(message),
    close: () => undefined,
  };
}

describe('telemetry relay', () => {
  it('forwards zod-validated telemetry envelopes to browsers', () => {
    const relay = new TelemetryRelay();
    const bridge = socket();
    const browser = socket();
    relay.attachBridge(bridge);
    relay.addBrowser(browser, 'operator');

    relay.receiveBridge(
      bridge,
      JSON.stringify({
        type: 'hello',
        info: { droneName: 'Simulated drone', simulated: true, rotors: 4 },
        mission: null,
      }),
    );
    relay.receiveBridge(bridge, JSON.stringify({ type: 'telemetry', telemetry }));

    const message = serverMessageSchema.parse(JSON.parse(browser.messages.at(-1)!));
    expect(message).toEqual({ type: 'telemetry', telemetry });
    expect(telemetrySchema.parse(message.telemetry)).toEqual(telemetry);
  });

  it('notifies browsers with a lost-link state when the bridge disconnects', () => {
    const relay = new TelemetryRelay();
    const bridge = socket();
    const browser = socket();
    relay.attachBridge(bridge);
    relay.addBrowser(browser, 'operator');

    relay.receiveBridge(
      bridge,
      JSON.stringify({
        type: 'hello',
        info: { droneName: 'Simulated drone', simulated: true, rotors: 4 },
        mission: null,
      }),
    );
    relay.disconnectBridge(bridge);

    expect(serverMessageSchema.parse(JSON.parse(browser.messages.at(-1)!))).toEqual({
      type: 'bridge',
      online: false,
      info: null,
      busy: false,
    });
  });

  it('never forwards drone commands from watch-only (viewer) accounts to the bridge', () => {
    const relay = new TelemetryRelay();
    const bridge = socket();
    const viewer = socket();
    const operator = socket();
    relay.attachBridge(bridge);
    relay.receiveBridge(
      bridge,
      JSON.stringify({
        type: 'hello',
        info: { droneName: 'Simulated drone', simulated: true, rotors: 4 },
        mission: null,
      }),
    );
    relay.addBrowser(viewer, 'viewer');
    relay.addBrowser(operator, 'operator');
    const arm = (requestId: string) =>
      JSON.stringify({
        type: 'command',
        requestId,
        missionId: '00000000-0000-4000-8000-000000000000',
        command: { type: 'arm' },
      });

    relay.receiveBrowser(viewer, arm('viewer-1'));
    expect(bridge.messages).toHaveLength(0);
    expect(serverMessageSchema.parse(JSON.parse(viewer.messages.at(-1)!))).toMatchObject({
      type: 'ack',
      requestId: 'viewer-1',
      result: { ok: false },
    });

    relay.receiveBrowser(operator, arm('operator-1'));
    expect(bridge.messages).toHaveLength(1);
    expect(JSON.parse(bridge.messages[0]!)).toMatchObject({
      type: 'command',
      requestId: 'operator-1',
      command: { type: 'arm' },
    });
  });

  it('lets demo accounts command only a simulated drone, never real hardware', () => {
    const arm = (requestId: string) =>
      JSON.stringify({
        type: 'command',
        requestId,
        missionId: '00000000-0000-4000-8000-000000000000',
        command: { type: 'arm' },
      });
    const hello = (simulated: boolean) =>
      JSON.stringify({
        type: 'hello',
        info: { droneName: simulated ? 'Simulated drone' : 'Real drone', simulated, rotors: 4 },
        mission: null,
      });

    // Real hardware: demo command refused, signed-in operator allowed.
    const real = new TelemetryRelay();
    const realBridge = socket();
    const demo = socket();
    const operator = socket();
    real.attachBridge(realBridge);
    real.receiveBridge(realBridge, hello(false));
    real.addBrowser(demo, 'farmer', { demo: true });
    real.addBrowser(operator, 'operator');
    real.receiveBrowser(demo, arm('demo-real'));
    expect(realBridge.messages).toHaveLength(0);
    expect(serverMessageSchema.parse(JSON.parse(demo.messages.at(-1)!))).toMatchObject({
      type: 'ack',
      requestId: 'demo-real',
      result: { ok: false },
    });
    real.receiveBrowser(operator, arm('operator-real'));
    expect(realBridge.messages).toHaveLength(1);

    // Simulator: demo command forwarded.
    const sim = new TelemetryRelay();
    const simBridge = socket();
    const simDemo = socket();
    sim.attachBridge(simBridge);
    sim.receiveBridge(simBridge, hello(true));
    sim.addBrowser(simDemo, 'farmer', { demo: true });
    sim.receiveBrowser(simDemo, arm('demo-sim'));
    expect(simBridge.messages).toHaveLength(1);
    expect(JSON.parse(simBridge.messages[0]!)).toMatchObject({ requestId: 'demo-sim' });
  });
});
