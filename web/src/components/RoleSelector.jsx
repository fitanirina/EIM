const roleIcons = {
  usager: 'M12 2C8.13 2 5 5.13 5 9c0 2.92 1.84 5.41 4.44 6.28L9 22l3-1.82V15.8c.24.02.49.03.75.03 4.87 0 8.81-3.94 8.81-8.81S16.87 2 12 2zm3 7h-2V7h-2v2H9v2h2v2h2v-2h2V9z',
  pme: 'M3 13h2V7H3v6zm4 0h2V4H7v9zm4 0h2V9h-2v4zm4 0h2V5h-2v8zm4 0h2V7h-2v6z',
  technicien: 'M20.71 7.04l-3.75-3.75-2.83 2.83L17.88 9.9l2.83-2.83zM2 22l4-1 1-4-3-3 9-9 3 3-9 9-3 3-1 4-4 1z',
  gestionnaire: 'M3 13h8V3H3v10zm0 8h8v-6H3v6zm10 0h8V11h-8v10zm0-18v6h8V3h-8z',
  autorite: 'M12 2C8.13 2 5 5.13 5 9c0 3.31 2.69 6 6 6s6-2.69 6-6-2.69-7-6-7zm0 11.99c-2.77 0-5.14-1.77-6.02-4.29L6.72 9.3C7.1 10.96 8.42 12.16 10.07 12.48L10 20h4v-7.5c.49-.1.94-.29 1.32-.56l1.54 1.54c-1.29 1.64-3.31 2.75-5.66 2.75z'
};

function RoleSelector({ roles, selected, onChange }) {
  const renderIcon = (key) => {
    const path = roleIcons[key];
    return (
      <svg className="role-icon" viewBox="0 0 24 24" aria-hidden="true">
        <path d={path} />
      </svg>
    );
  };

  return (
    <div className="role-selector">
      <span>Rôle temporaire :</span>
      <div className="role-chips">
        {roles.map((role) => (
          <button
            key={role.key}
            type="button"
            className={`role-chip ${selected === role.key ? 'active' : ''}`}
            onClick={() => onChange(role.key)}
          >
            {renderIcon(role.key)}
            {role.label}
          </button>
        ))}
      </div>
    </div>
  );
}

export default RoleSelector;
