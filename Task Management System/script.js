let tasks = JSON.parse(localStorage.getItem('taskflow_vFinal')) || [];
let curYear = 2026;

const members = [
    { name: "Anitha", color: "#4f46e5" },
    { name: "Nanda", color: "#10b981" },
    { name: "Prasad", color: "#f59e0b" },
    { name: "Vrinda", color: "#ec4899" }
];

function init() {
    updateTime();
    setInterval(updateTime, 1000);
    renderSidebarTeam();
    setupNav();
    refresh();
}

function updateTime() {
    const now = new Date();
    const clock = document.getElementById('liveClock');
    const dateDisp = document.getElementById('currentDateDisplay');
    if(clock) clock.innerText = now.toLocaleTimeString([], { hour12: false });
    if(dateDisp) dateDisp.innerText = " | " + now.toDateString();
}

function refresh() {
    localStorage.setItem('taskflow_vFinal', JSON.stringify(tasks));
    renderBoard();
    updateDeadlines();
}

function renderSidebarTeam() {
    const tDiv = document.getElementById('teamList');
    const tSel = document.getElementById('taskAssignee');
    tDiv.innerHTML = ''; tSel.innerHTML = '';
    members.forEach(m => {
        tDiv.innerHTML += `
            <div class="team-item">
                <div class="avatar" style="background:${m.color}">${m.name[0]}</div>
                <span style="font-size:0.85rem; font-weight:600">${m.name}</span>
            </div>`;
        tSel.innerHTML += `<option value="${m.name}">${m.name}</option>`;
    });
}

function setupNav() {
    document.querySelectorAll('.nav-link').forEach(link => {
        link.onclick = (e) => {
            e.preventDefault();
            document.querySelectorAll('.nav-link').forEach(l => l.classList.remove('active'));
            link.classList.add('active');
            showView(link.dataset.view);
        };
    });
}

function showView(v) {
    document.querySelectorAll('.view-section').forEach(s => s.style.display = 'none');
    document.getElementById(v + 'View').style.display = 'block';
    document.getElementById('viewTitle').innerText = v.charAt(0).toUpperCase() + v.slice(1) + " View";
    if(v === 'calendar') renderYear();
    if(v === 'analytics') renderAnalytics();
}

function renderBoard() {
    const cols = { 
        todo: document.getElementById('todo-list'), 
        'in-progress': document.getElementById('progress-list'), 
        completed: document.getElementById('done-list') 
    };
    Object.values(cols).forEach(c => c.innerHTML = '');

    tasks.forEach(t => {
        const card = document.createElement('div');
        card.className = 'card';
        card.draggable = true;
        card.ondragstart = (e) => e.dataTransfer.setData('tid', t.id);
        
        const member = members.find(m => m.name === t.assignee) || members[0];

        // LOGIC: Added 'Start' button for Todo items to move to 'In Progress'
        let actionButtons = '';
        if (t.status === 'todo') {
            actionButtons += `<button onclick="updateStat(${t.id}, 'in-progress')" style="flex:1; cursor:pointer; background:#fff7ed; color:#ea580c; border:none; padding:5px; border-radius:5px; font-weight:700; font-size:0.6rem">Start</button>`;
        }
        if (t.status !== 'completed') {
            actionButtons += `<button onclick="updateStat(${t.id}, 'completed')" style="flex:1; cursor:pointer; background:#eef2ff; color:var(--primary); border:none; padding:5px; border-radius:5px; font-weight:700; font-size:0.6rem">Done</button>`;
        }

        card.innerHTML = `
            <div style="font-size:0.6rem; font-weight:800; color:var(--primary); margin-bottom:4px;">${t.priority.toUpperCase()}</div>
            <h4>${t.title}</h4>
            <div class="card-desc">${t.desc || 'No details provided.'}</div>
            <div class="card-footer">
                <div class="user-info">
                    <div class="avatar-sm" style="background:${member.color}">${t.assignee[0]}</div>
                    <span>${t.assignee}</span>
                </div>
                <span>${t.date}</span>
            </div>
            <div style="margin-top:12px; display:flex; gap:8px;">
                ${actionButtons}
                <button onclick="delTask(${t.id})" style="color:#ef4444; border:none; background:none; cursor:pointer; font-size:0.6rem">Delete</button>
            </div>
        `;
        cols[t.status].appendChild(card);
    });
    
    document.getElementById('count-todo').innerText = tasks.filter(t => t.status === 'todo').length;
    document.getElementById('count-progress').innerText = tasks.filter(t => t.status === 'in-progress').length;
    document.getElementById('count-done').innerText = tasks.filter(t => t.status === 'completed').length;
}

