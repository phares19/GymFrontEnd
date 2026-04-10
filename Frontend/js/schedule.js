/* ============================================
   GymPro - Schedule Module
   ============================================ */

let allClasses = [];
let currentFilter = 'all';

async function loadSchedule() {
  const grid = document.getElementById('scheduleGrid');
  
  try {
    const data = await apiCall('/schedule');
    
    if (data.success) {
      allClasses = data.classes || [];
      renderSchedule(allClasses);
    }
  } catch (error) {
    // Fallback with demo data if backend is not running
    console.log('Loading demo schedule data');
    allClasses = getDemoSchedule();
    renderSchedule(allClasses);
  }
}

function renderSchedule(classes) {
  const grid = document.getElementById('scheduleGrid');
  
  if (!classes || classes.length === 0) {
    grid.innerHTML = `
      <div class="empty-state">
        <i class="fas fa-calendar-alt" style="font-size:48px; color:var(--primary); margin-bottom:16px; display:block;"></i>
        <p>No classes scheduled for this day. Check back soon!</p>
      </div>
    `;
    return;
  }

  grid.innerHTML = classes.map(cls => `
    <div class="schedule-card" data-day="${cls.day}" data-type="${cls.type}">
      <div class="schedule-time">
        <span class="time">${cls.startTime} - ${cls.endTime}</span>
        <span class="day">${cls.day}</span>
      </div>
      <div class="schedule-info">
        <h4>${cls.title}</h4>
        <div class="meta">
          <span><i class="fas fa-user"></i> ${cls.trainerName || 'TBD'}</span>
          <span><i class="fas fa-map-marker-alt"></i> ${cls.room || 'Main Floor'}</span>
          <span><i class="fas fa-clock"></i> ${cls.duration || 60} min</span>
          <span class="difficulty-badge ${cls.difficulty}">${cls.difficulty?.replace('-', ' ') || 'All Levels'}</span>
        </div>
      </div>
      <div class="schedule-spots">
        <span class="count" style="color: ${(cls.capacity - (cls.enrolled?.length || 0)) <= 3 ? '#F44336' : 'var(--primary)'}">${cls.capacity - (cls.enrolled?.length || 0)}</span>
        <span class="label">Spots Left</span>
      </div>
      <div>
        <button class="btn btn-primary btn-sm" onclick="enrollInClass('${cls._id || cls.id}', '${cls.title}')">
          <i class="fas fa-plus"></i> Book
        </button>
      </div>
    </div>
  `).join('');
}

async function enrollInClass(classId, className) {
  const token = localStorage.getItem('gymToken');
  if (!token) {
    showToast('Please login or register to book a class', 'info');
    openModal('loginModal');
    return;
  }

  try {
    const data = await apiCall(`/schedule/${classId}/enroll`, {
      method: 'POST'
    });

    if (data.success) {
      showToast(data.message, 'success');
      loadSchedule(); // Refresh
    }
  } catch (error) {
    showToast(error.message || 'Unable to enroll', 'error');
  }
}

// Schedule Filters
document.querySelectorAll('.filter-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');

    const day = btn.getAttribute('data-day');
    currentFilter = day;

    if (day === 'all') {
      renderSchedule(allClasses);
    } else {
      const filtered = allClasses.filter(c => c.day === day);
      renderSchedule(filtered);
    }
  });
});

// Demo schedule data (used when backend is not running)
function getDemoSchedule() {
  return [
    { id: '1', title: 'Morning Yoga Flow', type: 'yoga', day: 'Monday', startTime: '06:30', endTime: '07:30', trainerName: 'Sarah Williams', room: 'Studio A', capacity: 25, enrolled: Array(18), difficulty: 'all-levels', duration: 60 },
    { id: '2', title: 'HIIT Blast', type: 'hiit', day: 'Monday', startTime: '08:00', endTime: '08:45', trainerName: 'James Rodriguez', room: 'Main Floor', capacity: 30, enrolled: Array(27), difficulty: 'intermediate', duration: 45 },
    { id: '3', title: 'Strength Foundations', type: 'strength', day: 'Monday', startTime: '10:00', endTime: '11:00', trainerName: 'Mike Johnson', room: 'Weight Room', capacity: 20, enrolled: Array(12), difficulty: 'beginner', duration: 60 },
    { id: '4', title: 'Boxing Fundamentals', type: 'boxing', day: 'Tuesday', startTime: '07:00', endTime: '07:50', trainerName: 'James Rodriguez', room: 'Boxing Ring', capacity: 15, enrolled: Array(14), difficulty: 'beginner', duration: 50 },
    { id: '5', title: 'Power CrossFit', type: 'crossfit', day: 'Tuesday', startTime: '09:00', endTime: '10:00', trainerName: 'Emily Chen', room: 'CrossFit Zone', capacity: 20, enrolled: Array(16), difficulty: 'advanced', duration: 60 },
    { id: '6', title: 'Spin & Burn', type: 'spinning', day: 'Wednesday', startTime: '06:00', endTime: '06:45', trainerName: 'Mike Johnson', room: 'Spin Studio', capacity: 20, enrolled: Array(20), difficulty: 'intermediate', duration: 45 },
    { id: '7', title: 'Zen Yoga', type: 'yoga', day: 'Wednesday', startTime: '12:00', endTime: '13:00', trainerName: 'Sarah Williams', room: 'Studio A', capacity: 25, enrolled: Array(10), difficulty: 'beginner', duration: 60 },
    { id: '8', title: 'HIIT Elite', type: 'hiit', day: 'Thursday', startTime: '07:00', endTime: '07:45', trainerName: 'Emily Chen', room: 'Main Floor', capacity: 25, enrolled: Array(22), difficulty: 'advanced', duration: 45 },
    { id: '9', title: 'Full Body Strength', type: 'strength', day: 'Thursday', startTime: '17:00', endTime: '18:00', trainerName: 'Mike Johnson', room: 'Weight Room', capacity: 20, enrolled: Array(8), difficulty: 'intermediate', duration: 60 },
    { id: '10', title: 'Kickboxing Cardio', type: 'boxing', day: 'Friday', startTime: '08:00', endTime: '08:50', trainerName: 'James Rodriguez', room: 'Boxing Ring', capacity: 15, enrolled: Array(11), difficulty: 'all-levels', duration: 50 },
    { id: '11', title: 'Weekend Warriors CrossFit', type: 'crossfit', day: 'Saturday', startTime: '09:00', endTime: '10:00', trainerName: 'Emily Chen', room: 'CrossFit Zone', capacity: 25, enrolled: Array(19), difficulty: 'all-levels', duration: 60 },
    { id: '12', title: 'Sunday Stretch & Restore', type: 'yoga', day: 'Sunday', startTime: '10:00', endTime: '11:00', trainerName: 'Sarah Williams', room: 'Studio A', capacity: 30, enrolled: Array(14), difficulty: 'beginner', duration: 60 }
  ];
}