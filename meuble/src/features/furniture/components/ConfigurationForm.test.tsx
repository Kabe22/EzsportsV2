import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { DEFAULT_CONFIG } from '../model/geometry';
import { ConfigurationForm } from './ConfigurationForm';

describe('ConfigurationForm', () => {
  it('soumet la configuration par défaut', () => {
    const onConfigure = vi.fn();
    render(<ConfigurationForm onConfigure={onConfigure} />);

    fireEvent.click(screen.getByRole('button', { name: 'Créer le meuble' }));

    expect(onConfigure).toHaveBeenCalledWith(DEFAULT_CONFIG);
  });

  it('affiche les erreurs sans valider une configuration invalide', () => {
    const onConfigure = vi.fn();
    render(<ConfigurationForm onConfigure={onConfigure} />);
    const width = screen.getByLabelText('Largeur (mm)');

    fireEvent.change(width, { target: { value: '0' } });
    fireEvent.click(screen.getByRole('button', { name: 'Créer le meuble' }));

    expect(onConfigure).not.toHaveBeenCalled();
    expect(screen.getByRole('alert')).toHaveTextContent('La largeur');
  });
});
