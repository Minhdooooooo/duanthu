// Cấu hình API
const API_BASE_URL = 'http://localhost:3000';

// Biến toàn cục
let currentUser = null;
let authToken = null;
let allTasks = [];
let currentFilter = 'all';

// Khởi tạo ứng dụng
document.addEventListener('DOMContentLoaded', function() {
    // Kiểm tra token đã lưu
    const savedToken = localStorage.getItem('authToken');
    const savedUser = localStorage.getItem('currentUser');
    
    if (savedToken && savedUser) {
        authToken = savedToken;
        currentUser = JSON.parse(savedUser);
        showTodoSection();
        loadTasks();
    }
});

// ==================== AUTH FUNCTIONS ====================

// Hiển thị tab đăng nhập/đăng ký
function showTab(tabName) {
    // Ẩn tất cả form
    document.getElementById('loginForm').classList.add('hidden');
    document.getElementById('registerForm').classList.add('hidden');
    
    // Bỏ active tất cả tab
    document.querySelectorAll('.auth-tab').forEach(tab => {
        tab.classList.remove('active');
    });
    
    // Hiển thị form tương ứng
    if (tabName === 'login') {
        document.getElementById('loginForm').classList.remove('hidden');
        document.querySelector('.auth-tab:first-child').classList.add('active');
    } else {
        document.getElementById('registerForm').classList.remove('hidden');
        document.querySelector('.auth-tab:last-child').classList.add('active');
    }
}

// Xử lý đăng ký
async function handleRegister(event) {
    event.preventDefault();
    showLoading(true);
    
    const username = document.getElementById('registerUsername').value;
    const password = document.getElementById('registerPassword').value;
    const role = document.getElementById('registerRole').value;
    
    try {
        const response = await fetch(`${API_BASE_URL}/register`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ username, password, role })
        });
        
        const data = await response.json();
        
        if (response.ok) {
            showNotification('Đăng ký thành công! Vui lòng đăng nhập.', 'success');
            showTab('login');
            document.getElementById('registerForm').reset();
        } else {
            showNotification(data.message || 'Đăng ký thất bại!', 'error');
        }
    } catch (error) {
        showNotification('Lỗi kết nối! Vui lòng kiểm tra lại.', 'error');
    } finally {
        showLoading(false);
    }
}

// Xử lý đăng nhập
async function handleLogin(event) {
    event.preventDefault();
    showLoading(true);
    
    const username = document.getElementById('loginUsername').value;
    const password = document.getElementById('loginPassword').value;
    
    try {
        const response = await fetch(`${API_BASE_URL}/login`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ username, password })
        });
        
        const data = await response.json();
        
        if (response.ok) {
            authToken = data.token;
            currentUser = data.user;
            
            // Lưu vào localStorage
            localStorage.setItem('authToken', authToken);
            localStorage.setItem('currentUser', JSON.stringify(currentUser));
            
            showNotification('Đăng nhập thành công!', 'success');
            showTodoSection();
            loadTasks();
        } else {
            showNotification(data.message || 'Đăng nhập thất bại!', 'error');
        }
    } catch (error) {
        showNotification('Lỗi kết nối! Vui lòng kiểm tra lại.', 'error');
    } finally {
        showLoading(false);
    }
}

// Đăng xuất
function logout() {
    authToken = null;
    currentUser = null;
    allTasks = [];
    
    // Xóa localStorage
    localStorage.removeItem('authToken');
    localStorage.removeItem('currentUser');
    
    // Hiển thị form đăng nhập
    showAuthSection();
    showNotification('Đã đăng xuất thành công!', 'success');
}

// ==================== UI FUNCTIONS ====================

// Hiển thị section đăng nhập
function showAuthSection() {
    document.getElementById('authSection').classList.remove('hidden');
    document.getElementById('todoSection').classList.add('hidden');
}

// Hiển thị section todo
function showTodoSection() {
    document.getElementById('authSection').classList.add('hidden');
    document.getElementById('todoSection').classList.remove('hidden');
    
    // Hiển thị thông tin user
    document.getElementById('currentUsername').textContent = currentUser.username;
}

