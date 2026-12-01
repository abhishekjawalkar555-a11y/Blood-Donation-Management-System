
import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import API from '../../app/api';

function ManageBloodBanks() {
  const navigate = useNavigate();

  const [bloodBanks, setBloodBanks] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editingBank, setEditingBank] = useState(null);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');

  const initialForm = {
    bankName: '',
    email: '',
    phone: '',
    address: '',
    city: '',
    state: '',
    pincode: '',
    licenceNumber: '',
    isActive: true,
  };

  const [formData, setFormData] = useState(initialForm);

  const getHeaders = () => ({
    headers: {
      Authorization: `Bearer ${sessionStorage.getItem('authToken')}`,
    },
  });

  const fetchBloodBanks = useCallback(async () => {
    try {
      setLoading(true);
      setError('');

      const response = await API.get('/blood-banks', getHeaders());

      setBloodBanks(
        Array.isArray(response.data.data) ? response.data.data : []
      );
    } catch (err) {
      console.error('Error fetching blood banks:', err);
      setError(
        err.response?.data?.message || 'Unable to load blood banks.'
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchBloodBanks();
  }, [fetchBloodBanks]);

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;

    setFormData((previous) => ({
      ...previous,
      [name]: type === 'checkbox' ? checked : value,
    }));
  };

  const openAddForm = () => {
    setEditingBank(null);
    setFormData(initialForm);
    setFormError('');
    setShowForm(true);
  };

  const openEditForm = (bank) => {
    setEditingBank(bank);
    setFormData({
      bankName: bank.bankName || '',
      email: bank.email || '',
      phone: bank.phone || '',
      address: bank.address || '',
      city: bank.city || '',
      state: bank.state || '',
      pincode: bank.pincode || '',
      licenceNumber: bank.licenceNumber || '',
      isActive: bank.isActive !== false,
    });
    setFormError('');
    setShowForm(true);
  };

  const closeForm = () => {
    setShowForm(false);
    setEditingBank(null);
    setFormData(initialForm);
    setFormError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError('');

    try {
      setSaving(true);

      if (editingBank) {
        const response = await API.put(
          `/blood-banks/${editingBank._id}`,
          formData,
          getHeaders()
        );

        setBloodBanks((previous) =>
          previous.map((bank) =>
            bank._id === editingBank._id ? response.data.data : bank
          )
        );
      } else {
        const response = await API.post(
          '/blood-banks',
          formData,
          getHeaders()
        );

        setBloodBanks((previous) => [
          response.data.data,
          ...previous,
        ]);
      }

      closeForm();
    } catch (err) {
      console.error('Error saving blood bank:', err);
      setFormError(
        err.response?.data?.message || 'Unable to save blood bank.'
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (bankId) => {
    const confirmDelete = window.confirm(
      'Are you sure you want to delete this blood bank?'
    );

    if (!confirmDelete) return;

    try {
      await API.delete(`/blood-banks/${bankId}`, getHeaders());

      setBloodBanks((previous) =>
        previous.filter((bank) => bank._id !== bankId)
      );
    } catch (err) {
      console.error('Error deleting blood bank:', err);
      alert(
        err.response?.data?.message || 'Unable to delete blood bank.'
      );
    }
  };

  const filteredBanks = bloodBanks.filter((bank) => {
    const searchText = search.toLowerCase();

    return (
      (bank.bankName || '').toLowerCase().includes(searchText) ||
      (bank.email || '').toLowerCase().includes(searchText) ||
      (bank.phone || '').toLowerCase().includes(searchText) ||
      (bank.city || '').toLowerCase().includes(searchText) ||
      (bank.state || '').toLowerCase().includes(searchText) ||
      (bank.licenceNumber || '').toLowerCase().includes(searchText)
    );
  });

  const activeBanks = bloodBanks.filter(
    (bank) => bank.isActive !== false
  ).length;

  const inactiveBanks = bloodBanks.length - activeBanks;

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
    <div className="admin-dashboard blood-bank-page">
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
              className={
                item.path === '/admin/blood-banks' ? 'active' : ''
              }
              onClick={(event) => {
                event.preventDefault();
                navigate(item.path);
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
            <span className="donor-page-eyebrow">BLOOD BANK DIRECTORY</span>
            <h1>Manage Blood Banks</h1>
            <p>View, add and manage registered blood banks.</p>
          </div>

          <div className="donor-header-actions">
            <button
              type="button"
              className="donor-refresh-btn"
              onClick={fetchBloodBanks}
              disabled={loading}
            >
              ↻ Refresh
            </button>

            <button
              type="button"
              className="blood-bank-add-btn"
              onClick={openAddForm}
            >
              + Add Blood Bank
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

        <section className="donor-overview blood-bank-overview">
          <article className="donor-stat-card donor-stat-primary">
            <div className="donor-stat-icon">🏥</div>
            <div>
              <span>Total Blood Banks</span>
              <strong>{loading ? '—' : bloodBanks.length}</strong>
            </div>
          </article>

          <article className="donor-stat-card">
            <div className="donor-stat-icon">✓</div>
            <div>
              <span>Active Banks</span>
              <strong>{loading ? '—' : activeBanks}</strong>
            </div>
          </article>

          <article className="donor-stat-card">
            <div className="donor-stat-icon">○</div>
            <div>
              <span>Inactive Banks</span>
              <strong>{loading ? '—' : inactiveBanks}</strong>
            </div>
          </article>
        </section>

        <section className="admin-management-section donor-directory-panel">
          <div className="donor-directory-toolbar">
            <div className="admin-section-heading">
              <h2>Registered Blood Banks</h2>
              <p>
                {loading
                  ? 'Loading blood bank records'
                  : `${filteredBanks.length} of ${bloodBanks.length} blood bank${bloodBanks.length === 1 ? '' : 's'} shown`}
              </p>
            </div>

            <div className="donor-search-box">
              <span aria-hidden="true">⌕</span>
              <input
                type="text"
                className="donor-search-input"
                placeholder="Search bank, email, city..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />

              {search && (
                <button
                  type="button"
                  className="donor-search-clear"
                  onClick={() => setSearch('')}
                >
                  ×
                </button>
              )}
            </div>
          </div>

          {loading ? (
            <div className="donor-loading-state">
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
              <strong>Could not load blood banks</strong>
              <p>{error}</p>
              <button type="button" onClick={fetchBloodBanks}>
                Try again
              </button>
            </div>
          ) : filteredBanks.length === 0 ? (
            <div className="donor-empty-message">
              <span>🏥</span>
              <strong>
                {bloodBanks.length === 0
                  ? 'No blood banks yet'
                  : 'No matching blood banks'}
              </strong>
              <p>
                {bloodBanks.length === 0
                  ? 'Add a blood bank to get started.'
                  : 'Try a different bank name, email or city.'}
              </p>

              {bloodBanks.length === 0 ? (
                <button type="button" onClick={openAddForm}>
                  Add Blood Bank
                </button>
              ) : (
                search && (
                  <button type="button" onClick={() => setSearch('')}>
                    Clear search
                  </button>
                )
              )}
            </div>
          ) : (
            <div className="donor-table-wrapper">
              <table className="donor-management-table">
                <thead>
                  <tr>
                    <th>Blood Bank</th>
                    <th>Contact</th>
                    <th>Location</th>
                    <th>Licence Number</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>

                <tbody>
                  {filteredBanks.map((bank) => (
                    <tr key={bank._id}>
                      <td>
                        <div className="donor-person">
                          <div className="donor-avatar">🏥</div>
                          <div>
                            <strong>{bank.bankName}</strong>
                            <span>Blood Bank</span>
                          </div>
                        </div>
                      </td>

                      <td>
                        <div className="donor-contact">
                          <strong>{bank.email}</strong>
                          <span>{bank.phone}</span>
                        </div>
                      </td>

                      <td>
                        <div className="donor-contact">
                          <strong>{bank.city}, {bank.state}</strong>
                          <span>{bank.pincode}</span>
                        </div>
                      </td>

                      <td>{bank.licenceNumber}</td>

                      <td>
                        <span
                          className={`donor-status ${
                            bank.isActive !== false
                              ? 'available'
                              : 'unavailable'
                          }`}
                        >
                          <i />
                          {bank.isActive !== false ? 'Active' : 'Inactive'}
                        </span>
                      </td>

                      <td>
                        <div className="blood-bank-actions">
                          <button
                            type="button"
                            className="blood-bank-edit-btn"
                            onClick={() => openEditForm(bank)}
                          >
                            Edit
                          </button>

                          <button
                            type="button"
                            className="donor-delete-btn"
                            onClick={() => handleDelete(bank._id)}
                          >
                            Delete
                          </button>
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
        <div className="blood-bank-modal-overlay">
          <div className="blood-bank-modal">
            <div className="blood-bank-modal-header">
              <div>
                <span className="donor-page-eyebrow">BLOOD BANK DETAILS</span>
                <h2>{editingBank ? 'Edit Blood Bank' : 'Add Blood Bank'}</h2>
              </div>

              <button type="button" onClick={closeForm}>×</button>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="blood-bank-form-grid">
                <label>
                  Bank Name *
                  <input
                    name="bankName"
                    value={formData.bankName}
                    onChange={handleInputChange}
                    required
                    minLength="3"
                    maxLength="100"
                    placeholder="Enter bank name"
                  />
                </label>

                <label>
                  Email *
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleInputChange}
                    required
                    placeholder="Enter email"
                  />
                </label>

                <label>
                  Phone *
                  <input
                    type="tel"
                    name="phone"
                    value={formData.phone}
                    onChange={handleInputChange}
                    required
                    pattern="[6-9][0-9]{9}"
                    maxLength="10"
                    title="Enter a valid 10-digit Indian phone number"
                    placeholder="10-digit phone number"
                  />
                </label>

                <label>
                  Licence Number *
                  <input
                    name="licenceNumber"
                    value={formData.licenceNumber}
                    onChange={handleInputChange}
                    required
                    placeholder="Enter licence number"
                  />
                </label>

                <label className="blood-bank-full-width">
                  Address *
                  <textarea
                    name="address"
                    value={formData.address}
                    onChange={handleInputChange}
                    required
                    maxLength="300"
                    placeholder="Enter full address"
                    rows="3"
                  />
                </label>

                <label>
                  City *
                  <input
                    name="city"
                    value={formData.city}
                    onChange={handleInputChange}
                    required
                    placeholder="Enter city"
                  />
                </label>

                <label>
                  State *
                  <input
                    name="state"
                    value={formData.state}
                    onChange={handleInputChange}
                    required
                    placeholder="Enter state"
                  />
                </label>

                <label>
                  Pincode *
                  <input
                    name="pincode"
                    value={formData.pincode}
                    onChange={handleInputChange}
                    required
                    pattern="[1-9][0-9]{5}"
                    maxLength="6"
                    title="Enter a valid 6-digit pincode"
                    placeholder="6-digit pincode"
                  />
                </label>

                <label className="blood-bank-active-toggle">
                  <input
                    type="checkbox"
                    name="isActive"
                    checked={formData.isActive}
                    onChange={handleInputChange}
                  />
                  Blood bank is active
                </label>
              </div>

              {formError && (
                <p className="blood-bank-form-error">{formError}</p>
              )}

              <div className="blood-bank-form-actions">
                <button
                  type="button"
                  className="donor-back-btn"
                  onClick={closeForm}
                  disabled={saving}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="blood-bank-save-btn"
                  disabled={saving}
                >
                  {saving
                    ? 'Saving...'
                    : editingBank
                      ? 'Update Blood Bank'
                      : 'Add Blood Bank'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default ManageBloodBanks;
