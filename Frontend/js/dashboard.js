/* ============================================
   GymPro - Dashboard Module
   ============================================ */

async function loadDashboardData() {
  const user = JSON.parse(localStorage.getItem('gymUser') || 'null');
  if (!user) return;

  // Update name
  document.getElementById('dashUserName').textContent = user.firstName;

  // Update stats
  if (user.stats) {
    document.getElementById('dashStreak').textContent = user.stats.currentStreak || 0;
    document.getElementById('dashCheckIns').textContent = user.stats.totalCheckIns || 0;
  }

  if (user.membership) {
    document.getElementById('dashMembership').textContent = user.membership.plan !== 'none' ? user.membership.plan : 'None';
  }

  // Try to load fresh data from API
  try {
    const data = await apiCall('/auth/me');
    if (data.success && data.user) {
      const u = data.user;
      document.getElementById('dashStreak').textContent = u.stats?.currentStreak || 0;
      document.getElementById('dashCheckIns').textContent = u.stats?.totalCheckIns || 0;
      document.getElementById('dashMembership').textContent = u.membership?.plan !== 'none' ? u.membership?.plan : 'None';

      // Update stored user
      localStorage.setItem('gymUser', JSON.stringify({
        ...user,
        stats: u.stats,
        membership: u.membership
      }));
    }
  } catch (error) {
    console.log('Could not refresh user data');
  }
}

async function checkIn() {
  try {
    const data = await apiCall('/attendance/checkin', {
      method: 'POST',
      body: JSON.stringify({ type: 'gym' })
    });

    if (data.success) {
      showToast(data.message, 'success');

      // Update UI
      document.getElementById('checkInBtn').style.display = 'none';
      document.getElementById('checkOutBtn').style.display = 'inline-flex';

      if (data.streak) {
        document.getElementById('dashStreak').textContent = data.streak;
      }

      const currentCheckIns = parseInt(document.getElementById('dashCheckIns').textContent) || 0;
      document.getElementById('dashCheckIns').textContent = currentCheckIns + 1;
    }
  } catch (error) {
    showToast(error.message || 'Check-in failed', 'error');
  }
}

async function checkOut() {
  try {
    const data = await apiCall('/attendance/checkout', {
      method: 'POST'
    });

    if (data.success) {
      showToast(data.message, 'success');
      document.getElementById('checkOutBtn').style.display = 'none';
      document.getElementById('checkInBtn').style.display = 'inline-flex';
    }
  } catch (error) {
    showToast(error.message || 'Check-out failed', 'error');
  }
}