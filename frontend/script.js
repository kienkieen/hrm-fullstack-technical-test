const API = "http://localhost:3000";

// ── State ──────────────────────────────────────────────────────────────────
let employeesCache = [];

// ── Init ───────────────────────────────────────────────────────────────────
window.addEventListener('DOMContentLoaded', () => {
  checkApiStatus();
  loadEmployees();
});

// ── Tab / Navigation ───────────────────────────────────────────────────────
function switchTab(tab) {
  document.querySelectorAll('.nav-btn').forEach(b => {
    b.classList.toggle('active', b.dataset.tab === tab);
  });
  document.querySelectorAll('.panel').forEach(p => p.classList.remove('active'));
  document.getElementById('panel-' + tab).classList.add('active');

  if (tab === 'employees') loadEmployees();
  if (tab === 'leave')     loadLeave();
}

// ── API Status ─────────────────────────────────────────────────────────────
async function checkApiStatus() {
  const dot   = document.getElementById('status-dot');
  const label = document.getElementById('status-label');
  try {
    const r = await fetch(`${API}/employees`);
    if (r.ok) {
      dot.className     = 'status-dot online';
      label.textContent = '';
    } else throw new Error();
  } catch {
    dot.className     = 'status-dot offline';
    label.textContent = '';
  }
}

// ── Toast ──────────────────────────────────────────────────────────────────
function toast(msg, type = 'success') {
  const container = document.getElementById('toast-container');
  const el = document.createElement('div');
  el.className = `toast ${type}`;

  // Inline SVG icons
  const iconSvg = type === 'success'
    ? `<svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>`
    : `<svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>`;

  el.innerHTML = `
    <span class="toast-icon">${iconSvg}</span>
    <span>${escHtml(msg)}</span>
  `;
  container.appendChild(el);
  setTimeout(() => {
    el.style.transition = 'opacity .3s, transform .3s';
    el.style.opacity    = '0';
    el.style.transform  = 'translateX(20px)';
    setTimeout(() => el.remove(), 300);
  }, 3200);
}

// ── Confirm Modal ──────────────────────────────────────────────────────────
function confirm(title, msg) {
  return new Promise(resolve => {
    const backdrop = document.createElement('div');
    backdrop.className = 'modal-backdrop';
    backdrop.innerHTML = `
      <div class="modal">
        <div class="modal-title">${escHtml(title)}</div>
        <div class="modal-msg">${escHtml(msg)}</div>
        <div class="modal-btns">
          <button class="btn btn-secondary" id="modal-cancel">Cancel</button>
          <button class="btn btn-danger"    id="modal-confirm">Delete</button>
        </div>
      </div>
    `;
    document.body.appendChild(backdrop);
    backdrop.querySelector('#modal-cancel').onclick  = () => { backdrop.remove(); resolve(false); };
    backdrop.querySelector('#modal-confirm').onclick = () => { backdrop.remove(); resolve(true); };
  });
}

