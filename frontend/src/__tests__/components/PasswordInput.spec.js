import { describe, it, expect } from 'vitest';
import { mount } from '@vue/test-utils';
import PasswordInput from '@/components/form/PasswordInput.vue';

describe('PasswordInput.vue', () => {
  it('inicia ocultando la contraseña y alterna visibilidad al presionar el boton', async () => {
    const wrapper = mount(PasswordInput, {
      props: { modelValue: 'secreto' },
    });

    const input = wrapper.find('input');
    expect(input.attributes('type')).toBe('password');

    await wrapper.find('button').trigger('click');
    expect(input.attributes('type')).toBe('text');

    await wrapper.find('button').trigger('click');
    expect(input.attributes('type')).toBe('password');
  });

  it('emite update:modelValue al escribir y muestra mensaje de error', async () => {
    const wrapper = mount(PasswordInput, {
      props: { modelValue: '', error: 'Contraseña requerida' },
    });

    await wrapper.find('input').setValue('NuevaClave123');

    expect(wrapper.emitted('update:modelValue')[0]).toEqual(['NuevaClave123']);
    expect(wrapper.text()).toContain('Contraseña requerida');
  });
});
