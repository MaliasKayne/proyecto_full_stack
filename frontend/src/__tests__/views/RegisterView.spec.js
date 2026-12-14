import { describe, it, expect, vi, beforeEach } from 'vitest';
import { mount, flushPromises } from '@vue/test-utils';
import Swal from 'sweetalert2';
import RegisterView from '@/views/auth/RegisterView.vue';
import { register } from '@/services/authService';
import { fetchConfig } from '@/services/configService';

const mockPush = vi.fn();

vi.mock('vue-router', () => ({
  useRouter: () => ({ push: mockPush }),
}));

vi.mock('sweetalert2', () => ({
  default: { fire: vi.fn().mockResolvedValue({}) },
}));

vi.mock('@/services/authService', () => ({
  register: vi.fn(),
}));

vi.mock('@/services/configService', () => ({
  fetchConfig: vi.fn(),
}));

const RouterLinkStub = {
  props: ['to'],
  template: '<a><slot /></a>',
};

describe('RegisterView.vue', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    fetchConfig.mockResolvedValue({
      hotel_name: 'Hotel Registro',
      logo_url: '/static/images/register-logo.png',
    });
  });

  it('carga el logo dinamico desde el backend', async () => {
    const wrapper = mount(RegisterView, {
      global: { stubs: { RouterLink: RouterLinkStub, 'router-link': RouterLinkStub } },
    });
    await flushPromises();

    const img = wrapper.find('img');
    expect(img.exists()).toBe(true);
    expect(img.attributes('src')).toContain('/static/images/register-logo.png');
  });

  it('valida contraseñas diferentes y registra correctamente cuando los datos son validos', async () => {
    register.mockResolvedValue({ id: 10, email: 'ana@hotel.com' });

    const wrapper = mount(RegisterView, {
      global: { stubs: { RouterLink: RouterLinkStub, 'router-link': RouterLinkStub } },
    });
    await flushPromises();

    const textInputs = wrapper.findAll('input[type="text"]');
    await textInputs[0].setValue('Ana');
    await textInputs[1].setValue('Lopez');
    await textInputs[2].setValue('12345678');
    await wrapper.find('input[type="email"]').setValue('ana@hotel.com');

    const passwordInputs = wrapper.findAll('input[type="password"]');
    await passwordInputs[0].setValue('Clave123!');
    await passwordInputs[1].setValue('OtraClave!');

    // No coinciden
    await wrapper.find('form').trigger('submit.prevent');
    expect(register).not.toHaveBeenCalled();

    // Coinciden -> registra y redirige a /login
    await passwordInputs[1].setValue('Clave123!');
    await wrapper.find('form').trigger('submit.prevent');
    await flushPromises();

    expect(register).toHaveBeenCalledWith(
      expect.objectContaining({
        names: 'Ana',
        surnames: 'Lopez',
        document_number: '12345678',
        email: 'ana@hotel.com',
        password: 'Clave123!',
      })
    );
    expect(Swal.fire).toHaveBeenCalled();
    expect(mockPush).toHaveBeenCalledWith('/login');
  });
});
