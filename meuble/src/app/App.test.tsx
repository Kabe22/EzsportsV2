import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import App from './App';

describe('App', () => {
  it('parcourt la configuration, la vue interactive et le plan de fabrication', () => {
    render(<App />);

    fireEvent.click(screen.getByRole('button', { name: 'Créer le meuble' }));
    expect(screen.getByRole('heading', { name: 'Vue interactive' })).toBeInTheDocument();
    expect(screen.getByRole('img', { name: 'Coupe de face du meuble' })).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Plan de fabrication' }));
    expect(screen.getByRole('heading', { name: 'Plan de fabrication' })).toBeInTheDocument();
    expect(screen.getByText('COTE-01')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Télécharger CSV' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Télécharger PDF' })).toBeInTheDocument();
  });
});
