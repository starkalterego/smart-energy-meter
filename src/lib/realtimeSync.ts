import { database } from './firebase';
import { ref, onValue, set, onChildAdded, off } from 'firebase/database';
import { useEnergyStore, type MeterReading, type Alert } from './store';

const METER_ID = 'M001';

// Keep references to unsubscribe on cleanup
const unsubscribers: (() => void)[] = [];

export function startRealtimeSync() {
  // ── 1. Latest reading (ESP32 → Firebase → Dashboard) ──────────────────────
  const latestRef = ref(database, `/meters/${METER_ID}/latest`);
  const unsubLatest = onValue(latestRef, (snapshot) => {
    if (snapshot.exists()) {
      const data = snapshot.val() as MeterReading;
      const store = useEnergyStore.getState();
      store.setLatest(data);
      store.appendHistory(data);
    }
  });
  // onValue returns an unsubscribe function directly
  unsubscribers.push(() => off(latestRef));

  // ── 2. Alerts stream (ESP32 → Firebase → Dashboard) ───────────────────────
  const alertsRef = ref(database, `/meters/${METER_ID}/alerts`);
  onChildAdded(alertsRef, (snapshot) => {
    if (snapshot.exists()) {
      const alert = snapshot.val() as Alert;
      useEnergyStore.getState().addAlert(alert);
    }
  });
  unsubscribers.push(() => off(alertsRef));

  // ── 3. Seed static chart data (replace with Firebase historical later) ─────
  const store = useEnergyStore.getState();
  const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  store.setDailyData(days.map((day) => ({ day, kwh: parseFloat((Math.random() * 10 + 8).toFixed(1)) })));

  const months = ['Nov', 'Dec', 'Jan', 'Feb', 'Mar', 'Apr'];
  store.setMonthlyData(months.map((month) => ({ month, kwh: parseFloat((Math.random() * 120 + 160).toFixed(0)) })));

  const peakData = Array.from({ length: 7 }, () =>
    Array.from({ length: 24 }, (_, h) => {
      const base = h >= 7 && h <= 9 ? 7 : h >= 18 && h <= 21 ? 8 : h >= 22 || h <= 5 ? 1 : 4;
      return Math.min(10, Math.max(0, base + Math.round(Math.random() * 4 - 2)));
    })
  );
  store.setPeakData(peakData);
}

export function stopRealtimeSync() {
  unsubscribers.forEach((fn) => fn());
  unsubscribers.length = 0;
}

// ── Relay control: Dashboard → Firebase → ESP32 ────────────────────────────
export function toggleRelay(newState: boolean) {
  const relayRef = ref(database, `/meters/${METER_ID}/relay`);
  set(relayRef, { on: newState }).catch(console.error);
  // Optimistic UI update so the toggle feels instant
  useEnergyStore.getState().setRelayEnabled(newState);
}