// ── Employees ──────────────────────────────────────────────────────────────
async function loadEmployees() {
  const wrap = document.getElementById('emp-table-wrap');
  wrap.innerHTML = renderSkeleton(4);
  try {
    const res  = await fetch(`${API}/employees`);
    const data = await res.json();
    employeesCache = data;

    // Update stats
    document.getElementById('stat-total').textContent   = data.length;
    document.getElementById('stat-balance').textContent =
      data.length ? Math.round(data.reduce((s, e) => s + e.leaveBalance, 0) / data.length) : 0;

    // Sidebar badge
    document.getElementById('emp-count').textContent = data.length;

    // "All Employees" section label
    const empCountLabel = document.getElementById('emp-count-label');
    if (empCountLabel) empCountLabel.textContent = `${data.length} employee${data.length !== 1 ? 's' : ''}`;

    // Populate leave emp quick-chips
    const quickList = document.getElementById('emp-quick-list');
    if (quickList) {
      quickList.innerHTML = data.map(e =>
        `<button class="emp-chip" onclick="selectEmp(${e.id})">#${e.id} ${escHtml(e.name)}</button>`
      ).join('');
    }

    if (!data.length) {
      wrap.innerHTML = `
        <div class="empty">
          <div class="empty-icon">
            <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" opacity=".4"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>
          </div>
          <p>No employees yet. Add your first employee above.</p>
        </div>`;
      return;
    }

    wrap.innerHTML = `
      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th>ID</th>
              <th>Name</th>
              <th>Department</th>
              <th>Leave Balance</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            ${data.map(e => `
              <tr>
                <td><span class="mono-tag">#${e.id}</span></td>
                <td><strong>${escHtml(e.name)}</strong></td>
                <td><span style="color:var(--text2)">${escHtml(e.department)}</span></td>
                <td>${renderBalance(e.leaveBalance)}</td>
                <td>
                  <button class="btn btn-danger btn-sm" onclick="deleteEmployee(${e.id})">
                    <svg xmlns="http://www.w3.org/2000/svg" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" style="vertical-align:middle;margin-right:3px"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/><path d="M9 6V4h6v2"/></svg>Delete
                  </button>
                </td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>`;
    if (window.lucide) lucide.createIcons();
  } catch {
    wrap.innerHTML = `
      <div class="empty">
        <div class="empty-icon">
          <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" style="color:var(--red)" opacity=".6"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
        </div>
        <p style="color:var(--red)">Cannot reach the API. Make sure the backend is running on port 3000.</p>
      </div>`;
  }
}

function renderBalance(n) {
  const max = 20;
  const pct = Math.min(100, (n / max) * 100);
  const cls = n >= 10 ? 'balance-high' : n >= 5 ? 'balance-mid' : 'balance-low';
  return `
    <div class="balance-bar-wrap ${cls}">
      <div class="balance-bar"><div class="balance-fill" style="width:${pct}%"></div></div>
      <span class="balance-num">${n}d</span>
    </div>`;
}

async function addEmployee() {
  const name         = document.getElementById('emp-name').value.trim();
  const department   = document.getElementById('emp-dept').value.trim();
  const leaveBalance = parseFloat(document.getElementById('emp-balance').value);

  if (!name || !department || isNaN(leaveBalance)) {
    toast('All fields are required.', 'error'); return;
  }
  if (leaveBalance < 0) {
    toast('Leave balance must be non-negative.', 'error'); return;
  }

  const btn = document.getElementById('btn-add-emp');
  btn.disabled    = true;
  btn.textContent = 'Adding…';

  try {
    const res  = await fetch(`${API}/employees`, {
      method:  'POST',
      headers: { 'Content-Type': 'application/json' },
      body:    JSON.stringify({ name, department, leaveBalance }),
    });
    const data = await res.json();

    if (res.ok) {
      toast(`Employee "${data.name}" added (ID #${data.id}).`);
      ['emp-name', 'emp-dept', 'emp-balance'].forEach(id => document.getElementById(id).value = '');
      loadEmployees();
    } else {
      toast(data.error || 'Failed to add employee.', 'error');
    }
  } catch {
    toast('Network error.', 'error');
  } finally {
    btn.disabled    = false;
    btn.textContent = '+ Add Employee';
  }
}