function changeYear(dir) { curYear += dir; document.getElementById('yearDisplay').innerText = curYear; renderYear(); }

function renderYear() {
    const grid = document.getElementById('yearGrid'); grid.innerHTML = '';
    const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    months.forEach((m, idx) => {
        let html = `<div class="month-box"><h4 style="text-align:center; font-size:0.8rem; margin-bottom:10px; color:var(--primary)">${m}</h4><div class="mini-days">`;
        let days = new Date(curYear, idx + 1, 0).getDate();
        for(let d=1; d<=days; d++) {
            let dStr = `${curYear}-${String(idx+1).padStart(2,'0')}-${String(d).padStart(2,'0')}`;
            let has = tasks.some(tk => tk.date === dStr);
            html += `<div class="day ${has ? 'active' : ''}">${d}</div>`;
        }
        grid.innerHTML += html + `</div></div>`;
    });
}

function updateStat(id, s) {
    tasks = tasks.map(t => t.id === id ? {...t, status: s} : t);
    if(s === 'completed') showMsg("Task Completed!");
    if(s === 'in-progress') showMsg("Task Started!");
    refresh();
}

function delTask(id) { tasks = tasks.filter(t => t.id !== id); showMsg("Task Deleted"); refresh(); }

function showMsg(m) {
    const t = document.getElementById('toast');
    t.innerText = m; t.classList.add('show');
    setTimeout(() => t.classList.remove('show'), 3000);
}

function exportCSV() {
    let csv = "Title,Description,Assignee,Date,Status\n" + 
              tasks.map(t => `"${t.title}","${(t.desc || '').replace(/"/g, '""')}","${t.assignee}","${t.date}","${t.status}"`).join("\n");
    let link = document.createElement("a");
    link.href = "data:text/csv;charset=utf-8," + encodeURI(csv);
    link.download = "TaskFlow_Report.csv"; link.click();
    showMsg("Report Downloaded");
}

function updateDeadlines() {
    const urgent = tasks.filter(t => t.status !== 'completed' && (new Date(t.date) - new Date()) / 86400000 < 3);
    document.getElementById('deadlineAlerts').innerText = urgent.length ? `${urgent.length} tasks due soon` : "All clear!";
}

function renderAnalytics() {
    const done = tasks.filter(t => t.status === 'completed').length;
    const pct = tasks.length ? Math.round((done / tasks.length) * 100) : 0;
    const bar = document.getElementById('progressBar');
    if(bar) bar.style.width = pct + '%';
    document.getElementById('progressLabel').innerText = `${pct}% Tasks Completed`;
}

function filterTasks() {
    const q = document.getElementById('searchInput').value.toLowerCase();
    document.querySelectorAll('.card').forEach(c => c.style.display = c.innerText.toLowerCase().includes(q) ? 'block' : 'none');
}

function clearAllData() { if(confirm('Format system memory?')) { tasks = []; refresh(); } }

document.getElementById('taskForm').onsubmit = (e) => {
    e.preventDefault();
    tasks.push({ 
        id: Date.now(), 
        title: document.getElementById('taskTitle').value, 
        desc: document.getElementById('taskDesc').value, 
        assignee: document.getElementById('taskAssignee').value, 
        priority: document.getElementById('taskPriority').value, 
        date: document.getElementById('taskDate').value, 
        status: 'todo' 
    });
    refresh(); closeModal(); e.target.reset();
};

document.getElementById('openModal').onclick = () => document.getElementById('taskModal').style.display = 'flex';
function closeModal() { document.getElementById('taskModal').style.display = 'none'; }
window.allowDrop = (e) => e.preventDefault();
window.drop = (e, s) => updateStat(parseInt(e.dataTransfer.getData('tid')), s);

init();