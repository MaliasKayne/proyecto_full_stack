import { describe, it, expect, vi, beforeEach } from 'vitest';
import { mount, flushPromises } from '@vue/test-utils';
import Swal from 'sweetalert2';
import ResetPasswordView from '@/views/auth/ResetPasswordView.vue';
import { resetPassword } from '@/services/authService';
import { fetchConfig } from '@/services/configService';

const mockPush = vi.fn();
let mockQuery = { token: 'valid-reset-token' };

vi.mock('vue-router', () => ({
  useRoute: () => ({ query: mockQuery }),
  useRouter: () => ({ push: mockPush }),
}));

vi.mock('sweetalert2', () => ({
  default: { fire: vi.fn().mockResolvedValue({}) },
}));

vi.mock('@/services/authService', () => ({
  resetPassword: vi.fn(),
}));

vi.mock('@/services/configService', () => ({
  fetchConfig: vi.fn(),
}));

const RouterLinkStub = {
  props: ['to'],
  template: '<a><slot /></a>',
};

describe('ResetPasswordView.vue', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockQuery = { token: 'valid-reset-token' };
    fetchConfig.mockResolvedValue({
      hotel_name: 'Hotel Test',
      logo_url: '/static/images/reset-logo.png',
    });
  });

  it('muestra error si falta el token en el enlace', async () => {
    mockQuery = {};

    const wrapper = mount(ResetPasswordView, {
      global: { stubs: { RouterLink: RouterLinkStub, 'router-link': RouterLinkStub } },
    });
    await flushPromises();

    expect(wrapper.text()).toContain('No se encontro un token de recuperacion valido');
  });

  it('carga logo dinamico, valida contraseñas y restablece correctamente', async () => {
    resetPassword.mockResolvedValue({ message: 'Contraseña actualizada correctamente.' });

    const wrapper = mount(ResetPasswordView, {
      global: { stubs: { RouterLink: RouterLinkStub, 'router-link': RouterLinkStub } },
    });
    await flushPromises();

    expect(wrapper.find('img').attributes('src')).toContain('/static/images/reset-logo.png');

    const passwordInputs = wrapper.findAll('input[type="password"]');
    await passwordInputs[0].setValue('NuevaClave123!');
    await passwordInputs[1].setValue('NuevaClave123!');

    await wrapper.find('form').trigger('submit.prevent');
    await flushPromises();

    expect(resetPassword).toHaveBeenCalledWith('valid-reset-token', 'NuevaClave123!');
    expect(Swal.fire).toHaveBeenCalled();
    expect(mockPush).toHaveBeenCalledWith('/login');
  });
});
