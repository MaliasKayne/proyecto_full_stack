import { describe, it, expect, vi, beforeEach } from 'vitest';
import { mount, flushPromises } from '@vue/test-utils';
import Swal from 'sweetalert2';
import ConfigView from '@/views/admin/ConfigView.vue';
import { fetchConfig, saveConfig, uploadLogo } from '@/services/configService';

vi.mock('sweetalert2', () => ({
  default: { fire: vi.fn().mockResolvedValue({}) },
}));

vi.mock('@/services/configService', () => ({
  fetchConfig: vi.fn(),
  saveConfig: vi.fn(),
  uploadLogo: vi.fn(),
}));

describe('ConfigView.vue', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    fetchConfig.mockResolvedValue({
      hotel_name: 'Hotel Original',
      nit: '900111222-3',
      address: 'Calle 1',
      phone: '3001112222',
      email: 'info@hotel.com',
      logo_url: '/static/images/logo.png',
      check_in_time: '15:00',
      check_out_time: '11:00',
      social_networks: [],
      menu: [{ title: 'Inicio', path: '/' }],
    });
  });

  it('carga la configuracion inicial y guarda los cambios al enviar el formulario', async () => {
    saveConfig.mockResolvedValue({ hotel_name: 'Hotel Actualizado' });

    const wrapper = mount(ConfigView);
    await flushPromises();

    expect(fetchConfig).toHaveBeenCalledTimes(1);

    const hotelInput = wrapper.find('input[type="text"]');
    expect(hotelInput.element.value).toBe('Hotel Original');

    await hotelInput.setValue('Hotel Actualizado');
    await wrapper.find('form').trigger('submit.prevent');
    await flushPromises();

    expect(saveConfig).toHaveBeenCalledWith(
      expect.objectContaining({ hotel_name: 'Hotel Actualizado' })
    );
    expect(Swal.fire).toHaveBeenCalledWith(
      expect.objectContaining({ icon: 'success' })
    );
  });

  it('rechaza un archivo con tipo no permitido al subir logo', async () => {
    const wrapper = mount(ConfigView);
    await flushPromises();

    const fileInput = wrapper.find('input[type="file"]');
    const invalidFile = new File(['pdf'], 'manual.pdf', { type: 'application/pdf' });
    Object.defineProperty(fileInput.element, 'files', { value: [invalidFile] });

    await fileInput.trigger('change');
    await flushPromises();

    expect(uploadLogo).not.toHaveBeenCalled();
    expect(Swal.fire).toHaveBeenCalledWith(
      expect.objectContaining({ icon: 'warning' })
    );
  });
});
