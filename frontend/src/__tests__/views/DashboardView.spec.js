import { describe, it, expect, vi, beforeEach } from 'vitest';
import { mount } from '@vue/test-utils';
import DashboardView from '@/views/admin/DashboardView.vue';

const mockPush = vi.fn();

vi.mock('vue-router', () => ({
  useRouter: () => ({ push: mockPush }),
}));

describe('DashboardView.vue', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renderiza los modulos administrativos y navega al hacer click', async () => {
    const wrapper = mount(DashboardView);

    expect(wrapper.text()).toContain('Dashboard');
    expect(wrapper.text()).toContain('Galeria de imagenes');
    expect(wrapper.text()).toContain('Reservas');
    expect(wrapper.text()).toContain('Habitaciones');

    const cards = wrapper.findAll('.cursor-pointer');
    expect(cards).toHaveLength(3);

    await cards[2].trigger('click');
    expect(mockPush).toHaveBeenCalledWith('/admin/rooms');
  });
});
