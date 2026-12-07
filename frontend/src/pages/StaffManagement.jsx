import { useState, useEffect } from 'react';
import api from '../utils/api';
import {
  StaffIcon,
  PlusIcon,
  TrashIcon,
  AlertIcon,
  CheckCircleIcon,
} from '../components/Icons';
import Badge from '../components/ui/Badge';
import Modal from '../components/ui/Modal';

const StaffManagement = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [modalError, setModalError] = useState('');
  const [success, setSuccess] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'staff' });
  const [submitting, setSubmitting] = useState(false);
  const [toggling, setToggling] = useState(null);
  const [deleting, setDeleting] = useState(null);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      const res = await api.get('/auth/users');
      setUsers(res.data.data.users);
    } catch {
      setError('Failed to load users.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchUsers(); }, []);

  const showMsg = (msg, isError = false) => {
    if (isError) { setError(msg); } else { setSuccess(msg); }
    setTimeout(() => { setError(''); setSuccess(''); }, 3500);
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setModalError('');
    setSubmitting(true);
    try {
      await api.post('/auth/register', form);
      showMsg(`${form.role === 'admin' ? 'Admin' : 'Staff'} "${form.name}" registered successfully!`);
      setShowModal(false);
      setModalError('');
      setForm({ name: '', email: '', password: '', role: 'staff' });
      fetchUsers();
    } catch (err) {
      setModalError(err.response?.data?.message || 'Registration failed.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleToggleStatus = async (user) => {
    setToggling(user._id);
    try {
      await api.put(`/auth/users/${user._id}/status`, { isActive: !user.isActive });
      showMsg(`${user.name} has been ${!user.isActive ? 'activated' : 'deactivated'}.`);
      fetchUsers();
    } catch {
      showMsg('Failed to update status.', true);
    } finally {
      setToggling(null);
    }
  };

  const handleDelete = async (user) => {
    if (!window.confirm(`Delete "${user.name}" permanently? This cannot be undone.`)) return;
    setDeleting(user._id);
    try {
      await api.delete(`/auth/users/${user._id}`);
      showMsg(`"${user.name}" has been deleted.`);
      fetchUsers();
    } catch (err) {
      showMsg(err.response?.data?.message || 'Failed to delete user.', true);
    } finally {
      setDeleting(null);
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Staff Management</h1>
          <p className="page-subtitle">Manage admin and staff user accounts</p>
        </div>
        <button
          type="button"
          onClick={() => {
            setModalError('');
            setShowModal(true);
          }}
          className="ui-button ui-button-primary"
        >
          <PlusIcon size={16} />
          <span>Add User</span>
        </button>
      </div>

      {error && (
        <div className="auth-alert" role="alert">
          <AlertIcon size={16} style={{ flexShrink: 0 }} />
          <span>{error}</span>
        </div>
      )}
      {success && (
        <div className="ui-alert-success" role="status">
          <CheckCircleIcon size={16} style={{ flexShrink: 0 }} />
          <span>{success}</span>
        </div>
      )}

      <div className="ui-card" style={{ overflow: 'hidden' }}>
        {loading ? (
          <div style={{ textAlign: 'center', padding: 60, color: 'var(--text-muted)' }}>
            <div style={{ color: 'var(--accent-primary)', marginBottom: 10 }}>
              <StaffIcon size={32} />
            </div>
            <p style={{ margin: 0, fontSize: 14 }}>Loading users...</p>
          </div>
        ) : (
          <div className="ui-table-wrap">
            <table className="ui-table">
              <thead>
                <tr>
                  {['Name', 'Email', 'Role', 'Status', 'Joined', 'Actions'].map((h) => (
                    <th key={h}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {users.map((user) => (
                  <tr key={user._id}>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <div className={`staff-avatar ${user.role === 'admin' ? 'staff-avatar-admin' : 'staff-avatar-staff'}`}>
                          {user.name.charAt(0).toUpperCase()}
                        </div>
                        <span style={{ fontWeight: 600, color: 'var(--text-primary)', whiteSpace: 'nowrap' }}>
                          {user.name}
                        </span>
                      </div>
                    </td>
                    <td style={{ color: 'var(--text-muted)' }}>{user.email}</td>
                    <td>
                      <Badge variant={user.role === 'admin' ? 'primary' : 'success'}>
                        <span style={{ textTransform: 'uppercase' }}>{user.role}</span>
                      </Badge>
                    </td>
                    <td>
                      <Badge variant={user.isActive ? 'success' : 'danger'}>
                        {user.isActive ? 'Active' : 'Inactive'}
                      </Badge>
                    </td>
                    <td className="ui-tabular" style={{ color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>
                      {new Date(user.createdAt).toLocaleDateString('en-IN')}
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                        <button
                          type="button"
                          onClick={() => handleToggleStatus(user)}
                          disabled={toggling === user._id || deleting === user._id}
                          className={`ui-button ui-button-sm ${user.isActive ? 'ui-button-danger' : 'ui-button-secondary'}`}
                        >
                          {toggling === user._id ? '...' : user.isActive ? 'Deactivate' : 'Activate'}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(user)}
                          disabled={deleting === user._id || toggling === user._id}
                          className="ui-button ui-button-danger ui-button-sm"
                          aria-label={`Delete ${user.name}`}
                          title={`Delete ${user.name}`}
                          style={{ padding: '6px 9px' }}
                        >
                          {deleting === user._id ? '...' : <TrashIcon size={14} />}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Add User Modal */}
      <Modal
        isOpen={showModal}
        onClose={() => {
          setShowModal(false);
          setModalError('');
        }}
        title="Register New User"
        maxWidth={420}
      >
        {modalError && (
          <div className="auth-alert" role="alert">
            <AlertIcon size={16} style={{ flexShrink: 0 }} />
            <span>{modalError}</span>
          </div>
        )}
        <form onSubmit={handleRegister}>
          {[
            { label: 'Full Name', name: 'name', type: 'text', placeholder: 'e.g. Ravi Kumar' },
            { label: 'Email Address', name: 'email', type: 'email', placeholder: 'e.g. ravi@petrolpump.com' },
            { label: 'Password', name: 'password', type: 'password', placeholder: 'Min. 6 characters' },
          ].map((field) => (
            <div key={field.name} style={{ marginBottom: 14 }}>
              <label htmlFor={`register-${field.name}`} className="ui-label">{field.label}</label>
              <input
                id={`register-${field.name}`}
                type={field.type}
                name={field.name}
                required
                placeholder={field.placeholder}
                value={form[field.name]}
                onChange={(e) => setForm({ ...form, [field.name]: e.target.value })}
                className="ui-input"
                minLength={field.name === 'password' ? 6 : undefined}
              />
            </div>
          ))}
          <div style={{ marginBottom: 20 }}>
            <span className="ui-label">Role</span>
            <div className="staff-role-grid">
              {['staff', 'admin'].map((role) => {
                const isSelected = form.role === role;
                const activeClass = isSelected ? (role === 'admin' ? 'active-admin' : 'active-staff') : '';
                return (
                  <label
                    key={role}
                    className={`staff-role-option ${activeClass}`.trim()}
                  >
                    <input
                      type="radio"
                      name="role"
                      value={role}
                      checked={isSelected}
                      onChange={(e) => setForm({ ...form, role: e.target.value })}
                      style={{ display: 'none' }}
                    />
                    <StaffIcon size={15} />
                    <span>{role === 'admin' ? 'Admin' : 'Staff'}</span>
                  </label>
                );
              })}
            </div>
          </div>
          <div style={{ display: 'flex', gap: 10 }}>
            <button
              type="button"
              onClick={() => {
                setShowModal(false);
                setModalError('');
              }}
              className="ui-button ui-button-secondary"
              style={{ flex: 1 }}
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="ui-button ui-button-primary"
              style={{ flex: 1 }}
            >
              {submitting ? 'Registering...' : 'Register User'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default StaffManagement;
