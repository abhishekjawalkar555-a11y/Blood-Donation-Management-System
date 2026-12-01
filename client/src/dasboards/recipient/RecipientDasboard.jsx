
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import API from '../../app/api';

function RecipientDashboard() {
  const navigate = useNavigate();

  const [recipient, setRecipient] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [bloodGroup, setBloodGroup] = useState('');
  const [requestedUnits, setRequestedUnits] = useState('');
  const [requestMessage, setRequestMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const [bloodRequests, setBloodRequests] = useState([]);
  const [requestsLoading, setRequestsLoading] = useState(true);

  // Dashboard Statistics
  const totalRequests = bloodRequests.length;

  const pendingRequests = bloodRequests.filter(
    (request) => request.status === 'Pending'
  ).length;

  const approvedRequests = bloodRequests.filter(
    (request) => request.status === 'Approved'
  ).length;

  const fulfilledRequests = bloodRequests.filter(
    (request) => request.status === 'Fulfilled'
  ).length;

  // Fetch Recipient Blood Requests
  const fetchBloodRequests = async () => {
    try {
      const token = sessionStorage.getItem('authToken');

      const response = await API.get('/blood-requests/my-requests', {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      setBloodRequests(response.data.data || []);
    } catch (err) {
      console.error('Unable to fetch blood requests:', err);
    } finally {
      setRequestsLoading(false);
    }
  };

  // Fetch Recipient Profile
  useEffect(() => {
    const fetchRecipient = async () => {
      try {
        const token = sessionStorage.getItem('authToken');

        const response = await API.get('/recipients/me', {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        setRecipient(response.data.data);
      } catch (err) {
        setError(
          err.response?.data?.message || 'Unable to load your profile'
        );
      } finally {
        setLoading(false);
      }
    };

    fetchRecipient();
    fetchBloodRequests();
  }, []);

  // Logout
  const handleLogout = () => {
    sessionStorage.removeItem('authToken');
    sessionStorage.removeItem('authUser');
    navigate('/login');
  };

  // Create Blood Request
  const handleCreateRequest = async (e) => {
    e.preventDefault();

    setSubmitting(true);
    setRequestMessage('');

    try {
      const token = sessionStorage.getItem('authToken');

      await API.post(
        '/blood-requests',
        {
          bloodGroup,
          requestedUnits: Number(requestedUnits),
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      setRequestMessage('Blood request created successfully!');
      setBloodGroup('');
      setRequestedUnits('');

      await fetchBloodRequests();
    } catch (err) {
      setRequestMessage(
        err.response?.data?.message || 'Unable to create blood request'
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <div className="recipient-dashboard">Loading dashboard...</div>;
  }

  if (error) {
    return <div className="recipient-dashboard">{error}</div>;
  }

  return (
    <div className="recipient-dashboard">

      {/* Dashboard Header */}
      <header className="recipient-header">
        <div>
          <h1>Welcome, {recipient?.name}!</h1>
          <p>Manage your blood requests and track their status.</p>
        </div>

        <button onClick={handleLogout}>Logout</button>
      </header>

      {/* Dashboard Statistics */}
      <section className="recipient-stats">

        <div className="recipient-stat-card">
          <h3>Total Requests</h3>
          <h2>{totalRequests}</h2>
        </div>

        <div className="recipient-stat-card">
          <h3>Pending Requests</h3>
          <h2>{pendingRequests}</h2>
        </div>

        <div className="recipient-stat-card">
          <h3>Approved Requests</h3>
          <h2>{approvedRequests}</h2>
        </div>

        <div className="recipient-stat-card">
          <h3>Fulfilled Requests</h3>
          <h2>{fulfilledRequests}</h2>
        </div>

      </section>

      {/* Recipient Profile */}
      <section className="recipient-profile">
        <h2>My Profile</h2>

        <div>
          <p><strong>Name:</strong> {recipient?.name}</p>
          <p><strong>Email:</strong> {recipient?.email}</p>
          <p><strong>Phone:</strong> {recipient?.phone}</p>
          <p><strong>Blood Group:</strong> {recipient?.bloodGroup}</p>
          <p><strong>Age:</strong> {recipient?.age}</p>
          <p><strong>Address:</strong> {recipient?.address}</p>
        </div>
      </section>

      {/* Create Blood Request */}
      <section className="recipient-request-section">
        <h2>Create Blood Request</h2>
        <p>Submit a request for the blood group and quantity you need.</p>

        <form onSubmit={handleCreateRequest}>

          <div>
            <label>Blood Group</label>

            <select
              value={bloodGroup}
              onChange={(e) => setBloodGroup(e.target.value)}
              required
            >
              <option value="">Select Blood Group</option>
              <option value="A+">A+</option>
              <option value="A-">A-</option>
              <option value="B+">B+</option>
              <option value="B-">B-</option>
              <option value="AB+">AB+</option>
              <option value="AB-">AB-</option>
              <option value="O+">O+</option>
              <option value="O-">O-</option>
            </select>
          </div>

          <div>
            <label>Requested Units</label>

            <input
              type="number"
              min="1"
              step="1"
              value={requestedUnits}
              onChange={(e) => setRequestedUnits(e.target.value)}
              placeholder="Enter number of units"
              required
            />
          </div>

          <button type="submit" disabled={submitting}>
            {submitting ? 'Submitting...' : 'Submit Request'}
          </button>

        </form>

        {requestMessage && <p>{requestMessage}</p>}
      </section>

      {/* My Blood Requests */}
      <section className="recipient-requests-list">
        <h2>My Blood Requests</h2>
        <p>Track the status of your submitted requests.</p>

        {requestsLoading ? (
          <p>Loading your requests...</p>
        ) : bloodRequests.length === 0 ? (
          <p>You haven't submitted any blood requests yet.</p>
        ) : (
          <div className="recipient-table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>Blood Group</th>
                  <th>Requested Units</th>
                  <th>Request Date</th>
                  <th>Status</th>
                </tr>
              </thead>

              <tbody>
                {bloodRequests.map((request) => (
                  <tr key={request._id}>
                    <td>{request.bloodGroup}</td>
                    <td>{request.requestedUnits}</td>
                    <td>
                      {new Date(request.createdAt).toLocaleDateString()}
                    </td>
                    <td>
                      <span
                        className={`recipient-status recipient-status-${request.status?.toLowerCase()}`}
                      >
                        {request.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

    </div>
  );
}

export default RecipientDashboard;
