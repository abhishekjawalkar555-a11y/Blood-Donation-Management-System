
import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import API from '../../app/api';

function ManageDonors() {
  const navigate = useNavigate();

  const [donors, setDonors] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchDonors = useCallback(async () => {
    try {
      setLoading(true);
      setError('');

      const token = sessionStorage.getItem('authToken');

      const response = await API.get('/donors', {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = response.data.data;
      setDonors(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error('Error fetching donors:', err);
      setError(
        err.response?.data?.message || 'Unable to load donors.'
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDonors();
  }, [fetchDonors]);

  const handleDelete = async (donorId) => {
    const confirmDelete = window.confirm(
      'Are you sure you want to delete this donor?'
    );

    if (!confirmDelete) return;

    try {
      const token = sessionStorage.getItem('authToken');

      await API.delete(`/donors/${donorId}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      setDonors((previousDonors) =>
        previousDonors.filter((donor) => donor._id !== donorId)
      );
    } catch (err) {
      console.error('Error deleting donor:', err);
      alert(
        err.response?.data?.message || 'Unable to delete donor.'
      );
    }
  };

  const filteredDonors = donors.filter((donor) => {
    const searchText = search.toLowerCase();

    const name = donor.name || donor.fullName || '';
    const email = donor.email || '';
    const bloodGroup = donor.bloodGroup || '';
    const phone = donor.phone || donor.phoneNumber || '';
    const location = donor.address || donor.location || donor.city || '';

    return (
      name.toLowerCase().includes(searchText) ||
      email.toLowerCase().includes(searchText) ||
      bloodGroup.toLowerCase().includes(searchText) ||
      phone.toLowerCase().includes(searchText) ||
      location.toLowerCase().includes(searchText)
    );
  });

  const availableDonors = donors.filter((donor) => donor.availability !== false).length;
  const uniqueBloodGroups = new Set(
    donors.map((donor) => donor.bloodGroup).filter(Boolean)
  ).size;

  const getDonorName = (donor) =>
    donor.name ||
    donor.fullName ||
    `${donor.firstName || ''} ${donor.lastName || ''}`.trim() ||
    'N/A';

  const getInitials = (donor) => {
    const name = getDonorName(donor);
    if (name === 'N/A') return '?';

    return name
      .split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0])
      .join('')
      .toUpperCase();
  };

  const handleNavigation = (path) => {
    navigate(path);
  };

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
              className={item.path === '/admin/donors' ? 'active' : ''}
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
            <span className="donor-page-eyebrow">DONOR DIRECTORY</span>
            <h1>Manage Donors</h1>
            <p>View, search and manage registered blood donors.</p>
          </div>

          <div className="donor-header-actions">
            <button
              type="button"
              className="donor-refresh-btn"
              onClick={fetchDonors}
              disabled={loading}
              aria-label="Refresh donors"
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

        <section className="donor-overview" aria-label="Donor overview">
          <article className="donor-stat-card donor-stat-primary">
            <div className="donor-stat-icon">👥</div>
            <div>
              <span>Total Donors</span>
              <strong>{loading ? '—' : donors.length}</strong>
            </div>
          </article>
          <article className="donor-stat-card">
            <div className="donor-stat-icon">✓</div>
            <div>
              <span>Available</span>
              <strong>{loading ? '—' : availableDonors}</strong>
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
              <h2>Registered Donors</h2>
              <p>
                {loading
                  ? 'Loading donor records'
                  : `${filteredDonors.length} of ${donors.length} donor${donors.length === 1 ? '' : 's'} shown`}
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
            <div className="donor-loading-state" aria-label="Loading donors">
              {[1, 2, 3, 4].map((item) => (
                <div className="donor-loading-row" key={item}>
                  <span />
                  <span />
                  <span />
                  <span />
                </div>
              ))}
            </div>
          ) : error ? (
            <div className="donor-empty-message donor-error-message">
              <span>!</span>
              <strong>Could not load donors</strong>
              <p>{error}</p>
              <button type="button" onClick={fetchDonors}>Try again</button>
            </div>
          ) : filteredDonors.length === 0 ? (
            <div className="donor-empty-message">
              <span>⌕</span>
              <strong>{donors.length === 0 ? 'No donors yet' : 'No matching donors'}</strong>
              <p>
                {donors.length === 0
                  ? 'Newly registered donors will appear here.'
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
                    <th>Donor</th>
                    <th>Contact</th>
                    <th>Blood Group</th>
                    <th>Location</th>
                    <th>Status</th>
                    <th aria-label="Actions">Action</th>
                  </tr>
                </thead>

                <tbody>
                  {filteredDonors.map((donor) => {
                    const name = getDonorName(donor);
                    const location =
                      donor.address || donor.location || donor.city || 'Not provided';
                    const available = donor.availability !== false;

                    return (
                      <tr key={donor._id}>
                        <td>
                          <div className="donor-person">
                            <div className="donor-avatar">{getInitials(donor)}</div>
                            <div>
                              <strong>{name}</strong>
                              <span>{donor.age ? `${donor.age} years` : 'Donor profile'}</span>
                            </div>
                          </div>
                        </td>
                        <td>
                          <div className="donor-contact">
                            <strong>{donor.email || 'N/A'}</strong>
                            <span>{donor.phone || donor.phoneNumber || 'No phone'}</span>
                          </div>
                        </td>
                        <td>
                          <span className="donor-blood-group">
                            {donor.bloodGroup || 'N/A'}
                          </span>
                        </td>
                        <td>
                          <span className="donor-location" title={location}>
                            <span aria-hidden="true">⌖</span>
                            {location}
                          </span>
                        </td>
                        <td>
                          <span className={`donor-status ${available ? 'available' : 'unavailable'}`}>
                            <i />
                            {available ? 'Available' : 'Unavailable'}
                          </span>
                        </td>
                        <td>
                          <button
                            type="button"
                            className="donor-delete-btn"
                            onClick={() => handleDelete(donor._id)}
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

export default ManageDonors;
