// State Management
let schedules = JSON.parse(localStorage.getItem('chrono_schedules')) || [];
let currentFilter = 'all'; // all, remaining, past
let currentDate = new Date(); // For calendar display

// Service Worker Registration for background notifications
let swRegistration = null;
if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('sw.js')
    .then(registration => {
        swRegistration = registration;
    })
    .catch(err => console.error('Service Worker registration failed:', err));
}

// DOM Elements
const form = document.getElementById('schedule-form');
const scheduleItemsContainer = document.getElementById('schedule-items');
const filterBtns = document.querySelectorAll('.filter-btn');
const enableNotifBtn = document.getElementById('enable-notifications');

// Calendar Elements
const calendarGrid = document.getElementById('calendar-grid');
const currentMonthDisplay = document.getElementById('current-month-display');
const prevMonthBtn = document.getElementById('prev-month');
const nextMonthBtn = document.getElementById('next-month');
const dateInput = document.getElementById('date');

// App Initialization
function init() {
    // Set default date input to today
    const todayStr = new Date().toISOString().split('T')[0];
    if (!dateInput.value) dateInput.value = todayStr;

    // Set default time to current time + 1 hour, rounded to nearest 00 or 30
    const now = new Date();
    now.setHours(now.getHours() + 1);
    now.setMinutes(now.getMinutes() >= 30 ? 60 : 30);
    const timeStr = now.toTimeString().slice(0, 5);
    if (!document.getElementById('time').value) document.getElementById('time').value = timeStr;

    renderCalendar();
    renderSchedules();
    checkNotificationStatus();
    checkNotifications(); // 바로 한 번 체크

    // Start tick for real-time updates (every 5 seconds for faster testing)
    setInterval(() => {
        checkNotifications();
        renderSchedules(); // Re-render to update past/remaining state and D-Days
    }, 5000);
}

// Data Models & Utility Functions
function saveSchedules() {
    localStorage.setItem('chrono_schedules', JSON.stringify(schedules));
}

function generateId() {
    return Date.now().toString(36) + Math.random().toString(36).substr(2);
}

// Convert schedule date/time to Date object
function getScheduleDateTime(schedule) {
    return new Date(`${schedule.date}T${schedule.time}`);
}

// Get Status: remaining, past
function getStatus(schedule) {
    if (schedule.completed) return 'completed';
    const scheduleTime = getScheduleDateTime(schedule).getTime();
    const now = Date.now();
    return scheduleTime > now ? 'remaining' : 'past';
}

function calculateDDay(scheduleDateStr) {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    const scheduleDate = new Date(scheduleDateStr);
    scheduleDate.setHours(0, 0, 0, 0);
    
    const diffTime = scheduleDate - today;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)); 
    
    if (diffDays === 0) return 'D-Day';
    if (diffDays > 0) return `D-${diffDays}`;
    return `D+${Math.abs(diffDays)}`;
}

function getCategoryColor(category) {
    switch(category) {
        case 'Work': return '<i class="fa-solid fa-briefcase cat-work"></i>';
        case 'Personal': return '<i class="fa-solid fa-user cat-personal"></i>';
        case 'Shopping': return '<i class="fa-solid fa-cart-shopping cat-shopping"></i>';
        default: return '<i class="fa-solid fa-tag"></i>';
    }
}

// Notification System
function checkNotificationStatus() {
    if (!("Notification" in window)) {
        enableNotifBtn.style.display = 'none';
        return;
    }
    
    if (Notification.permission === "granted") {
        enableNotifBtn.classList.add('active');
        enableNotifBtn.innerHTML = '<i class="fa-solid fa-bell"></i>';
    }
}

enableNotifBtn.addEventListener('click', () => {
    if (!("Notification" in window)) {
        alert("이 브라우저는 알림을 지원하지 않습니다.");
        return;
    }
    
    if (Notification.permission !== "denied") {
        Notification.requestPermission().then(permission => {
            if (permission === "granted") {
                enableNotifBtn.classList.add('active');
                enableNotifBtn.innerHTML = '<i class="fa-solid fa-bell"></i>';
                alert("알림이 활성화되었습니다!");
            }
        });
    }
});

