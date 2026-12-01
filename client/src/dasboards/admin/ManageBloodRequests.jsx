
import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import API from '../../app/api';

function ManageBloodRequests() {
  const navigate = useNavigate();

  const [requests, setRequests] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const getConfig = () => ({
    headers: {
      Authorization: `Bearer ${sessionStorage.getItem('authToken')}`,
    },
  });

  const fetchRequests = useCallback(async () => {
    try {
      setLoading(true);
      setError('');

      const response = await API.get('/blood-requests', getConfig());

      const data = response.data.data;
      setRequests(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error('Error fetching blood requests:', err);
      setError(
        err.response?.data?.message ||
        'Unable to load blood requests.'
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchRequests();
  }, [fetchRequests]);

  const handleStatusChange = async (requestId, status) => {
    try {
      await API.put(
        `/blood-requests/${requestId}`,
        { status },
        getConfig()
      );

      setRequests((previousRequests) =>
        previousRequests.map((request) =>
          request._id === requestId
            ? { ...request, status }
            : request
        )
      );
    } catch (err) {
      console.error('Error updating request:', err);
      alert(
        err.response?.data?.message ||
        'Unable to update request status.'
      );
    }
  };

  const handleDelete = async (requestId) => {
    const confirmDelete = window.confirm(
      'Are you sure you want to delete this blood request?'
    );

    if (!confirmDelete) return;

    try {
      await API.delete(
        `/blood-requests/${requestId}`,
        getConfig()
      );

      setRequests((previousRequests) =>
        previousRequests.filter(
          (request) => request._id !== requestId
        )
      );
    } catch (err) {
      console.error('Error deleting request:', err);
      alert(
        err.response?.data?.message ||
        'Unable to delete blood request.'
      );
    }
  };

  const filteredRequests = requests.filter((request) => {
    const searchText = search.toLowerCase();

    const bloodGroup = request.bloodGroup || '';
    const status = request.status || '';
    const recipient = request.recipientId;

    const recipientName =
      typeof recipient === 'object' && recipient !== null
        ? recipient.name || recipient.fullName || recipient.email || ''
        : '';

    return (
      bloodGroup.toLowerCase().includes(searchText) ||
      status.toLowerCase().includes(searchText) ||
      recipientName.toLowerCase().includes(searchText)
    );
  });

  const pendingCount = requests.filter(
    (request) => (request.status || 'Pending').toLowerCase() === 'pending'
  ).length;

  const approvedCount = requests.filter(
    (request) => (request.status || '').toLowerCase() === 'approved'
  ).length;

  const rejectedCount = requests.filter(
    (request) => (request.status || '').toLowerCase() === 'rejected'
  ).length;

  const navigationItems = [
    { label: 'Dashboard', icon: '▦', path: '/admin/dashboard' },
    { label: 'Manage Donors', icon: '👥', path: '/admin/donors' },
    { label: 'Manage Recipients', icon: '🧑‍🤝‍🧑', path: '/admin/recipients' },
    { label: 'Blood Requests', icon: '📋', path: '/admin/blood-requests' },
    { label: 'Blood Banks', icon: '🏥', path: '/admin/blood-banks' },
    { label: 'Blood Stock', icon: '🩸', path: '/admin/blood-stock' },
    { label: 'Donations', icon: '❤️', path: '/admin/donations' },
  ];

  const handleLogout = () => {
    sessionStorage.removeItem('authToken');
    sessionStorage.removeItem('authUser');
    navigate('/login');
  };

  return (
    <div className="admin-dashboard request-admin-page">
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
              className={item.path === '/admin/blood-requests' ? 'active' : ''}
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
            <span className="donor-page-eyebrow">REQUEST MANAGEMENT</span>
            <h1>Manage Blood Requests</h1>
            <p>View and manage blood requests submitted by recipients.</p>
          </div>

          <div className="donor-header-actions">
            <button
              type="button"
              className="donor-refresh-btn"
              onClick={fetchRequests}
              disabled={loading}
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

        <section className="request-overview" aria-label="Blood request overview">
          <article className="donor-stat-card donor-stat-primary">
            <div className="donor-stat-icon">📋</div>
            <div>
              <span>Total Requests</span>
              <strong>{loading ? '—' : requests.length}</strong>
            </div>
          </article>

          <article className="donor-stat-card">
            <div className="donor-stat-icon">⏳</div>
            <div>
              <span>Pending</span>
              <strong>{loading ? '—' : pendingCount}</strong>
            </div>
          </article>

          <article className="donor-stat-card">
            <div className="donor-stat-icon">✓</div>
            <div>
              <span>Approved</span>
              <strong>{loading ? '—' : approvedCount}</strong>
            </div>
          </article>

          <article className="donor-stat-card">
            <div className="donor-stat-icon">×</div>
            <div>
              <span>Rejected</span>
              <strong>{loading ? '—' : rejectedCount}</strong>
            </div>
          </article>
        </section>

        <section className="donor-directory-panel" aria-label="Blood requests">
          <div className="donor-directory-toolbar">
            <div className="admin-section-heading">
              <h2>All Blood Requests</h2>
              <p>{filteredRequests.length} request(s) shown</p>
            </div>

            <div className="donor-search-box">
              <span aria-hidden="true">⌕</span>
              <input
                type="text"
                className="donor-search-input"
                placeholder="Search requests..."
                value={search}
                onChange={(event) => setSearch(event.target.value)}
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
            <div className="donor-loading-state">
              <p>Loading blood requests...</p>
            </div>
          ) : error ? (
            <div className="donor-empty-message donor-error-message">
              <strong>Unable to load requests</strong>
              <p>{error}</p>
            </div>
          ) : filteredRequests.length === 0 ? (
            <div className="donor-empty-message">
              <span>📋</span>
              <strong>
                {requests.length === 0
                  ? 'No blood requests yet'
                  : 'No matching requests'}
              </strong>
              <p>
                {requests.length === 0
                  ? 'Submitted blood requests will appear here.'
                  : 'Try a different search term.'}
              </p>
            </div>
          ) : (
            <div className="donor-table-wrapper">
              <table className="donor-management-table">
                <thead>
                  <tr>
                    <th>Recipient</th>
                    <th>Blood Group</th>
                    <th>Units</th>
                    <th>Request Date</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>

                <tbody>
                  {filteredRequests.map((request) => {
                    const recipient = request.recipientId;

                    const recipientName =
                      typeof recipient === 'object' && recipient !== null
                        ? recipient.name ||
                          recipient.fullName ||
                          recipient.email ||
                          'Recipient'
                        : 'Recipient';

                    const currentStatus = (
                      request.status || 'Pending'
                    ).toLowerCase();

                    return (
                      <tr key={request._id}>
                        <td>{recipientName}</td>

                        <td>
                          <span className="donor-blood-group">
                            {request.bloodGroup || 'N/A'}
                          </span>
                        </td>

                        <td>{request.requestedUnits ?? 'N/A'}</td>

                        <td>
                          {request.createdAt
                            ? new Date(request.createdAt).toLocaleDateString()
                            : 'N/A'}
                        </td>

                        <td>
                          <span
                            className={`request-status request-status-${currentStatus}`}
                          >
                            {request.status || 'Pending'}
                          </span>
                        </td>

                        <td>
                          <div className="request-action-buttons">
                            {currentStatus === 'pending' && (
                              <>
                                <button
                                  className="request-approve-btn"
                                  onClick={() =>
                                    handleStatusChange(request._id, 'Approved')
                                  }
                                >
                                  Approve
                                </button>

                                <button
                                  className="request-reject-btn"
                                  onClick={() =>
                                    handleStatusChange(request._id, 'Rejected')
                                  }
                                >
                                  Reject
                                </button>
                              </>
                            )}

                            {currentStatus === 'approved' && (
                              <button
                                className="request-approve-btn"
                                onClick={() => {
                                  const confirmFulfillment = window.confirm(
                                    'Are you sure you want to mark this request as Fulfilled?'
                                  );

                                  if (confirmFulfillment) {
                                    handleStatusChange(
                                      request._id,
                                      'Fulfilled'
                                    );
                                  }
                                }}
                              >
                                Mark Fulfilled
                              </button>
                            )}

                            <button
                              className="donor-delete-btn"
                              onClick={() => handleDelete(request._id)}
                            >
                              Delete
                            </button>
                          </div>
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

export default ManageBloodRequests;
