import express, { Request, Response, NextFunction } from "express";
import { bearerAuth, AuthenticatedRequest } from "../../../middleware/bearerAuth";
import {
  createSession,
  findSessionByCode,
  findSessionById,
  updateSession,
  hasAnyOtherUserLikedItem,
  addLikeIfNotExists,
} from "../../../store/sessionStore";
import { generateSessionCode } from "../../../utils/sessionCode";

const router = express.Router();

type SessionType = "group" | "solo";

const isValidSessionType = (value: any): value is SessionType => {
  return value === "group" || value === "solo";
};

const getMaxParticipants = (type: SessionType): number => {
  switch (type) {
    case "solo":
      return 1;
    case "group":
    default:
      return 10; // arbitrary group limit
  }
};

// Host session
router.post(
  "/host",
  bearerAuth,
  async (req: AuthenticatedRequest, res: Response) => {
    try {
      const userId = req.userId!;
      const { type } = (req.body ?? {}) as { type?: SessionType };

      if (type && !isValidSessionType(type)) {
        return res.status(400).json({
          message: "Invalid session type",
        });
      }

      const sessionType: SessionType = type && isValidSessionType(type) ? type : "group";
      const code = generateSessionCode();
      const session = createSession(userId, code, sessionType);

      return res.status(201).json({
        data: {
          sessionId: session.id,
          code: session.code,
        },
      });
    } catch (error) {
      return res.status(500).json({
        message: "Failed to create session",
      });
    }
  }
);

// Join session
router.post("/join", bearerAuth, async (req: AuthenticatedRequest, res: Response) => {
    try {
      const { code } = req.body as { code?: string };
      const userId = req.userId!;

      if (!code) {
        return res.status(400).json({
          message: "Invalid or full session code",
        });
      }

      const session = findSessionByCode(code);

      if (!session) {
        return res.status(400).json({
          message: "Invalid or full session code",
        });
      }

      const maxParticipants = getMaxParticipants(session.type ?? "group");
      const currentParticipants = session.participantIds ?? [
        session.hostId,
        ...(session.guestId ? [session.guestId] : []),
      ];
      const isAlreadyParticipant = currentParticipants.includes(userId);

      if (!isAlreadyParticipant && currentParticipants.length >= maxParticipants) {
        return res.status(400).json({
          message: "Invalid or full session code",
        });
      }

      // Add as participant if not already present
      if (!isAlreadyParticipant) {
        session.participantIds = currentParticipants.concat(userId);
        updateSession(session);
      }

      return res.status(200).json({
        data: {
          sessionId: session.id,
        },
      });
    } catch (error) {
      return res.status(400).json({
        message: "Invalid or full session code",
      });
    }
  }
);

// Like item in session
router.post(
  "/:sessionId/like",
  bearerAuth,
  async (req: AuthenticatedRequest, res: Response) => {
    try {
      const sessionId = req.params.sessionId as string;
      const { itemId } = req.body as { itemId?: number | string };
      const userId = req.userId!;

      if (!itemId && itemId !== 0) {
        return res.status(400).json({
          message: "You are not part of this session",
        });
      }

      const session = findSessionById(sessionId);

      if (!session) {
        return res.status(400).json({
          message: "You are not part of this session",
        });
      }

      const participants = session.participantIds ?? [
        session.hostId,
        ...(session.guestId ? [session.guestId] : []),
      ];

      if (!participants.includes(userId)) {
        return res.status(403).json({
          message: "You are not part of this session",
        });
      }

      // Record like if not already present
      addLikeIfNotExists(sessionId, userId, itemId!);

      const isMatch = hasAnyOtherUserLikedItem(sessionId, userId, itemId!);

      if (!isMatch) {
        return res.status(200).json({
          data: {
            isMatch: false,
          },
        });
      }

      // Minimal item payload; frontend already knows the full item
      return res.status(200).json({
        data: {
          isMatch: true,
          item: {
            id: itemId,
            name: `Item ${itemId}`,
          },
        },
      });
    } catch (error) {
      return res.status(400).json({
        message: "You are not part of this session",
      });
    }
  }
);

export default router;
