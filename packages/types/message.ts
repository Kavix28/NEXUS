/**
 * Socket.IO message type enums for service communication.
 * Features:
 * - Room service messages
 * - Code editing messages
 * - Scroll sync messages
 * - Video stream messages
 *
 */
export enum RoomServiceMsg {
  CREATE = 'A',
  JOIN = 'B',
  LEAVE = 'C',
  NOT_FOUND = 'D',
  SYNC_USERS = 'E',
  SYNC_MD = 'F',
  UPDATE_MD = 'G',
}
export enum CodeServiceMsg {
  SYNC_CODE = 'H',
  UPDATE_CODE = 'I',
  UPDATE_CURSOR = 'J',
  SYNC_LANG = 'K',
  UPDATE_LANG = 'L',
  EXEC = 'M',
  UPDATE_TERM = 'N',
}
export enum ScrollServiceMsg {
  UPDATE_SCROLL = 'O',
}
export enum StreamServiceMsg {
  USER_READY = 'P',
  STREAM_READY = 'Q',
  SIGNAL = 'R',
  STREAM = 'S',
  USER_DISCONNECTED = 'T',
  CAMERA_OFF = 'U',
  MIC_STATE = 'V',
  SPEAKER_STATE = 'W',
}
export enum PointerServiceMsg {
  POINTER = 'X',
}
export enum WorkspaceServiceMsg {
  SYNC_FILES = 'Y',
  UPDATE_FILES = 'Z',
  SELECT_FILE = 'AA',
  CREATE_FILE = 'AB',
  DELETE_FILE = 'AC',
  RENAME_FILE = 'AD',
  UPDATE_FILE_CONTENT = 'AE',
  SET_ENTRY_POINT = 'AF',
  SYNC_WORKSPACE = 'AG',
}
export enum TeamServiceMsg {
  // Client → Server
  CREATE_TEAM = 'AH',
  UPDATE_ROLE = 'AI',
  REMOVE_MEMBER = 'AJ',
  LEAVE_TEAM = 'AK',
  INVITE_MEMBER = 'AL',

  // Server → Client
  TEAM_SYNCED = 'AM',
  ROLE_UPDATED = 'AN',
  MEMBER_JOINED = 'AO',
  MEMBER_LEFT = 'AP',
  PERMISSION_DENIED = 'AQ',
}