// Hiển thị loading
function showLoading(show) {
    const spinner = document.getElementById('loadingSpinner');
    if (show) {
        spinner.classList.remove('hidden');
    } else {
        spinner.classList.add('hidden');
    }
}

// Hiển thị thông báo
function showNotification(message, type = 'success') {
    const notification = document.getElementById('notification');
    const messageEl = document.getElementById('notificationMessage');
    
    messageEl.textContent = message;
    notification.className = `notification ${type}`;
    notification.classList.remove('hidden');
    
    // Tự động ẩn sau 5 giây
    setTimeout(() => {
        hideNotification();
    }, 5000);
}

// Ẩn thông báo
function hideNotification() {
    document.getElementById('notification').classList.add('hidden');
}

// ==================== TASK FUNCTIONS ====================

// Tải danh sách task
async function loadTasks() {
    if (!authToken) return;
    
    showLoading(true);
    
    try {
        const response = await fetch(`${API_BASE_URL}/tasks`, {
            headers: {
                'Authorization': `Bearer ${authToken}`
            }
        });
        
        if (response.ok) {
            allTasks = await response.json();
            renderTasks();
        } else {
            showNotification('Không thể tải danh sách công việc!', 'error');
        }
    } catch (error) {
        showNotification('Lỗi kết nối!', 'error');
    } finally {
        showLoading(false);
    }
}

// Thêm task mới
async function handleAddTask(event) {
    event.preventDefault();
    
    const title = document.getElementById('taskTitle').value;
    const description = document.getElementById('taskDescription').value;
    const dueDate = document.getElementById('taskDueDate').value;
    
    if (!title.trim()) {
        showNotification('Vui lòng nhập tiêu đề công việc!', 'warning');
        return;
    }
    
    showLoading(true);
    
    try {
        const response = await fetch(`${API_BASE_URL}/tasks`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${authToken}`
            },
            body: JSON.stringify({
                title: title.trim(),
                description: description.trim() || undefined,
                dueDate: dueDate || undefined
            })
        });
        
        if (response.ok) {
            const newTask = await response.json();
            allTasks.push(newTask);
            renderTasks();
            
            // Reset form
            document.getElementById('taskTitle').value = '';
            document.getElementById('taskDescription').value = '';
            document.getElementById('taskDueDate').value = '';
            
            showNotification('Thêm công việc thành công!', 'success');
        } else {
            const data = await response.json();
            showNotification(data.message || 'Thêm công việc thất bại!', 'error');
        }
    } catch (error) {
        showNotification('Lỗi kết nối!', 'error');
    } finally {
        showLoading(false);
    }
}

// Cập nhật trạng thái task
async function updateTaskStatus(taskId, newStatus) {
    showLoading(true);
    
    try {
        const response = await fetch(`${API_BASE_URL}/tasks/${taskId}`, {
            method: 'PATCH',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${authToken}`
            },
            body: JSON.stringify({ status: newStatus })
        });
        
        if (response.ok) {
            const updatedTask = await response.json();
            const taskIndex = allTasks.findIndex(task => task._id === taskId);
            if (taskIndex !== -1) {
                allTasks[taskIndex] = updatedTask;
                renderTasks();
            }
            showNotification('Cập nhật trạng thái thành công!', 'success');
        } else {
            showNotification('Cập nhật trạng thái thất bại!', 'error');
        }
    } catch (error) {
        showNotification('Lỗi kết nối!', 'error');
    } finally {
        showLoading(false);
    }
}

