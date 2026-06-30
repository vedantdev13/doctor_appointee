const http = require('http');

const options = {
  hostname: 'localhost',
  port: 5000,
  path: '/api/v1/auth/login',
  method: 'POST',
  headers: {
    'Content-Type': 'application/json'
  }
};

const req = http.request(options, (res) => {
  let data = '';
  res.on('data', (chunk) => { data += chunk; });
  res.on('end', () => {
    const response = JSON.parse(data);
    const token = response.token;
    if (!token) {
       console.log("Login failed!", response);
       process.exit(1);
    }
    
    // Now get doctors
    const options2 = {
      hostname: 'localhost',
      port: 5000,
      path: '/api/v1/admin/doctors',
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${token}`
      }
    };
    const req2 = http.request(options2, (res2) => {
      let data2 = '';
      res2.on('data', (chunk) => { data2 += chunk; });
      res2.on('end', () => {
        const response2 = JSON.parse(data2);
        const doctorId = response2.data.data[0]._id;
        
        console.log("Found doctor:", doctorId);
        
        // Now hit export
        const options3 = {
          hostname: 'localhost',
          port: 5000,
          path: `/api/v1/admin/doctors/${doctorId}/export/appointments`,
          method: 'GET',
          headers: {
            'Authorization': `Bearer ${token}`
          }
        };
        const req3 = http.request(options3, (res3) => {
          let data3 = '';
          res3.on('data', (chunk) => { data3 += chunk; });
          res3.on('end', () => {
             console.log("Export response code:", res3.statusCode);
             if (res3.statusCode !== 200) {
               console.log("Error body:", data3);
             } else {
               console.log("Export Success, length:", data3.length);
             }
             process.exit(0);
          });
        });
        req3.end();
      });
    });
    req2.end();
  });
});

req.write(JSON.stringify({ email: 'admin@example.com', password: 'password123' }));
req.end();
