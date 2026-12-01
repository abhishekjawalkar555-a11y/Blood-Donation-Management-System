
import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import API from '../../app/api';

function ManageBloodStock() {
  const navigate = useNavigate();

  const [bloodStocks, setBloodStocks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [selectedBloodGroup, setSelectedBloodGroup] = useState('');
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');

  const bloodGroups = [
    'A+', 'A-', 'B+', 'B-',
    'AB+', 'AB-', 'O+', 'O-',
  ];

  const getHeaders = () => ({
    headers: {
      Authorization: `Bearer ${sessionStorage.getItem('authToken')}`,
    },
  });

  const fetchBloodStock = useCallback(async () => {
    try {
      setLoading(true);
      setError('');

      const response = await API.get('/blood-stock', getHeaders());

      const data = response.data.data;
      setBloodStocks(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Failed to load blood stock.'
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchBloodStock();
  }, [fetchBloodStock]);

  const totalUnits = bloodStocks.reduce(
    (total, stock) => total + stock.availableUnits,
    0
  );

  const availableGroups = bloodStocks.filter(
    (stock) => stock.availableUnits > 0
  ).length;

  const emptyGroups = bloodStocks.filter(
    (stock) => stock.availableUnits === 0
  ).length;

  const filteredStocks = bloodStocks.filter((stock) =>
    stock.bloodGroup.toLowerCase().includes(search.toLowerCase())
  );

  const handleCreateStock = async (event) => {
    event.preventDefault();

    if (!selectedBloodGroup) {
      setFormError('Please select a blood group.');
      return;
    }

    try {
      setSaving(true);
      setFormError('');

      await API.post(
        '/blood-stock',
        { bloodGroup: selectedBloodGroup },
        getHeaders()
      );

      setShowForm(false);
      setSelectedBloodGroup('');

      await fetchBloodStock();
    } catch (err) {
      setFormError(
        err.response?.data?.message ||
        'Failed to create blood stock record.'
      );
    } finally {
      setSaving(false);
    }
  };

  const existingGroups = bloodStocks.map(
    (stock) => stock.bloodGroup
  );

  const missingGroups = bloodGroups.filter(
    (group) => !existingGroups.includes(group)
  );

  const handleLogout = () => {
    sessionStorage.removeItem('authToken');
    sessionStorage.removeItem('authUser');
    navigate('/login');
  };

  return (
    <div className="admin-dashboard blood-stock-page">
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
          <a href="/admin/dashboard" onClick={(e) => {
            e.preventDefault();
            navigate('/admin/dashboard');
          }}>
            <span className="admin-nav-icon">▦</span>
            <span>Dashboard</span>
          </a>

          <a href="/admin/donors" onClick={(e) => {
            e.preventDefault();
            navigate('/admin/donors');
          }}>
            <span className="admin-nav-icon">👥</span>
            <span>Manage Donors</span>
          </a>

          <a href="/admin/recipients" onClick={(e) => {
            e.preventDefault();
            navigate('/admin/recipients');
          }}>
            <span className="admin-nav-icon">🧑‍🤝‍🧑</span>
            <span>Manage Recipients</span>
          </a>

          <a href="/admin/blood-requests" onClick={(e) => {
            e.preventDefault();
            navigate('/admin/blood-requests');
          }}>
            <span className="admin-nav-icon">📋</span>
            <span>Blood Requests</span>
          </a>

          <a href="/admin/blood-banks" onClick={(e) => {
            e.preventDefault();
            navigate('/admin/blood-banks');
          }}>
            <span className="admin-nav-icon">🏥</span>
            <span>Blood Banks</span>
          </a>

          <a
            href="/admin/blood-stock"
            className="active"
            onClick={(e) => e.preventDefault()}
          >
            <span className="admin-nav-icon">🩸</span>
            <span>Blood Stock</span>
          </a>

          <a href="/admin/donations" onClick={(e) => {
            e.preventDefault();
            navigate('/admin/donations');
          }}>
            <span className="admin-nav-icon">❤️</span>
            <span>Donations</span>
          </a>
        </nav>

        <div className="admin-sidebar-footer">
          <div className="admin-sidebar-message">
            <span>♥</span>
            <p>
              <strong>Save Lives Together</strong>
              <small>Every drop makes a difference.</small>
            </p>
          </div>

          <button
            className="admin-logout-btn"
            onClick={handleLogout}
          >
            <span>↪</span>
            Logout
          </button>
        </div>
      </aside>

      <main className="admin-main">
        <header className="admin-header">
          <div>
            <h1>Blood Stock Management</h1>
            <p>Monitor available blood units across all blood groups.</p>
          </div>

          <div className="admin-header-profile">
            <div className="admin-avatar">A</div>
            <div>
              <strong>Administrator</strong>
              <span>Admin</span>
            </div>
          </div>
        </header>

        <section className="blood-stock-welcome">
          <div>
            <span className="blood-stock-eyebrow">
              INVENTORY OVERVIEW
            </span>
            <h2>Blood Stock Overview</h2>
            <p>
              Monitor blood availability and keep track of stock
              updated through completed donations.
            </p>
          </div>
          <span className="blood-stock-welcome-icon">🩸</span>
        </section>

        <section className="blood-stock-stats">
          <div className="donor-stat-card">
            <div className="donor-stat-icon">🩸</div>
            <div>
              <p>Total Available Units</p>
              <h2>{totalUnits}</h2>
            </div>
          </div>

          <div className="donor-stat-card">
            <div className="donor-stat-icon">✅</div>
            <div>
              <p>Groups With Stock</p>
              <h2>{availableGroups}</h2>
            </div>
          </div>

          <div className="donor-stat-card">
            <div className="donor-stat-icon">⚠️</div>
            <div>
              <p>Groups With Zero Stock</p>
              <h2>{emptyGroups}</h2>
            </div>
          </div>

          <div className="donor-stat-card">
            <div className="donor-stat-icon">🏷️</div>
            <div>
              <p>Registered Blood Groups</p>
              <h2>{bloodStocks.length}/8</h2>
            </div>
          </div>
        </section>

        <section className="blood-stock-directory">
          <div className="blood-stock-toolbar">
            <div>
              <span className="blood-stock-eyebrow">
                INVENTORY DIRECTORY
              </span>
              <h2>Blood Group Availability</h2>
              <p>Current available units for each registered group.</p>
            </div>

            <div className="blood-stock-toolbar-actions">
              <button
                className="blood-stock-refresh-btn"
                onClick={fetchBloodStock}
                disabled={loading}
              >
                ↻ Refresh
              </button>

              <button
                className="blood-stock-add-btn"
                onClick={() => {
                  setFormError('');
                  setShowForm(true);
                }}
                disabled={missingGroups.length === 0}
              >
                + Add Blood Group
              </button>
            </div>
          </div>

          <div className="donor-search-box blood-stock-search">
            <span>⌕</span>
            <input
              type="text"
              className="donor-search-input"
              placeholder="Search blood group..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          {error && (
            <div className="donor-error-message">
              {error}
              <button onClick={fetchBloodStock}>
                Retry
              </button>
            </div>
          )}

          {loading ? (
            <div className="donor-loading-state">
              Loading blood stock...
            </div>
          ) : !error && filteredStocks.length === 0 ? (
            <div className="donor-empty-message">
              {bloodStocks.length === 0
                ? 'No blood stock records found. Add a blood group to get started.'
                : 'No blood group matches your search.'}
            </div>
          ) : (
            <div className="blood-stock-grid">
              {filteredStocks.map((stock) => (
                <div
                  className="blood-stock-card"
                  key={stock._id}
                >
                  <div className="blood-stock-card-top">
                    <span className="blood-stock-drop">🩸</span>
                    <span
                      className={
                        stock.availableUnits > 0
                          ? 'blood-stock-status in-stock'
                          : 'blood-stock-status out-of-stock'
                      }
                    >
                      {stock.availableUnits > 0
                        ? 'Available'
                        : 'Out of Stock'}
                    </span>
                  </div>

                  <h3>{stock.bloodGroup}</h3>

                  <div className="blood-stock-units">
                    <strong>{stock.availableUnits}</strong>
                    <span>units available</span>
                  </div>

                  <div className="blood-stock-card-footer">
                    Last updated:{' '}
                    {stock.lastUpdatedDate
                      ? new Date(stock.lastUpdatedDate).toLocaleDateString()
                      : 'Not available'}
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {showForm && (
          <div className="blood-stock-modal-overlay">
            <div className="blood-stock-modal">
              <div className="blood-stock-modal-header">
                <div>
                  <span className="blood-stock-eyebrow">
                    INVENTORY SETUP
                  </span>
                  <h2>Add Blood Group</h2>
                </div>

                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                >
                  ×
                </button>
              </div>

              <form onSubmit={handleCreateStock}>
                <p>
                  A new blood group record will be created with
                  0 available units. Units are added automatically
                  when donations are completed.
                </p>

                <label htmlFor="bloodGroup">
                  Select Blood Group
                </label>

                <select
                  id="bloodGroup"
                  value={selectedBloodGroup}
                  onChange={(e) =>
                    setSelectedBloodGroup(e.target.value)
                  }
                  required
                >
                  <option value="">Choose blood group</option>
                  {missingGroups.map((group) => (
                    <option key={group} value={group}>
                      {group}
                    </option>
                  ))}
                </select>

                {formError && (
                  <div className="donor-error-message">
                    {formError}
                  </div>
                )}

                <div className="blood-stock-form-actions">
                  <button
                    type="button"
                    onClick={() => setShowForm(false)}
                    disabled={saving}
                  >
                    Cancel
                  </button>

                  <button type="submit" disabled={saving}>
                    {saving ? 'Creating...' : 'Create Record'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

export default ManageBloodStock;
