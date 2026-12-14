import { describe, it, expect, vi, beforeEach } from 'vitest';
import { mount, flushPromises } from '@vue/test-utils';
import RoomDetailView from '@/views/public/RoomDetailView.vue';
import { fetchRoombyId } from '@/services/roomService';
import { fetchConfig } from '@/services/configService';

const mockBack = vi.fn();
const mockPush = vi.fn();

vi.mock('vue-router', () => ({
  useRoute: () => ({ params: { room_id: '7' } }),
  useRouter: () => ({ back: mockBack, push: mockPush }),
}));

vi.mock('@/services/roomService', () => ({
  fetchRoombyId: vi.fn(),
}));

vi.mock('@/services/configService', () => ({
  fetchConfig: vi.fn(),
}));

const RouterLinkStub = {
  props: ['to'],
  template: '<a><slot /></a>',
};

describe('RoomDetailView.vue', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    fetchConfig.mockResolvedValue({ hotel_name: 'Hotel Prueba', email: 'info@hotel.com' });
  });

  it('carga los detalles de la habitacion, galeria y botones de reserva', async () => {
    fetchRoombyId.mockResolvedValue({
      id: 7,
      room_number: '305',
      type: 'Suite',
      description: 'Vista al rio',
      price_per_night: 320000,
      capacity: 3,
      amenities: ['WiFi', 'Jacuzzi'],
      status: 'disponible',
      images: ['/static/images/img1.jpg', '/static/images/img2.jpg'],
    });

    const wrapper = mount(RoomDetailView, {
      global: { stubs: { RouterLink: RouterLinkStub, 'router-link': RouterLinkStub } },
    });
    await flushPromises();

    expect(fetchRoombyId).toHaveBeenCalledWith('7');
    expect(wrapper.text()).toContain('Habitación #305');
    expect(wrapper.text()).toContain('Vista al rio');
    expect(wrapper.text()).toContain('Jacuzzi');
    expect(wrapper.text()).toContain('Seleccionar fechas');
    expect(wrapper.text()).toContain('Reserva ahora');
    expect(wrapper.text()).toContain('1 / 2');

    await wrapper.find('button[aria-label="Imagen siguiente"]').trigger('click');
    expect(wrapper.text()).toContain('2 / 2');
  });

  it('muestra estado de error si la habitacion no existe', async () => {
    fetchRoombyId.mockRejectedValue({ response: { data: { detail: 'Habitacion no encontrada' } } });

    const wrapper = mount(RoomDetailView, {
      global: { stubs: { RouterLink: RouterLinkStub, 'router-link': RouterLinkStub } },
    });
    await flushPromises();

    expect(wrapper.text()).toContain('Habitación no disponible');
    expect(wrapper.text()).toContain('Habitacion no encontrada');
  });
});
