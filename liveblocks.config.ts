import type { AiChatMessage, AiStatusMessage } from "@/types/tasks";

declare global {
  interface Liveblocks {
    Presence: {
      cursor: { x: number; y: number } | null;
      thinking: boolean;
      status?: string;
    };

    UserMeta: {
      id: string;
      info: {
        name: string;
        avatar: string;
        color: string;
      };
    };

    RoomEvent: {
      type: "design-agent";
      status: "start" | "processing" | "applying" | "complete" | "error";
      message: string;
    };

    FeedMessageData: AiStatusMessage | AiChatMessage;
  }
}

export {};
