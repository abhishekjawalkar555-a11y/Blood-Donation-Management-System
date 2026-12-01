
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import API from '../../app/api';

function AdminDashboard() {
  const navigate = useNavigate();

  const [stats, setStats] = useState([
    { title: 'Total Donors', value: '--', icon: '👥', color: 'blue' },
    { title: 'Total Recipients', value: '--', icon: '🧑‍🤝‍🧑', color: 'purple' },
    { title: 'Blood Requests', value: '--', icon: '📋', color: 'orange' },
    { title: 'Total Donations', value: '--', icon: '🩸', color: 'green' },
  ]);

  const navigationItems = [
    { label: 'Dashboard', icon: '▦', id: 'dashboard' },
    { label: 'Manage Donors', icon: '👥', id: 'donors' },
    { label: 'Manage Recipients', icon: '🧑‍🤝‍🧑', id: 'recipients' },
    { label: 'Blood Requests', icon: '📋', id: 'requests' },
    { label: 'Blood Banks', icon: '🏥', id: 'blood-banks' },
    { label: 'Blood Stock', icon: '🩸', id: 'blood-stock' },
    { label: 'Donations', icon: '❤️', id: 'donations' },
  ];

  useEffect(() => {
    const fetchDashboardStats = async () => {
      try {
        const token = sessionStorage.getItem('authToken');

        const config = {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        };

        const [donors, recipients, requests, donations] =
          await Promise.all([
            API.get('/donors', config),
            API.get('/recipients', config),
            API.get('/blood-requests', config),
            API.get('/donations', config),
          ]);

        const getCount = (response) => {
          const data = response.data.data;
          return Array.isArray(data) ? data.length : 0;
        };

        setStats([
          {
            title: 'Total Donors',
            value: getCount(donors),
            icon: '👥',
            color: 'blue',
          },
          {
            title: 'Total Recipients',
            value: getCount(recipients),
            icon: '🧑‍🤝‍🧑',
            color: 'purple',
          },
          {
            title: 'Blood Requests',
            value: getCount(requests),
            icon: '📋',
            color: 'orange',
          },
          {
            title: 'Total Donations',
            value: getCount(donations),
            icon: '🩸',
            color: 'green',
          },
        ]);
      } catch (error) {
        console.error(
          'Failed to load dashboard statistics:',
          error
        );
      }
    };

    fetchDashboardStats();
  }, []);

  const handleNavigation = (id) => {
  const paths = {
    dashboard: '/admin/dashboard',
    donors: '/admin/donors',
    recipients: '/admin/recipients',
    requests: '/admin/blood-requests',
    'blood-banks': '/admin/blood-banks',
    'blood-stock': '/admin/blood-stock',
    donations: '/admin/donations',
  };

    if (paths[id]) {
      navigate(paths[id]);
    }
  };

  const getNavigationPath = (id) => {
  const paths = {
    donors: '/admin/donors',
    recipients: '/admin/recipients',
    requests: '/admin/blood-requests',
    'blood-banks': '/admin/blood-banks',
    'blood-stock': '/admin/blood-stock',
    donations: '/admin/donations',
  };

    return paths[id] || `#${id}`;
  };

  const handleLogout = () => {
    sessionStorage.removeItem('authToken');
    sessionStorage.removeItem('authUser');
    navigate('/login');
  };

  return (
    <div className="admin-dashboard">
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
              key={item.id}
              href={getNavigationPath(item.id)}
              className={
                item.id === 'dashboard'
                  ? 'active'
                  : ''
              }
              onClick={(event) => {
                event.preventDefault();
                handleNavigation(item.id);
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
            <h1>Dashboard Overview</h1>
            <p>Welcome back! Here's what's happening today.</p>
          </div>

          <div className="admin-header-profile">
            <div className="admin-avatar">A</div>
            <div>
              <strong>Administrator</strong>
              <span>Admin</span>
            </div>
          </div>
        </header>

        <section className="admin-welcome-section">
          <div className="admin-stat-info">
            <h2>Welcome, Administrator!</h2>
            <p>
              Manage blood donations, recipients, donors and
              blood bank activities from one place.
            </p>
          </div>

          <span className="admin-welcome-icon">🩸</span>
        </section>

        <section className="admin-stats-grid">
          {stats.map((stat) => (
            <div
              className="admin-stat-card"
              key={stat.title}
            >
              <div className={`admin-stat-icon ${stat.color}`}>
                {stat.icon}
              </div>

              <div>
                <p>{stat.title}</p>
                <h2>{stat.value}</h2>
              </div>
            </div>
          ))}
        </section>

        <section className="admin-management-section">
          <div className="admin-section-heading">
            <div>
              <h2>Management Overview</h2>
              <p>Quick access to system management sections.</p>
            </div>
          </div>

          <div className="admin-management-grid">
            {navigationItems
              .filter((item) => item.id !== 'dashboard')
              .map((item) => (
                <a
                  key={item.id}
                  href={getNavigationPath(item.id)}
                  className="admin-management-card"
                  onClick={(event) => {
                    event.preventDefault();
                    handleNavigation(item.id);
                  }}
                >
                  <span className="admin-management-icon">
                    {item.icon}
                  </span>

                  <div>
                    <h3>{item.label}</h3>
                    <p>
                      View and manage {item.label.toLowerCase()}
                    </p>
                  </div>

                  <span className="admin-card-arrow">→</span>
                </a>
              ))}
          </div>
        </section>
      </main>
    </div>
  );
}

export default AdminDashboard;
