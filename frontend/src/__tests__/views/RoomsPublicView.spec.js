import { describe, it, expect, vi, beforeEach } from 'vitest';
import { mount, flushPromises } from '@vue/test-utils';
import RoomsPublicView from '@/views/public/RoomsPublicView.vue';
import { fetchRooms } from '@/services/roomService';

vi.mock('@/services/roomService', () => ({
  fetchRooms: vi.fn(),
}));

const RouterLinkStub = {
  props: ['to'],
  template: '<a :data-to="JSON.stringify(to)"><slot /></a>',
};

const makePublicRooms = () => {
  const list = Array.from({ length: 12 }, (_, i) => ({
    id: i + 1,
    room_number: `${101 + i}`,
    type: i % 2 === 0 ? 'Suite' : 'Doble',
    description: `Habitacion confortable ${i + 1}`,
    price_per_night: 120000,
    capacity: 2,
    amenities: ['WiFi', 'AC'],
    status: i < 10 ? 'disponible' : 'ocupada',
    images: [],
  }));
  // Agregar una habitacion en mantenimiento que no debe mostrarse al publico
  list.push({
    id: 99,
    room_number: '999',
    type: 'Suite',
    description: 'En reparacion',
    price_per_night: 120000,
    capacity: 2,
    amenities: [],
    status: 'mantenimiento',
    images: [],
  });
  return list;
};

describe('RoomsPublicView.vue', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    window.scrollTo = vi.fn();
  });

  it('pagina resultados en tandas de 10 y excluye habitaciones en mantenimiento', async () => {
    fetchRooms.mockResolvedValue(makePublicRooms());

    const wrapper = mount(RoomsPublicView, {
      global: { stubs: { RouterLink: RouterLinkStub, 'router-link': RouterLinkStub } },
    });
    await flushPromises();

    // Solo 12 habitaciones publicas (excluye #999 mantenimiento)
    expect(wrapper.text()).toContain('Mostrando 1–10');
    expect(wrapper.text()).toContain('de 12');
    expect(wrapper.text()).not.toContain('Habitación #999');

    // Cambiar a pagina 2 muestra las 2 restantes (ocupadas -> "Revisar disponibilidad")
    const nextBtn = wrapper.findAll('button').find((b) => b.text().includes('Siguiente'));
    await nextBtn.trigger('click');

    expect(wrapper.text()).toContain('Mostrando 11–12');
    expect(wrapper.text()).toContain('Revisar disponibilidad');
  });

  it('filtra por estado Revisar disponibilidad (ocupada) y por busqueda', async () => {
    fetchRooms.mockResolvedValue(makePublicRooms());

    const wrapper = mount(RoomsPublicView, {
      global: { stubs: { RouterLink: RouterLinkStub, 'router-link': RouterLinkStub } },
    });
    await flushPromises();

    const selects = wrapper.findAll('select');
    const statusSelect = selects[1];
    expect(statusSelect.text()).toContain('Disponible');
    expect(statusSelect.text()).toContain('Revisar disponibilidad');
    expect(statusSelect.text()).not.toContain('Mantenimiento');

    await statusSelect.setValue('ocupada');
    expect(wrapper.text()).toContain('Mostrando 1–2');
    expect(wrapper.text()).toContain('de 2');
  });
});
