
import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import API from '../../app/api';

function ManageRecipients() {
  const navigate = useNavigate();

  const [recipients, setRecipients] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchRecipients = useCallback(async () => {
    try {
      setLoading(true);
      setError('');

      const token = sessionStorage.getItem('authToken');

      const response = await API.get('/recipients', {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = response.data.data;
      setRecipients(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error('Error fetching recipients:', err);
      setError(
        err.response?.data?.message || 'Unable to load recipients.'
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchRecipients();
  }, [fetchRecipients]);

  const handleDelete = async (recipientId) => {
    const confirmDelete = window.confirm(
      'Are you sure you want to delete this recipient?'
    );

    if (!confirmDelete) return;

    try {
      const token = sessionStorage.getItem('authToken');

      await API.delete(`/recipients/${recipientId}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      setRecipients((previousRecipients) =>
        previousRecipients.filter(
          (recipient) => recipient._id !== recipientId
        )
      );
    } catch (err) {
      console.error('Error deleting recipient:', err);
      alert(
        err.response?.data?.message || 'Unable to delete recipient.'
      );
    }
  };

  const filteredRecipients = recipients.filter((recipient) => {
    const searchText = search.toLowerCase();

    const name =
      recipient.name ||
      recipient.fullName ||
      `${recipient.firstName || ''} ${recipient.lastName || ''}`;
    const email = recipient.email || '';
    const bloodGroup = recipient.bloodGroup || '';
    const phone = recipient.phone || recipient.phoneNumber || '';
    const location =
      recipient.address || recipient.location || recipient.city || '';

    return (
      name.toLowerCase().includes(searchText) ||
      email.toLowerCase().includes(searchText) ||
      bloodGroup.toLowerCase().includes(searchText) ||
      phone.toLowerCase().includes(searchText) ||
      location.toLowerCase().includes(searchText)
    );
  });

  const uniqueBloodGroups = new Set(
    recipients.map((recipient) => recipient.bloodGroup).filter(Boolean)
  ).size;
  const recipientsWithGender = recipients.filter(
    (recipient) => recipient.gender
  ).length;

  const getRecipientName = (recipient) =>
    recipient.name ||
    recipient.fullName ||
    `${recipient.firstName || ''} ${recipient.lastName || ''}`.trim() ||
    'N/A';

  const getInitials = (recipient) => {
    const name = getRecipientName(recipient);
    if (name === 'N/A') return '?';

    return name
      .split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0])
      .join('')
      .toUpperCase();
  };

  const handleNavigation = (path) => navigate(path);

  const handleLogout = () => {
    sessionStorage.removeItem('authToken');
    sessionStorage.removeItem('authUser');
    navigate('/login');
  };

  const navigationItems = [
    { label: 'Dashboard', icon: '▦', path: '/admin/dashboard' },
    { label: 'Manage Donors', icon: '👥', path: '/admin/donors' },
    { label: 'Manage Recipients', icon: '🧑‍🤝‍🧑', path: '/admin/recipients' },
    { label: 'Blood Requests', icon: '📋', path: '/admin/blood-requests' },
    { label: 'Blood Banks', icon: '🏥', path: '/admin/blood-banks' },
    { label: 'Blood Stock', icon: '🩸', path: '/admin/blood-stock' },
    { label: 'Donations', icon: '❤️', path: '/admin/donations' },
  ];

  return (
    <div className="admin-dashboard donor-admin-page">
      <aside className="admin-sidebar">
        <div className="admin-brand">
          <div className="admin-brand-icon">🩸</div>
          <div>
            <h2>BloodConnect</h2>
            <span>Admin Portal</span>
          </div>
        </div>

        <div className="admin-nav-heading">MAIN MENU</div>
        <nav className="admin-navigation">
          {navigationItems.map((item) => (
            <a
              key={item.label}
              href={item.path}
              className={item.path === '/admin/recipients' ? 'active' : ''}
              onClick={(event) => {
                event.preventDefault();
                handleNavigation(item.path);
              }}
            >
              <span className="admin-nav-icon">{item.icon}</span>
              <span>{item.label}</span>
            </a>
          ))}
        </nav>

        <div className="admin-sidebar-footer">
          <div className="admin-sidebar-message">
            <span>♥</span>
            <p>
              <strong>Save Lives Together</strong>
              <small>Every drop makes a difference.</small>
            </p>
          </div>
          <button className="admin-logout-btn" onClick={handleLogout}>
            <span>↪</span>
            Logout
          </button>
        </div>
      </aside>

      <main className="admin-main donor-management-main">
        <header className="admin-header donor-page-header">
          <div>
            <span className="donor-page-eyebrow">RECIPIENT DIRECTORY</span>
            <h1>Manage Recipients</h1>
            <p>View, search and manage registered blood recipients.</p>
          </div>

          <div className="donor-header-actions">
            <button
              type="button"
              className="donor-refresh-btn"
              onClick={fetchRecipients}
              disabled={loading}
              aria-label="Refresh recipients"
            >
              <span aria-hidden="true">↻</span>
              Refresh
            </button>
            <button
              type="button"
              className="donor-back-btn"
              onClick={() => navigate('/admin/dashboard')}
            >
              ← Dashboard
            </button>
          </div>
        </header>

        <section className="donor-overview" aria-label="Recipient overview">
          <article className="donor-stat-card donor-stat-primary">
            <div className="donor-stat-icon">🧑‍🤝‍🧑</div>
            <div>
              <span>Total Recipients</span>
              <strong>{loading ? '—' : recipients.length}</strong>
            </div>
          </article>
          <article className="donor-stat-card">
            <div className="donor-stat-icon">✓</div>
            <div>
              <span>Complete Profiles</span>
              <strong>{loading ? '—' : recipientsWithGender}</strong>
            </div>
          </article>
          <article className="donor-stat-card">
            <div className="donor-stat-icon">🩸</div>
            <div>
              <span>Blood Types</span>
              <strong>{loading ? '—' : uniqueBloodGroups}</strong>
            </div>
          </article>
        </section>

        <section className="admin-management-section donor-directory-panel">
          <div className="donor-directory-toolbar">
            <div className="admin-section-heading">
              <h2>Registered Recipients</h2>
              <p>
                {loading
                  ? 'Loading recipient records'
                  : `${filteredRecipients.length} of ${recipients.length} recipient${recipients.length === 1 ? '' : 's'} shown`}
              </p>
            </div>

            <div className="donor-search-box">
              <span aria-hidden="true">⌕</span>
              <input
                type="text"
                className="donor-search-input"
                placeholder="Search name, email, phone..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
              {search && (
                <button
                  type="button"
                  className="donor-search-clear"
                  onClick={() => setSearch('')}
                  aria-label="Clear search"
                >
                  ×
                </button>
              )}
            </div>
          </div>

          {loading ? (
            <div className="donor-loading-state" aria-label="Loading recipients">
              {[1, 2, 3, 4].map((item) => (
                <div className="donor-loading-row" key={item}>
                  <span /><span /><span /><span /><span /><span />
                </div>
              ))}
            </div>
          ) : error ? (
            <div className="donor-empty-message donor-error-message">
              <span>!</span>
              <strong>Could not load recipients</strong>
              <p>{error}</p>
              <button type="button" onClick={fetchRecipients}>Try again</button>
            </div>
          ) : filteredRecipients.length === 0 ? (
            <div className="donor-empty-message">
              <span>⌕</span>
              <strong>{recipients.length === 0 ? 'No recipients yet' : 'No matching recipients'}</strong>
              <p>
                {recipients.length === 0
                  ? 'Newly registered recipients will appear here.'
                  : 'Try a different name, email, phone or blood type.'}
              </p>
              {search && (
                <button type="button" onClick={() => setSearch('')}>Clear search</button>
              )}
            </div>
          ) : (
            <div className="donor-table-wrapper">
              <table className="donor-management-table">
                <thead>
                  <tr>
                    <th>Recipient</th>
                    <th>Contact</th>
                    <th>Blood Group</th>
                    <th>Location</th>
                    <th>Profile</th>
                    <th aria-label="Actions">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredRecipients.map((recipient) => {
                    const name = getRecipientName(recipient);
                    const location =
                      recipient.address ||
                      recipient.location ||
                      recipient.city ||
                      'Not provided';
                    const profile =
                      recipient.gender
                        ? `${recipient.age ? `${recipient.age} years` : 'Age not provided'} · ${recipient.gender}`
                        : 'Recipient profile';

                    return (
                      <tr key={recipient._id}>
                        <td>
                          <div className="donor-person">
                            <div className="donor-avatar">{getInitials(recipient)}</div>
                            <div>
                              <strong>{name}</strong>
                              <span>Recipient account</span>
                            </div>
                          </div>
                        </td>
                        <td>
                          <div className="donor-contact">
                            <strong>{recipient.email || 'N/A'}</strong>
                            <span>{recipient.phone || recipient.phoneNumber || 'No phone'}</span>
                          </div>
                        </td>
                        <td>
                          <span className="donor-blood-group">
                            {recipient.bloodGroup || 'N/A'}
                          </span>
                        </td>
                        <td>
                          <span className="donor-location" title={location}>
                            <span aria-hidden="true">⌖</span>
                            {location}
                          </span>
                        </td>
                        <td>
                          <span className="donor-status available">
                            <i />
                            {profile}
                          </span>
                        </td>
                        <td>
                          <button
                            type="button"
                            className="donor-delete-btn"
                            onClick={() => handleDelete(recipient._id)}
                            title={`Delete ${name}`}
                          >
                            <span aria-hidden="true">⌫</span>
                            Delete
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </main>
    </div>
  );
}

export default ManageRecipients;
