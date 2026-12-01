// Real Web MIDI API device discovery, selection, and note event listener

export interface MidiDeviceDescriptor {
  readonly id: string;
  readonly name: string;
  readonly manufacturer: string;
  readonly state: string;
}

export type MidiConnectionStatus =
  | 'idle'
  | 'unsupported'
  | 'requesting'
  | 'connected'
  | 'denied';

export interface MidiNoteEvent {
  readonly type: 'noteon' | 'noteoff';
  readonly note: number;
  readonly velocity: number;
  readonly channel: number;
  readonly deviceId: string;
}

export function isWebMidiSupported(): boolean {
  return (
    typeof navigator !== 'undefined' &&
    typeof navigator.requestMIDIAccess === 'function'
  );
}

export class WebMidiController {
  private access: MIDIAccess | null = null;
  private selectedDeviceId: string = 'all';
  private onDevicesChange: (devices: MidiDeviceDescriptor[]) => void;
  private onNoteEvent: (evt: MidiNoteEvent) => void;
  private boundMessageHandlers = new Map<
    string,
    (event: MIDIMessageEvent) => void
  >();

  constructor(
    onDevicesChange: (devices: MidiDeviceDescriptor[]) => void,
    onNoteEvent: (evt: MidiNoteEvent) => void
  ) {
    this.onDevicesChange = onDevicesChange;
    this.onNoteEvent = onNoteEvent;
  }

  public async connect(): Promise<{
    status: MidiConnectionStatus;
    devices: MidiDeviceDescriptor[];
  }> {
    if (!isWebMidiSupported()) {
      return { status: 'unsupported', devices: [] };
    }

    try {
      const access = await navigator.requestMIDIAccess({ sysex: false });
      this.access = access;
      access.onstatechange = () => {
        this.syncInputs();
      };
      const devices = this.syncInputs();
      return { status: 'connected', devices };
    } catch {
      return { status: 'denied', devices: [] };
    }
  }

  public setSelectedDeviceId(deviceId: string): void {
    this.selectedDeviceId = deviceId;
    this.syncInputs();
  }

  public getDevices(): MidiDeviceDescriptor[] {
    if (!this.access) return [];
    const list: MidiDeviceDescriptor[] = [];
    this.access.inputs.forEach((input) => {
      list.push({
        id: input.id,
        name: input.name || `MIDI Input ${list.length + 1}`,
        manufacturer: input.manufacturer || '',
        state: input.state,
      });
    });
    return list;
  }

  private syncInputs(): MidiDeviceDescriptor[] {
    if (!this.access) return [];

    // Detach previous listeners cleanly
    this.access.inputs.forEach((input) => {
      const prev = this.boundMessageHandlers.get(input.id);
      if (prev) {
        input.removeEventListener('midimessage', prev as EventListener);
        this.boundMessageHandlers.delete(input.id);
      }
    });

    const devices = this.getDevices();

    this.access.inputs.forEach((input) => {
      const shouldListen =
        this.selectedDeviceId === 'all' || input.id === this.selectedDeviceId;
      if (!shouldListen) return;

      const handler = (event: MIDIMessageEvent) => {
        const data = event.data;
        if (!data || data.length < 2) return;
        const status = data[0];
        const command = status & 0xf0;
        const channel = (status & 0x0f) + 1;
        const note = data[1];
        const velocity = data.length > 2 ? data[2] : 0;

        if (command === 0x90 && velocity > 0) {
          this.onNoteEvent({
            type: 'noteon',
            note,
            velocity,
            channel,
            deviceId: input.id,
          });
        } else if (command === 0x80 || (command === 0x90 && velocity === 0)) {
          this.onNoteEvent({
            type: 'noteoff',
            note,
            velocity: 0,
            channel,
            deviceId: input.id,
          });
        }
      };

      input.addEventListener('midimessage', handler as EventListener);
      this.boundMessageHandlers.set(input.id, handler);
    });

    this.onDevicesChange(devices);
    return devices;
  }

  public dispose(): void {
    if (this.access) {
      this.access.onstatechange = null;
      this.access.inputs.forEach((input) => {
        const prev = this.boundMessageHandlers.get(input.id);
        if (prev) {
          input.removeEventListener('midimessage', prev as EventListener);
        }
      });
    }
    this.boundMessageHandlers.clear();
    this.access = null;
  }
}
