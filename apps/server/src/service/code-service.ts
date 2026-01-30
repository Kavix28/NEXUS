/**
 * Code synchronization service for collaborative editing.
 * Supports multi-file project workspace.
 */
import type { Server, Socket } from 'socket.io';
import { CodeServiceMsg, WorkspaceServiceMsg } from '@nexus/types/message';
import type { EditOp } from '@nexus/types/operation';
import type { NexusFile } from '@nexus/types/workspace';
import { getUserRoom } from './room-service';
import { getCustomId } from './user-service';

type RoomData = {
  files: NexusFile[];
  activeFileId: string | null;
  langId: string; // Legacy support
};

const roomData = new Map<string, RoomData>();
const DEFAULT_LANG_ID = 'html';

export const roomExists = (roomID: string): boolean => {
  return roomData.has(roomID);
};

function initializeRoom(roomID: string): RoomData {
  let data = roomData.get(roomID);
  if (!data) {
    const defaultFile: NexusFile = {
      id: 'default-file',
      name: 'index.html',
      language: 'html',
      content: ''
    };
    data = {
      langId: DEFAULT_LANG_ID,
      files: [defaultFile],
      activeFileId: 'default-file'
    };
    roomData.set(roomID, data);
  }
  return data;
}

export const getFiles = (roomID: string): NexusFile[] => {
  return roomData.get(roomID)?.files || [];
};

export const getFile = (roomID: string, fileId: string): NexusFile | undefined => {
  return roomData.get(roomID)?.files.find(f => f.id === fileId);
};

export const syncCode = (socket: Socket, io: Server): void => {
  const roomID = getUserRoom(socket);
  if (!roomID) return;
  const data = initializeRoom(roomID);
  // Send the first file's content as legacy code for older clients if needed
  io.to(socket.id).emit(CodeServiceMsg.SYNC_CODE, data.files[0]?.content || '');
  // Send new multi-file sync
  io.to(socket.id).emit(WorkspaceServiceMsg.SYNC_FILES, data.files, data.activeFileId);
};

export const syncLang = (socket: Socket, io: Server): void => {
  const roomID = getUserRoom(socket);
  if (!roomID) return;
  const data = initializeRoom(roomID);
  io.to(socket.id).emit(CodeServiceMsg.UPDATE_LANG, data.langId);
};

export const updateLang = (socket: Socket, langId: string): void => {
  const roomID = getUserRoom(socket);
  if (!roomID) return;
  const data = initializeRoom(roomID);
  data.langId = langId;
  socket.to(roomID).emit(CodeServiceMsg.UPDATE_LANG, langId);
};

const spliceString = (
  original: string,
  start: number,
  end: number,
  insert: string,
): string => {
  if (start === end && !insert) return original;
  if (start === 0 && end === original.length) return insert;
  return original.substring(0, start) + insert + original.substring(end);
};

export const updateCode = (socket: Socket, operation: EditOp): void => {
  const roomID = getUserRoom(socket);
  const customId = getCustomId(socket.id);
  if (!customId || !roomID) return;

  const [txt, startLnNum, startCol, endLnNum, endCol, fileId] = operation;
  const targetFileId = fileId || 'default-file';

  socket.to(roomID).emit(CodeServiceMsg.UPDATE_CODE, operation);

  const data = initializeRoom(roomID);
  const file = data.files.find(f => f.id === targetFileId);
  if (!file) return;

  const currentCode = file.content;
  const lines = currentCode.split('\n');
  const maxLine = Math.max(lines.length, startLnNum);

  if (maxLine > lines.length) {
    lines.length = maxLine;
    lines.fill('', lines.length, maxLine);
  }

  const isEmptyLineDeletion =
    txt === '' && startLnNum < endLnNum && startCol === 1 && endCol === 1;

  if (isEmptyLineDeletion) {
    lines.splice(startLnNum - 1, endLnNum - startLnNum);
  } else if (startLnNum === endLnNum) {
    const lineIndex = startLnNum - 1;
    const line = lines[lineIndex] || '';
    const safeStartCol = Math.max(0, Math.min(startCol - 1, line.length));
    const safeEndCol = Math.max(0, Math.min(endCol - 1, line.length));
    lines[lineIndex] = spliceString(line, safeStartCol, safeEndCol, txt);
  } else {
    const textLines = txt.split('\n');
    const startLineIndex = startLnNum - 1;
    const endLineIndex = endLnNum - 1;
    const startLine = lines[startLineIndex] || '';
    const endLine = lines[endLineIndex] || '';
    const safeStartCol = Math.min(Math.max(0, startCol - 1), startLine.length);
    const safeEndCol = Math.min(Math.max(0, endCol - 1), endLine.length);
    const newStartLine = spliceString(
      startLine,
      safeStartCol,
      startLine.length,
      textLines[0],
    );
    const newEndLine = spliceString(
      endLine,
      0,
      safeEndCol,
      textLines[textLines.length - 1],
    );
    const newLinesCount = textLines.length;
    const removedLinesCount = endLineIndex - startLineIndex + 1;
    const sizeChange = newLinesCount - removedLinesCount;
    if (sizeChange > 0) {
      lines.length += sizeChange;
    }
    if (newLinesCount === 2) {
      lines[startLineIndex] = newStartLine;
      lines[startLineIndex + 1] = newEndLine;
      if (removedLinesCount > 2) {
        lines.splice(startLineIndex + 2, removedLinesCount - 2);
      }
    } else {
      const newLines = [newStartLine, ...textLines.slice(1, -1), newEndLine];
      lines.splice(startLineIndex, removedLinesCount, ...newLines);
    }
  }
  file.content = lines.join('\n');
};

export const syncFiles = (socket: Socket, io: Server): void => {
  const roomID = getUserRoom(socket);
  if (!roomID) return;
  const data = initializeRoom(roomID);
  io.to(socket.id).emit(WorkspaceServiceMsg.SYNC_FILES, data.files, data.activeFileId);
};

export const createFile = (socket: Socket, file: NexusFile): void => {
  const roomID = getUserRoom(socket);
  if (!roomID) return;
  const data = initializeRoom(roomID);
  data.files.push(file);
  socket.to(roomID).emit(WorkspaceServiceMsg.CREATE_FILE, file);
};

export const deleteRoom = (roomID: string): void => {
  roomData.delete(roomID);
};
