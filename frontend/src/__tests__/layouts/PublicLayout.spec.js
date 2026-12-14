import { describe, it, expect, vi, beforeEach } from 'vitest';
import { mount, flushPromises } from '@vue/test-utils';
import PublicLayout from '@/layouts/PublicLayout.vue';
import { fetchConfig } from '@/services/configService';

vi.mock('@/services/configService', () => ({
  fetchConfig: vi.fn(),
}));

const RouterLinkStub = {
  props: ['to'],
  template: '<a :data-to="JSON.stringify(to)"><slot /></a>',
};

describe('PublicLayout.vue', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('muestra nombre del hotel, logo, menu y redes sociales desde fetchConfig', async () => {
    fetchConfig.mockResolvedValue({
      hotel_name: 'Hotel Putumayo',
      nit: '900123456-7',
      address: 'Calle 5 # 10-20',
      phone: '3100000000',
      email: 'hola@hotel.com',
      logo_url: '/static/images/logo.png',
      menu: [
        { title: 'Inicio', path: '/' },
        { title: 'Habitaciones', path: '/rooms' },
      ],
      social_networks: [
        { name: 'Instagram', url: 'https://instagram.com/hotel', icon: 'bi-instagram' },
      ],
    });

    const wrapper = mount(PublicLayout, {
      global: {
        stubs: {
          RouterLink: RouterLinkStub,
          'router-link': RouterLinkStub,
          RouterView: { template: '<div />' },
          'router-view': { template: '<div />' },
        },
      },
    });
    await flushPromises();

    expect(wrapper.text()).toContain('Hotel Putumayo');
    expect(wrapper.text()).toContain('NIT: 900123456-7');
    expect(wrapper.find('img').attributes('src')).toContain('/static/images/logo.png');
    expect(wrapper.find('a[aria-label="Instagram"]').exists()).toBe(true);
  });

  it('usa el menu de respaldo cuando site.menu no viene definido y alterna menu movil', async () => {
    fetchConfig.mockResolvedValue({ hotel_name: 'Hotel Respaldo' });

    const wrapper = mount(PublicLayout, {
      global: {
        stubs: {
          RouterLink: RouterLinkStub,
          'router-link': RouterLinkStub,
          RouterView: { template: '<div />' },
          'router-view': { template: '<div />' },
        },
      },
    });
    await flushPromises();

    expect(wrapper.text()).toContain('Habitaciones');
    expect(wrapper.text()).toContain('Galeria');

    const menuBtn = wrapper.find('button[aria-label="Abrir menú principal"]');
    await menuBtn.trigger('click');
    expect(menuBtn.find('i').classes()).toContain('fa-xmark');
  });
});
