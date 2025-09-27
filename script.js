// Global Variables
let currentDate = new Date();
let currentTab = 'calendar';
let events = JSON.parse(localStorage.getItem('milkahub_events') || '[]');
let tasks = JSON.parse(localStorage.getItem('milkahub_tasks') || '[]');
let notes = JSON.parse(localStorage.getItem('milkahub_notes') || '[]');
let files = JSON.parse(localStorage.getItem('milkahub_files') || '[]');
let activity = JSON.parse(localStorage.getItem('milkahub_activity') || '[]');
let settings = JSON.parse(localStorage.getItem('milkahub_settings') || '{}');

// Initialize App
document.addEventListener('DOMContentLoaded', function() {
    initializeApp();
    setupEventListeners();
    loadInitialData();
});

function initializeApp() {
    // Set current month display
    updateCalendarHeader();
    renderCalendar();
    
    // Load saved settings
    loadSettings();
    
    // Apply theme
    applyTheme();
    
    // Show initial tab
    showTab('calendar');
}

function setupEventListeners() {
    // Tab navigation
    document.querySelectorAll('.nav-tab').forEach(tab => {
        tab.addEventListener('click', (e) => {
            const tabName = e.currentTarget.dataset.tab;
            showTab(tabName);
        });
    });
    
    // Form submissions
    document.getElementById('eventForm').addEventListener('submit', handleEventSubmit);
    document.getElementById('taskForm').addEventListener('submit', handleTaskSubmit);
    document.getElementById('noteForm').addEventListener('submit', handleNoteSubmit);
    document.getElementById('fileForm').addEventListener('submit', handleFileSubmit);
    
    // Search functionality
    document.getElementById('notesSearch').addEventListener('input', handleNotesSearch);
    
    // Filter functionality
    document.querySelectorAll('.filter-btn').forEach(btn => {
        btn.addEventListener('click', handleTaskFilter);
    });
    
    // Activity filter
    document.getElementById('activityFilter').addEventListener('change', handleActivityFilter);
    
    // Settings
    document.getElementById('themeSelect').addEventListener('change', handleThemeChange);
    
    // Close modals when clicking outside
    document.addEventListener('click', (e) => {
        if (e.target.classList.contains('modal')) {
            closeModal(e.target.id);
        }
    });
    
    // Keyboard shortcuts
    document.addEventListener('keydown', handleKeyboardShortcuts);
}

function loadInitialData() {
    renderEvents();
    renderTasks();
    renderNotes();
    renderFiles();
    renderActivity();
    
    // Add some sample data if empty
    if (events.length === 0 && tasks.length === 0 && notes.length === 0) {
        addSampleData();
    }
}

function addSampleData() {
    // Sample event
    const sampleEvent = {
        id: generateId(),
        title: 'Team Meeting',
        description: 'Weekly team sync to discuss project progress',
        startTime: new Date(Date.now() + 86400000).toISOString(), // Tomorrow
        endTime: new Date(Date.now() + 90000000).toISOString(), // Tomorrow + 1 hour
        type: 'meeting',
        location: 'Conference Room A',
        createdAt: new Date().toISOString()
    };
    
    // Sample task
    const sampleTask = {
        id: generateId(),
        title: 'Review project documentation',
        description: 'Go through the latest project documentation and provide feedback',
        priority: 'medium',
        status: 'todo',
        dueDate: new Date(Date.now() + 172800000).toISOString(), // Day after tomorrow
        shared: false,
        createdAt: new Date().toISOString()
    };
    
    // Sample note
    const sampleNote = {
        id: generateId(),
        title: 'Welcome to MilkaHub!',
        content: 'This is your collaborative work organization platform. You can create events, manage tasks, take notes, and share files with your team.\n\nFeatures:\n- Calendar & Events\n- Task Management\n- Notes & Documentation\n- File Sharing\n- Activity Tracking\n\nGet started by exploring the different tabs!',
        tags: ['welcome', 'getting-started'],
        shared: false,
        createdAt: new Date().toISOString()
    };
    
    events.push(sampleEvent);
    tasks.push(sampleTask);
    notes.push(sampleNote);
    
    saveData();
    loadInitialData();
    
    showToast('Welcome to MilkaHub!', 'Sample data has been added to get you started.', 'success');
}

