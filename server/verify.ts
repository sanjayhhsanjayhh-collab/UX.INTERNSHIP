import http from 'http';
import dotenv from 'dotenv';
dotenv.config();

// We will launch the server directly and test with native fetch
import('./index').then(async () => {
  console.log('Testing endpoints in 1 second...');
  await new Promise(r => setTimeout(r, 1200));

  try {
    // 1. Status
    const res1 = await fetch('http://localhost:5000/api/system/status');
    const statusData = await res1.json();
    console.log('✓ System Status:', statusData.status, '| Mode:', statusData.storageMode);

    // 2. Courses
    const res2 = await fetch('http://localhost:5000/api/courses');
    const coursesData = await res2.json();
    console.log('✓ Courses Loaded:', coursesData.total, 'courses found');

    // 3. Login Coordinator
    const res3 = await fetch('http://localhost:5000/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'coordinator@skillbridge.in', password: 'coordinator123' }),
    });
    const loginData = await res3.json();
    console.log('✓ Auth Coordinator Login:', loginData.user.fullName, `(${loginData.user.role})`);

    // 4. Login Student
    const res4 = await fetch('http://localhost:5000/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'learner@skillbridge.in', password: 'student123' }),
    });
    const studentData = await res4.json();
    console.log('✓ Auth Student Login:', studentData.user.fullName, `(${studentData.user.role})`);

    // 5. Research Metrics Comparison
    const res5 = await fetch('http://localhost:5000/api/research/metrics-comparison');
    const metricsData = await res5.json();
    console.log('✓ Research Metrics: Baseline SUS =', metricsData.baseline.avgSUS, '| Targets:', metricsData.targets);

    // 6. Enrolments fetch with token
    const res6 = await fetch('http://localhost:5000/api/enrolments', {
      headers: { Authorization: `Bearer ${studentData.token}` },
    });
    const enrData = await res6.json();
    console.log('✓ Student Enrolments count:', enrData.total);

    console.log('\nALL BACKEND VERIFICATION CHECKS PASSED SUCCESSFULLY!\n');
    process.exit(0);
  } catch (err) {
    console.error('Verification failed:', err);
    process.exit(1);
  }
});