async function deleteEmployee(id) {
  const emp = employeesCache.find(e => e.id === id);
  const ok  = await confirm('Delete Employee', `Remove "${emp?.name || `#${id}`}" from the system? This cannot be undone.`);
  if (!ok) return;

  const res  = await fetch(`${API}/employees/${id}`, { method: 'DELETE' });
  const data = await res.json();
  if (res.ok) { toast(`Deleted: ${data.employee.name}`); loadEmployees(); }
  else toast(data.error || 'Delete failed.', 'error');
}

// ── Leave ──────────────────────────────────────────────────────────────────
function selectEmp(id) {
  document.getElementById('leave-emp-id').value = id;
}

async function loadLeave() {
  const wrap = document.getElementById('leave-table-wrap');
  wrap.innerHTML = renderSkeleton(3);
  try {
    const res  = await fetch(`${API}/leave`);
    const data = await res.json();

    const pending = data.filter(l => l.status === 'pending').length;

    document.getElementById('stat-leave').textContent   = data.length;
    document.getElementById('stat-pending').textContent = pending;

    // Sidebar badge
    document.getElementById('leave-count').textContent = data.length;

    // "All Requests" section label
    const leaveCountLabel = document.getElementById('leave-count-label');
    if (leaveCountLabel) leaveCountLabel.textContent = `${data.length} request${data.length !== 1 ? 's' : ''}`;

    if (!data.length) {
      wrap.innerHTML = `
        <div class="empty">
          <div class="empty-icon">
            <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" opacity=".4"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/><polyline points="10 9 9 9 8 9"/></svg>
          </div>
          <p>No leave requests yet.</p>
        </div>`;
      return;
    }

    wrap.innerHTML = `
      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th>ID</th>
              <th>Employee</th>
              <th>Period</th>
              <th>Days</th>
              <th>Reason</th>
              <th>Submitted</th>
              <th>Status</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            ${data.map(l => `
              <tr>
                <td><span class="mono-tag">#${l.id}</span></td>
                <td>
                  <div><strong>${escHtml(l.employeeName)}</strong></div>
                  <div style="font-size:.75rem;color:var(--muted);font-family:var(--mono)">#${l.employeeId}</div>
                </td>
                <td style="font-size:.82rem;color:var(--text2)">
                  ${l.startDate} → ${l.endDate}
                </td>
                <td>
                  <span class="mono-tag">${l.daysRequested}d</span>
                </td>
                <td style="max-width:160px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;color:var(--text2);font-size:.85rem">
                  ${escHtml(l.reason)}
                </td>
                <td style="font-size:.78rem;color:var(--muted);font-family:var(--mono)">
                  ${new Date(l.createdAt).toLocaleDateString()}
                </td>
                <td><span class="chip chip-${l.status}">${l.status}</span></td>
                <td>
                  ${l.status === 'pending'
                    ? `<button class="btn btn-success btn-sm" onclick="approveLeave(${l.id})">
                        <svg xmlns="http://www.w3.org/2000/svg" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" style="vertical-align:middle;margin-right:3px"><polyline points="20 6 9 17 4 12"/></svg>Approve
                       </button>`
                    : `<span style="color:var(--muted);font-size:.8rem">—</span>`
                  }
                </td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>`;
    if (window.lucide) lucide.createIcons();
  } catch {
    wrap.innerHTML = `
      <div class="empty">
        <div class="empty-icon">
          <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" style="color:var(--red)" opacity=".6"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
        </div>
        <p style="color:var(--red)">Cannot reach the API. Make sure the backend is running on port 3000.</p>
      </div>`;
  }
}

async function createLeave() {
  const employeeId = document.getElementById('leave-emp-id').value.trim();
  const startDate  = document.getElementById('leave-start').value;
  const endDate    = document.getElementById('leave-end').value;
  const reason     = document.getElementById('leave-reason').value.trim();

  if (!employeeId || !startDate || !endDate || !reason) {
    toast('All fields are required.', 'error'); return;
  }
  if (new Date(endDate) < new Date(startDate)) {
    toast('End date must be on or after start date.', 'error'); return;
  }

  const btn = document.getElementById('btn-submit-leave');
  btn.disabled    = true;
  btn.textContent = 'Submitting…';

  try {
    const res  = await fetch(`${API}/leave`, {
      method:  'POST',
      headers: { 'Content-Type': 'application/json' },
      body:    JSON.stringify({ employeeId: parseInt(employeeId), startDate, endDate, reason }),
    });
    const data = await res.json();

    if (res.ok) {
      toast(`Leave submitted — ${data.daysRequested} day${data.daysRequested !== 1 ? 's' : ''}.`);
      ['leave-emp-id', 'leave-start', 'leave-end', 'leave-reason'].forEach(id => document.getElementById(id).value = '');
      loadLeave();
    } else {
      toast(data.error || 'Failed to submit.', 'error');
    }
  } catch {
    toast('Network error.', 'error');
  } finally {
    btn.disabled    = false;
    btn.textContent = '+ Submit Request';
  }
}

async function approveLeave(id) {
  const res  = await fetch(`${API}/leave/${id}/approve`, { method: 'PATCH' });
  const data = await res.json();
  if (res.ok) { toast(`Leave #${id} approved`); loadLeave(); }
  else toast(data.error || 'Approval failed.', 'error');
}

// ── Skeleton Loader ────────────────────────────────────────────────────────
function renderSkeleton(rows) {
  return `<div style="padding:1rem 0;display:flex;flex-direction:column;gap:.75rem">
    ${Array.from({length: rows}, () => `
      <div style="height:42px;background:linear-gradient(90deg,var(--surface2) 25%,var(--surface3) 50%,var(--surface2) 75%);
        background-size:200% 100%;border-radius:8px;animation:shimmer 1.4s infinite"></div>
    `).join('')}
    <style>@keyframes shimmer{0%{background-position:200% 0}100%{background-position:-200% 0}}</style>
  </div>`;
}

// ── Utility ────────────────────────────────────────────────────────────────
function escHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;')
    .replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}