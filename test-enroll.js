const axios = require('axios');

const token = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6MSwicm9sZSI6InN1cGVyLWFkbWluIiwiaWF0IjoxNzc0MDIyODYzLCJleHAiOjE3NzQwMjY0NjN9.dJ9xF2ufZdDloaoIMiocMIlLuIkfp0lqDivsWwqtPc4';

const payload = {
  name: 'Priya Patel',
  email: 'priya.patel@example.com',
  phone: '8765432109',
  program: 'Diploma in Computer Engineering',
  semester: 1,
  academicYear: '2024-2025',
  fatherName: 'Rajesh Patel',
  motherName: 'Sunita Patel',
  address: '45 Green Park Avenue, Pune',
  dob: '2008-09-22',
  gender: 'Female',
  applicationId: '010bb924-c8ba-4b28-8eaa-8d7ed4610d85'
};

axios.post('http://localhost:5000/api/students/enroll', payload, {
  headers: { Authorization: `Bearer ${token}` }
})
.then(r => console.log('Response:', JSON.stringify(r.data, null, 2)))
.catch(e => console.error('Error:', e.response ? e.response.data : e.message));
