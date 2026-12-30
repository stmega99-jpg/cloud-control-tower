const CHANNEL = 'cloud-control';

// Messages reach the other windows only, never the window that posted them
// (standard BroadcastChannel behavior).
export function createBus() {
  const channel = new BroadcastChannel(CHANNEL);
  return {
    post(msg) {
      channel.postMessage(msg);
    },
    on(type, fn) {
      channel.addEventListener('message', (e) => {
        if (e.data?.type === type) fn(e.data);
      });
    },
  };
}