// Tab Management
function showTab(tabName) {
    // Hide all tabs
    document.querySelectorAll('.tab-content').forEach(tab => {
        tab.classList.remove('active');
    });
    
    // Remove active class from all nav tabs
    document.querySelectorAll('.nav-tab').forEach(tab => {
        tab.classList.remove('active');
    });
    
    // Show selected tab
    document.getElementById(tabName).classList.add('active');
    document.querySelector(`[data-tab="${tabName}"]`).classList.add('active');
    
    currentTab = tabName;
    
    // Refresh data for the current tab
    switch(tabName) {
        case 'calendar':
            renderCalendar();
            renderEvents();
            break;
        case 'tasks':
            renderTasks();
            break;
        case 'notes':
            renderNotes();
            break;
        case 'files':
            renderFiles();
            break;
        case 'activity':
            renderActivity();
            break;
    }
}

// Calendar Functions
function updateCalendarHeader() {
    const monthNames = [
        'January', 'February', 'March', 'April', 'May', 'June',
        'July', 'August', 'September', 'October', 'November', 'December'
    ];
    
    document.getElementById('currentMonth').textContent = 
        `${monthNames[currentDate.getMonth()]} ${currentDate.getFullYear()}`;
}

function renderCalendar() {
    const grid = document.getElementById('calendarGrid');
    grid.innerHTML = '';
    
    // Add day headers
    const dayHeaders = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    dayHeaders.forEach(day => {
        const dayHeader = document.createElement('div');
        dayHeader.className = 'calendar-day-header';
        dayHeader.textContent = day;
        dayHeader.style.cssText = 'background: #f8fafc; font-weight: 600; color: #64748b; padding: 0.75rem;';
        grid.appendChild(dayHeader);
    });
    
    const firstDay = new Date(currentDate.getFullYear(), currentDate.getMonth(), 1);
    const lastDay = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0);
    const startDate = new Date(firstDay);
    startDate.setDate(startDate.getDate() - firstDay.getDay());
    
    const today = new Date();
    
    for (let i = 0; i < 42; i++) {
        const date = new Date(startDate);
        date.setDate(startDate.getDate() + i);
        
        const dayElement = document.createElement('div');
        dayElement.className = 'calendar-day';
        dayElement.textContent = date.getDate();
        
        // Add classes
        if (date.getMonth() !== currentDate.getMonth()) {
            dayElement.classList.add('other-month');
        }
        
        if (date.toDateString() === today.toDateString()) {
            dayElement.classList.add('today');
        }
        
        // Check for events on this date
        const dayEvents = events.filter(event => {
            const eventDate = new Date(event.startTime);
            return eventDate.toDateString() === date.toDateString();
        });
        
        if (dayEvents.length > 0) {
            dayElement.classList.add('has-event');
            dayElement.title = `${dayEvents.length} event(s)`;
        }
        
        dayElement.addEventListener('click', () => {
            selectCalendarDay(date);
        });
        
        grid.appendChild(dayElement);
    }
}

function previousMonth() {
    currentDate.setMonth(currentDate.getMonth() - 1);
    updateCalendarHeader();
    renderCalendar();
}

function nextMonth() {
    currentDate.setMonth(currentDate.getMonth() + 1);
    updateCalendarHeader();
    renderCalendar();
}

function selectCalendarDay(date) {
    // You could implement day selection functionality here
    console.log('Selected date:', date);
}

