import { describe, it, expect, vi, beforeEach } from 'vitest';
import { mount, flushPromises } from '@vue/test-utils';
import Swal from 'sweetalert2';
import ForgotPasswordView from '@/views/auth/ForgotPasswordView.vue';
import { forgotPassword } from '@/services/authService';
import { fetchConfig } from '@/services/configService';

vi.mock('vue-router', () => ({
  useRouter: () => ({ push: vi.fn() }),
}));

vi.mock('sweetalert2', () => ({
  default: { fire: vi.fn().mockResolvedValue({}) },
}));

vi.mock('@/services/authService', () => ({
  forgotPassword: vi.fn(),
}));

vi.mock('@/services/configService', () => ({
  fetchConfig: vi.fn(),
}));

const RouterLinkStub = {
  props: ['to'],
  template: '<a><slot /></a>',
};

describe('ForgotPasswordView.vue', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    fetchConfig.mockResolvedValue({
      hotel_name: 'Hotel Test',
      logo_url: '/static/images/forgot-logo.png',
    });
  });

  it('carga el logo dinamico y valida correo vacio', async () => {
    const wrapper = mount(ForgotPasswordView, {
      global: { stubs: { RouterLink: RouterLinkStub, 'router-link': RouterLinkStub } },
    });
    await flushPromises();

    expect(wrapper.find('img').attributes('src')).toContain('/static/images/forgot-logo.png');

    await wrapper.find('form').trigger('submit.prevent');
    expect(wrapper.text()).toContain('Por favor ingresa tu correo electronico.');
    expect(forgotPassword).not.toHaveBeenCalled();
  });

  it('envia solicitud de recuperacion cuando el correo es valido', async () => {
    forgotPassword.mockResolvedValue({ message: 'Enviado' });

    const wrapper = mount(ForgotPasswordView, {
      global: { stubs: { RouterLink: RouterLinkStub, 'router-link': RouterLinkStub } },
    });
    await flushPromises();

    await wrapper.find('input[type="email"]').setValue('usuario@hotel.com');
    await wrapper.find('form').trigger('submit.prevent');
    await flushPromises();

    expect(forgotPassword).toHaveBeenCalledWith('usuario@hotel.com');
    expect(Swal.fire).toHaveBeenCalled();
  });
});