// Check if any notification needs to be fired
function checkNotifications() {
    const now = Date.now();
    let updated = false;

    schedules.forEach(schedule => {
        if (schedule.completed || schedule.notified || schedule.remind_at === "-1") return;
        
        const scheduleTime = getScheduleDateTime(schedule).getTime();
        const remindOffsetMs = parseInt(schedule.remind_at) * 60 * 1000;
        const triggerTime = scheduleTime - remindOffsetMs;
        
        if (now >= triggerTime && now - triggerTime < 24 * 60 * 60 * 1000) {
            
            // 1. Tab Title Blink
            let blinkCount = 0;
            const originalTitle = document.title;
            const blinkInterval = setInterval(() => {
                document.title = blinkCount % 2 === 0 ? `🔔 [알람] ${schedule.title}` : originalTitle;
                blinkCount++;
                if (blinkCount > 20) {
                    clearInterval(blinkInterval);
                    document.title = originalTitle;
                }
            }, 1000);

            // 2. Beep Sound
            try {
                const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
                const oscillator = audioCtx.createOscillator();
                const gainNode = audioCtx.createGain();
                oscillator.type = 'sine';
                oscillator.frequency.setValueAtTime(880, audioCtx.currentTime); // A5
                gainNode.gain.setValueAtTime(0.1, audioCtx.currentTime);
                oscillator.connect(gainNode);
                gainNode.connect(audioCtx.destination);
                oscillator.start();
                setTimeout(() => oscillator.stop(), 500);
            } catch(e) { console.log("Audio play failed", e); }

            // 3. System Notification
            if ("Notification" in window && Notification.permission === "granted") {
                const title = `[${schedule.category}] ${schedule.title}`;
                const options = {
                    body: `${schedule.time} 예정입니다. ${schedule.description || ''}`,
                    icon: '/favicon.ico'
                };
                
                if (swRegistration) {
                    swRegistration.showNotification(title, options);
                } else {
                    new Notification(title, options);
                }
            } else {
                // Fallback for denied permissions
                setTimeout(() => {
                    alert(`[알람] ${schedule.title}\n시간: ${schedule.time} 예정\n${schedule.description || ''}`);
                }, 100);
            }
            
            schedule.notified = true;
            updated = true;
        } else if (now >= triggerTime) {
            // Mark very old schedules as notified silently
            schedule.notified = true;
            updated = true;
        }
    });

    if (updated) {
        saveSchedules();
        renderSchedules();
    }
}


// Event Listeners
form.addEventListener('submit', (e) => {
    e.preventDefault();
    
    const newSchedule = {
        id: generateId(),
        title: document.getElementById('title').value,
        date: document.getElementById('date').value,
        time: document.getElementById('time').value,
        category: document.getElementById('category').value,
        remind_at: document.getElementById('remind_at').value, // minutes or -1
        description: document.getElementById('description').value,
        completed: false,
        notified: false,
        createdAt: Date.now()
    };
    
    schedules.push(newSchedule);
    saveSchedules();
    renderSchedules();
    renderCalendar(); // Update calendar markers
    
    // Reset form mostly but keep date
    form.reset();
    document.getElementById('date').value = newSchedule.date;
});

filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
        filterBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        currentFilter = btn.dataset.filter;
        renderSchedules();
    });
});

// Calendar Logic
prevMonthBtn.addEventListener('click', () => {
    currentDate.setMonth(currentDate.getMonth() - 1);
    renderCalendar();
});

nextMonthBtn.addEventListener('click', () => {
    currentDate.setMonth(currentDate.getMonth() + 1);
    renderCalendar();
});

