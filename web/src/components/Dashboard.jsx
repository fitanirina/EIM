const actionIcons = {
  payer: 'M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 17.93c-3.95-.49-7-3.85-7-7.93 0-.62.08-1.21.21-1.79L10 12v5h3v2.93zm3.9-2.54c-.46.85-1.08 1.61-1.84 2.25L10 14.9V9c1.66 0 3 1.34 3 3h3V8.07c1.24.9 2.22 2.11 2.76 3.47-.26 1.14-.86 2.18-1.86 2.82z',
  changer_forfait: 'M12 4V1L8 5l4 4V6c3.31 0 6 2.69 6 6 0 .7-.14 1.37-.38 1.98l1.46 1.46C19.78 13.9 20 12.97 20 12c0-4.42-3.58-8-8-8zm-6.36 2.64L4.22 6.5C3.1 8.2 2.5 10.08 2.5 12c0 4.42 3.58 8 8 8v3l4-4-4-4v3c-3.31 0-6-2.69-6-6 0-.7.14-1.37.38-1.98z',
  activer_payg: 'M7 2v11h3v9l7-12h-4l4-8z',
  consulter_missions: 'M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm-7 14H8v-2h4v2zm4-4H8V11h8v2zm0-4H8V7h8v2z',
  scan_qr: 'M4 4h4V2H2v6h2V4zm10-2v2h4v4h2V2h-6zM4 18H2v6h6v-2H4v-4zm16-6h-2v4h-4v2h6v-6z',
  noter_intervention: 'M3 17.25V21h3.75L17.81 9.94l-3.75-3.75L3 17.25zM20.71 7.04a1.003 1.003 0 0 0 0-1.42l-2.34-2.34a1.003 1.003 0 0 0-1.42 0l-1.83 1.83 3.75 3.75 1.84-1.82z',
  gerer_abonnes: 'M16 11c1.66 0 2.99-1.34 2.99-3S17.66 5 16 5s-3 1.34-3 3 1.34 3 3 3zm-8 0c1.66 0 2.99-1.34 2.99-3S9.66 5 8 5 5 6.34 5 8s1.34 3 3 3zm0 2c-2.33 0-7 1.17-7 3.5V20h14v-3.5C13 14.17 8.33 13 6 13zm10 0c-.29 0-.62.02-.97.05 1.16.84 1.97 1.97 1.97 3.45V20h6v-1.5c0-2.33-4.67-3.5-7-3.5z',
  voir_alertes: 'M1 21h22L12 2 1 21zm12-3h-2v-2h2v2zm0-4h-2v-4h2v4z',
  recevoir_pannes: 'M11 15h2v2h-2zm0-10h2v8h-2zm1-5C6.48 0 2 4.48 2 10s4.48 10 10 10 10-4.48 10-10S17.52 0 12 0z',
  activer_payg_gmr: 'M12 2C8.13 2 5 5.13 5 9c0 2.38 1.19 4.49 3 5.74V22l4-2 4 2v-7.26c1.81-1.25 3-3.36 3-5.74 0-3.87-3.13-7-7-7z',
  generer_rapport: 'M14 2H6c-1.1 0-2 .9-2 2v16l4-4h6c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zm0 10H8v-2h6v2zm0-4H8V6h6v2z',
  exporter: 'M5 20h14v-2H5v2zm7-18L5.33 9h3.67v6h4V9h3.67L12 2z',
  voir_plan: 'M20 2H8c-1.1 0-2 .9-2 2v16l6-2 6 2V4c0-1.1-.9-2-2-2z',
  demande_assistance: 'M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 15h-1v-1h2v1h-1zm1.07-7.75c-.9.22-1.07.52-1.07 1.25v.5h-2v-.5c0-1.2.45-2.2 1.54-2.88.93-.62 1.46-1.23 1.46-1.88 0-.83-.67-1.5-1.5-1.5S9.5 5.17 9.5 6h-2c0-2.5 2-4.5 4.5-4.5S14.5 3.5 14.5 6c0 1.08-.54 1.67-1.43 2.25z',
  changer_tarif: 'M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm2 14h-4v-2h4v2zm0-4h-4V6h4v6z'
};

function Dashboard({ data, onAction, onNavigate, actionLoading, message }) {
  const renderIcon = (key) => {
    const path = actionIcons[key] || actionIcons.payer;
    return (
      <svg className="button-icon" viewBox="0 0 24 24" aria-hidden="true">
        <path d={path} />
      </svg>
    );
  };

  return (
    <section className="dashboard">
      <div className="dashboard-header">
        <div>
          <h2>{data.titre}</h2>
          <p>{data.description}</p>
        </div>
        {data.status && (
          <div className={`dashboard-status ${data.status.variant}`}>
            <span>{data.status.label}</span>
            {data.status.detail && <small>{data.status.detail}</small>}
          </div>
        )}
      </div>

      <div className="indicators">
        {data.indicateurs.map((item) => (
          <div key={item.label} className="card small-card">
            <strong>{item.label}</strong>
            <span>{item.value}</span>
          </div>
        ))}
      </div>

      <div className="actions">
        {data.actions.map((action) => (
          <button
            key={action.key}
            onClick={() => {
              if (onNavigate) {
                if (action.key === 'changer_forfait') return onNavigate('forfait', { abonnementId: data.abonnementId });
                if (action.key === 'voir_meter') return onNavigate('meter', { abonnementId: data.abonnementId });
                if (action.key === 'payer') return onNavigate('payment', { abonnementId: data.abonnementId });
                if (action.key === 'voir_historique') return onNavigate('history', { abonnementId: data.abonnementId });
              }
              return onAction ? onAction(action.key) : null;
            }}
            disabled={!!actionLoading}
            className={actionLoading === action.key ? 'button-loading' : ''}
          >
            {renderIcon(action.key)}
            {actionLoading === action.key ? 'En cours...' : action.label}
          </button>
        ))}
      </div>

      {message && <div className="message-box">{message}</div>}

      <div className="dashboard-sections">
        {data.sections?.map((section) => (
          <div key={section.title} className="section-card">
            <h3>{section.title}</h3>
            {section.content && <p>{section.content}</p>}
            {section.items && (
              <ul>
                {section.items.map((item, index) => (
                  <li key={`${section.title}-${index}`}>
                    {typeof item === 'string' && item}
                    {typeof item === 'object' && (
                      <div className="item-action">
                        <span>{item.label}</span>
                        <button onClick={() => {
                          if (onNavigate) {
                            if (item.action === 'voir_forfait') return onNavigate('forfait', { abonnementId: item.abonnementId });
                            if (item.action === 'gerer_payg') return onNavigate('payg', { abonnementId: item.abonnementId });
                            if (item.action === 'voir_meter') return onNavigate('meter', { abonnementId: item.abonnementId });
                            return onAction(item.action);
                          }
                        }}>{item.action ? item.action.replace(/_/g, ' ') : 'Ouvrir'}</button>
                      </div>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </div>
        ))}
      </div>

      <div className="dashboard-notes">
        <h3>Points clés</h3>
        <ul>
          {data.messages.map((messageText, index) => (
            <li key={index}>{messageText}</li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export default Dashboard;
