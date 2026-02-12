// Data Storage
let currentUser = null;
let allLeaves = [
    {id: 1, user: 'emp1', type: 'vacation', start: '2026-01-25', end: '2026-01-27', status: 'pending', reason: 'Family vacation', applied: '2026-01-18'},
    {id: 2, user: 'emp2', type: 'sick', start: '2026-01-20', end: '2026-01-20', status: 'approved', reason: 'High fever', applied: '2026-01-19'},
    {id: 3, user: 'emp1', type: 'personal', start: '2026-01-15', end: '2026-01-15', status: 'approved', reason: 'Personal work', applied: '2026-01-14'},
    {id: 4, user: 'emp3', type: 'vacation', start: '2026-01-28', end: '2026-01-30', status: 'approved', reason: 'Annual leave', applied: '2026-01-20'}
];

let leaveBalances = {
    emp1: {vacation: 20, sick: 10, personal: 5},
    emp2: {vacation: 18, sick: 9, personal: 5},
    emp3: {vacation: 15, sick: 10, personal: 4}
};

// Users
const users = {
    emp1: { role: 'employee', name: 'Employee 1', fullName: 'Rahul Sharma' },
    manager1: { role: 'manager', name: 'Manager 1', fullName: 'Anita Manager' }
};

// Initialize
document.addEventListener('DOMContentLoaded', function() {
    // Enter key login
    document.getElementById('username').addEventListener('keypress', (e) => e.key === 'Enter' && login());
    document.getElementById('password').addEventListener('keypress', (e) => e.key === 'Enter' && login());
    
    // Set min date
    const today = new Date().toISOString().split('T')[0];
    document.getElementById('startDate').min = today;
    document.getElementById('endDate').min = today;
});

// Login
function login() {
    const username = document.getElementById('username').value.trim();
    const password = document.getElementById('password').value;
    
    if (username === 'emp1' && password === '123') {
        currentUser = users.emp1;
        document.body.classList.add('employee-logged-in');
    } 
    else if (username === 'manager1' && password === '123') {
        currentUser = users.manager1;
        document.body.classList.add('manager-logged-in');
    } 
    else {
        alert('❌ Invalid credentials!');
        document.querySelector('.login-card').style.animation = 'shake 0.5s';
        return;
    }
    
    // Switch screens
    document.getElementById('loginScreen').classList.add('hidden');
    document.getElementById('mainApp').classList.remove('hidden');
    
    // Update UI
    document.getElementById('userName').textContent = currentUser.name;
    document.getElementById('userRole').textContent = currentUser.role.toUpperCase();
    
    updateDashboard();
    showSection('dashboard');
}

// Show Section
function showSection(sectionId) {
    // Update navigation
    document.querySelectorAll('.nav-link').forEach(link => link.classList.remove('active'));
    event.target.classList.add('active');
    
    // Show section
    document.querySelectorAll('.section').forEach(section => {
        section.classList.remove('active');
        section.style.display = 'none';
    });
    document.getElementById(sectionId).style.display = 'block';
    document.getElementById(sectionId).classList.add('active');
    
    // Execute section logic
    if (sectionId === 'requests') renderMyRequests();
    if (sectionId === 'pending') renderPendingRequests();
    if (sectionId === 'calendar') renderCalendar();
    if (sectionId === 'apply') resetApplyForm();
}

// Update Dashboard
function updateDashboard() {
    if (currentUser.role === 'employee') {
        const empLeaves = allLeaves.filter(l => l.user === 'emp1');
        const approved = empLeaves.filter(l => l.status === 'approved').length;
        const pending = empLeaves.filter(l => l.status === 'pending').length;
        
        document.getElementById('empTotalRequests').textContent = empLeaves.length;
        document.getElementById('empApproved').textContent = approved;
        document.getElementById('empPending').textContent = pending;
        document.getElementById('empBalance').textContent = 
            `${leaveBalances.emp1.vacation}V + ${leaveBalances.emp1.sick}S + ${leaveBalances.emp1.personal}P`;
    } else {
        const pendingCount = allLeaves.filter(l => l.status === 'pending').length;
        document.getElementById('mgrPending').textContent = pendingCount;
        document.getElementById('mgrUpcoming').textContent = 5; // Demo
    }
}

// Apply Leave Form
document.getElementById('leaveForm').addEventListener('submit', function(e) {
    e.preventDefault();
    
    const startDate = document.getElementById('startDate').value;
    const endDate = document.getElementById('endDate').value;
    
    if (new Date(startDate) > new Date(endDate)) {
        alert('❌ End date must be after start date!');
        return;
    }
    
    const newLeave = {
        id: Math.max(...allLeaves.map(l => l.id)) + 1,
        user: 'emp1',
        type: document.getElementById('leaveType').value,
        start: startDate,
        end: endDate,
        status: 'pending',
        reason: document.getElementById('reason').value,
        applied: new Date().toISOString().split('T')[0]
    };
    
    allLeaves.push(newLeave);
    alert('✅ Leave request submitted! Awaiting manager approval.');
    
    updateDashboard();
    showSection('requests');
    this.reset();
});

