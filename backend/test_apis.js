

async function runTests() {
  const BASE_URL = 'http://localhost:5000/api/v1';
  console.log('--- STARTING API TESTS ---');

  let patientToken = '';
  let doctorToken = '';

  // 1. REGISTER PATIENT
  console.log('\n1. Register Patient');
  const regRes = await fetch(`${BASE_URL}/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      fullName: 'John Patient',
      email: `john.patient${Date.now()}@example.com`,
      phoneNumber: `+1${Date.now()}`,
      password: 'password123',
      role: 'patient'
    })
  });
  const regData = await regRes.json();
  console.log('Status:', regRes.status);
  console.log('Response:', regData);
  patientToken = regData.data?.token;

  // 2. REGISTER DOCTOR
  console.log('\n2. Register Doctor');
  const docRegRes = await fetch(`${BASE_URL}/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      fullName: 'Jane Doctor',
      email: `jane.doctor${Date.now()}@example.com`,
      phoneNumber: `+1${Date.now() + 1}`,
      password: 'password123',
      role: 'doctor'
    })
  });
  const docRegData = await docRegRes.json();
  console.log('Status:', docRegRes.status);
  console.log('Response:', docRegData);
  doctorToken = docRegData.data?.token;

  // 3. LOGIN (Test JWT)
  console.log('\n3. Login (Testing JWT generation)');
  const loginRes = await fetch(`${BASE_URL}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      email: docRegData.data?.user?.email,
      password: 'password123'
    })
  });
  const loginData = await loginRes.json();
  console.log('Status:', loginRes.status);
  console.log('Response:', loginData);

  // 4. PROTECTED ROUTE (GET ME)
  console.log('\n4. Protected Route (GET /auth/me)');
  const meRes = await fetch(`${BASE_URL}/auth/me`, {
    method: 'GET',
    headers: { 'Authorization': `Bearer ${doctorToken}` }
  });
  const meData = await meRes.json();
  console.log('Status:', meRes.status);
  console.log('Response:', meData);

  // 5. DOCTOR PROFILE CREATION
  console.log('\n5. Doctor Profile Creation');
  const profileRes = await fetch(`${BASE_URL}/doctors/profile`, {
    method: 'POST',
    headers: { 
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${doctorToken}`
    },
    body: JSON.stringify({
      specialization: 'Cardiology',
      qualifications: ['MBBS', 'MD'],
      experienceYears: 10,
      consultationFee: 150,
      clinicName: 'Heart Care Center',
      clinicAddress: '123 Main St',
      city: 'New York',
      state: 'NY'
    })
  });
  const profileData = await profileRes.json();
  console.log('Status:', profileRes.status);
  console.log('Response:', profileData);

  // 6. DOCTOR LISTING
  console.log('\n6. Doctor Listing (Public)');
  const listRes = await fetch(`${BASE_URL}/doctors`, {
    method: 'GET'
  });
  const listData = await listRes.json();
  console.log('Status:', listRes.status);
  console.log('Response:', listData);
}

runTests();