function renderCalendar() {
    calendarGrid.innerHTML = '';
    
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();
    
    const monthNames = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
    currentMonthDisplay.textContent = `${monthNames[month]} ${year}`;
    
    const firstDayOfMonth = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    
    const today = new Date();
    
    // Create empty slots for days before the 1st
    for (let i = 0; i < firstDayOfMonth; i++) {
        const emptyDiv = document.createElement('div');
        emptyDiv.className = 'cal-day empty';
        calendarGrid.appendChild(emptyDiv);
    }
    
    // Create day slots
    for (let i = 1; i <= daysInMonth; i++) {
        const dayDiv = document.createElement('div');
        dayDiv.className = 'cal-day';
        dayDiv.textContent = i;
        
        // Check if today
        if (year === today.getFullYear() && month === today.getMonth() && i === today.getDate()) {
            dayDiv.classList.add('today');
        }
        
        // Format date string to match schedule.date (YYYY-MM-DD)
        const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(i).padStart(2, '0')}`;
        
        // Check if schedule exists for this date
        const hasSchedule = schedules.some(s => s.date === dateStr);
        if (hasSchedule) {
            dayDiv.classList.add('has-schedule');
        }
        
        // Selection Logic
        if (dateInput.value === dateStr) {
            dayDiv.classList.add('selected');
        }
        
        dayDiv.addEventListener('click', () => {
            dateInput.value = dateStr;
            renderCalendar(); // re-render to update selected styling
            
            // Optionally, filter the list to only show this day's schedules
            // but requirements say "정렬: 등록 순서가 아닌, 시간 순으로 리스트를 재배치합니다"
            // We'll just update the input field for easy adding.
        });
        
        calendarGrid.appendChild(dayDiv);
    }
}

// List Rendering Logic
function renderSchedules() {
    scheduleItemsContainer.innerHTML = '';
    
    // 1. Sort Chronologically
    let sortedSchedules = [...schedules].sort((a, b) => {
        return getScheduleDateTime(a) - getScheduleDateTime(b);
    });
    
    // 2. Filter
    const filteredSchedules = sortedSchedules.filter(schedule => {
        if (currentFilter === 'all') return true;
        const status = getStatus(schedule);
        if (currentFilter === 'remaining') return status === 'remaining' || status === 'completed'; // Maybe don't show completed in remaining? Let's hide completed from remaining if strict.
        if (currentFilter === 'past') return status === 'past';
        return true;
    });
    
    if (filteredSchedules.length === 0) {
        scheduleItemsContainer.innerHTML = `
            <div class="empty-state">
                <i class="fa-regular fa-calendar-xmark"></i>
                <p>표시할 일정이 없습니다.</p>
            </div>
        `;
        return;
    }
    
    filteredSchedules.forEach(schedule => {
        const status = getStatus(schedule);
        let cardClass = status; // remaining, past, completed
        
        if (status === 'remaining' && schedule.notified) {
            cardClass = 'notified';
        } else if (status === 'remaining') {
            cardClass = 'active';
        }
        
        const dDayStr = calculateDDay(schedule.date);
        
        const card = document.createElement('div');
        card.className = `schedule-card ${cardClass}`;
        
        card.innerHTML = `
            <div class="card-checkbox">
                <input type="checkbox" class="custom-checkbox" ${schedule.completed ? 'checked' : ''} data-id="${schedule.id}">
            </div>
            <div class="card-content">
                <div class="card-header">
                    <h3 class="card-title">${schedule.title}</h3>
                    <span class="d-day-badge">${dDayStr}</span>
                </div>
                <div class="card-meta">
                    <div class="meta-item">
                        <i class="fa-regular fa-calendar"></i> ${schedule.date}
                    </div>
                    <div class="meta-item">
                        <i class="fa-regular fa-clock"></i> ${schedule.time}
                    </div>
                    <div class="meta-item card-category">
                        ${getCategoryColor(schedule.category)} ${schedule.category}
                    </div>
                </div>
                ${schedule.description ? `<p class="card-desc">${schedule.description}</p>` : ''}
            </div>
            <button class="delete-btn" data-id="${schedule.id}" title="일정 삭제">
                <i class="fa-solid fa-trash"></i>
            </button>
        `;
        
        scheduleItemsContainer.appendChild(card);
    });
    
    // Attach event listeners for checkboxes and delete buttons
    document.querySelectorAll('.custom-checkbox').forEach(cb => {
        cb.addEventListener('change', (e) => {
            const id = e.target.dataset.id;
            const index = schedules.findIndex(s => s.id === id);
            if (index !== -1) {
                schedules[index].completed = e.target.checked;
                saveSchedules();
                renderSchedules();
            }
        });
    });
    
    document.querySelectorAll('.delete-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const id = e.currentTarget.dataset.id;
            schedules = schedules.filter(s => s.id !== id);
            saveSchedules();
            renderSchedules();
            renderCalendar();
        });
    });
}

// Start app
init();