// Event Functions
function renderEvents() {
    const container = document.getElementById('eventsList');
    
    if (events.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-calendar-plus"></i>
                <p>No events scheduled</p>
                <span>Create your first event to get started</span>
            </div>
        `;
        return;
    }
    
    // Sort events by start time
    const sortedEvents = events.sort((a, b) => new Date(a.startTime) - new Date(b.startTime));
    
    container.innerHTML = sortedEvents.map(event => `
        <div class="event-item">
            <div class="event-header">
                <h4 class="event-title">${event.title}</h4>
                <span class="event-type">${event.type}</span>
            </div>
            ${event.description ? `<p class="event-description">${event.description}</p>` : ''}
            <div class="event-details">
                <span><i class="fas fa-clock"></i> ${formatDateTime(event.startTime)} - ${formatDateTime(event.endTime)}</span>
                ${event.location ? `<span><i class="fas fa-map-marker-alt"></i> ${event.location}</span>` : ''}
            </div>
            <div class="event-actions" style="margin-top: 1rem;">
                <button class="btn btn-outline" onclick="editEvent('${event.id}')">
                    <i class="fas fa-edit"></i> Edit
                </button>
                <button class="btn btn-danger" onclick="deleteEvent('${event.id}')">
                    <i class="fas fa-trash"></i> Delete
                </button>
            </div>
        </div>
    `).join('');
}

function handleEventSubmit(e) {
    e.preventDefault();
    const formData = new FormData(e.target);
    
    const event = {
        id: generateId(),
        title: formData.get('title'),
        description: formData.get('description'),
        startTime: formData.get('startTime'),
        endTime: formData.get('endTime'),
        type: formData.get('type'),
        location: formData.get('location'),
        createdAt: new Date().toISOString()
    };
    
    events.push(event);
    saveData();
    renderEvents();
    renderCalendar();
    addActivity('created', 'event', event.title);
    
    closeModal('eventModal');
    showToast('Event Created', `"${event.title}" has been added to your calendar.`, 'success');
    e.target.reset();
}

function editEvent(id) {
    // Implementation for editing events
    console.log('Edit event:', id);
}

function deleteEvent(id) {
    if (confirm('Are you sure you want to delete this event?')) {
        const event = events.find(e => e.id === id);
        events = events.filter(e => e.id !== id);
        saveData();
        renderEvents();
        renderCalendar();
        addActivity('deleted', 'event', event.title);
        showToast('Event Deleted', 'The event has been removed from your calendar.', 'success');
    }
}

// Task Functions
function renderTasks() {
    const container = document.getElementById('tasksList');
    
    if (tasks.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-tasks"></i>
                <p>No tasks yet</p>
                <span>Create your first task to get organized</span>
            </div>
        `;
        return;
    }
    
    // Apply current filter
    const activeFilter = document.querySelector('.filter-btn.active').dataset.filter;
    let filteredTasks = tasks;
    
    switch(activeFilter) {
        case 'personal':
            filteredTasks = tasks.filter(task => !task.shared);
            break;
        case 'shared':
            filteredTasks = tasks.filter(task => task.shared);
            break;
        case 'completed':
            filteredTasks = tasks.filter(task => task.status === 'completed');
            break;
    }
    
    container.innerHTML = filteredTasks.map(task => `
        <div class="task-item ${task.status === 'completed' ? 'completed' : ''}">
            <div class="task-header">
                <h4 class="task-title">${task.title}</h4>
                <div class="task-badges">
                    <span class="priority-badge priority-${task.priority}">${task.priority}</span>
                    <span class="status-badge status-${task.status}">${task.status.replace('_', ' ')}</span>
                    ${task.shared ? '<span class="status-badge" style="background: #dbeafe; color: #1e40af;">shared</span>' : ''}
                </div>
            </div>
            ${task.description ? `<p class="task-description">${task.description}</p>` : ''}
            ${task.dueDate ? `<p class="task-due-date" style="color: #64748b; font-size: 0.875rem; margin-bottom: 1rem;"><i class="fas fa-calendar"></i> Due: ${formatDate(task.dueDate)}</p>` : ''}
            <div class="task-actions">
                ${task.status !== 'completed' ? `
                    <button class="btn btn-outline" onclick="updateTaskStatus('${task.id}', '${task.status === 'todo' ? 'in_progress' : 'completed'}')">
                        <i class="fas fa-${task.status === 'todo' ? 'play' : 'check'}"></i> ${task.status === 'todo' ? 'Start' : 'Complete'}
                    </button>
                ` : ''}
                <button class="btn btn-outline" onclick="editTask('${task.id}')">
                    <i class="fas fa-edit"></i> Edit
                </button>
                <button class="btn btn-danger" onclick="deleteTask('${task.id}')">
                    <i class="fas fa-trash"></i> Delete
                </button>
            </div>
        </div>
    `).join('');
}

