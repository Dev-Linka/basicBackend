import crypto from "crypto";

export interface Session {
  id: string;
  hostId: string;
  guestId: string | null;
  code: string;
  type: "group" | "solo";
  participantIds: string[];
  createdAt: Date;
}

export interface SessionLike {
  id: string;
  sessionId: string;
  userId: string;
  itemId: number | string;
  createdAt: Date;
}

const sessionsById = new Map<string, Session>();
const sessionsByCode = new Map<string, Session>();
const likes: SessionLike[] = [];

export const createSession = (
  hostId: string,
  code: string,
  type: "group" | "solo" = "group"
): Session => {
  const id = crypto.randomUUID();
  const session: Session = {
    id,
    hostId,
    guestId: null,
    code,
    type,
    participantIds: [hostId],
    createdAt: new Date(),
  };
  sessionsById.set(id, session);
  sessionsByCode.set(code, session);
  return session;
};

export const findSessionByCode = (code: string): Session | undefined => {
  return sessionsByCode.get(code);
};

export const findSessionById = (id: string): Session | undefined => {
  return sessionsById.get(id);
};

export const updateSession = (session: Session): void => {
  sessionsById.set(session.id, session);
  sessionsByCode.set(session.code, session);
};

export const addLikeIfNotExists = (
  sessionId: string,
  userId: string,
  itemId: number | string
): SessionLike => {
  const existing = likes.find(
    (like) =>
      like.sessionId === sessionId &&
      like.userId === userId &&
      like.itemId === itemId
  );

  if (existing) {
    return existing;
  }

  const like: SessionLike = {
    id: crypto.randomUUID(),
    sessionId,
    userId,
    itemId,
    createdAt: new Date(),
  };

  likes.push(like);
  return like;
};

export const hasAnyOtherUserLikedItem = (
  sessionId: string,
  currentUserId: string,
  itemId: number | string
): boolean => {
  return likes.some(
    (like) =>
      like.sessionId === sessionId &&
      like.userId !== currentUserId &&
      like.itemId === itemId
  );
};
