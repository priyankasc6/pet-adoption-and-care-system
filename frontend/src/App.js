import React, { useState, useEffect } from 'react';
import './App.css';

const API_URL = 'http://localhost:5002/api';

function App() {
  const [currentPage, setCurrentPage] = useState('login');
  const [userType, setUserType] = useState(null);
  const [user, setUser] = useState(null);

  const handleLogin = (loggedInUser) => {
    setUser(loggedInUser);
    setUserType(loggedInUser.user_type);
    setCurrentPage(loggedInUser.user_type === 'staff' ? 'staff-pets' : 'pets');
  };

  const handleLogout = () => {
    setUser(null);
    setUserType(null);
    setCurrentPage('login');
  };

  return (
    <div className="App">
      {currentPage === 'login' ? (
        <LoginPage onLogin={handleLogin} />
      ) : (
        <>
          <Navbar
            currentPage={currentPage}
            setCurrentPage={setCurrentPage}
            userType={userType}
            onLogout={handleLogout}
          />
          <div className="content">
            {currentPage === 'pets' && <PetsPage userType={userType} />}
            {currentPage === 'adoption-form' && <AdoptionFormPage />}
            {currentPage === 'staff-pets' && <StaffPetsPage />}
            {currentPage === 'adoption-records' && <AdoptionRecordsPage />}
            {currentPage === 'medical-records' && <MedicalRecordsPage />}
            {currentPage === 'staff-management' && <StaffManagementPage />}
          </div>
        </>
      )}
    </div>
  );
}