function handleTaskSubmit(e) {
    e.preventDefault();
    const formData = new FormData(e.target);
    
    const task = {
        id: generateId(),
        title: formData.get('title'),
        description: formData.get('description'),
        priority: formData.get('priority'),
        status: 'todo',
        dueDate: formData.get('dueDate'),
        shared: formData.get('shared') === 'on',
        createdAt: new Date().toISOString()
    };
    
    tasks.push(task);
    saveData();
    renderTasks();
    addActivity('created', 'task', task.title);
    
    closeModal('taskModal');
    showToast('Task Created', `"${task.title}" has been added to your task list.`, 'success');
    e.target.reset();
}

function updateTaskStatus(id, newStatus) {
    const task = tasks.find(t => t.id === id);
    if (task) {
        task.status = newStatus;
        task.updatedAt = new Date().toISOString();
        saveData();
        renderTasks();
        addActivity('updated', 'task', task.title);
        showToast('Task Updated', `"${task.title}" status changed to ${newStatus.replace('_', ' ')}.`, 'success');
    }
}

function handleTaskFilter(e) {
    document.querySelectorAll('.filter-btn').forEach(btn => btn.classList.remove('active'));
    e.target.classList.add('active');
    renderTasks();
}

function editTask(id) {
    console.log('Edit task:', id);
}

function deleteTask(id) {
    if (confirm('Are you sure you want to delete this task?')) {
        const task = tasks.find(t => t.id === id);
        tasks = tasks.filter(t => t.id !== id);
        saveData();
        renderTasks();
        addActivity('deleted', 'task', task.title);
        showToast('Task Deleted', 'The task has been removed from your list.', 'success');
    }
}

