// Node 18+ has global fetch

async function testAvailability() {
  const baseUrl = 'http://localhost:5000/api/v1';
  console.log('--- STARTING AVAILABILITY TESTS ---');

  try {
    // 1. Register a doctor
    const email = `doctor_test_${Date.now()}@example.com`;
    console.log(`\nRegistering new doctor: ${email}`);
    const regRes = await fetch(`${baseUrl}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        fullName: 'Dr. John Test',
        email: email,
        phoneNumber: `+1${Date.now().toString().slice(-10)}`,
        password: 'password123',
        role: 'doctor'
      })
    });
    const regData = await regRes.json();
    if (!regRes.ok) throw new Error(regData.message || 'Failed to register');
    
    const token = regData.data.token;
    console.log('Registration successful! Token received.');

    // 2. Create Profile with Valid Availability
    console.log('\nCreating doctor profile with valid availability...');
    const validPayload = {
      specialization: 'Cardiology',
      qualifications: ['MBBS', 'MD'],
      experienceYears: 10,
      consultationFee: 500,
      clinicName: 'Heart Care Center',
      clinicAddress: '123 Main St',
      city: 'Metropolis',
      state: 'NY',
      availability: [
        {
          day: 'Monday',
          startTime: '09:00',
          endTime: '17:00',
          slotDuration: 30
        }
      ]
    };

    const createRes = await fetch(`${baseUrl}/doctors/profile`, {
      method: 'POST',
      headers: { 
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify(validPayload)
    });
    const createData = await createRes.json();
    console.log('Create Profile Response:', JSON.stringify(createData, null, 2));

    // 3. Update Profile with Invalid Availability (Invalid Day)
    console.log('\nTesting validation: Invalid Day...');
    const invalidDayPayload = {
      availability: [
        {
          day: 'Funday', // Invalid enum
          startTime: '09:00',
          endTime: '17:00',
          slotDuration: 30
        }
      ]
    };
    const invDayRes = await fetch(`${baseUrl}/doctors/profile`, {
      method: 'PUT',
      headers: { 
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify(invalidDayPayload)
    });
    const invDayData = await invDayRes.json();
    console.log('Invalid Day Response:', JSON.stringify(invDayData, null, 2));

    // 4. Update Profile with Invalid Availability (Invalid Slot Duration)
    console.log('\nTesting validation: Invalid Slot Duration...');
    const invalidSlotPayload = {
      availability: [
        {
          day: 'Tuesday',
          startTime: '09:00',
          endTime: '17:00',
          slotDuration: 45 // Invalid enum
        }
      ]
    };
    const invSlotRes = await fetch(`${baseUrl}/doctors/profile`, {
      method: 'PUT',
      headers: { 
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify(invalidSlotPayload)
    });
    const invSlotData = await invSlotRes.json();
    console.log('Invalid Slot Response:', JSON.stringify(invSlotData, null, 2));

    // 5. Get My Profile to verify it saved the valid one successfully
    console.log('\nFetching profile to verify saved availability...');
    const getRes = await fetch(`${baseUrl}/doctors/me/profile`, {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    const getData = await getRes.json();
    console.log('Get Profile Response:', JSON.stringify(getData, null, 2));

  } catch (error) {
    console.error('Test Failed:', error.message);
  }
}

testAvailability();
