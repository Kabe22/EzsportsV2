import { useReducer, useState } from 'react';
import { ConfigurationForm } from '../features/furniture/components/ConfigurationForm';
import { CutListView } from '../features/furniture/components/CutListView';
import { FurnitureView } from '../features/furniture/components/FurnitureView';
import { DEFAULT_CONFIG } from '../features/furniture/model/geometry';
import type { FurnitureConfig } from '../features/furniture/model/types';
import { furnitureReducer } from '../features/furniture/state/furnitureReducer';

type Tab = 'configuration' | 'view' | 'fabrication';

const tabs: Array<{ id: Tab; label: string }> = [
  { id: 'configuration', label: 'Configuration' },
  { id: 'view', label: 'Vue interactive' },
  { id: 'fabrication', label: 'Plan de fabrication' },
];

export default function App() {
  const [design, dispatch] = useReducer(furnitureReducer, null);
  const [activeTab, setActiveTab] = useState<Tab>('configuration');

  const configure = (config: FurnitureConfig) => {
    dispatch({ type: 'configure', config });
    setActiveTab('view');
  };

  return (
    <div className="app-shell">
      <header className="app-header">
        <div className="brand">
          <span className="brand-mark" aria-hidden="true">M</span>
          <div>
            <p className="brand-name">Atelier</p>
            <p className="brand-subtitle">Concepteur de meubles</p>
          </div>
        </div>
        <nav className="main-nav" aria-label="Navigation principale">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              type="button"
              className={activeTab === tab.id ? 'active' : ''}
              aria-current={activeTab === tab.id ? 'page' : undefined}
              disabled={(tab.id === 'view' || tab.id === 'fabrication') && !design}
              onClick={() => setActiveTab(tab.id)}
            >
              {tab.label}
            </button>
          ))}
        </nav>
      </header>
      <main className="app-main">
        {activeTab === 'configuration' && (
          <ConfigurationForm
            initialConfig={design?.config ?? DEFAULT_CONFIG}
            onConfigure={configure}
          />
        )}
        {activeTab === 'view' && design && (
          <FurnitureView
            design={design}
            onMovePanel={(panelId, position) => dispatch({ type: 'movePanel', panelId, position })}
          />
        )}
        {activeTab === 'fabrication' && design && (
          <CutListView design={design} />
        )}
      </main>
      <footer className="app-footer">Conception sur mesure · cotes en mm · compatible tactile</footer>
    </div>
  );
}