function LoginPage({ onLogin }) {
  const [loginType, setLoginType] = useState(null);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    try {
      const response = await fetch(`${API_URL}/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password, userType: loginType })
      });

      const data = await response.json();

      if (data.success) {
        onLogin(data.user);
      } else {
        setError('Invalid username or password');
      }
    } catch (err) {
      setError('Connection error. Please try again.');
    }
  };

  const handleBack = () => {
    setLoginType(null);
    setUsername('');
    setPassword('');
    setError('');
  };

  if (loginType === null) {
    return (
      <div className="login-container">
        <div className="login-selection-box">
          <div className="login-header">
            <h1>🐾 Pet Adoption Centre</h1>
            <p className="login-subtitle">Welcome! Please select your login type</p>
          </div>

          <div className="login-type-cards">
            <div className="login-type-card user-card" onClick={() => setLoginType('user')}>
              <div className="card-icon">👤</div>
              <h2>User Login</h2>
              <p>Browse pets and submit adoption applications</p>
              <button className="card-button user-button">Continue as User</button>
            </div>

            <div className="login-type-card staff-card" onClick={() => setLoginType('staff')}>
              <div className="card-icon">👨‍💼</div>
              <h2>Staff Login</h2>
              <p>Manage pets, adoptions, and records</p>
              <button className="card-button staff-button">Continue as Staff</button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="login-container">
      <div className="login-box">
        <button className="back-button" onClick={handleBack}>← Back</button>

        <div className="login-type-header">
          <div className={`login-icon ${loginType}-icon`}>
            {loginType === 'user' ? '👤' : '👨‍💼'}
          </div>
          <h1>🐾 Pet Adoption Centre</h1>
          <h2>{loginType === 'user' ? 'User Login' : 'Staff Login'}</h2>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="input-group">
            <label>Username</label>
            <input
              type="text"
              placeholder="Enter your username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
            />
          </div>

          <div className="input-group">
            <label>Password</label>
            <input
              type="password"
              placeholder="Enter your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          <button type="submit" className={`login-button ${loginType}-login-button`}>
            {loginType === 'user' ? 'Login as User' : 'Login as Staff'}
          </button>

          {error && <p className="error">{error}</p>}
        </form>

      </div>
    </div>
  );
}

function Navbar({ currentPage, setCurrentPage, userType, onLogout }) {
  return (
    <nav className="navbar">
      <div className="nav-brand">🐾 Pet Adoption Centre</div>
      <div className="nav-links">
        {userType === 'user' && (
          <>
            <button className={currentPage === 'pets' ? 'active' : ''} onClick={() => setCurrentPage('pets')}>
              Available Pets
            </button>
            <button className={currentPage === 'adoption-form' ? 'active' : ''} onClick={() => setCurrentPage('adoption-form')}>
              Adoption Form
            </button>
          </>
        )}

        {userType === 'staff' && (
          <>
            <button className={currentPage === 'staff-pets' ? 'active' : ''} onClick={() => setCurrentPage('staff-pets')}>
              Manage Pets
            </button>
            <button className={currentPage === 'adoption-records' ? 'active' : ''} onClick={() => setCurrentPage('adoption-records')}>
              Adoption Records
            </button>
            <button className={currentPage === 'medical-records' ? 'active' : ''} onClick={() => setCurrentPage('medical-records')}>
              Medical Records
            </button>
            <button className={currentPage === 'staff-management' ? 'active' : ''} onClick={() => setCurrentPage('staff-management')}>
              Staff Management
            </button>
          </>
        )}

        <button onClick={onLogout} className="logout-btn">Logout</button>
      </div>
    </nav>
  );
}
// ============== PETS PAGE (User View) ==============
function PetsPage() {
  const [pets, setPets] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchPets();
  }, []);

  const fetchPets = async () => {
    try {
      const response = await fetch(`${API_URL}/pets/available`);
      const data = await response.json();
      setPets(data);
      setLoading(false);
    } catch (err) {
      console.error('Error fetching pets:', err);
      setLoading(false);
    }
  };

  if (loading) return <div className="loading">Loading pets...</div>;

  return (
    <div className="pets-page">
      <h1>Available Pets for Adoption</h1>
      <div className="pets-grid">
        {pets.map(pet => (
          <div key={pet.pet_id} className="pet-card">
            <img src={pet.image_url} alt={pet.name} />
            <div className="pet-info">
              <h3>{pet.name}</h3>
              <p><strong>Species:</strong> {pet.species}</p>
              <p><strong>Breed:</strong> {pet.breed}</p>
              <p><strong>Age:</strong> {pet.age} years</p>
              <p><strong>Gender:</strong> {pet.gender}</p>
              <p><strong>Size:</strong> {pet.size}</p>
              <p><strong>Color:</strong> {pet.color}</p>
              <p className="description">{pet.description}</p>
              <span className={`status ${pet.status.toLowerCase()}`}>{pet.status}</span>
            </div>
          </div>
        ))}
      </div>
      {pets.length === 0 && <p className="no-data">No pets available for adoption at the moment.</p>}
    </div>
  );
}

// ============== ADOPTION FORM PAGE ==============
function AdoptionFormPage() {
  const [pets, setPets] = useState([]);
  const [formData, setFormData] = useState({
    pet_id: '',
    adopter_name: '',
    adopter_email: '',
    adopter_phone: '',
    adopter_address: '',
    notes: ''
  });
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    fetchPets();
  }, []);

  const fetchPets = async () => {
    try {
      const response = await fetch(`${API_URL}/pets/available`);
      const data = await response.json();
      setPets(data);
    } catch (err) {
      console.error('Error fetching pets:', err);
    }
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const response = await fetch(`${API_URL}/adoptions`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });

      const data = await response.json();

      if (data.success) {
        setSuccess(true);
        setFormData({
          pet_id: '',
          adopter_name: '',
          adopter_email: '',
          adopter_phone: '',
          adopter_address: '',
          notes: ''
        });
        setTimeout(() => setSuccess(false), 3000);
      }
    } catch (err) {
      console.error('Error submitting adoption form:', err);
    }
  };

  return (
    <div className="adoption-form-page">
      <h1>Pet Adoption Application Form</h1>
      {success && <div className="success-message">Application submitted successfully!</div>}

      <form onSubmit={handleSubmit} className="adoption-form">
        <div className="form-group">
          <label>Select Pet *</label>
          <select name="pet_id" value={formData.pet_id} onChange={handleChange} required>
            <option value="">-- Select a Pet --</option>
            {pets.map(pet => (
              <option key={pet.pet_id} value={pet.pet_id}>
                {pet.name} — {pet.species} ({pet.breed})
              </option>
            ))}
          </select>
        </div>

        <div className="form-group">
          <label>Your Full Name *</label>
          <input type="text" name="adopter_name" value={formData.adopter_name} onChange={handleChange} required />
        </div>

        <div className="form-group">
          <label>Email *</label>
          <input type="email" name="adopter_email" value={formData.adopter_email} onChange={handleChange} required />
        </div>

        <div className="form-group">
          <label>Phone *</label>
          <input type="tel" name="adopter_phone" value={formData.adopter_phone} onChange={handleChange} required />
        </div>

        <div className="form-group">
          <label>Address *</label>
          <textarea name="adopter_address" value={formData.adopter_address} onChange={handleChange} rows="3" required></textarea>
        </div>

        <div className="form-group">
          <label>Notes</label>
          <textarea name="notes" value={formData.notes} onChange={handleChange} rows="3"></textarea>
        </div>

        <button type="submit" className="submit-btn">Submit Application</button>
      </form>
    </div>
  );
}
// ============== STAFF PETS PAGE ==============
function StaffPetsPage() {
  const [pets, setPets] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [editingPet, setEditingPet] = useState(null);

  const [formData, setFormData] = useState({
    name: '',
    species: '',
    breed: '',
    age: '',
    gender: 'Male',
    color: '',
    size: 'Medium',
    status: 'Available',
    description: '',
    image_url: ''
  });

  useEffect(() => {
    fetchPets();
  }, []);

  const fetchPets = async () => {
    try {
      const response = await fetch(`${API_URL}/pets`);
      const data = await response.json();
      setPets(data);
    } catch (err) {
      console.error('Error fetching pets:', err);
    }
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleAdd = () => {
    setEditingPet(null);
    setFormData({
      name: '',
      species: '',
      breed: '',
      age: '',
      gender: 'Male',
      color: '',
      size: 'Medium',
      status: 'Available',
      description: '',
      image_url: ''
    });
    setShowModal(true);
  };

  const handleEdit = (pet) => {
    setEditingPet(pet);
    setFormData(pet);
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const url = editingPet
        ? `${API_URL}/pets/${editingPet.pet_id}`
        : `${API_URL}/pets`;

      const method = editingPet ? 'PUT' : 'POST';

      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });

      const data = await response.json();

      if (data.success) {
        setShowModal(false);
        fetchPets();
      }
    } catch (err) {
      console.error('Error saving pet:', err);
    }
  };

  const handleDelete = async (petId) => {
    if (window.confirm('Are you sure you want to delete this pet?')) {
      try {
        await fetch(`${API_URL}/pets/${petId}`, { method: 'DELETE' });
        fetchPets();
      } catch (err) {
        console.error('Error deleting pet:', err);
      }
    }
  };

  return (
    <div className="staff-pets-page">
      <div className="page-header">
        <h1>Manage Pets</h1>
        <button onClick={handleAdd} className="add-btn">+ Add New Pet</button>
      </div>

      <table className="data-table">
        <thead>
          <tr>
            <th>ID</th>
            <th>Name</th>
            <th>Species</th>
            <th>Breed</th>
            <th>Age</th>
            <th>Gender</th>
            <th>Status</th>
            <th>Actions</th>
          </tr>
        </thead>

        <tbody>
          {pets.map(pet => (
            <tr key={pet.pet_id}>
              <td>{pet.pet_id}</td>
              <td>{pet.name}</td>
              <td>{pet.species}</td>
              <td>{pet.breed}</td>
              <td>{pet.age}</td>
              <td>{pet.gender}</td>
              <td>
                <span className={`status ${pet.status.toLowerCase()}`}>
                  {pet.status}
                </span>
              </td>
              <td>
                <button onClick={() => handleEdit(pet)} className="edit-btn">Edit</button>
                <button onClick={() => handleDelete(pet.pet_id)} className="delete-btn">Delete</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {showModal && (
        <div className="modal">
          <div className="modal-content">
            <h2>{editingPet ? 'Edit Pet' : 'Add New Pet'}</h2>

            <form onSubmit={handleSubmit}>
              <div className="form-row">
                <div className="form-group">
                  <label>Name *</label>
                  <input type="text" name="name" value={formData.name} onChange={handleChange} required />
                </div>

                <div className="form-group">
                  <label>Species *</label>
                  <input type="text" name="species" value={formData.species} onChange={handleChange} required />
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Breed</label>
                  <input type="text" name="breed" value={formData.breed} onChange={handleChange} />
                </div>

                <div className="form-group">
                  <label>Age</label>
                  <input type="number" name="age" value={formData.age} onChange={handleChange} />
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Gender</label>
                  <select name="gender" value={formData.gender} onChange={handleChange}>
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                  </select>
                </div>

                <div className="form-group">
                  <label>Size</label>
                  <select name="size" value={formData.size} onChange={handleChange}>
                    <option value="Small">Small</option>
                    <option value="Medium">Medium</option>
                    <option value="Large">Large</option>
                  </select>
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Color</label>
                  <input type="text" name="color" value={formData.color} onChange={handleChange} />
                </div>

                <div className="form-group">
                  <label>Status</label>
                  <select name="status" value={formData.status} onChange={handleChange}>
                    <option value="Available">Available</option>
                    <option value="Adopted">Adopted</option>
                    <option value="Under Treatment">Under Treatment</option>
                  </select>
                </div>
              </div>

              <div className="form-group">
                <label>Image URL</label>
                <input type="text" name="image_url" value={formData.image_url} onChange={handleChange} />
              </div>

              <div className="form-group">
                <label>Description</label>
                <textarea name="description" value={formData.description} onChange={handleChange} rows="3"></textarea>
              </div>

              <div className="modal-actions">
                <button type="submit" className="submit-btn">Save</button>
                <button type="button" className="cancel-btn" onClick={() => setShowModal(false)}>Cancel</button>
              </div>
            </form>

          </div>
        </div>
      )}
    </div>
  );
}
// ============== ADOPTION RECORDS PAGE ==============
function AdoptionRecordsPage() {
  const [records, setRecords] = useState([]);

  useEffect(() => {
    fetchRecords();
  }, []);

  const fetchRecords = async () => {
    try {
      const response = await fetch(`${API_URL}/adoptions`);
      const data = await response.json();

      // Ensure data is array
      if (Array.isArray(data)) {
        setRecords(data);
      } else {
        setRecords([]);
      }
    } catch (err) {
      console.error('Error fetching adoption records:', err);
    }
  };

  const handleStatusChange = async (adoptionId, newStatus) => {
    try {
      await fetch(`${API_URL}/adoptions/${adoptionId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus })
      });

      fetchRecords();
    } catch (err) {
      console.error('Error updating adoption status:', err);
    }
  };

  const handleDelete = async (adoptionId) => {
    if (window.confirm('Delete this adoption record?')) {
      try {
        await fetch(`${API_URL}/adoptions/${adoptionId}`, {
          method: 'DELETE'
        });

        fetchRecords();
      } catch (err) {
        console.error('Error deleting record:', err);
      }
    }
  };

  return (
    <div className="adoption-records-page">
      <h1>Adoption Records</h1>

      <table className="data-table">
        <thead>
          <tr>
            <th>ID</th>
            <th>Pet Name</th>
            <th>Adopter Name</th>
            <th>Email</th>
            <th>Phone</th>
            <th>Adoption Date</th>
            <th>Status</th>
            <th>Actions</th>
          </tr>
        </thead>

        <tbody>
          {records.map(record => (
            <tr key={record.adoption_id}>
              <td>{record.adoption_id}</td>
              <td>{record.pet_name}</td>
              <td>{record.adopter_name}</td>
              <td>{record.adopter_email}</td>
              <td>{record.adopter_phone}</td>
              <td>
                {record.adoption_date
                  ? new Date(record.adoption_date).toLocaleDateString()
                  : 'N/A'}
              </td>

              <td>
                <select
                  value={record.status}
                  onChange={(e) =>
                    handleStatusChange(record.adoption_id, e.target.value)
                  }
                  className={`status ${record.status?.toLowerCase()}`}
                >
                  <option value="Pending">Pending</option>
                  <option value="Approved">Approved</option>
                  <option value="Rejected">Rejected</option>
                </select>
              </td>

              <td>
                <button
                  onClick={() => handleDelete(record.adoption_id)}
                  className="delete-btn"
                >
                  Delete
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {records.length === 0 && (
        <p className="no-data">No adoption records found.</p>
      )}
    </div>
  );
}
// ============== MEDICAL RECORDS PAGE ==============
function MedicalRecordsPage() {
  const [records, setRecords] = useState([]);
  const [pets, setPets] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [editingRecord, setEditingRecord] = useState(null);

  const [formData, setFormData] = useState({
    pet_id: '',
    visit_date: '',
    veterinarian: '',
    diagnosis: '',
    treatment: '',
    medication: '',
    next_visit: '',
    cost: '',
    notes: ''
  });

  useEffect(() => {
    fetchRecords();
    fetchPets();
  }, []);

  const fetchRecords = async () => {
    try {
      const response = await fetch(`${API_URL}/medical-records`);
      const data = await response.json();

      if (Array.isArray(data)) {
        setRecords(data);
      } else {
        setRecords([]);
      }
    } catch (err) {
      console.error('Error fetching medical records:', err);
    }
  };

  const fetchPets = async () => {
    try {
      const response = await fetch(`${API_URL}/pets`);
      const data = await response.json();
      setPets(data);
    } catch (err) {
      console.error('Error fetching pets:', err);
    }
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleAdd = () => {
    setEditingRecord(null);
    setFormData({
      pet_id: '',
      visit_date: '',
      veterinarian: '',
      diagnosis: '',
      treatment: '',
      medication: '',
      next_visit: '',
      cost: '',
      notes: ''
    });
    setShowModal(true);
  };

  const handleEdit = (record) => {
    setEditingRecord(record);

    setFormData({
      pet_id: record.pet_id,
      visit_date: record.visit_date ? record.visit_date.split("T")[0] : "",
      veterinarian: record.veterinarian || "",
      diagnosis: record.diagnosis || "",
      treatment: record.treatment || "",
      medication: record.medication || "",
      next_visit: record.next_visit ? record.next_visit.split("T")[0] : "",
      cost: record.cost || "",
      notes: record.notes || ""
    });

    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const url = editingRecord
        ? `${API_URL}/medical-records/${editingRecord.record_id}`
        : `${API_URL}/medical-records`;

      const method = editingRecord ? 'PUT' : 'POST';

      await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });

      setShowModal(false);
      fetchRecords();
    } catch (err) {
      console.error('Error saving medical record:', err);
    }
  };

  const handleDelete = async (recordId) => {
    if (window.confirm("Delete this medical record?")) {
      try {
        await fetch(`${API_URL}/medical-records/${recordId}`, {
          method: "DELETE",
        });
        fetchRecords();
      } catch (err) {
        console.error("Error deleting record:", err);
      }
    }
  };

  return (
    <div className="medical-records-page">
      <div className="page-header">
        <h1>Medical Records</h1>
        <button onClick={handleAdd} className="add-btn">+ Add Medical Record</button>
      </div>

      <table className="data-table">
        <thead>
          <tr>
            <th>ID</th>
            <th>Pet Name</th>
            <th>Visit Date</th>
            <th>Veterinarian</th>
            <th>Diagnosis</th>
            <th>Cost</th>
            <th>Actions</th>
          </tr>
        </thead>

        <tbody>
          {records.map(record => (
            <tr key={record.record_id}>
              <td>{record.record_id}</td>
              <td>{record.pet_name}</td>
              <td>
                {record.visit_date
                  ? new Date(record.visit_date).toLocaleDateString()
                  : "N/A"}
              </td>
              <td>{record.veterinarian}</td>
              <td>{record.diagnosis}</td>
              <td>₹{record.cost}</td>
              <td>
                <button onClick={() => handleEdit(record)} className="edit-btn">Edit</button>
                <button onClick={() => handleDelete(record.record_id)} className="delete-btn">Delete</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {records.length === 0 && (
        <p className="no-data">No medical records found.</p>
      )}

      {showModal && (
        <div className="modal">
          <div className="modal-content">
            <h2>{editingRecord ? 'Edit Medical Record' : 'Add Medical Record'}</h2>

            <form onSubmit={handleSubmit}>
              <div className="form-row">
                <div className="form-group">
                  <label>Pet *</label>
                  <select
                    name="pet_id"
                    value={formData.pet_id}
                    onChange={handleChange}
                    required
                  >
                    <option value="">Select Pet</option>
                    {pets.map(pet => (
                      <option key={pet.pet_id} value={pet.pet_id}>
                        {pet.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="form-group">
                  <label>Visit Date *</label>
                  <input
                    type="date"
                    name="visit_date"
                    value={formData.visit_date}
                    onChange={handleChange}
                    required
                  />
                </div>
              </div>

              <div className="form-group">
                <label>Veterinarian</label>
                <input
                  type="text"
                  name="veterinarian"
                  value={formData.veterinarian}
                  onChange={handleChange}
                />
              </div>

              <div className="form-group">
                <label>Diagnosis</label>
                <textarea
                  name="diagnosis"
                  value={formData.diagnosis}
                  onChange={handleChange}
                  rows="2"
                />
              </div>

              <div className="form-group">
                <label>Treatment</label>
                <textarea
                  name="treatment"
                  value={formData.treatment}
                  onChange={handleChange}
                  rows="2"
                />
              </div>

              <div className="form-group">
                <label>Medication</label>
                <input
                  type="text"
                  name="medication"
                  value={formData.medication}
                  onChange={handleChange}
                />
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Next Visit</label>
                  <input
                    type="date"
                    name="next_visit"
                    value={formData.next_visit}
                    onChange={handleChange}
                  />
                </div>

                <div className="form-group">
                  <label>Cost</label>
                  <input
                    type="number"
                    step="0.01"
                    name="cost"
                    value={formData.cost}
                    onChange={handleChange}
                  />
                </div>
              </div>

              <div className="form-group">
                <label>Notes</label>
                <textarea
                  name="notes"
                  value={formData.notes}
                  onChange={handleChange}
                  rows="2"
                />
              </div>

              <div className="modal-actions">
                <button type="submit" className="submit-btn">Save</button>
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="cancel-btn"
                >
                  Cancel
                </button>
              </div>
            </form>

          </div>
        </div>
      )}
    </div>
  );
}
// ============== STAFF MANAGEMENT PAGE ==============
function StaffManagementPage() {
  const [staff, setStaff] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [editingStaff, setEditingStaff] = useState(null);

  const [formData, setFormData] = useState({
    full_name: '',
    employee_id: '',
    position: '',
    department: '',
    hire_date: '',
    salary: '',
    phone: '',
    email: '',
    address: '',
    emergency_contact: '',
    emergency_phone: '',
    status: 'Active'
  });

  useEffect(() => {
    fetchStaff();
  }, []);

  const fetchStaff = async () => {
    try {
      const response = await fetch(`${API_URL}/staff`);
      const data = await response.json();

      if (Array.isArray(data)) {
        setStaff(data);
      } else {
        setStaff([]);
      }

    } catch (err) {
      console.error('Error fetching staff:', err);
    }
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleAdd = () => {
    setEditingStaff(null);
    setFormData({
      full_name: '',
      employee_id: '',
      position: '',
      department: '',
      hire_date: '',
      salary: '',
      phone: '',
      email: '',
      address: '',
      emergency_contact: '',
      emergency_phone: '',
      status: 'Active'
    });
    setShowModal(true);
  };

  const handleEdit = (staffMember) => {
    setEditingStaff(staffMember);

    setFormData({
      full_name: staffMember.full_name,
      employee_id: staffMember.employee_id,
      position: staffMember.position,
      department: staffMember.department || '',
      hire_date: staffMember.hire_date ? staffMember.hire_date.split("T")[0] : '',
      salary: staffMember.salary || '',
      phone: staffMember.phone || '',
      email: staffMember.email || '',
      address: staffMember.address || '',
      emergency_contact: staffMember.emergency_contact || '',
      emergency_phone: staffMember.emergency_phone || '',
      status: staffMember.status
    });

    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const url = editingStaff
        ? `${API_URL}/staff/${editingStaff.staff_id}`
        : `${API_URL}/staff`;

      const method = editingStaff ? 'PUT' : 'POST';

      await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });

      setShowModal(false);
      fetchStaff();
    } catch (err) {
      console.error('Error saving staff:', err);
    }
  };

  const handleDelete = async (staffId) => {
    if (window.confirm("Delete this staff member?")) {
      try {
        await fetch(`${API_URL}/staff/${staffId}`, {
          method: "DELETE",
        });
        fetchStaff();
      } catch (err) {
        console.error("Error deleting staff:", err);
      }
    }
  };

  return (
    <div className="staff-management-page">
      <div className="page-header">
        <h1>Staff Management</h1>
        <button onClick={handleAdd} className="add-btn">+ Add New Staff</button>
      </div>

      <table className="data-table">
        <thead>
          <tr>
            <th>Employee ID</th>
            <th>Full Name</th>
            <th>Position</th>
            <th>Department</th>
            <th>Phone</th>
            <th>Email</th>
            <th>Hire Date</th>
            <th>Status</th>
            <th>Actions</th>
          </tr>
        </thead>

        <tbody>
          {staff.map(member => (
            <tr key={member.staff_id}>
              <td><strong>{member.employee_id}</strong></td>
              <td>{member.full_name}</td>
              <td>{member.position}</td>
              <td>{member.department}</td>
              <td>{member.phone}</td>
              <td>{member.email}</td>
              <td>
                {member.hire_date
                  ? new Date(member.hire_date).toLocaleDateString()
                  : "N/A"}
              </td>

              <td>
                <span className={`status ${member.status.toLowerCase()}`}>
                  {member.status}
                </span>
              </td>

              <td>
                <button onClick={() => handleEdit(member)} className="edit-btn">Edit</button>
                <button onClick={() => handleDelete(member.staff_id)} className="delete-btn">Delete</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {staff.length === 0 && (
        <p className="no-data">No staff members found.</p>
      )}

      {showModal && (
        <div className="modal">
          <div className="modal-content">
            <h2>{editingStaff ? 'Edit Staff Member' : 'Add Staff Member'}</h2>

            <form onSubmit={handleSubmit}>

              <div className="form-row">
                <div className="form-group">
                  <label>Full Name *</label>
                  <input type="text" name="full_name" value={formData.full_name}
                         onChange={handleChange} required />
                </div>

                <div className="form-group">
                  <label>Employee ID *</label>
                  <input type="text" name="employee_id" value={formData.employee_id}
                         onChange={handleChange} required />
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Position *</label>
                  <input type="text" name="position" value={formData.position}
                         onChange={handleChange} required />
                </div>

                <div className="form-group">
                  <label>Department</label>
                  <input type="text" name="department" value={formData.department}
                         onChange={handleChange} />
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Hire Date *</label>
                  <input type="date" name="hire_date" value={formData.hire_date}
                         onChange={handleChange} required />
                </div>

                <div className="form-group">
                  <label>Salary</label>
                  <input type="number" name="salary" step="0.01"
                         value={formData.salary} onChange={handleChange} />
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Phone</label>
                  <input type="tel" name="phone" value={formData.phone}
                         onChange={handleChange} />
                </div>

                <div className="form-group">
                  <label>Email</label>
                  <input type="email" name="email" value={formData.email}
                         onChange={handleChange} />
                </div>
              </div>

              <div className="form-group">
                <label>Address</label>
                <textarea name="address" value={formData.address}
                          onChange={handleChange} rows="2" />
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Emergency Contact</label>
                  <input type="text" name="emergency_contact"
                         value={formData.emergency_contact}
                         onChange={handleChange} />
                </div>

                <div className="form-group">
                  <label>Emergency Phone</label>
                  <input type="tel" name="emergency_phone"
                         value={formData.emergency_phone}
                         onChange={handleChange} />
                </div>
              </div>

              <div className="form-group">
                <label>Status</label>
                <select name="status" value={formData.status}
                        onChange={handleChange}>
                  <option value="Active">Active</option>
                  <option value="On Leave">On Leave</option>
                  <option value="Inactive">Inactive</option>
                </select>
              </div>

              <div className="modal-actions">
                <button type="submit" className="submit-btn">Save</button>
                <button type="button"
                        onClick={() => setShowModal(false)}
                        className="cancel-btn">Cancel</button>
              </div>

            </form>

          </div>
        </div>
      )}
    </div>
  );
}

// ============== FINAL EXPORT ==============
export default App;
