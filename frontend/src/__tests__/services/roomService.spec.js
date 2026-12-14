import { describe, it, expect, vi, beforeEach } from 'vitest';
import apiClient from '@/api/apiClient';
import {
  fetchRooms,
  fetchRoombyId,
  updateRoom,
  uploadRoomsImages,
} from '@/services/roomService';

vi.mock('@/api/apiClient', () => ({
  default: {
    get: vi.fn(),
    post: vi.fn(),
    put: vi.fn(),
    delete: vi.fn(),
  },
}));

describe('roomService', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('fetchRooms consulta /rooms/ con parametros', async () => {
    apiClient.get.mockResolvedValue({ data: [{ id: 1, room_number: '101' }] });

    const rooms = await fetchRooms({ skip: 0, limit: 10 });

    expect(apiClient.get).toHaveBeenCalledWith('/rooms/', { params: { skip: 0, limit: 10 } });
    expect(rooms).toHaveLength(1);
  });

  it('fetchRoombyId consulta /rooms/:id', async () => {
    apiClient.get.mockResolvedValue({ data: { id: 5, room_number: '205' } });

    const room = await fetchRoombyId(5);

    expect(apiClient.get).toHaveBeenCalledWith('/rooms/5');
    expect(room.room_number).toBe('205');
  });

  it('updateRoom actualiza la habitacion via PUT', async () => {
    apiClient.put.mockResolvedValue({ data: { id: 5, status: 'ocupada' } });

    const updated = await updateRoom(5, { status: 'ocupada' });

    expect(apiClient.put).toHaveBeenCalledWith('/rooms/5', { status: 'ocupada' });
    expect(updated.status).toBe('ocupada');
  });

  it('uploadRoomsImages envia FormData y retorna urls', async () => {
    apiClient.post.mockResolvedValue({ data: { urls: ['/static/images/a.png'] } });
    const fakeFile = new File(['abc'], 'a.png', { type: 'image/png' });

    const urls = await uploadRoomsImages([fakeFile]);

    expect(apiClient.post).toHaveBeenCalledWith(
      'gallery/upload-multiple',
      expect.any(FormData),
      { headers: { 'Content-Type': undefined } }
    );
    expect(urls).toEqual(['/static/images/a.png']);
  });
});
