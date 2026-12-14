import { describe, it, expect, vi, beforeEach } from 'vitest';
import apiClient from '@/api/apiClient';
import { fetchConfig, saveConfig, uploadLogo } from '@/services/configService';

vi.mock('@/api/apiClient', () => ({
  default: {
    get: vi.fn(),
    put: vi.fn(),
    post: vi.fn(),
  },
}));

describe('configService', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('fetchConfig obtiene /config', async () => {
    apiClient.get.mockResolvedValue({ data: { hotel_name: 'ADSO Hotel' } });

    const data = await fetchConfig();

    expect(apiClient.get).toHaveBeenCalledWith('/config');
    expect(data.hotel_name).toBe('ADSO Hotel');
  });

  it('saveConfig envia PUT /config', async () => {
    apiClient.put.mockResolvedValue({ data: { hotel_name: 'Nuevo Hotel' } });

    const data = await saveConfig({ hotel_name: 'Nuevo Hotel' });

    expect(apiClient.put).toHaveBeenCalledWith('/config', { hotel_name: 'Nuevo Hotel' });
    expect(data.hotel_name).toBe('Nuevo Hotel');
  });

  it('uploadLogo envia POST /config/logo con FormData', async () => {
    apiClient.post.mockResolvedValue({ data: { logo_url: '/static/images/logo.png' } });
    const formData = new FormData();

    const data = await uploadLogo(formData);

    expect(apiClient.post).toHaveBeenCalledWith('/config/logo', formData, {
      headers: { 'Content-type': undefined },
    });
    expect(data.logo_url).toBe('/static/images/logo.png');
  });
});
