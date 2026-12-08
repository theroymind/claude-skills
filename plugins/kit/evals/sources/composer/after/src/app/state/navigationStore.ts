import { createStore, type StoreApi } from 'zustand';

/** What the sidebar's rows and the open channel share: which channel is open, unread counts, muted channels. */
export type NavigationState = {
  selectedChannelId: string | null;
  unreadCounts: Record<string, number>;
  mutedIds: string[];
  select: (channelId: string) => void;
  /** Counts a message that arrived in a channel. The open channel stays at zero. */
  receive: (channelId: string) => void;
  toggleMute: (channelId: string) => void;
};

export type NavigationStore = StoreApi<NavigationState>;

export function createNavigationStore(selectedChannelId: string | null): NavigationStore {
  return createStore<NavigationState>((set, get) => ({
    selectedChannelId,
    unreadCounts: {},
    mutedIds: [],

    select: (channelId) => {
      set({ selectedChannelId: channelId, unreadCounts: { ...get().unreadCounts, [channelId]: 0 } });
    },
    receive: (channelId) => {
      const { selectedChannelId, unreadCounts } = get();
      if (channelId === selectedChannelId) return;
      set({ unreadCounts: { ...unreadCounts, [channelId]: (unreadCounts[channelId] ?? 0) + 1 } });
    },
    toggleMute: (channelId) => {
      const { mutedIds } = get();
      const isMuted = mutedIds.includes(channelId);
      set({ mutedIds: isMuted ? mutedIds.filter((id) => id !== channelId) : [...mutedIds, channelId] });
    },
  }));
}
