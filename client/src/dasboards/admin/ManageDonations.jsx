
import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import API from '../../app/api';

function ManageDonations() {
  const navigate = useNavigate();

  const [donations, setDonations] = useState([]);
  const [donors, setDonors] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [updatingId, setUpdatingId] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');
  const [formData, setFormData] = useState({
    donorId: '',
    donationDate: new Date().toISOString().slice(0, 10),
    donatedUnits: 1,
    notes: '',
  });

  const getHeaders = () => ({
    Authorization: `Bearer ${sessionStorage.getItem('authToken')}`,
  });

  const fetchDonations = useCallback(async () => {
    try {
      setLoading(true);
      setError('');

      const response = await API.get('/donations', {
        headers: getHeaders(),
      });

      setDonations(Array.isArray(response.data.data) ? response.data.data : []);
    } catch (err) {
      setError(
        err.response?.data?.message || 'Unable to load donations.'
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const loadDonations = Promise.resolve().then(fetchDonations);
    return () => {
      void loadDonations;
    };
  }, [fetchDonations]);

  useEffect(() => {
    const loadDonors = async () => {
      try {
        const response = await API.get('/donors', {
          headers: getHeaders(),
        });
        setDonors(Array.isArray(response.data.data) ? response.data.data : []);
      } catch (err) {
        setFormError(
          err.response?.data?.message || 'Unable to load donors.'
        );
      }
    };

    Promise.resolve().then(loadDonors);
  }, []);

  const openAddForm = () => {
    setFormData({
      donorId: '',
      donationDate: new Date().toISOString().slice(0, 10),
      donatedUnits: 1,
      notes: '',
    });
    setFormError('');
    setShowForm(true);
  };

  const closeForm = () => {
    if (saving) return;
    setShowForm(false);
    setFormError('');
  };

  const handleFormChange = (event) => {
    const { name, value } = event.target;
    setFormData((previous) => ({
      ...previous,
      [name]: name === 'donatedUnits' ? Number(value) : value,
    }));
  };

  const handleCreateDonation = async (event) => {
    event.preventDefault();
    setFormError('');

    if (!formData.donorId) {
      setFormError('Please select a donor.');
      return;
    }

    if (!Number.isInteger(formData.donatedUnits) || formData.donatedUnits < 1) {
      setFormError('Donated units must be a whole number greater than zero.');
      return;
    }

    try {
      setSaving(true);
      await API.post('/donations', formData, {
        headers: getHeaders(),
      });
      setShowForm(false);
      await fetchDonations();
    } catch (err) {
      setFormError(
        err.response?.data?.message || 'Unable to record donation.'
      );
    } finally {
      setSaving(false);
    }
  };

  const handleStatusUpdate = async (id, status) => {
    const confirmed = window.confirm(
      `Are you sure you want to mark this donation as ${status}?`
    );

    if (!confirmed) return;

    try {
      setUpdatingId(id);
      setError('');

      await API.patch(
        `/donations/${id}/status`,
        { status },
        { headers: getHeaders() }
      );

      await fetchDonations();
    } catch (err) {
      setError(
        err.response?.data?.message || 'Unable to update donation status.'
      );
    } finally {
      setUpdatingId(null);
    }
  };

  const getStatusClass = (status) => {
    const normalizedStatus = status?.toLowerCase();
    if (normalizedStatus === 'completed') return 'donation-status-completed';
    if (normalizedStatus === 'rejected') return 'donation-status-rejected';
    return 'donation-status-pending';
  };

  const filteredDonations = donations.filter((donation) => {
    const donorName =
      donation.donorId?.name?.toLowerCase() || '';

    const donorEmail =
      donation.donorId?.email?.toLowerCase() || '';

    const bloodGroup =
      donation.bloodGroup?.toLowerCase() || '';

    const status =
      donation.status?.toLowerCase() || '';

    const query = search.toLowerCase();

    return (
      donorName.includes(query) ||
      donorEmail.includes(query) ||
      bloodGroup.includes(query) ||
      status.includes(query)
    );
  });

  const pendingCount = donations.filter(
    (donation) => donation.status?.toLowerCase() === 'pending'
  ).length;

  const completedCount = donations.filter(
    (donation) => donation.status?.toLowerCase() === 'completed'
  ).length;

  const rejectedCount = donations.filter(
    (donation) => donation.status?.toLowerCase() === 'rejected'
  ).length;

  const formatDate = (date) => {
    if (!date) return '—';

    return new Date(date).toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
  };

  return (
    <div className="admin-dashboard">
      <aside className="admin-sidebar">
        <div className="admin-brand">
          <span className="admin-brand-icon">🩸</span>
          <h2>BloodCare</h2>
        </div>

        <p className="admin-nav-heading">MAIN MENU</p>

        <nav className="admin-navigation">
          <button
            className="admin-nav-item"
            onClick={() => navigate('/admin/dashboard')}
          >
            <span className="admin-nav-icon">▦</span>
            Dashboard
          </button>

          <button
            className="admin-nav-item"
            onClick={() => navigate('/admin/donors')}
          >
            <span className="admin-nav-icon">👥</span>
            Manage Donors
          </button>

          <button
            className="admin-nav-item"
            onClick={() => navigate('/admin/recipients')}
          >
            <span className="admin-nav-icon">🧑‍🤝‍🧑</span>
            Manage Recipients
          </button>

          <button
            className="admin-nav-item"
            onClick={() => navigate('/admin/blood-requests')}
          >
            <span className="admin-nav-icon">📋</span>
            Blood Requests
          </button>

          <button
            className="admin-nav-item"
            onClick={() => navigate('/admin/blood-banks')}
          >
            <span className="admin-nav-icon">🏥</span>
            Blood Banks
          </button>

          <button
            className="admin-nav-item"
            onClick={() => navigate('/admin/blood-stock')}
          >
            <span className="admin-nav-icon">🩸</span>
            Blood Stock
          </button>

          <button className="admin-nav-item active">
            <span className="admin-nav-icon">❤️</span>
            Donations
          </button>
        </nav>

        <div className="admin-sidebar-footer">
          <p className="admin-sidebar-message">
            Saving lives, one donation at a time.
          </p>

          <button
            className="admin-logout-btn"
            onClick={() => {
              sessionStorage.clear();
              navigate('/login');
            }}
          >
            Logout
          </button>
        </div>
      </aside>

      <main className="admin-main donation-management-main">
        <header className="admin-header">
          <div>
            <h1>Donation Management</h1>
            <p>View and manage all donor donations.</p>
          </div>

          <button
            className="admin-back-btn"
            onClick={() => navigate('/admin/dashboard')}
          >
            ← Back to Dashboard
          </button>
        </header>

        <section className="donation-welcome">
          <div>
            <span className="donation-eyebrow">
              DONATION OVERVIEW
            </span>
            <h2>Manage Donations</h2>
            <p>
              Monitor donation records and update their status.
            </p>
          </div>

          <div className="donation-welcome-icon">❤️</div>
        </section>

        <section className="donation-stats">
          <div className="donor-stat-card">
            <div className="donor-stat-info">
              <p>Total Donations</p>
              <h3>{donations.length}</h3>
            </div>
            <div className="donor-stat-icon">❤️</div>
          </div>

          <div className="donor-stat-card">
            <div className="donor-stat-info">
              <p>Pending</p>
              <h3>{pendingCount}</h3>
            </div>
            <div className="donor-stat-icon">⏳</div>
          </div>

          <div className="donor-stat-card">
            <div className="donor-stat-info">
              <p>Completed</p>
              <h3>{completedCount}</h3>
            </div>
            <div className="donor-stat-icon">✅</div>
          </div>

          <div className="donor-stat-card">
            <div className="donor-stat-info">
              <p>Rejected</p>
              <h3>{rejectedCount}</h3>
            </div>
            <div className="donor-stat-icon">❌</div>
          </div>
        </section>

        <section className="donation-directory">
          <div className="donation-toolbar">
            <div>
              <h2>Donation Records</h2>
              <p>All registered donation activities</p>
            </div>

            <div className="donation-toolbar-actions">
              <input
                type="text"
                placeholder="Search donor, blood group or status..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="donation-search"
              />

              <button
                type="button"
                className="donation-add-btn"
                onClick={openAddForm}
              >
                + Record Donation
              </button>

              <button
                className="donor-refresh-btn"
                onClick={fetchDonations}
                disabled={loading}
              >
                ↻ Refresh
              </button>
            </div>
          </div>

          {error && (
            <p className="donor-error-message">{error}</p>
          )}

          {loading ? (
            <div className="donor-loading-state">
              Loading donations...
            </div>
          ) : filteredDonations.length === 0 ? (
            <div className="donor-empty-message">
              {donations.length === 0
                ? 'No donations have been recorded yet.'
                : 'No donations match your search.'}
            </div>
          ) : (
            <div className="donor-table-wrapper">
              <table className="donor-management-table">
                <thead>
                  <tr>
                    <th>Donor</th>
                    <th>Contact</th>
                    <th>Blood Group</th>
                    <th>Units</th>
                    <th>Donation Date</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>

                <tbody>
                  {filteredDonations.map((donation) => (
                    <tr key={donation._id}>
                      <td>
                        <div className="donor-person">
                          <div className="donor-avatar">
                            {donation.donorId?.name
                              ?.charAt(0)
                              ?.toUpperCase() || '?'}
                          </div>

                          <div>
                            <strong>
                              {donation.donorId?.name || 'Unknown donor'}
                            </strong>
                          </div>
                        </div>
                      </td>

                      <td>
                        <div className="donor-contact">
                          <span>{donation.donorId?.email || '—'}</span>
                          <span>{donation.donorId?.phone || '—'}</span>
                        </div>
                      </td>

                      <td>
                        <span className="donor-blood-group">
                          {donation.bloodGroup}
                        </span>
                      </td>

                      <td>{donation.donatedUnits}</td>

                      <td>{formatDate(donation.donationDate)}</td>

                      <td>
                        <span
                          className={`donation-status ${getStatusClass(
                            donation.status
                          )}`}
                        >
                          {donation.status}
                        </span>
                      </td>

                      <td>
                        <div className="donation-actions">
                          {donation.status?.toLowerCase() === 'pending' && (
                            <>
                              <button
                                className="donation-complete-btn"
                                disabled={updatingId === donation._id}
                                onClick={() =>
                                  handleStatusUpdate(
                                    donation._id,
                                    'Completed'
                                  )
                                }
                              >
                                Complete
                              </button>

                              <button
                                className="donation-reject-btn"
                                disabled={updatingId === donation._id}
                                onClick={() =>
                                  handleStatusUpdate(
                                    donation._id,
                                    'Rejected'
                                  )
                                }
                              >
                                Reject
                              </button>
                            </>
                          )}

                          {donation.status?.toLowerCase() === 'completed' && (
                            <span className="donation-final-label">
                              Stock Updated
                            </span>
                          )}

                          {donation.status?.toLowerCase() === 'rejected' && (
                            <span className="donation-final-label">
                              Rejected
                            </span>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </main>

      {showForm && (
        <div className="donation-modal-overlay" role="presentation">
          <div
            className="donation-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="record-donation-title"
          >
            <div className="donation-modal-header">
              <div>
                <span className="donation-eyebrow">NEW RECORD</span>
                <h2 id="record-donation-title">Record Donation</h2>
              </div>
              <button
                type="button"
                onClick={closeForm}
                aria-label="Close"
                disabled={saving}
              >
                ×
              </button>
            </div>

            <form className="donation-form" onSubmit={handleCreateDonation}>
              <label htmlFor="donation-donor">Donor</label>
              <select
                id="donation-donor"
                name="donorId"
                value={formData.donorId}
                onChange={handleFormChange}
                required
              >
                <option value="">Choose a donor</option>
                {donors.map((donor) => (
                  <option key={donor._id} value={donor._id}>
                    {donor.name || donor.fullName || 'Unknown donor'}
                    {donor.bloodGroup ? ` — ${donor.bloodGroup}` : ''}
                  </option>
                ))}
              </select>

              <label htmlFor="donation-date">Donation Date</label>
              <input
                id="donation-date"
                type="date"
                name="donationDate"
                value={formData.donationDate}
                max={new Date().toISOString().slice(0, 10)}
                onChange={handleFormChange}
                required
              />

              <label htmlFor="donation-units">Donated Units</label>
              <input
                id="donation-units"
                type="number"
                name="donatedUnits"
                value={formData.donatedUnits}
                min="1"
                step="1"
                onChange={handleFormChange}
                required
              />

              <label htmlFor="donation-notes">Notes (optional)</label>
              <textarea
                id="donation-notes"
                name="notes"
                value={formData.notes}
                maxLength="1000"
                onChange={handleFormChange}
                placeholder="Add any relevant notes"
              />

              {formError && (
                <div className="donor-error-message">{formError}</div>
              )}

              <div className="donation-form-actions">
                <button
                  type="button"
                  className="donation-cancel-btn"
                  onClick={closeForm}
                  disabled={saving}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="donation-save-btn"
                  disabled={saving}
                >
                  {saving ? 'Recording...' : 'Record Donation'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default ManageDonations;
