import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { DEFAULT_CONFIG, validateConfig } from '../model/geometry';
import type { FurnitureConfig } from '../model/types';

type ConfigFormState = Record<keyof FurnitureConfig, string>;

interface ConfigurationFormProps {
  initialConfig?: FurnitureConfig;
  onConfigure: (config: FurnitureConfig) => void;
}

function toFormState(config: FurnitureConfig): ConfigFormState {
  return {
    width: String(config.width),
    height: String(config.height),
    depth: String(config.depth),
    panelThickness: String(config.panelThickness),
    caseCount: String(config.caseCount),
    partitionCount: String(config.partitionCount),
  };
}

export function ConfigurationForm({
  initialConfig = DEFAULT_CONFIG,
  onConfigure,
}: ConfigurationFormProps) {
  const [form, setForm] = useState<ConfigFormState>(() => toFormState(initialConfig));
  const [errors, setErrors] = useState<string[]>([]);

  useEffect(() => {
    setForm(toFormState(initialConfig));
  }, [initialConfig]);

  const update = (field: keyof FurnitureConfig, value: string) => {
    setForm((current) => ({ ...current, [field]: value }));
  };

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const config: FurnitureConfig = {
      width: Number(form.width),
      height: Number(form.height),
      depth: Number(form.depth),
      panelThickness: Number(form.panelThickness),
      caseCount: Number(form.caseCount),
      partitionCount: Number(form.partitionCount),
    };
    const validationErrors = validateConfig(config);
    setErrors(validationErrors);
    if (validationErrors.length === 0) {
      onConfigure(config);
    }
  };

  return (
    <section className="panel-card configuration-card" aria-labelledby="configuration-title">
      <div className="section-heading">
        <p className="eyebrow">Étape 1</p>
        <h1 id="configuration-title">Configurez votre meuble</h1>
        <p>Toutes les cotes sont exprimées en millimètres.</p>
      </div>
      <form onSubmit={submit} noValidate>
        <div className="form-grid">
          <label>
            Largeur (mm)
            <input
              type="number"
              min="1"
              step="1"
              value={form.width}
              onChange={(event) => update('width', event.target.value)}
              required
            />
          </label>
          <label>
            Hauteur (mm)
            <input
              type="number"
              min="1"
              step="1"
              value={form.height}
              onChange={(event) => update('height', event.target.value)}
              required
            />
          </label>
          <label>
            Profondeur (mm)
            <input
              type="number"
              min="1"
              step="1"
              value={form.depth}
              onChange={(event) => update('depth', event.target.value)}
              required
            />
          </label>
          <label>
            Épaisseur des panneaux (mm)
            <input
              type="number"
              min="1"
              step="1"
              value={form.panelThickness}
              onChange={(event) => update('panelThickness', event.target.value)}
              required
            />
          </label>
          <label>
            Cases horizontales
            <input
              type="number"
              min="1"
              step="1"
              value={form.caseCount}
              onChange={(event) => update('caseCount', event.target.value)}
              required
            />
            <small>Le nombre d’étagères est cases − 1.</small>
          </label>
          <label>
            Cloisons verticales
            <input
              type="number"
              min="0"
              step="1"
              value={form.partitionCount}
              onChange={(event) => update('partitionCount', event.target.value)}
              required
            />
            <small>Ajoutez des séparations verticales si nécessaire.</small>
          </label>
        </div>
        {errors.length > 0 && (
          <div className="form-errors" role="alert">
            <strong>Vérifiez la configuration :</strong>
            <ul>
              {errors.map((error) => <li key={error}>{error}</li>)}
            </ul>
          </div>
        )}
        <p className="form-hint">Constante de construction : 150 mm minimum entre deux étagères.</p>
        <button className="primary-button" type="submit">Créer le meuble</button>
      </form>
    </section>
  );
}