// Note Functions
function renderNotes() {
    const container = document.getElementById('notesList');
    
    if (notes.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-sticky-note"></i>
                <p>No notes yet</p>
                <span>Create your first note to start documenting</span>
            </div>
        `;
        return;
    }
    
    // Apply search filter
    const searchTerm = document.getElementById('notesSearch').value.toLowerCase();
    let filteredNotes = notes;
    
    if (searchTerm) {
        filteredNotes = notes.filter(note => 
            note.title.toLowerCase().includes(searchTerm) ||
            note.content.toLowerCase().includes(searchTerm) ||
            note.tags.some(tag => tag.toLowerCase().includes(searchTerm))
        );
    }
    
    container.innerHTML = filteredNotes.map(note => `
        <div class="note-item">
            <div class="note-header">
                <h4 class="note-title">${note.title}</h4>
                ${note.shared ? '<span class="status-badge" style="background: #dbeafe; color: #1e40af;">shared</span>' : ''}
            </div>
            <div class="note-content">${note.content.substring(0, 200)}${note.content.length > 200 ? '...' : ''}</div>
            ${note.tags.length > 0 ? `
                <div class="note-tags">
                    ${note.tags.map(tag => `<span class="tag">${tag}</span>`).join('')}
                </div>
            ` : ''}
            <div class="note-footer">
                <span>Created: ${formatDate(note.createdAt)}</span>
                <div>
                    <button class="btn btn-outline" onclick="editNote('${note.id}')" style="padding: 0.5rem;">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button class="btn btn-danger" onclick="deleteNote('${note.id}')" style="padding: 0.5rem;">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            </div>
        </div>
    `).join('');
}

function handleNoteSubmit(e) {
    e.preventDefault();
    const formData = new FormData(e.target);
    
    const tags = formData.get('tags') ? formData.get('tags').split(',').map(tag => tag.trim()) : [];
    
    const note = {
        id: generateId(),
        title: formData.get('title'),
        content: formData.get('content'),
        tags: tags,
        shared: formData.get('shared') === 'on',
        createdAt: new Date().toISOString()
    };
    
    notes.push(note);
    saveData();
    renderNotes();
    addActivity('created', 'note', note.title);
    
    closeModal('noteModal');
    showToast('Note Created', `"${note.title}" has been saved.`, 'success');
    e.target.reset();
}

function handleNotesSearch() {
    renderNotes();
}

function editNote(id) {
    console.log('Edit note:', id);
}

function deleteNote(id) {
    if (confirm('Are you sure you want to delete this note?')) {
        const note = notes.find(n => n.id === id);
        notes = notes.filter(n => n.id !== id);
        saveData();
        renderNotes();
        addActivity('deleted', 'note', note.title);
        showToast('Note Deleted', 'The note has been removed.', 'success');
    }
}

// File Functions
function renderFiles() {
    const container = document.getElementById('filesList');
    
    if (files.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-folder-open"></i>
                <p>No files uploaded</p>
                <span>Upload your first file to share with the team</span>
            </div>
        `;
        return;
    }
    
    container.innerHTML = files.map(file => `
        <div class="file-item">
            <div class="file-icon">
                <i class="fas fa-${getFileIcon(file.type)}"></i>
            </div>
            <div class="file-name">${file.name}</div>
            <div class="file-size">${formatFileSize(file.size)}</div>
            ${file.description ? `<div class="file-description" style="margin-top: 0.5rem; color: #64748b; font-size: 0.875rem;">${file.description}</div>` : ''}
            ${file.shared ? '<div style="margin-top: 0.5rem;"><span class="status-badge" style="background: #dbeafe; color: #1e40af;">shared</span></div>' : ''}
            <div style="margin-top: 1rem; display: flex; gap: 0.5rem; justify-content: center;">
                <button class="btn btn-outline" onclick="downloadFile('${file.id}')" style="padding: 0.5rem;">
                    <i class="fas fa-download"></i>
                </button>
                <button class="btn btn-danger" onclick="deleteFile('${file.id}')" style="padding: 0.5rem;">
                    <i class="fas fa-trash"></i>
                </button>
            </div>
        </div>
    `).join('');
}

function handleFileSubmit(e) {
    e.preventDefault();
    const formData = new FormData(e.target);
    const fileInput = formData.get('file');
    
    if (!fileInput || fileInput.size === 0) {
        showToast('Error', 'Please select a file to upload.', 'error');
        return;
    }
    
    const file = {
        id: generateId(),
        name: fileInput.name,
        size: fileInput.size,
        type: fileInput.type,
        description: formData.get('description'),
        shared: formData.get('shared') === 'on',
        createdAt: new Date().toISOString()
    };
    
    // In a real app, you would upload the file to a server
    // For this demo, we just store the metadata
    files.push(file);
    saveData();
    renderFiles();
    addActivity('uploaded', 'file', file.name);
    
    closeModal('fileModal');
    showToast('File Uploaded', `"${file.name}" has been uploaded successfully.`, 'success');
    e.target.reset();
}

function getFileIcon(type) {
    if (type.includes('image')) return 'image';
    if (type.includes('video')) return 'video';
    if (type.includes('audio')) return 'music';
    if (type.includes('pdf')) return 'file-pdf';
    if (type.includes('word')) return 'file-word';
    if (type.includes('excel') || type.includes('spreadsheet')) return 'file-excel';
    if (type.includes('powerpoint') || type.includes('presentation')) return 'file-powerpoint';
    if (type.includes('zip') || type.includes('rar')) return 'file-archive';
    return 'file';
}

function formatFileSize(bytes) {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
}

function downloadFile(id) {
    // In a real app, you would download the actual file
    const file = files.find(f => f.id === id);
    showToast('Download', `"${file.name}" download would start in a real implementation.`, 'info');
}