// Render My Requests
function renderMyRequests() {
    const tbody = document.getElementById('myRequestsTbody');
    const myLeaves = allLeaves.filter(l => l.user === 'emp1');
    
    tbody.innerHTML = myLeaves.map(leave => `
        <tr>
            <td><span class="badge bg-primary">${leave.id}</span></td>
            <td><i class="fas fa-${leave.type === 'vacation' ? 'sun' : leave.type === 'sick' ? 'thermometer-half' : 'user'} me-2"></i>${leave.type}</td>
            <td><span class="fw-bold">${leave.start} → ${leave.end}</span></td>
            <td>
                <span class="badge bg-${leave.status === 'approved' ? 'success' : leave.status === 'rejected' ? 'danger' : 'warning'} fs-6 px-3 py-2">
                    ${leave.status.toUpperCase()}
                </span>
            </td>
            <td>${leave.applied}</td>
            <td>
                ${leave.status === 'pending' ? '<span class="badge bg-info">Waiting...</span>' : 
                  leave.status === 'approved' ? '<i class="fas fa-check-circle text-success fa-lg"></i>' : 
                  '<i class="fas fa-times-circle text-danger fa-lg"></i>'}
            </td>
        </tr>
    `).join('');
}

// Render Pending Requests (Manager)
function renderPendingRequests() {
    const tbody = document.getElementById('pendingRequestsTbody');
    const pending = allLeaves.filter(l => l.status === 'pending');
    
    tbody.innerHTML = pending.map(leave => `
        <tr>
            <td><span class="badge bg-primary">${leave.id}</span></td>
            <td>
                <div class="fw-bold">${leave.user.toUpperCase()}</div>
                <small class="text-muted">Employee ID: ${leave.user}</small>
            </td>
            <td><span class="badge bg-${leave.type === 'vacation' ? 'info' : 'secondary'}">${leave.type}</span></td>
            <td><strong>${leave.start} → ${leave.end}</strong></td>
            <td>${leave.reason.substring(0, 50)}${leave.reason.length > 50 ? '...' : ''}</td>
            <td>${leave.applied}</td>
            <td>
                <div class="btn-group" role="group">
                    <button class="btn btn-success btn-sm" onclick="managerApprove(${leave.id})" title="Approve">
                        <i class="fas fa-check"></i>
                    </button>
                    <button class="btn btn-danger btn-sm" onclick="managerReject(${leave.id})" title="Reject">
                        <i class="fas fa-times"></i>
                    </button>
                </div>
            </td>
        </tr>
    `).join('');
}

// Manager Actions
function managerApprove(id) {
    const leave = allLeaves.find(l => l.id === id);
    if (leave) {
        leave.status = 'approved';
        const days = Math.ceil((new Date(leave.end) - new Date(leave.start)) / (1000*60*60*24)) + 1;
        leaveBalances[leave.user][leave.type] = Math.max(0, leaveBalances[leave.user][leave.type] - days);
        alert(`✅ ${leave.user.toUpperCase()}'s leave APPROVED!`);
        renderPendingRequests();
        updateDashboard();
    }
}

function managerReject(id) {
    const leave = allLeaves.find(l => l.id === id);
    if (leave) {
        leave.status = 'rejected';
        alert(`❌ ${leave.user.toUpperCase()}'s leave REJECTED!`);
        renderPendingRequests();
        updateDashboard();
    }
}

// Calendar
function renderCalendar() {
    const grid = document.getElementById('calendarGrid');
    const startDate = new Date('2026-01-01');
    grid.innerHTML = '';
    
    for (let i = 0; i < 42; i++) { // 6 weeks
        const date = new Date(startDate);
        date.setDate(startDate.getDate() + i);
        const dateStr = date.toISOString().split('T')[0];
        
        const dayDiv = document.createElement('div');
        dayDiv.className = 'calendar-day';
        
        let className = '';
        let tooltip = '';
        
        // Check leaves
        const leave = allLeaves.find(l => {
            const leaveStart = new Date(l.start);
            const leaveEnd = new Date(l.end);
            return date >= leaveStart && date <= leaveEnd;
        });
        
        if (leave) {
            className = leave.status === 'approved' ? 'leave-day' : 'pending-day';
            tooltip = `${leave.user}: ${leave.type} (${leave.status})`;
        }
        
        dayDiv.className += ` ${className}`;
        dayDiv.innerHTML = `
            <div class="fw-bold fs-5 mb-1">${date.getDate()}</div>
            <div class="text-muted small">${date.toLocaleDateString('en-US', {weekday: 'short'})}</div>
        `;
        dayDiv.title = tooltip;
        grid.appendChild(dayDiv);
    }
}

// Utility Functions
function resetApplyForm() {
    document.getElementById('leaveForm').reset();
    const today = new Date().toISOString().split('T')[0];
    document.getElementById('startDate').min = today;
    document.getElementById('endDate').min = today;
}

function logout() {
    if (confirm('Are you sure you want to logout?')) {
        document.body.classList.remove('employee-logged-in', 'manager-logged-in');
        document.getElementById('mainApp').classList.add('hidden');
        document.getElementById('loginScreen').classList.remove('hidden');
        document.getElementById('username').value = 'emp1';
        document.getElementById('password').value = '123';
        currentUser = null;
    }
}

// Add shake animation to CSS (inline)
const style = document.createElement('style');
style.textContent = `
    @keyframes shake {
        0%, 100% { transform: translateX(0); }
        25% { transform: translateX(-10px); }
        75% { transform: translateX(10px); }
    }
`;
document.head.appendChild(style);
``