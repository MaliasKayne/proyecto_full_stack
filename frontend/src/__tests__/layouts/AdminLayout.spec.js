import { describe, it, expect, vi, beforeEach } from 'vitest';
import { mount, flushPromises } from '@vue/test-utils';
import AdminLayout from '@/layouts/AdminLayout.vue';
import { getUserProfile, logout } from '@/services/authService';
import { fetchConfig } from '@/services/configService';

const mockPush = vi.fn();

vi.mock('vue-router', () => ({
  useRouter: () => ({ push: mockPush }),
}));

vi.mock('@/services/authService', () => ({
  getUserProfile: vi.fn(),
  logout: vi.fn(),
}));

vi.mock('@/services/configService', () => ({
  fetchConfig: vi.fn(),
}));

const RouterLinkStub = {
  props: ['to'],
  template: '<a><slot /></a>',
};

describe('AdminLayout.vue', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    fetchConfig.mockResolvedValue({
      hotel_name: 'Hotel Admin Test',
      logo_url: '/static/images/admin-logo.png',
    });
  });

  it('muestra el logo y nombre del hotel desde el backend para un usuario Admin', async () => {
    getUserProfile.mockResolvedValue({
      names: 'Jossie',
      surname: 'Diaz',
      email: 'admin@hotel.com',
      role: 'Admin',
    });

    const wrapper = mount(AdminLayout, {
      global: {
        stubs: {
          RouterLink: RouterLinkStub,
          'router-link': RouterLinkStub,
          RouterView: { template: '<div />' },
        },
      },
    });
    await flushPromises();

    const img = wrapper.find('img');
    expect(img.exists()).toBe(true);
    expect(img.attributes('src')).toContain('/static/images/admin-logo.png');
    expect(wrapper.text()).toContain('Hotel Admin Test');
    expect(wrapper.text()).toContain('admin@hotel.com');
  });

  it('redirige al inicio si el usuario autenticado no es Admin', async () => {
    getUserProfile.mockResolvedValue({
      email: 'guest@hotel.com',
      role: 'guest',
    });

    mount(AdminLayout, {
      global: {
        stubs: {
          RouterLink: RouterLinkStub,
          'router-link': RouterLinkStub,
          RouterView: { template: '<div />' },
        },
      },
    });
    await flushPromises();

    expect(mockPush).toHaveBeenCalledWith('/');
    expect(logout).not.toHaveBeenCalled();
  });
});
