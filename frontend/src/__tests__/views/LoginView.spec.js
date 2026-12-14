import { describe, it, expect, vi, beforeEach } from 'vitest';
import { mount, flushPromises } from '@vue/test-utils';
import LoginView from '@/views/auth/LoginView.vue';
import { login, getUserProfile } from '@/services/authService';
import { fetchConfig } from '@/services/configService';

const mockPush = vi.fn();

vi.mock('vue-router', () => ({
  useRouter: () => ({ push: mockPush }),
}));

vi.mock('@/services/authService', () => ({
  login: vi.fn(),
  getUserProfile: vi.fn(),
}));

vi.mock('@/services/configService', () => ({
  fetchConfig: vi.fn(),
}));

const RouterLinkStub = {
  props: ['to'],
  template: '<a><slot /></a>',
};

describe('LoginView.vue', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    fetchConfig.mockResolvedValue({
      hotel_name: 'Hotel Test',
      logo_url: '/static/images/custom-logo.png',
    });
  });

  it('carga el logo dinamico desde el backend', async () => {
    const wrapper = mount(LoginView, {
      global: { stubs: { RouterLink: RouterLinkStub, 'router-link': RouterLinkStub } },
    });
    await flushPromises();

    const img = wrapper.find('img');
    expect(img.exists()).toBe(true);
    expect(img.attributes('src')).toContain('/static/images/custom-logo.png');
  });

  it('valida campos vacios y redirige a /admin si el usuario es Admin', async () => {
    login.mockResolvedValue({ access_token: 'abc' });
    getUserProfile.mockResolvedValue({ email: 'admin@hotel.com', role: 'Admin' });

    const wrapper = mount(LoginView, {
      global: { stubs: { RouterLink: RouterLinkStub, 'router-link': RouterLinkStub } },
    });
    await flushPromises();

    // Envio vacio muestra error de validacion
    await wrapper.find('form').trigger('submit.prevent');
    expect(wrapper.text()).toContain('Correo requerido');
    expect(login).not.toHaveBeenCalled();

    // Envio valido redirige a /admin
    await wrapper.find('input[type="email"]').setValue('admin@hotel.com');
    await wrapper.find('input[type="password"]').setValue('Admin123!');
    await wrapper.find('form').trigger('submit.prevent');
    await flushPromises();

    expect(login).toHaveBeenCalledWith({ username: 'admin@hotel.com', password: 'Admin123!' });
    expect(mockPush).toHaveBeenCalledWith('/admin');
  });
});
