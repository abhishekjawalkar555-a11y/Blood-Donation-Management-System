
import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import API from '../../app/api';

function DonorDashboard() {
  const navigate = useNavigate();

  const [donor, setDonor] = useState({});
  const [donations, setDonations] = useState([]);
  const [bloodRequests, setBloodRequests] = useState([]);

  const [loading, setLoading] = useState(true);
  const [profileError, setProfileError] = useState('');
  const [donationError, setDonationError] = useState('');
  const [requestError, setRequestError] = useState('');
  const [refreshingRequests, setRefreshingRequests] = useState(false);

  // Fetch dashboard data
  const fetchDashboardData = useCallback(async () => {
    const token = sessionStorage.getItem('authToken');

    let storedUser;

    try {
      storedUser = JSON.parse(sessionStorage.getItem('authUser'));
    } catch {
      storedUser = null;
    }

    if (!token || !storedUser?.id) {
      navigate('/login');
      return;
    }

    const config = {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    };

    const [profileResult, donationResult, requestResult] =
      await Promise.allSettled([
        API.get(`/donors/${storedUser.id}`, config),
        API.get('/donations/my-donations', config),
        API.get('/blood-requests/available', config),
      ]);

    if (profileResult.status === 'fulfilled') {
      setDonor(profileResult.value.data.data || {});
      setProfileError('');
    } else {
      setProfileError(
        profileResult.reason.response?.data?.message ||
          'Unable to fetch donor profile.'
      );
    }

    if (donationResult.status === 'fulfilled') {
      setDonations(donationResult.value.data.data || []);
      setDonationError('');
    } else {
      setDonationError(
        donationResult.reason.response?.data?.message ||
          'Unable to fetch donation history.'
      );
    }

    if (requestResult.status === 'fulfilled') {
      setBloodRequests(requestResult.value.data.data || []);
      setRequestError('');
    } else {
      setRequestError(
        requestResult.reason.response?.data?.message ||
          'Unable to fetch available blood requests.'
      );
    }
  }, [navigate]);

  useEffect(() => {
    const loadDashboard = async () => {
      try {
        await fetchDashboardData();
      } finally {
        setLoading(false);
      }
    };

    loadDashboard();
  }, [fetchDashboardData]);

  // Logout
  const handleLogout = () => {
    sessionStorage.removeItem('authToken');
    sessionStorage.removeItem('authUser');
    navigate('/login');
  };

  // Refresh available blood requests
  const handleRefreshRequests = async () => {
    setRefreshingRequests(true);
    setRequestError('');

    try {
      const token = sessionStorage.getItem('authToken');

      const response = await API.get('/blood-requests/available', {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      setBloodRequests(response.data.data || []);
    } catch (err) {
      setRequestError(
        err.response?.data?.message ||
          'Unable to refresh available blood requests.'
      );
    } finally {
      setRefreshingRequests(false);
    }
  };

  // Dashboard Statistics
  const completedDonations = donations.filter(
    (donation) => donation.status === 'Completed'
  ).length;

  const totalDonations = donations.length;
  const livesImpacted = completedDonations * 3;

  const pendingRequests = bloodRequests.filter(
    (request) => request.status === 'Pending'
  ).length;

  const matchingRequests = bloodRequests.filter(
    (request) => donor.bloodGroup && donor.bloodGroup === request.bloodGroup
  ).length;

  // Date formatting
  const formatDate = (date) => {
    if (!date) return 'Not available';

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
      return 'Not available';
    }

    return parsedDate.toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  };

  // Find latest donation
  const latestDonation = donations.reduce((latest, donation) => {
    if (!donation.donationDate) return latest;
    if (!latest) return donation;

    return new Date(donation.donationDate) >
      new Date(latest.donationDate)
      ? donation
      : latest;
  }, null);

  // Scroll to dashboard section
  const scrollToSection = (sectionId) => {
    document.getElementById(sectionId)?.scrollIntoView({
      behavior: 'smooth',
    });
  };

  if (loading) {
    return (
      <div className="donor-dashboard">
        <h2>Loading your dashboard...</h2>
      </div>
    );
  }

  return (
    <div className="donor-dashboard">

      {/* Sidebar */}
      <aside className="donor-sidebar">

        <a
          className="donor-sidebar-brand"
          href="#dashboard"
          aria-label="BloodConnect dashboard"
        >
          <span className="donor-brand-mark" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none">
              <path
                d="M12 2.8 5.1 11a4.7 4.7 0 0 0 0 6.1 9.1 9.1 0 0 0 13.8 0 4.7 4.7 0 0 0 0-6.1L12 2.8Z"
                fill="currentColor"
              />
              <path
                d="M12 9v8m-4-4h8"
                stroke="#8f1d2c"
                strokeWidth="1.8"
                strokeLinecap="round"
              />
            </svg>
          </span>

          <span className="donor-brand-copy">
            <strong>BloodConnect</strong>
            <span>Donor portal</span>
          </span>
        </a>

        <nav className="donor-sidebar-nav" aria-label="Donor dashboard">
          <p className="donor-nav-label">Workspace</p>

          <a href="#dashboard" className="active" aria-current="page">
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <rect x="3.5" y="3.5" width="7" height="7" rx="1.5" />
              <rect x="13.5" y="3.5" width="7" height="7" rx="1.5" />
              <rect x="3.5" y="13.5" width="7" height="7" rx="1.5" />
              <rect x="13.5" y="13.5" width="7" height="7" rx="1.5" />
            </svg>
            <span>Dashboard</span>
          </a>

          <a href="#profile">
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <circle cx="12" cy="8" r="3.5" />
              <path d="M5 20v-1.5a7 7 0 0 1 14 0V20H5Z" />
            </svg>
            <span>My Profile</span>
          </a>

          <a href="#donations">
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M12 3 6.5 9.5a5 5 0 0 0 0 6.5 7.3 7.3 0 0 0 11 0 5 5 0 0 0 0-6.5L12 3Z" />
              <path d="M9 14a3 3 0 0 0 3 3" />
            </svg>
            <span>My Donations</span>
          </a>

          <a href="#requests">
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M7 4.5h10a2 2 0 0 1 2 2v13H5v-13a2 2 0 0 1 2-2Z" />
              <path d="M9 4.5v-1h6v1m-6 6h6m-6 4h6" />
            </svg>
            <span>Blood Requests</span>
          </a>
        </nav>

        <div className="donor-sidebar-footer">
          <div className="donor-sidebar-note">
            <span className="donor-note-icon" aria-hidden="true">
              ♥
            </span>

            <p>
              <strong>Your gift matters</strong>
              <span>One donation can save up to three lives.</span>
            </p>
          </div>

          <button onClick={handleLogout} className="logout-btn">
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M10 5H5v14h5m4-4 4-3-4-3m4 3H9" />
            </svg>
            <span>Log out</span>
          </button>
        </div>
      </aside>

      {/* Main Dashboard */}
      <main className="donor-main" id="dashboard">

        {/* Header */}
        <header className="donor-header">
          <div>
            <h1>Welcome, {donor.name || 'Donor'}!</h1>
            <p>Thank you for being a lifesaver.</p>
          </div>
        </header>

        {profileError && (
          <p role="alert">{profileError}</p>
        )}

        {/* Dashboard Statistics */}
        <section className="donor-stats">

          <div className="stat-card">
            <h3>Total Donations</h3>
            <p>{totalDonations}</p>
          </div>

          <div className="stat-card">
            <h3>Lives Impacted</h3>
            <p>{livesImpacted}</p>
          </div>

          <div className="stat-card">
            <h3>Pending Requests</h3>
            <p>{pendingRequests}</p>
          </div>

        </section>

        {/* Donor Profile */}
        <section className="donor-section" id="profile">
          <h2>My Profile</h2>

          <div className="donor-profile-card">
            <p>
              <strong>Name:</strong> {donor.name || 'Not available'}
            </p>

            <p>
              <strong>Email:</strong> {donor.email || 'Not available'}
            </p>

            <p>
              <strong>Phone:</strong> {donor.phone || 'Not available'}
            </p>

            <p>
              <strong>Blood Group:</strong> {donor.bloodGroup || 'Not available'}
            </p>

            <p>
              <strong>Age:</strong> {donor.age ?? 'Not available'}
            </p>

            <p>
              <strong>Gender:</strong> {donor.gender || 'Not available'}
            </p>

            <p>
              <strong>Address:</strong> {donor.address || 'Not available'}
            </p>

            <p>
              <strong>Availability:</strong>{' '}
              {donor.availability ? 'Available' : 'Not available'}
            </p>
          </div>
        </section>

        {/* Donation History */}
        <section className="donor-section" id="donations">
          <h2>My Donations</h2>

          {donationError ? (
            <p role="alert">{donationError}</p>
          ) : donations.length === 0 ? (
            <div className="activity-box">
              <p>You haven't recorded any donations yet.</p>
            </div>
          ) : (
            <div className="donor-donations-table-wrapper">
              <table className="donor-donations-table">
                <thead>
                  <tr>
                    <th>Donation Date</th>
                    <th>Blood Group</th>
                    <th>Units</th>
                    <th>Status</th>
                  </tr>
                </thead>

                <tbody>
                  {donations.map((donation) => (
                    <tr key={donation._id}>
                      <td>{formatDate(donation.donationDate)}</td>
                      <td>{donation.bloodGroup}</td>
                      <td>{donation.donatedUnits}</td>
                      <td>
                        <span
                          className={`donation-status donation-status-${donation.status?.toLowerCase()}`}
                        >
                          {donation.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        {/* Available Blood Requests */}
        <section
          className="donor-section donor-requests-section"
          id="requests"
          aria-busy={refreshingRequests}
        >
          <div className="donor-requests-header">
            <div className="donor-requests-copy">
              <span className="donor-section-eyebrow">Make a difference</span>
              <h2>Blood requests</h2>
              <p>Patients are counting on donors like you.</p>
              <div className="donor-requests-summary" aria-live="polite">
                <span>
                  <strong>{bloodRequests.length}</strong>{' '}
                  {bloodRequests.length === 1 ? 'open request' : 'open requests'}
                </span>
                <span className="donor-requests-match-count">
                  <strong>{matchingRequests}</strong> matching your blood type
                </span>
              </div>
            </div>

            <div className="donor-request-tools">
              <div className="donor-blood-type-chip">
                <span className="donor-blood-type-icon" aria-hidden="true">
                  <svg viewBox="0 0 24 24" fill="none">
                    <path
                      d="M12 3.2 6.7 9.5a7.1 7.1 0 1 0 10.6 0L12 3.2Z"
                      fill="currentColor"
                    />
                    <path
                      d="M9.3 14.4a3 3 0 0 0 3 3"
                      stroke="white"
                      strokeLinecap="round"
                      strokeWidth="1.5"
                    />
                  </svg>
                </span>
                <span>
                  <small>Your blood type</small>
                  <strong>{donor.bloodGroup || 'Not available'}</strong>
                </span>
              </div>

              <button
                className="donor-refresh-requests-btn"
                type="button"
                onClick={handleRefreshRequests}
                disabled={refreshingRequests}
                aria-label={
                  refreshingRequests
                    ? 'Refreshing blood requests'
                    : 'Refresh blood requests'
                }
              >
                <svg
                  className={refreshingRequests ? 'is-refreshing' : ''}
                  viewBox="0 0 24 24"
                  fill="none"
                  aria-hidden="true"
                >
                  <path
                    d="M20 7v5h-5M4.9 9A7.5 7.5 0 0 1 18 6.5L20 12M4 17v-5h5m5.1 3A7.5 7.5 0 0 1 6 17.5L4 12"
                    stroke="currentColor"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="1.8"
                  />
                </svg>
                <span aria-live="polite">
                  {refreshingRequests ? 'Refreshing...' : 'Refresh requests'}
                </span>
              </button>
            </div>
          </div>

          {requestError ? (
            <p className="donor-request-error" role="alert">{requestError}</p>
          ) : bloodRequests.length === 0 ? (
            <div className="activity-box">
              <p>There are currently no available blood requests.</p>
            </div>
          ) : (
            <div className="donor-donations-table-wrapper">
              <table className="donor-donations-table">
                <thead>
                  <tr>
                    <th>Request Date</th>
                    <th>Blood Group</th>
                    <th>Requested Units</th>
                    <th>Status</th>
                    <th>Blood Group Match</th>
                  </tr>
                </thead>

                <tbody>
                  {bloodRequests.map((request) => {
                    const isMatching =
                      donor.bloodGroup &&
                      donor.bloodGroup === request.bloodGroup;

                    return (
                      <tr key={request._id}>
                        <td>{formatDate(request.createdAt)}</td>
                        <td>{request.bloodGroup}</td>
                        <td>{request.requestedUnits}</td>

                        <td>
                          <span
                            className={`donation-status donation-status-${request.status?.toLowerCase()}`}
                          >
                            {request.status}
                          </span>
                        </td>

                        <td>
                          <span
                            className={`request-match ${
                              isMatching
                                ? 'request-match-yes'
                                : 'request-match-no'
                            }`}
                          >
                            {isMatching ? 'Matching' : 'Not matching'}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>

        {/* Quick Actions */}
        <section className="donor-section">
          <h2>Quick Actions</h2>

          <div className="donor-actions">
            <button onClick={() => scrollToSection('profile')}>
              View My Profile
            </button>

            <button onClick={() => scrollToSection('requests')}>
              View Blood Requests
            </button>

            <button onClick={() => scrollToSection('donations')}>
              View Donation History
            </button>
          </div>
        </section>

        {/* Recent Activity */}
        <section className="donor-section">
          <h2>Recent Activity</h2>

          <div className="activity-box">
            {latestDonation ? (
              <p>
                Your latest donation was on{' '}
                {formatDate(latestDonation.donationDate)}.
                {' '}Status: {latestDonation.status}.
              </p>
            ) : (
              <p>No recent donation activity.</p>
            )}
          </div>
        </section>

      </main>
    </div>
  );
}

export default DonorDashboard;
