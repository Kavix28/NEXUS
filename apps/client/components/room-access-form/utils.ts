/**
 * Utility functions for room management operations.
 * Features:
 * - Room creation handling
 * - Room joining validation
 * - Room ID formatting
 * - Socket communications
 *
 */
import { ChangeEvent } from 'react';
import type { UseFormSetValue } from 'react-hook-form';
import { RoomServiceMsg } from '@nexus/types/message';
import { storage } from '@/lib/services/storage';
import { getSocket } from '@/lib/socket';
import type { JoinRoomForm } from './types';
export const createRoom = (name: string): Promise<string> => {
  return new Promise((resolve, reject) => {
    const socket = getSocket();

    // Timeout handling
    const timeoutId = setTimeout(() => {
      socket.off(RoomServiceMsg.CREATE);
      reject(new Error('Connection timed out. Please check your network or try again.'));
    }, 10000);

    // Setup listener before emit
    socket.once(RoomServiceMsg.CREATE, (roomId: string, userID: string) => {
      clearTimeout(timeoutId);
      roomId = formatRoomId(roomId);
      storage.setRoomId(roomId);
      storage.setUserId(userID);
      resolve(roomId);
    });

    socket.emit(RoomServiceMsg.CREATE, name);
  });
};

export const joinRoom = (roomId: string, name: string): Promise<boolean> => {
  return new Promise((resolve, reject) => {
    const socket = getSocket();
    const cleanRoomId = roomId.replace(/-/g, '');

    const timeoutId = setTimeout(() => {
      socket.off(RoomServiceMsg.JOIN);
      socket.off(RoomServiceMsg.NOT_FOUND);
      reject(new Error('Connection timed out. Please check your network or try again.'));
    }, 10000);

    // Setup listeners before emit
    const onNotFound = () => {
      clearTimeout(timeoutId);
      socket.off(RoomServiceMsg.JOIN);
      reject(new Error('Room does not exist. Please check the room ID and try again.'));
    };

    const onJoin = (userID: string) => {
      clearTimeout(timeoutId);
      socket.off(RoomServiceMsg.NOT_FOUND, onNotFound);
      storage.setRoomId(cleanRoomId);
      storage.setUserId(userID);
      resolve(true);
    };

    socket.once(RoomServiceMsg.NOT_FOUND, onNotFound);
    socket.once(RoomServiceMsg.JOIN, onJoin);

    socket.emit(RoomServiceMsg.JOIN, cleanRoomId, name);
  });
};
/**
 * Handles room ID input changes with formatting
 * @param e - Change event from input element
 * @param setValue - React Hook Form setValue function
 */
export const onRoomIdChange = (
  e: ChangeEvent<HTMLInputElement>,
  setValue: UseFormSetValue<JoinRoomForm>,
) => {
  const rawValue = e.target.value.toUpperCase();
  const formattedValue = formatRoomId(rawValue);
  // Update the input value
  e.target.value = formattedValue;
  // Update form value
  setValue('roomId', formattedValue, {
    shouldValidate: formattedValue.length === 9,
  });
};
const formatRoomId = (value: string) => {
  // Remove any non-alphanumeric characters
  const cleaned = value.replace(/[^A-Z0-9]/g, '');
  // Limit to 8 characters
  const truncated = cleaned.slice(0, 8);
  // Add dash after first 4 characters if length > 4
  if (truncated.length > 4) {
    return `${truncated.slice(0, 4)}-${truncated.slice(4)}`;
  }
  return truncated;
};
/**
 * Checks if the room ID is valid (XXXX-XXXX where X is alphanumeric)
 * @param value
 * @returns
 */
export const isRoomIdValid = (value: string) =>
  /^[A-Z0-9]{4}-[A-Z0-9]{4}$/.test(value);
