export const commentNameLimit = 24;
export const commentMessageLimit = 240;
export const resumeCommentIdPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export const catStickers = [
  { id: 'hello', emoji: '😺', label: '猫猫问好' },
  { id: 'happy', emoji: '😸', label: '开心' },
  { id: 'love', emoji: '😻', label: '喜欢' },
  { id: 'hug', emoji: '😽', label: '贴贴' },
  { id: 'curious', emoji: '🙀', label: '惊喜' },
  { id: 'paw', emoji: '🐾', label: '留个爪印' },
] as const;

export type ResumeComment = {
  id: string;
  name: string;
  message: string;
  sticker: string | null;
  createdAt: number;
};
