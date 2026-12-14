import { describe, it, expect, vi, beforeEach } from 'vitest';
import { mount, flushPromises } from '@vue/test-utils';
import HomeView from '@/views/public/HomeView.vue';
import { fetchRooms } from '@/services/roomService';
import { fetchConfig } from '@/services/configService';

vi.mock('@/services/roomService', () => ({
  fetchRooms: vi.fn(),
}));

vi.mock('@/services/configService', () => ({
  fetchConfig: vi.fn(),
}));

const makeRooms = (count) =>
  Array.from({ length: count }, (_, i) => ({
    id: i + 1,
    room_number: `${101 + i}`,
    type: 'Doble',
    description: `Descripcion ${i + 1}`,
    price_per_night: 100000 + i * 10000,
    capacity: 2,
    amenities: ['WiFi'],
    status: 'disponible',
    images: [],
  }));

const RouterLinkStub = {
  props: ['to'],
  template: '<a :data-to="JSON.stringify(to)"><slot /></a>',
};

describe('HomeView.vue', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    fetchConfig.mockResolvedValue({ hotel_name: 'Hotel Prueba' });
  });

  it('muestra maximo 10 habitaciones, agrupa en series de 5 y alterna flecha derecha/izquierda', async () => {
    fetchRooms.mockResolvedValue(makeRooms(12));

    const wrapper = mount(HomeView, {
      global: { stubs: { RouterLink: RouterLinkStub, 'router-link': RouterLinkStub } },
    });
    await flushPromises();

    expect(fetchRooms).toHaveBeenCalledWith({ skip: 0, limit: 10 });
    expect(wrapper.text()).toContain('Habitación #101');
    expect(wrapper.text()).toContain('Habitación #110');
    expect(wrapper.text()).not.toContain('Habitación #111');

    // Al inicio solo existe flecha derecha y no izquierda
    expect(wrapper.find('button[aria-label="Ver las siguientes 5 habitaciones"]').exists()).toBe(true);
    expect(wrapper.find('button[aria-label="Ver las 5 habitaciones anteriores"]').exists()).toBe(false);

    // Al avanzar cambia al segundo grupo de 5 (translateX(-100%)) y la flecha pasa a la izquierda
    await wrapper.find('button[aria-label="Ver las siguientes 5 habitaciones"]').trigger('click');
    expect(wrapper.html()).toContain('translateX(-100%)');
    expect(wrapper.find('button[aria-label="Ver las siguientes 5 habitaciones"]').exists()).toBe(false);
    expect(wrapper.find('button[aria-label="Ver las 5 habitaciones anteriores"]').exists()).toBe(true);
  });

  it('incluye boton Cargar mas habitaciones apuntando a la ruta rooms', async () => {
    fetchRooms.mockResolvedValue(makeRooms(3));

    const wrapper = mount(HomeView, {
      global: { stubs: { RouterLink: RouterLinkStub, 'router-link': RouterLinkStub } },
    });
    await flushPromises();

    const links = wrapper.findAll('a');
    const loadMoreLink = links.find((a) => a.text().includes('Cargar más habitaciones'));
    expect(loadMoreLink).toBeTruthy();
    expect(loadMoreLink.attributes('data-to')).toContain('"name":"rooms"');
  });
});
