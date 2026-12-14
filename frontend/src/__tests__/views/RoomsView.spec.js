import { describe, it, expect, vi, beforeEach } from 'vitest';
import { mount, flushPromises } from '@vue/test-utils';
import RoomsView from '@/views/admin/RoomsView.vue';
import { fetchRooms } from '@/services/roomService';

vi.mock('sweetalert2', () => ({
  default: { fire: vi.fn().mockResolvedValue({}) },
}));

vi.mock('@/services/roomService', () => ({
  fetchRooms: vi.fn(),
  createRoom: vi.fn(),
  updateRoom: vi.fn(),
  deleteRoom: vi.fn(),
  uploadRoomsImages: vi.fn(),
}));

const sampleRooms = [
  {
    id: 1,
    room_number: '101',
    type: 'Suite',
    description: 'Vista al jardin',
    price_per_night: 200000,
    capacity: 2,
    amenities: ['WiFi'],
    status: 'disponible',
    images: [],
  },
  {
    id: 2,
    room_number: '102',
    type: 'Doble',
    description: 'Cerca a piscina',
    price_per_night: 150000,
    capacity: 2,
    amenities: ['TV'],
    status: 'mantenimiento',
    images: [],
  },
];

describe('RoomsView.vue (Admin)', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    fetchRooms.mockResolvedValue(sampleRooms);
  });

  it('carga habitaciones y filtra por texto y por estado', async () => {
    const wrapper = mount(RoomsView);
    await flushPromises();

    expect(wrapper.text()).toContain('101');
    expect(wrapper.text()).toContain('102');

    // Filtrar por estado mantenimiento
    await wrapper.find('select').setValue('mantenimiento');
    expect(wrapper.text()).not.toContain('101');
    expect(wrapper.text()).toContain('102');

    // Limpiar estado y buscar por texto
    await wrapper.find('select').setValue('');
    await wrapper.find('input').setValue('jardin');
    expect(wrapper.text()).toContain('101');
    expect(wrapper.text()).not.toContain('102');
  });

  it('abre la modal de nueva habitacion y permite agregar amenidades', async () => {
    const wrapper = mount(RoomsView);
    await flushPromises();

    const newBtn = wrapper.findAll('button').find((b) => b.text().includes('Nueva Habitacion'));
    await newBtn.trigger('click');

    expect(wrapper.text()).toContain('Registrar Nueva habitacion');

    const amenityInput = wrapper.find('input[placeholder*="Wifi"]');
    await amenityInput.setValue('Jacuzzi');
    const addBtn = wrapper.findAll('button').find((b) => b.text().trim() === 'Agregar');
    await addBtn.trigger('click');

    expect(wrapper.text()).toContain('Jacuzzi');
  });
});
