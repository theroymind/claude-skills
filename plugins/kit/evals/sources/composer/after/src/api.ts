export type Attachment = { id: string; name: string; size: number; progress: number; url?: string; error?: string };
export type User = {
  id: string;
  name: string;
  handle: string;
  avatarUrl: string;
  role: 'admin' | 'member' | 'guest';
  title?: string;
  statusEmoji?: string;
  statusText?: string;
  isOnline?: boolean;
};
export type Channel = { id: string; name: string; isDm: boolean; recipient?: User };
export type Message = {
  id: string;
  channelId: string;
  threadTs?: string;
  authorId: string;
  text: string;
  attachments: Attachment[];
  ts: string;
};

export type PostMessageInput = {
  channelId: string;
  text: string;
  attachments: Attachment[];
  threadTs?: string;
  alsoSendToChannel?: boolean;
  forwardMessageId?: string;
  scheduledFor?: string;
};

export type WorkspaceStatus = {
  plan: 'free' | 'trial' | 'paid';
  trialEndsAt?: string;
  incident?: { id: string; summary: string; url: string };
  maintenanceAt?: string;
  isReadOnly: boolean;
};

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`/api${path}`, { headers: { 'content-type': 'application/json' }, ...init });
  if (!response.ok) throw new Error(`${response.status} ${response.statusText}`);
  return response.json() as Promise<T>;
}

export function getWorkspaceStatus(): Promise<WorkspaceStatus> {
  return request('/workspace/status');
}

export function listChannels(): Promise<Channel[]> {
  return request('/channels');
}

export function listMessages(channelId: string, threadTs?: string): Promise<Message[]> {
  const query = threadTs ? `?thread=${threadTs}` : '';
  return request(`/channels/${channelId}/messages${query}`);
}

export function postMessage(input: PostMessageInput): Promise<Message> {
  return request(`/channels/${input.channelId}/messages`, { method: 'POST', body: JSON.stringify(input) });
}

export function updateMessage(messageId: string, text: string): Promise<Message> {
  return request(`/messages/${messageId}`, { method: 'PATCH', body: JSON.stringify({ text }) });
}

/** The signed-in user's unsent text for a channel or one of its threads, shared across their devices. */
export function getDraft(channelId: string, threadTs?: string): Promise<string> {
  const query = threadTs ? `?thread=${threadTs}` : '';
  return request<{ text: string }>(`/channels/${channelId}/draft${query}`).then((draft) => draft.text);
}

export async function saveDraft(channelId: string, text: string, threadTs?: string): Promise<void> {
  await request(`/channels/${channelId}/draft`, { method: 'PUT', body: JSON.stringify({ text, threadTs }) });
}

/** Calls `onMessage` for each message posted anywhere in the workspace. Returns the function that stops it. */
export function subscribeToMessages(onMessage: (message: Message) => void): () => void {
  const events = new EventSource('/api/events');
  events.addEventListener('message', (event) => onMessage(JSON.parse(event.data) as Message));
  return () => events.close();
}

export function searchUsers(query: string, channelId: string): Promise<User[]> {
  return request(`/channels/${channelId}/members?q=${encodeURIComponent(query)}`);
}

export function sendTyping(channelId: string, threadTs?: string): void {
  void request(`/channels/${channelId}/typing`, { method: 'POST', body: JSON.stringify({ threadTs }) });
}

export function uploadFile(
  file: File,
  onProgress: (ratio: number) => void,
  signal?: AbortSignal,
): Promise<{ url: string }> {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open('POST', '/api/files');
    xhr.upload.onprogress = (event) => event.lengthComputable && onProgress(event.loaded / event.total);
    xhr.onload = () => (xhr.status < 300 ? resolve(JSON.parse(xhr.responseText)) : reject(new Error(xhr.statusText)));
    xhr.onerror = () => reject(new Error('Upload failed'));
    xhr.onabort = () => reject(new Error('Upload cancelled'));
    signal?.addEventListener('abort', () => xhr.abort());
    const body = new FormData();
    body.append('file', file);
    xhr.send(body);
  });
}