function deleteFile(id) {
    if (confirm('Are you sure you want to delete this file?')) {
        const file = files.find(f => f.id === id);
        files = files.filter(f => f.id !== id);
        saveData();
        renderFiles();
        addActivity('deleted', 'file', file.name);
        showToast('File Deleted', 'The file has been removed.', 'success');
    }
}

// Activity Functions
function renderActivity() {
    const container = document.getElementById('activityList');
    
    if (activity.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-clock"></i>
                <p>No activity yet</p>
                <span>Activity will appear here as you use the app</span>
            </div>
        `;
        return;
    }
    
    // Apply filter
    const filter = document.getElementById('activityFilter').value;
    let filteredActivity = activity;
    
    if (filter !== 'all') {
        filteredActivity = activity.filter(item => item.type === filter);
    }
    
    // Sort by timestamp (newest first)
    filteredActivity.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
    
    container.innerHTML = filteredActivity.map(item => `
        <div class="activity-item">
            <div class="activity-icon">
                <i class="fas fa-${getActivityIcon(item.type)}"></i>
            </div>
            <div class="activity-content">
                <div class="activity-text">
                    ${item.action} ${item.type}: "${item.title}"
                </div>
                <div class="activity-time">${formatDateTime(item.timestamp)}</div>
            </div>
        </div>
    `).join('');
}

function addActivity(action, type, title) {
    const activityItem = {
        id: generateId(),
        action: action,
        type: type,
        title: title,
        timestamp: new Date().toISOString()
    };
    
    activity.unshift(activityItem);
    
    // Keep only last 100 activities
    if (activity.length > 100) {
        activity = activity.slice(0, 100);
    }
    
    saveData();
}

function getActivityIcon(type) {
    switch(type) {
        case 'event': return 'calendar';
        case 'task': return 'tasks';
        case 'note': return 'sticky-note';
        case 'file': return 'file';
        default: return 'circle';
    }
}

function handleActivityFilter() {
    renderActivity();
}

// Modal Functions
function openModal(modalId) {
    document.getElementById(modalId).classList.add('active');
    document.body.style.overflow = 'hidden';
}

function closeModal(modalId) {
    document.getElementById(modalId).classList.remove('active');
    document.body.style.overflow = '';
}

// Settings Functions
function loadSettings() {
    if (settings.theme) {
        document.getElementById('themeSelect').value = settings.theme;
    }
    if (settings.language) {
        document.getElementById('languageSelect').value = settings.language;
    }
    if (settings.userName) {
        document.getElementById('userName').value = settings.userName;
        document.querySelector('.welcome-text').textContent = `Welcome, ${settings.userName}`;
    }
    if (settings.userEmail) {
        document.getElementById('userEmail').value = settings.userEmail;
    }
    if (settings.userRole) {
        document.getElementById('userRole').value = settings.userRole;
    }
}

function handleThemeChange() {
    const theme = document.getElementById('themeSelect').value;
    settings.theme = theme;
    saveData();
    applyTheme();
    showToast('Settings Updated', 'Theme preference has been saved.', 'success');
}

function applyTheme() {
    const theme = settings.theme || 'light';
    
    if (theme === 'dark') {
        document.body.classList.add('dark-theme');
    } else {
        document.body.classList.remove('dark-theme');
    }
}

function exportData() {
    const data = {
        events,
        tasks,
        notes,
        files: files.map(f => ({ ...f, fileData: null })), // Exclude file data
        activity,
        settings,
        exportDate: new Date().toISOString()
    };
    
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `milkahub-export-${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
    
    showToast('Data Exported', 'Your data has been exported successfully.', 'success');
}

function importData() {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json';
    input.onchange = (e) => {
        const file = e.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = (e) => {
                try {
                    const data = JSON.parse(e.target.result);
                    
                    if (confirm('This will replace all your current data. Are you sure?')) {
                        events = data.events || [];
                        tasks = data.tasks || [];
                        notes = data.notes || [];
                        files = data.files || [];
                        activity = data.activity || [];
                        settings = data.settings || {};
                        
                        saveData();
                        loadSettings();
                        loadInitialData();
                        
                        showToast('Data Imported', 'Your data has been imported successfully.', 'success');
                    }
                } catch (error) {
                    showToast('Import Error', 'Invalid file format.', 'error');
                }
            };
            reader.readAsText(file);
        }
    };
    input.click();
}

function clearAllData() {
    if (confirm('This will delete all your data permanently. Are you sure?')) {
        if (confirm('This action cannot be undone. Proceed?')) {
            events = [];
            tasks = [];
            notes = [];
            files = [];
            activity = [];
            settings = {};
            
            localStorage.clear();
            loadInitialData();
            loadSettings();
            
            showToast('Data Cleared', 'All data has been cleared.', 'success');
        }
    }
}

// Utility Functions
function generateId() {
    return Date.now().toString(36) + Math.random().toString(36).substr(2, 9);
}

function formatDate(dateString) {
    return new Date(dateString).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
    });
}