// Xóa task
async function deleteTask(taskId) {
    if (!confirm('Bạn có chắc chắn muốn xóa công việc này?')) {
        return;
    }
    
    showLoading(true);
    
    try {
        const response = await fetch(`${API_BASE_URL}/tasks/${taskId}`, {
            method: 'DELETE',
            headers: {
                'Authorization': `Bearer ${authToken}`
            }
        });
        
        if (response.ok) {
            allTasks = allTasks.filter(task => task._id !== taskId);
            renderTasks();
            showNotification('Xóa công việc thành công!', 'success');
        } else {
            showNotification('Xóa công việc thất bại!', 'error');
        }
    } catch (error) {
        showNotification('Lỗi kết nối!', 'error');
    } finally {
        showLoading(false);
    }
}

// Lọc task theo trạng thái
function filterTasks(status) {
    currentFilter = status;
    
    // Cập nhật active button
    document.querySelectorAll('.filter-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    event.target.classList.add('active');
    
    renderTasks();
}

// Render danh sách task
function renderTasks() {
    const tasksList = document.getElementById('tasksList');
    
    // Lọc task theo filter
    let filteredTasks = allTasks;
    if (currentFilter !== 'all') {
        filteredTasks = allTasks.filter(task => task.status === currentFilter);
    }
    
    if (filteredTasks.length === 0) {
        tasksList.innerHTML = `
            <div class="task-item" style="text-align: center; color: #666;">
                <p>Không có công việc nào ${currentFilter !== 'all' ? `ở trạng thái "${getStatusText(currentFilter)}"` : ''}</p>
            </div>
        `;
        return;
    }
    
    // Sắp xếp task: todo -> in-progress -> done
    filteredTasks.sort((a, b) => {
        const statusOrder = { 'todo': 0, 'in-progress': 1, 'done': 2 };
        return statusOrder[a.status] - statusOrder[b.status];
    });
    
    tasksList.innerHTML = filteredTasks.map(task => `
        <div class="task-item">
            <div class="task-header">
                <div>
                    <div class="task-title">${escapeHtml(task.title)}</div>
                    ${task.description ? `<div class="task-description">${escapeHtml(task.description)}</div>` : ''}
                </div>
                <span class="task-status ${task.status}">${getStatusText(task.status)}</span>
            </div>
            
            <div class="task-meta">
                <div class="task-due-date">
                    ${task.dueDate ? `Hạn: ${formatDate(task.dueDate)}` : 'Không có hạn'}
                </div>
                <div class="task-actions">
                    ${task.status !== 'todo' ? 
                        `<button onclick="updateTaskStatus('${task._id}', 'todo')" class="btn btn-warning">
                            <i class="fas fa-undo"></i> Làm lại
                        </button>` : ''
                    }
                    ${task.status !== 'in-progress' ? 
                        `<button onclick="updateTaskStatus('${task._id}', 'in-progress')" class="btn btn-warning">
                            <i class="fas fa-play"></i> Bắt đầu
                        </button>` : ''
                    }
                    ${task.status !== 'done' ? 
                        `<button onclick="updateTaskStatus('${task._id}', 'done')" class="btn btn-success">
                            <i class="fas fa-check"></i> Hoàn thành
                        </button>` : ''
                    }
                    <button onclick="deleteTask('${task._id}')" class="btn btn-danger">
                        <i class="fas fa-trash"></i> Xóa
                    </button>
                </div>
            </div>
        </div>
    `).join('');
}

// ==================== UTILITY FUNCTIONS ====================

// Lấy text hiển thị cho trạng thái
function getStatusText(status) {
    const statusMap = {
        'todo': 'Cần làm',
        'in-progress': 'Đang làm',
        'done': 'Hoàn thành'
    };
    return statusMap[status] || status;
}

// Format ngày tháng
function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('vi-VN');
}

// Escape HTML để tránh XSS
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// ==================== ERROR HANDLING ====================

// Xử lý lỗi chung
window.addEventListener('error', function(e) {
    console.error('Global error:', e.error);
    showNotification('Đã xảy ra lỗi! Vui lòng thử lại.', 'error');
});

// Xử lý lỗi promise
window.addEventListener('unhandledrejection', function(e) {
    console.error('Unhandled promise rejection:', e.reason);
    showNotification('Đã xảy ra lỗi! Vui lòng thử lại.', 'error');
});