function formatDateTime(dateString) {
    return new Date(dateString).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });
}

function saveData() {
    localStorage.setItem('milkahub_events', JSON.stringify(events));
    localStorage.setItem('milkahub_tasks', JSON.stringify(tasks));
    localStorage.setItem('milkahub_notes', JSON.stringify(notes));
    localStorage.setItem('milkahub_files', JSON.stringify(files));
    localStorage.setItem('milkahub_activity', JSON.stringify(activity));
    localStorage.setItem('milkahub_settings', JSON.stringify(settings));
}

// Toast Notification System
function showToast(title, message, type = 'info') {
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    
    const icon = getToastIcon(type);
    
    toast.innerHTML = `
        <i class="fas fa-${icon}"></i>
        <div class="toast-content">
            <div class="toast-title">${title}</div>
            <div class="toast-message">${message}</div>
        </div>
    `;
    
    document.getElementById('toastContainer').appendChild(toast);
    
    // Show toast
    setTimeout(() => toast.classList.add('show'), 100);
    
    // Remove toast after 5 seconds
    setTimeout(() => {
        toast.classList.remove('show');
        setTimeout(() => toast.remove(), 300);
    }, 5000);
}

function getToastIcon(type) {
    switch(type) {
        case 'success': return 'check-circle';
        case 'error': return 'exclamation-circle';
        case 'warning': return 'exclamation-triangle';
        default: return 'info-circle';
    }
}

// Keyboard Shortcuts
function handleKeyboardShortcuts(e) {
    // Alt + number keys for tab navigation
    if (e.altKey) {
        switch(e.key) {
            case '1':
                e.preventDefault();
                showTab('calendar');
                break;
            case '2':
                e.preventDefault();
                showTab('tasks');
                break;
            case '3':
                e.preventDefault();
                showTab('notes');
                break;
            case '4':
                e.preventDefault();
                showTab('files');
                break;
            case '5':
                e.preventDefault();
                showTab('activity');
                break;
            case '6':
                e.preventDefault();
                showTab('settings');
                break;
        }
    }
    
    // Escape key to close modals
    if (e.key === 'Escape') {
        const activeModal = document.querySelector('.modal.active');
        if (activeModal) {
            closeModal(activeModal.id);
        }
    }
    
    // Ctrl + N for new items (based on current tab)
    if (e.ctrlKey && e.key === 'n') {
        e.preventDefault();
        switch(currentTab) {
            case 'calendar':
                openModal('eventModal');
                break;
            case 'tasks':
                openModal('taskModal');
                break;
            case 'notes':
                openModal('noteModal');
                break;
            case 'files':
                openModal('fileModal');
                break;
        }
    }
}

// Service Worker Registration (for offline functionality)
if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
        navigator.serviceWorker.register('/sw.js')
            .then(registration => {
                console.log('SW registered: ', registration);
            })
            .catch(registrationError => {
                console.log('SW registration failed: ', registrationError);
            });
    });
}