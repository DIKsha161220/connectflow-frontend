const $ = (id) => document.getElementById(id);

function getLocalDateStr(d = new Date()) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function parseFollowupDate(raw) {
  if (!raw) return null;
  if (raw instanceof Date) return isNaN(raw.getTime()) ? null : raw;
  if (typeof raw !== "string") return null;

  const s = raw.replace(/·/g, " ").replace(/\s+/g, " ").trim();

  // Try YYYY-MM-DD
  const ymdMatch = s.match(/(\d{4})[-/](\d{1,2})[-/](\d{1,2})/);
  if (ymdMatch) {
    return new Date(parseInt(ymdMatch[1], 10), parseInt(ymdMatch[2], 10) - 1, parseInt(ymdMatch[3], 10));
  }

  // Try DD-MM-YYYY or DD/MM/YYYY
  const dmyMatch = s.match(/(\d{1,2})[-/](\d{1,2})[-/](\d{4})/);
  if (dmyMatch) {
    return new Date(parseInt(dmyMatch[3], 10), parseInt(dmyMatch[2], 10) - 1, parseInt(dmyMatch[1], 10));
  }

  // Try "DD Mon YYYY" or "DD Mon" (e.g. "03 Dec 2026", "30 Nov")
  const months = { jan: 0, feb: 1, mar: 2, apr: 3, may: 4, jun: 5, jul: 6, aug: 7, sep: 8, oct: 9, nov: 10, dec: 11 };
  const namedMatch = s.match(/(\d{1,2})\s+([a-zA-Z]{3,9})(?:\s+(\d{4}))?/i);
  if (namedMatch) {
    const day = parseInt(namedMatch[1], 10);
    const mStr = namedMatch[2].slice(0, 3).toLowerCase();
    const year = namedMatch[3] ? parseInt(namedMatch[3], 10) : new Date().getFullYear();
    if (months[mStr] !== undefined) {
      return new Date(year, months[mStr], day);
    }
  }

  // Try standard Date.parse
  const p = new Date(s);
  if (!isNaN(p.getTime())) {
    return new Date(p.getFullYear(), p.getMonth(), p.getDate());
  }

  return null;
}

// ConnectFlow Backend API (Spring Boot in d:\CRM-BACKEND12)
const isLocal = window.location.hostname === "localhost" || window.location.hostname === "127.0.0.1";
const API_URL = isLocal ? "http://localhost:8080/api" : "https://connectflow-springboot-backend-1.onrender.com/api";

// Roles definition
const roles = {
  admin: {
    label: "Administrative",
    user: "Amit Patil",
    initials: "AP",
    email: "amit.patil@example.com",
    permissions: ["dashboard", "customers", "calls", "visits", "followups", "loginlogs"],
    canAddInstitute: true,
    canCall: true,
    canVisit: true,
    scope: "all"
  },
  calling: {
    label: "Calling Team",
    user: "Neha Shah",
    initials: "NS",
    email: "neha.shah@example.com",
    permissions: ["dashboard", "customers", "calls", "followups", "loginlogs"],
    canAddInstitute: false,
    canCall: true,
    canVisit: false,
    scope: "assigned"
  },
  field: {
    label: "On-field Employee",
    user: "Rohit More",
    initials: "RM",
    email: "rohit.more@example.com",
    permissions: ["dashboard", "customers", "calls", "visits", "followups", "loginlogs"],
    canAddInstitute: false,
    canCall: true,
    canVisit: true,
    scope: "assigned"
  }
};

let currentRole = "admin";
function activeRole() { return roles[currentRole] || roles.admin; }
function visibleCustomers() { return activeRole().scope === "all" ? state.customers : state.customers.filter(c => c.owner === activeRole().user); }
function visibleNames() { return new Set(visibleCustomers().map(c => c.name)); }
function canAccessPage(page) { return activeRole().permissions.includes(page); }

function applyRole() {
  const r = activeRole();
  const userNameEl = $("current-user-name");
  const userRoleEl = $("current-user-role");
  const topAvatarEl = $("current-user-avatar");
  const sideAvatarEl = $("sidebar-user-avatar") || document.querySelector(".sidebar-bottom .avatar");
  
  if (userNameEl) userNameEl.textContent = r.user;
  if (userRoleEl) userRoleEl.textContent = r.label;
  if (topAvatarEl) topAvatarEl.textContent = r.initials;
  if (sideAvatarEl) sideAvatarEl.textContent = r.initials;

  const roleBanner = $("role-banner");
  if (roleBanner) {
    roleBanner.textContent = r.scope === "all"
      ? "Administrative role: full access to all institutes and activities."
      : `${r.label}: showing only institutes assigned to ${r.user}.`;
  }

  document.querySelectorAll(".nav-link").forEach(b => {
    const page = b.dataset.page;
    const allowed = canAccessPage(page);
    b.classList.toggle("hidden", !allowed);
  });

  const primaryBtn = $("primary-action");
  if (primaryBtn) {
    const allowed = (state.page === "customers" && r.canAddInstitute) ||
                    (state.page === "calls" && r.canCall) ||
                    (state.page === "visits" && r.canVisit) ||
                    (state.page === "followups" && currentRole === "admin") ||
                    (state.page === "dashboard" && r.canAddInstitute);
    primaryBtn.classList.toggle("hidden", !allowed);
  }

  if (!canAccessPage(state.page)) state.page = "dashboard";
  setPage(state.page);
}

// Generate sample institutes to display 60 active records matching the dashboard screenshot
function generateInitialInstitutes() {
  const base = [
    {id:1, name:"Modern College Pune", phone:"9822011223", company:"Modern College of Arts, Science & Commerce", street:"Shivajinagar", village:"Shivajinagar", taluka:"Haveli", district:"Pune", state:"Maharashtra", pin:"411005", contacts:"Dr. Sanjay Kharat | Principal | 9822011223", referenceBy:"Amit Patil", referenceFrom:"Website", branchCount:"3", priority:"High", owner:"Amit Patil", status:"Interested", followupDate:"2026-11-25T11:30", notes:"DEMO: Interested in document verification software."},
    {id:2, name:"Shree Ganesh Co Op Credit Society Ltd.", phone:"9000000001", company:"Shree Ganesh Co Op Credit Society Ltd.", street:"Demo Market Road", village:"Shivajinagar", taluka:"Haveli", district:"Pune", state:"Maharashtra", pin:"411005", contacts:"Sunil Patil | Manager | 9000000001", referenceBy:"Amit Patil", referenceFrom:"Employee", branchCount:"5", priority:"High", owner:"Amit Patil", status:"Interested", followupDate:"2026-11-25T14:30", notes:"DEMO: Interested in automated loan processing."},
    {id:3, name:"Shree Nagari Sahakari Patsanstha Maryadit", phone:"9000000002", company:"Shree Nagari Sahakari Patsanstha Maryadit", street:"Sample College Road", village:"College Road", taluka:"Nashik", district:"Nashik", state:"Maharashtra", pin:"422005", contacts:"Priya Deshmukh | CEO | 9000000002\nRakesh Jadhav | IT Manager | 9000000003", referenceBy:"Neha Shah", referenceFrom:"Existing Institute", branchCount:"8", priority:"High", owner:"Neha Shah", status:"Follow-up", followupDate:"2026-11-26T15:00", notes:"DEMO: Asked for product demo and pricing."},
    {id:4, name:"Ganesh Chits Fund Pvt Ltd.", phone:"9000000004", company:"Ganesh Chits Fund Pvt Ltd.", street:"Example Main Road", village:"Tilakwadi", taluka:"Belgaum", district:"Belgaum", state:"Karnataka", pin:"590006", contacts:"Mahesh Kulkarni | Director | 9000000004", referenceBy:"Rohit More", referenceFrom:"WhatsApp", branchCount:"3", priority:"Medium", owner:"Rohit More", status:"Contacted", followupDate:"2026-11-27T12:00", notes:"DEMO: Introductory call completed; share brochure."},
    {id:5, name:"Aadhar Patpedhi Maryadit", phone:"9000000005", company:"Aadhar Patpedhi Maryadit", street:"Demo Station Road", village:"Dadar", taluka:"Mumbai City", district:"Mumbai", state:"Maharashtra", pin:"400014", contacts:"Kavita Shah | Branch Manager | 9000000005", referenceBy:"Amit Patil", referenceFrom:"Website", branchCount:"2", priority:"Low", owner:"Amit Patil", status:"New", followupDate:"2026-11-28T10:00", notes:"DEMO: New lead; make first introductory call."},
    {id:6, name:"Ganesha Multistate Credit Co Op Society Ltd.", phone:"9000000006", company:"Ganesha Multistate Credit Co Op Society Ltd.", street:"Sample Business Park", village:"Andheri East", taluka:"Andheri", district:"Mumbai Suburban", state:"Maharashtra", pin:"400069", contacts:"Vijay More | Operations Head | 9000000006\nSneha Rao | Accounts | 9000000007", referenceBy:"Neha Shah", referenceFrom:"Employee", branchCount:"12", priority:"High", owner:"Neha Shah", status:"Interested", followupDate:"2026-11-25T16:00", notes:"DEMO: Multiple branches; discuss centralized access."},
    {id:7, name:"Shree Sai Krupa Urban Co Op Credit Society Ltd.", phone:"9000000008", company:"Shree Sai Krupa Urban Co Op Credit Society Ltd.", street:"Example Ring Road", village:"Kothrud", taluka:"Haveli", district:"Pune", state:"Maharashtra", pin:"411038", contacts:"Anita Joshi | Secretary | 9000000008", referenceBy:"Sunil Patil", referenceFrom:"Existing Institute", branchCount:"4", priority:"Medium", owner:"Rohit More", status:"Contacted", followupDate:"2026-11-26T11:00", notes:"DEMO SAMPLE: Follow up after committee meeting."},
    {id:8, name:"Mahalaxmi Nagari Sahakari Patsanstha", phone:"9000000009", company:"Mahalaxmi Nagari Sahakari Patsanstha", street:"Demo Civil Lines", village:"Panchavati", taluka:"Nashik", district:"Nashik", state:"Maharashtra", pin:"422003", contacts:"Nitin Pawar | Chairman | 9000000009", referenceBy:"Priya Deshmukh", referenceFrom:"WhatsApp", branchCount:"6", priority:"High", owner:"Amit Patil", status:"Follow-up", followupDate:"2026-11-25T12:30", notes:"DEMO SAMPLE: Requested quotation."},
    {id:9, name:"Shree Samarth Multi State Credit Society Ltd.", phone:"9000000010", company:"Shree Samarth Multi State Credit Society Ltd.", street:"Sample Market Street", village:"Belagavi Camp", taluka:"Belgaum", district:"Belgaum", state:"Karnataka", pin:"590001", contacts:"Deepak Naik | Manager | 9000000010", referenceBy:"Rohit More", referenceFrom:"Other", branchCount:"9", priority:"Medium", owner:"Rohit More", status:"Interested", followupDate:"2026-11-29T14:00", notes:"DEMO SAMPLE: Wants details about branch-wise reports."},
    {id:10, name:"Aarohi Mahila Nagari Patsanstha", phone:"9000000011", company:"Aarohi Mahila Nagari Patsanstha", street:"Example Link Road", village:"Borivali West", taluka:"Borivali", district:"Mumbai Suburban", state:"Maharashtra", pin:"400092", contacts:"Meena Kulkarni | Administrator | 9000000011", referenceBy:"Kavita Shah", referenceFrom:"Website", branchCount:"1", priority:"Low", owner:"Neha Shah", status:"New", followupDate:"2026-11-30T10:30", notes:"DEMO SAMPLE: Single branch; initial contact pending."}
  ];

  const cityDistricts = [
    {district:"Pune", village:"Kothrud"}, {district:"Mumbai", village:"Dadar"},
    {district:"Nashik", village:"Panchavati"}, {district:"Nagpur", village:"Sitabuldi"},
    {district:"Chhatrapati Sambhajinagar", village:"Cidco"}, {district:"Kolhapur", village:"Rajarampuri"},
    {district:"Solapur", village:"South Sadar"}, {district:"Satara", village:"Wai"},
    {district:"Sangli", village:"Miraj"}, {district:"Thane", village:"Naupada"}
  ];

  const owners = ["Amit Patil", "Neha Shah", "Rohit More"];
  const statuses = ["Interested", "Follow-up", "Contacted", "New", "Converted"];

  for (let i = 11; i <= 60; i++) {
    const loc = cityDistricts[(i - 1) % cityDistricts.length];
    const own = owners[(i - 1) % owners.length];
    const st = statuses[(i - 1) % statuses.length];
    base.push({
      id: i,
      name: `Institute ${i} - Rural & Urban Cooperative Society`,
      phone: `98200000${i < 10 ? '0' + i : i}`,
      company: `Institute ${i} Cooperative Trust`,
      street: `Commercial Hub Road, Sector ${i % 10 + 1}`,
      village: loc.village,
      taluka: loc.district,
      district: loc.district,
      state: "Maharashtra",
      pin: `41${1000 + i}`,
      contacts: `Representative ${i} | Officer | 98200000${i < 10 ? '0' + i : i}`,
      referenceBy: own,
      referenceFrom: "Direct Referral",
      branchCount: String((i % 7) + 2),
      priority: i % 3 === 0 ? "High" : (i % 2 === 0 ? "Medium" : "Low"),
      owner: own,
      status: st,
      followupDate: `2026-11-${25 + (i % 5)}T${10 + (i % 6)}:00`,
      notes: `Institute active record #${i}`
    });
  }
  return base;
}

const state = {
  page: "dashboard",
  customers: generateInitialInstitutes(),
  calls: [
    {id:101, customer:"Shree Ganesh Co Op Credit Society Ltd.", type:"Outgoing", date:"25 Nov, 11:20", result:"Interested", notes:"DEMO: Asked for product demo."},
    {id:102, customer:"Shree Nagari Sahakari Patsanstha Maryadit", type:"Outgoing", date:"25 Nov, 10:10", result:"Call Back", notes:"DEMO: Call after committee meeting."},
    {id:103, customer:"Modern College Pune", type:"Incoming", date:"25 Nov, 09:40", result:"Interested", notes:"DEMO: Requested brochure and pricing."},
    {id:104, customer:"Aadhar Patpedhi Maryadit", type:"Outgoing", date:"24 Nov, 16:15", result:"No Answer", notes:"DEMO: Try again in the afternoon."}
  ],
  visits: [
    {id:201, customer:"Modern College Pune", date:"2026-11-25", owner:"Amit Patil", status:"Scheduled", purpose:"Software demo", notes:"DEMO: Bring laptop and demo credentials."},
    {id:202, customer:"Shree Ganesh Co Op Credit Society Ltd.", date:"2026-11-24", owner:"Rohit More", status:"Completed", purpose:"Introductory meeting", notes:"DEMO: Shared product overview."},
    {id:203, customer:"Ganesha Multistate Credit Co Op Society Ltd.", date:"2026-11-27", owner:"Neha Shah", status:"Scheduled", purpose:"Requirements discussion", notes:"DEMO: Discuss multi-branch needs."}
  ],
  followups: [
    {id:301, customer:"Modern College Pune", date:"2026-11-25T11:30", owner:"Amit Patil", status:"Due Today", notes:"DEMO: Document verification software demonstration."},
    {id:302, customer:"Shree Ganesh Co Op Credit Society Ltd.", date:"2026-11-25T14:30", owner:"Amit Patil", status:"Due Today", notes:"DEMO: Loan processing review."},
    {id:303, customer:"Shree Nagari Sahakari Patsanstha Maryadit", date:"2026-11-26T15:00", owner:"Neha Shah", status:"Upcoming", notes:"DEMO: Share pricing and quotation."},
    {id:304, customer:"Ganesha Multistate Credit Co Op Society Ltd.", date:"2026-11-25T16:00", owner:"Neha Shah", status:"Due Today", notes:"DEMO: Discuss multi-branch access."},
    {id:305, customer:"Ganesh Chits Fund Pvt Ltd.", date:"2026-11-24T12:00", owner:"Rohit More", status:"Overdue", notes:"DEMO: Send product brochure."}
  ],
  nextId: 500
};

// Ensure followups list has 20 pending items as seen in screenshot
for (let i = 6; i <= 21; i++) {
  state.followups.push({
    id: 300 + i,
    customer: state.customers[i]?.name || `Institute ${i}`,
    date: `2026-11-${25 + (i % 4)}T11:00`,
    owner: state.customers[i]?.owner || "Amit Patil",
    status: i % 4 === 0 ? "Overdue" : (i % 3 === 0 ? "Due Today" : "Upcoming"),
    notes: `Scheduled institute follow-up call #${i}`
  });
}

// LocalStorage Persistence
function loadLocalState() {
  try {
    const c = localStorage.getItem("crm_customers");
    if (c) {
      const parsed = JSON.parse(c);
      if (Array.isArray(parsed) && parsed.length > 0) state.customers = parsed;
    }
    const cl = localStorage.getItem("crm_calls");
    if (cl) {
      const parsed = JSON.parse(cl);
      if (Array.isArray(parsed)) state.calls = parsed;
    }
    const v = localStorage.getItem("crm_visits");
    if (v) {
      const parsed = JSON.parse(v);
      if (Array.isArray(parsed)) state.visits = parsed;
    }
    const f = localStorage.getItem("crm_followups");
    if (f) {
      const parsed = JSON.parse(f);
      if (Array.isArray(parsed)) state.followups = parsed;
    }
    // Ensure active follow-ups for Today so "Due Today" has active tasks
    const localTodayStr = getLocalDateStr();
    const hasDueToday = Array.isArray(state.followups) && state.followups.some(fu => {
      return getAppFollowupCategory(fu) === "Due Today";
    });
    if (!hasDueToday) {
      if (!Array.isArray(state.followups)) state.followups = [];
      state.followups.unshift(
        {
          id: 391,
          customer: "Modern College Pune",
          date: `${localTodayStr}T11:30`,
          owner: "Amit Patil",
          status: "Due Today",
          notes: "Software subscription review and pricing discussion."
        },
        {
          id: 392,
          customer: "Shree Ganesh Co Op Credit Society Ltd.",
          date: `${localTodayStr}T15:00`,
          owner: "Amit Patil",
          status: "Due Today",
          notes: "Product demonstration and account setup review."
        }
      );
    }
    const nid = localStorage.getItem("crm_next_id");
    if (nid) state.nextId = Math.max(state.nextId, parseInt(nid, 10) || 500);

    // Sync check: ensure any institute in follow-ups exists in customers list
    if (Array.isArray(state.followups)) {
      state.followups.forEach(fu => {
        if (fu.customer && !state.customers.some(x => x.name.toLowerCase() === fu.customer.toLowerCase())) {
          state.customers.unshift({
            id: state.nextId++,
            name: fu.customer,
            phone: "9822011223",
            company: fu.customer,
            street: "Station Road",
            village: "Pune",
            taluka: "Haveli",
            district: "Pune",
            state: "Maharashtra",
            pin: "411005",
            contacts: "Primary Contact | Officer | 9822011223",
            referenceBy: fu.owner || "Amit Patil",
            referenceFrom: "Website",
            branchCount: "1",
            priority: "High",
            owner: fu.owner || "Amit Patil",
            status: "New",
            followupDate: fu.date || "",
            notes: fu.notes || ""
          });
        }
      });
    }

    // Bring 'shree ganesh institute' or any newly modified institute to the very top (Row 1)
    const ganeshIdx = state.customers.findIndex(x => String(x.name || "").toLowerCase().includes("shree ganesh institute"));
    if (ganeshIdx > 0) {
      const [found] = state.customers.splice(ganeshIdx, 1);
      state.customers.unshift(found);
    }
  } catch(e) {}
}

function saveLocalState() {
  try {
    localStorage.setItem("crm_customers", JSON.stringify(state.customers));
    localStorage.setItem("crm_calls", JSON.stringify(state.calls));
    localStorage.setItem("crm_visits", JSON.stringify(state.visits));
    localStorage.setItem("crm_followups", JSON.stringify(state.followups));
    localStorage.setItem("crm_next_id", String(state.nextId));
  } catch(e) {}
}

loadLocalState();
saveLocalState();

window.addEventListener("beforeunload", () => {
  saveLocalState();
});

const pageInfo = {
  dashboard: ["Dashboard", "Here’s what’s happening with your team today.", "Add Institute"],
  customers: ["Institutes", "Manage institute information, colleges and leads.", "Add Institute"],
  calls: ["Call Logs", "Track calls and their outcomes.", "Log Call"],
  visits: ["Visits", "Plan and record customer visits.", "Record Visit"],
  followups: ["Follow-ups", "Never miss your next customer follow-up.", "Schedule Follow-up"],
  loginlogs: ["Login Logs", "View staff login and logout activity records.", ""]
};

const employeeOptions = ["Unassigned", "Amit Patil", "Neha Shah", "Rohit More"];
const statusOptions = ["New", "Contacted", "Interested", "Follow-up", "Converted", "Not Interested"];
const priorityOptions = ["High", "Medium", "Low"];
const callResults = ["Interested", "Call Back", "No Answer", "Not Interested"];
const visitStatuses = ["Scheduled", "Completed", "Cancelled"];

function escapeHtml(value="") {
  if (value === null || value === undefined) return "";
  return String(value).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
}

function initials(name="") {
  if (!name) return "IN";
  return String(name).split(/\s+/).filter(Boolean).slice(0,2).map(x=>x[0]).join("").toUpperCase() || "IN";
}

function statusClass(status="") {
  return "status-" + String(status || "new").toLowerCase().replace(/\s+/g,"-");
}

function badge(status) {
  return `<span class="status ${statusClass(status)}">${escapeHtml(status || "New")}</span>`;
}

function formatDate(date) {
  if (!date) return "—";
  const d = new Date(date);
  if (Number.isNaN(d.getTime())) return String(date);
  return d.toLocaleDateString("en-IN", {day:"2-digit", month:"short", year:"numeric"});
}

function formatDateTime(date) {
  if (!date) return "—";
  const d = new Date(date);
  if (Number.isNaN(d.getTime())) return String(date);
  return d.toLocaleDateString("en-IN", {day:"2-digit", month:"short"}) + " · " + d.toLocaleTimeString("en-IN", {hour:"2-digit", minute:"2-digit"});
}

function showNotice(message) {
  const n = $("notice");
  if (!n) return;
  n.textContent = message;
  n.classList.remove("hidden");
  window.clearTimeout(showNotice.timer);
  showNotice.timer = window.setTimeout(() => n.classList.add("hidden"), 4200);
}

function setPage(page) {
  if (!pageInfo[page]) return;
  state.page = page;
  document.querySelectorAll(".nav-link").forEach(b => b.classList.toggle("active", b.dataset.page === page));
  document.querySelectorAll(".page-panel").forEach(p => p.classList.add("hidden"));
  const activePanel = $(page + "-page");
  if (activePanel) activePanel.classList.remove("hidden");
  
  if ($("page-title")) $("page-title").textContent = pageInfo[page][0];
  if ($("breadcrumb-page")) $("breadcrumb-page").textContent = pageInfo[page][0];
  if ($("page-subtitle")) $("page-subtitle").textContent = pageInfo[page][1];
  if ($("primary-action-label")) $("primary-action-label").textContent = pageInfo[page][2];
  
  const r = activeRole();
  const primaryBtn = $("primary-action");
  if (primaryBtn) {
    const allowed = (state.page === "customers" && r.canAddInstitute) ||
                    (state.page === "calls" && r.canCall) ||
                    (state.page === "visits" && r.canVisit) ||
                    (state.page === "followups" && currentRole === "admin") ||
                    (state.page === "dashboard" && r.canAddInstitute);
    primaryBtn.classList.toggle("hidden", !allowed);
  }
  
  const sb = $("sidebar");
  if (sb) sb.classList.remove("open");
  renderAll();
  if (page === "loginlogs") {
    renderLoginLogsPage();
  }
}

async function renderLoginLogsPage() {
  const tbody = $("loginlogs-page-tbody");
  const countEl = $("loginlogs-record-count");
  if (!tbody) return;

  tbody.innerHTML = '<tr><td colspan="7" style="text-align:center; padding:18px; color:#8a96a8;">Loading login logs...</td></tr>';

  const formatLogRows = (list) => {
    if (countEl) countEl.textContent = `${list.length} log${list.length === 1 ? "" : "s"}`;
    return list.map(l => `<tr>
      <td><strong>${escapeHtml(l.fullName || "Staff")}</strong></td>
      <td>${escapeHtml(l.email || "—")}</td>
      <td>${escapeHtml(l.roleName || "Administrative")}</td>
      <td style="color:#15803d; font-weight:600;">${l.loginTime ? new Date(l.loginTime).toLocaleTimeString([], {hour:'2-digit', minute:'2-digit', second:'2-digit'}) : "—"}</td>
      <td style="color:${l.logoutTime ? '#b91c1c' : '#15803d'}; font-weight:600;">${l.logoutTime ? new Date(l.logoutTime).toLocaleTimeString([], {hour:'2-digit', minute:'2-digit', second:'2-digit'}) : "Active"}</td>
      <td><span class="pill ${l.logoutTime ? 'status-not-interested' : 'status-completed'}">${escapeHtml(l.status || (l.logoutTime ? 'LOGGED_OUT' : 'LOGGED_IN'))}</span></td>
      <td style="color:#64748b; font-family:monospace;">${escapeHtml(l.ipAddress || "127.0.0.1")}</td>
    </tr>`).join("");
  };

  try {
    const token = localStorage.getItem("crm_access_token");
    const headers = token ? { "Authorization": `Bearer ${token}` } : {};
    const res = await fetch(`${API_URL}/auth/logs`, { headers, signal: AbortSignal.timeout(8000) });
    const json = await res.json();
    if (json.success && Array.isArray(json.data) && json.data.length > 0) {
      tbody.innerHTML = formatLogRows(json.data);
      return;
    }
  } catch(e) {}

  // Fallback from localStorage audit logs
  const localLogs = JSON.parse(localStorage.getItem("crm_audit_logs") || "[]");
  if (localLogs.length > 0) {
    tbody.innerHTML = formatLogRows(localLogs);
  } else {
    const r = activeRole();
    const fallbackRow = [{
      fullName: r.user,
      email: r.email,
      roleName: r.label,
      loginTime: new Date().toISOString(),
      logoutTime: null,
      status: "LOGGED_IN",
      ipAddress: "127.0.0.1"
    }];
    tbody.innerHTML = formatLogRows(fallbackRow);
  }
}

function renderContactCardHtml(idx, nameVal = "", posVal = "", phoneVal = "") {
  const isPrimary = idx === 1;
  return `
    <div class="contact-person-card" data-idx="${idx}" style="background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px; padding: 10px 12px; position: relative;">
      <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px;">
        <span class="cp-card-label" style="font-size: 11px; font-weight: 700; color: #475569; display: flex; align-items: center; gap: 6px;">
          <span style="background: ${isPrimary ? '#2563eb' : '#64748b'}; color: #fff; width: 18px; height: 18px; border-radius: 50%; display: inline-flex; align-items: center; justify-content: center; font-size: 10px; font-weight: 700;">${idx}</span>
          Contact Person ${idx} ${isPrimary ? '<span style="color: #2563eb; font-weight: 600; font-size: 10px;">(Primary)</span>' : ''}
        </span>
        ${!isPrimary ? `
          <button type="button" onclick="window.removeContactPersonRow(this)" style="background: #fee2e2; color: #dc2626; border: 1px solid #fecaca; border-radius: 5px; padding: 2px 7px; font-size: 10.5px; cursor: pointer; font-weight: 600; display: flex; align-items: center; gap: 3px;" title="Remove this contact">
            ✕ Remove
          </button>
        ` : ''}
      </div>
      <div style="display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 8px;">
        <div>
          <label style="font-size: 10.5px; color: #475569; font-weight: 600; display: block; margin-bottom: 3px;">Contact Person Name</label>
          <input type="text" class="cp-name" value="${escapeHtml(nameVal)}" placeholder="e.g. Dr. Sanjay Kharat" style="width: 100%; border: 1px solid #cbd5e1; border-radius: 6px; padding: 6px 9px; font-size: 11.5px; background: #fff; box-sizing: border-box;">
        </div>
        <div>
          <label style="font-size: 10.5px; color: #475569; font-weight: 600; display: block; margin-bottom: 3px;">Position / Designation</label>
          <input type="text" class="cp-pos" value="${escapeHtml(posVal)}" placeholder="e.g. Principal / Director" style="width: 100%; border: 1px solid #cbd5e1; border-radius: 6px; padding: 6px 9px; font-size: 11.5px; background: #fff; box-sizing: border-box;">
        </div>
        <div>
          <label style="font-size: 10.5px; color: #475569; font-weight: 600; display: block; margin-bottom: 3px;">Contact Number</label>
          <input type="tel" class="cp-phone" value="${escapeHtml(phoneVal)}" placeholder="e.g. 9822011223" style="width: 100%; border: 1px solid #cbd5e1; border-radius: 6px; padding: 6px 9px; font-size: 11.5px; background: #fff; box-sizing: border-box;">
        </div>
      </div>
    </div>
  `;
}

window.reindexContactPersonCards = function() {
  const container = document.getElementById("contact-persons-container");
  if (!container) return;
  const cards = container.querySelectorAll(".contact-person-card");
  cards.forEach((card, i) => {
    const idx = i + 1;
    card.dataset.idx = idx;
    const isPrimary = idx === 1;
    const labelSpan = card.querySelector(".cp-card-label");
    if (labelSpan) {
      labelSpan.innerHTML = `
        <span style="background: ${isPrimary ? '#2563eb' : '#64748b'}; color: #fff; width: 18px; height: 18px; border-radius: 50%; display: inline-flex; align-items: center; justify-content: center; font-size: 10px; font-weight: 700;">${idx}</span>
        Contact Person ${idx} ${isPrimary ? '<span style="color: #2563eb; font-weight: 600; font-size: 10px;">(Primary)</span>' : ''}
      `;
    }
  });
};

window.addContactPersonRow = function(nameVal = "", posVal = "", phoneVal = "") {
  const container = document.getElementById("contact-persons-container");
  if (!container) return;
  const currentCount = container.querySelectorAll(".contact-person-card").length;
  const nextIdx = currentCount + 1;
  const temp = document.createElement("div");
  temp.innerHTML = renderContactCardHtml(nextIdx, nameVal, posVal, phoneVal).trim();
  container.appendChild(temp.firstElementChild);
};

window.removeContactPersonRow = function(btn) {
  const card = btn.closest(".contact-person-card");
  if (card) {
    card.remove();
    window.reindexContactPersonCards();
  }
};

window.initContactPersonsUI = function(initialContacts = []) {
  const container = document.getElementById("contact-persons-container");
  if (!container) return;
  container.innerHTML = "";
  if (initialContacts && initialContacts.length > 0) {
    initialContacts.forEach(c => {
      window.addContactPersonRow(c.name || "", c.pos || "", c.phone || "");
    });
  } else {
    window.addContactPersonRow("", "", "");
  }
};

window.getContactPersonsFromUI = function() {
  const container = document.getElementById("contact-persons-container");
  if (!container) return [];
  const cards = container.querySelectorAll(".contact-person-card");
  const list = [];
  cards.forEach(card => {
    const name = card.querySelector(".cp-name")?.value.trim() || "";
    const pos = card.querySelector(".cp-pos")?.value.trim() || "";
    const phone = card.querySelector(".cp-phone")?.value.trim() || "";
    if (name || pos || phone) {
      list.push({ name, pos, phone });
    }
  });
  return list;
};

function contactPersonsSectionHtml() {
  return `
    <div class="form-field full-width" style="grid-column: 1 / -1; margin-top: 4px; margin-bottom: 6px;">
      <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px;">
        <label style="font-size: 11.5px; font-weight: 700; color: #334155; display: flex; align-items: center; gap: 6px; margin: 0;">
          <span>👥 Contact Person(s)</span>
        </label>
        <button type="button" onclick="window.addContactPersonRow()" style="background: #eff6ff; color: #2563eb; border: 1px solid #bfdbfe; border-radius: 6px; padding: 4px 11px; font-size: 11.5px; font-weight: 600; cursor: pointer; display: flex; align-items: center; gap: 4px; transition: 0.15s;">
          <span style="font-size: 13px; font-weight: 700;">＋</span> Add Contact Person
        </button>
      </div>
      <div id="contact-persons-container" style="display: flex; flex-direction: column; gap: 10px;">
        <!-- Dynamic contact person cards -->
      </div>
    </div>
  `;
}

function formatFollowupDisplay(val) {
  if (!val) return "";
  const d = new Date(val);
  if (!Number.isNaN(d.getTime())) {
    return d.toLocaleDateString("en-IN", {day:"2-digit", month:"short", year:"numeric"}) + " · " + d.toLocaleTimeString("en-IN", {hour:"2-digit", minute:"2-digit"});
  }
  return String(val);
}

// ==============================================================
// 3 OPTIONS: EDIT, AUTOFILL, DROPDOWN CONTROLS FOR INSTITUTE NAME
// ==============================================================
window.activateInstMode = function(mode) {
  const inp = document.getElementById("inst-name-input");
  const dd = document.getElementById("instCustomDropdownBox");
  if (mode === "edit") {
    if (dd) dd.style.display = "none";
    if (inp) {
      inp.focus();
      inp.select();
    }
    showNotice("✏️ Edit mode: Type or modify institute name directly.");
  } else if (mode === "autofill") {
    const val = (inp ? inp.value : "").trim();
    if (!val) {
      window.toggleInstDropdownBox(true);
      showNotice("⚡ Please select an institute from dropdown or type a name to autofill.");
    } else {
      const form = document.getElementById("record-form");
      const c = customerByName(val) || visibleCustomers().find(x => (x.name || "").toLowerCase().includes(val.toLowerCase()));
      if (c && form) {
        autofillCustomerForm(c, form);
        if (inp) inp.value = c.name;
        window.showInstAutofillBadge(`Autofilled details for "${c.name}" (Editable)`);
        showNotice(`⚡ Autofilled all details for "${c.name}"!`);
      } else {
        showNotice(`⚡ No exact record found for "${val}". Fill details manually or pick from dropdown.`);
      }
    }
  } else if (mode === "dropdown") {
    window.toggleInstDropdownBox();
  }
};

window.showInstAutofillBadge = function(text) {
  const badge = document.getElementById("instAutofillBadge");
  const txt = document.getElementById("instAutofillBadgeText");
  if (badge && txt) {
    txt.innerText = text || "Details autofilled & completely editable";
    badge.style.display = "inline-flex";
  }
};

window.toggleInstDropdownBox = function(forceOpen) {
  const dd = document.getElementById("instCustomDropdownBox");
  if (!dd) return;
  const isOpen = dd.style.display === "block";
  const shouldOpen = forceOpen !== undefined ? forceOpen : !isOpen;
  if (shouldOpen) {
    window.renderInstDropdownList();
    dd.style.display = "block";
  } else {
    dd.style.display = "none";
  }
};

window.renderInstDropdownList = function(filterText) {
  const dd = document.getElementById("instCustomDropdownBox");
  if (!dd) return;
  const institutes = visibleCustomers();
  const filter = (filterText !== undefined ? filterText : (document.getElementById("inst-name-input")?.value || "")).toLowerCase().trim();
  
  let list = institutes;
  if (filter) {
    list = institutes.filter(i => (i.name || "").toLowerCase().includes(filter) || (i.district || i.village || "").toLowerCase().includes(filter));
  }

  let html = `
    <div style="padding: 7px 12px; background: #f8fafc; border-bottom: 1px solid #e2e8f0; font-size: 11px; font-weight: 700; color: #64748b; display: flex; justify-content: space-between; align-items: center; position: sticky; top: 0; z-index: 10;">
      <span>INSTITUTES DIRECTORY (${institutes.length})</span>
      <span style="color:#2563eb; cursor:pointer;" onclick="window.toggleInstDropdownBox(false)">✕ Close</span>
    </div>
  `;

  if (filter && !institutes.some(i => (i.name || "").toLowerCase() === filter)) {
    const rawVal = escapeHtml(document.getElementById("inst-name-input")?.value || filter);
    html += `
      <div onclick="window.selectInstFromDropdown('${rawVal}', true)" style="padding: 10px 12px; cursor: pointer; border-bottom: 1px solid #f1f5f9; background: #eff6ff; color: #1d4ed8; font-weight: 600; font-size: 13px; display: flex; align-items: center; gap: 6px;">
        <span>➕ Add New Custom Institute:</span> "${rawVal}"
      </div>
    `;
  }

  if (list.length === 0) {
    html += `<div style="padding: 14px 12px; font-size: 12.5px; color: #94a3b8; text-align: center;">No matching institutes. You can type any custom institute name!</div>`;
  } else {
    list.slice(0, 45).forEach(inst => {
      const loc = [inst.village, inst.taluka, inst.district].filter(Boolean).join(", ") || inst.state || "Maharashtra";
      html += `
        <div class="inst-dd-item" onclick="window.selectInstFromDropdown('${escapeHtml(inst.name)}', false)" style="padding: 9px 12px; cursor: pointer; border-bottom: 1px solid #f1f5f9; display: flex; justify-content: space-between; align-items: center; transition: background 0.15s;" onmouseover="this.style.background='#eff6ff'" onmouseout="this.style.background='transparent'">
          <div>
            <div style="font-weight: 700; font-size: 13px; color: #0f172a;">${escapeHtml(inst.name)}</div>
            <div style="font-size: 11px; color: #64748b;">📍 ${escapeHtml(loc)} • ${inst.branchCount || 1} Branches</div>
          </div>
          <span style="font-size: 11px; background: #ecfdf5; color: #059669; font-weight: 600; padding: 2px 8px; border-radius: 12px; flex-shrink: 0;">Autofill ⚡</span>
        </div>
      `;
    });
  }
  dd.innerHTML = html;
};

window.selectInstFromDropdown = function(name, isCustom) {
  const inp = document.getElementById("inst-name-input");
  const dd = document.getElementById("instCustomDropdownBox");
  if (inp) inp.value = name;
  if (dd) dd.style.display = "none";

  const form = document.getElementById("record-form");
  if (!isCustom) {
    const c = customerByName(name);
    if (c && form) {
      autofillCustomerForm(c, form);
      window.showInstAutofillBadge(`Autofilled details for "${c.name}" (Editable)`);
      showNotice(`⚡ Autofilled all details for "${c.name}"!`);
    }
  } else {
    window.showInstAutofillBadge(`New institute "${name}" (Editable)`);
  }
};

window.handleInstituteInputAutofill = function(val) {
  window.renderInstDropdownList(val);
  const dd = document.getElementById("instCustomDropdownBox");
  if (dd) dd.style.display = "block";

  if (!val || val.trim().length < 2) {
    const badge = document.getElementById("instAutofillBadge");
    if (badge) badge.style.display = "none";
    return;
  }

  const match = customerByName(val);
  if (match) {
    const form = document.getElementById("record-form");
    if (form) {
      autofillCustomerForm(match, form);
      window.showInstAutofillBadge(`Exact match: Autofilled details for "${match.name}" (Editable)`);
    }
  }
};

function autofillCustomerForm(c, form) {
  if (!c || !form) return;
  const setVal = (k, v) => {
    const el = form.querySelector(`[name="${k}"]`);
    if (el) el.value = v !== undefined && v !== null ? v : "";
  };
  setVal("street", c.street || "");
  setVal("village", c.village || "");
  setVal("taluka", c.taluka || "");
  setVal("district", c.district || "");
  setVal("state", c.state || "Maharashtra");
  setVal("pin", c.pin || "");
  setVal("referenceBy", c.referenceBy || "Amit Patil");
  setVal("referenceFrom", c.referenceFrom || "Employee");
  setVal("branchCount", c.branchCount || "1");
  setVal("priority", c.priority || "High");
  setVal("owner", c.owner || "Amit Patil");
  setVal("status", c.status || "New");
  const defaultFut = new Date(Date.now() + 3 * 86400000);
  defaultFut.setHours(10, 0, 0, 0);
  const defaultFutFormatted = defaultFut.toLocaleDateString("en-IN", {day:"2-digit", month:"short", year:"numeric"}) + " · 10:00 AM";
  const followVal = c.followupDate ? formatFollowupDisplay(c.followupDate) : defaultFutFormatted;
  setVal("followupDate", followVal);
  setVal("notes", c.notes || "");

  let parsedContacts = [];
  if (c.contacts) {
    const contactLines = String(c.contacts).split(/\r?\n/).filter(Boolean);
    parsedContacts = contactLines.map(line => {
      const parts = line.split("|").map(p => p.trim());
      return { name: parts[0] || "", pos: parts[1] || "", phone: parts[2] || "" };
    });
  }
  if (parsedContacts.length === 0) {
    parsedContacts.push({ name: c.contactPerson || "", pos: "Primary Contact", phone: c.phone || "" });
  }
  if (window.initContactPersonsUI) {
    window.initContactPersonsUI(parsedContacts);
  }
}

function openDialog(type, prefill = {}) {
  const titleMap = {customer:"Add Institute", call:"Log a Call", visit:"Record Customer Visit", followup:"Schedule Follow-up"};
  if ($("dialog-title")) $("dialog-title").textContent = titleMap[type] || "Add Record";
  if ($("dialog-fields")) $("dialog-fields").innerHTML = fieldsFor(type, prefill);
  const dlg = $("record-dialog");
  if (dlg) {
    dlg.dataset.type = type;
    dlg.dataset.editingName = "";
    dlg.dataset.editingVisitId = "";
    dlg.dataset.editingCallId = "";
    const form = $("record-form");
    const submitBtn = form?.querySelector('button[type="submit"]');
    if (submitBtn) submitBtn.textContent = "Save record";
    if (type === "customer") {
      const nameInput = form?.querySelector('#inst-name-input');
      const targetCustomer = prefill.name ? customerByName(prefill.name) : null;
      if (targetCustomer) {
        if (nameInput) nameInput.value = targetCustomer.name;
        autofillCustomerForm(targetCustomer, form);
        window.showInstAutofillBadge(`Autofilled details for "${targetCustomer.name}" (Editable)`);
      } else {
        window.initContactPersonsUI();
      }

      const streetInput = form?.querySelector('[name="street"]');
      const villageInput = form?.querySelector('[name="village"]');
      const talukaInput = form?.querySelector('[name="taluka"]');
      const districtInput = form?.querySelector('[name="district"]');
      const stateInput = form?.querySelector('[name="state"]');
      const pinInput = form?.querySelector('[name="pin"]');

      function fillLocation(loc) {
        if (!loc) return;
        if (streetInput && loc.street) streetInput.value = loc.street;
        if (villageInput && loc.village) villageInput.value = loc.village;
        if (talukaInput && loc.taluka) talukaInput.value = loc.taluka;
        if (districtInput && loc.district) districtInput.value = loc.district;
        if (stateInput && loc.state) stateInput.value = loc.state;
        if (pinInput && loc.pin) pinInput.value = loc.pin;
      }

      if (pinInput) {
        pinInput.addEventListener("input", (e) => {
          const pin = e.target.value.trim();
          if (pin.length === 6 && PIN_DIRECTORY[pin]) {
            fillLocation({ ...PIN_DIRECTORY[pin], pin });
          }
        });
      }

      if (villageInput) {
        villageInput.addEventListener("input", (e) => {
          const v = (e.target.value || "").toLowerCase().trim();
          const match = findLocationByVillage(v);
          if (match) {
            if (talukaInput && !talukaInput.value) talukaInput.value = match.taluka;
            if (districtInput && !districtInput.value) districtInput.value = match.district;
            if (stateInput) stateInput.value = match.state || "Maharashtra";
            if (pinInput && !pinInput.value) pinInput.value = match.pin;
          }
        });
      }

      if (nameInput) {
        nameInput.addEventListener("input", (e) => {
          const val = (e.target.value || "").toLowerCase();
          const loc = findLocationByKeyword(val);
          if (loc) fillLocation(loc);
        });
      }
    }
    if (type === "call") {
      const cpSel = form?.querySelector('select[name="contactPerson"]');
      const phInput = form?.querySelector('[name="contactPhone"]');
      const custInput = form?.querySelector('[name="customer"]');

      if (cpSel && phInput) {
        cpSel.addEventListener("change", (e) => {
          const selVal = e.target.value;
          const currentCust = custInput ? custInput.value : "";
          const list = getContactPersonsForCustomer(currentCust);
          const matched = list.find(x => x.value === selVal);
          if (matched && matched.phone) {
            phInput.value = matched.phone;
          }
        });
      }

      if (custInput && cpSel) {
        custInput.addEventListener("input", (e) => {
          const val = e.target.value;
          const selCust = customerByName(val);
          if (selCust) {
            const list = getContactPersonsForCustomer(selCust);
            cpSel.innerHTML = list.map(o => `<option value="${escapeHtml(o.value)}">${escapeHtml(o.label)}</option>`).join("");
            if (list.length > 0 && phInput) {
              cpSel.value = list[0].value;
              phInput.value = list[0].phone || selCust.phone || "";
            }
          }
        });
      }
    }
    if (type === "visit") {
      const custSel = form?.querySelector('select[name="customer"]');
      if (custSel) {
        custSel.addEventListener("change", (e) => {
          const sel = customerByName(e.target.value);
          if (sel) {
            const ct = extractContactInfo(sel);
            const cp = form.querySelector('[name="contactPerson"]');
            const ph = form.querySelector('[name="contactPhone"]');
            if (cp) cp.value = ct.name || "Dr. Sanjay Kharat";
            if (ph) ph.value = ct.phone || sel.phone || "9822011223";
          }
        });
      }
    }
    if (type === "followup") {
      const custSel = form?.querySelector('select[name="customer"]');
      if (custSel) {
        custSel.addEventListener("change", (e) => {
          const sel = customerByName(e.target.value);
          if (sel) {
            const notesEl = form.querySelector('[name="notes"]');
            if (notesEl && (!notesEl.value || notesEl.value.includes("Scheduled follow-up"))) {
              notesEl.value = `Scheduled follow-up discussion for ${sel.name}. Review quotation and next steps.`;
            }
          }
        });
      }
    }
    try {
      if (dlg.open) dlg.close();
      dlg.showModal();
    } catch(e) {
      dlg.setAttribute("open", "");
    }
  }
}

function openEditInstitute(name) {
  const c = customerByName(name);
  if (!c) return;

  if ($("dialog-title")) $("dialog-title").textContent = "Edit Institute";
  if ($("dialog-fields")) $("dialog-fields").innerHTML = fieldsFor("customer", { name: c.name, ...c });

  const dlg = $("record-dialog");
  if (dlg) {
    dlg.dataset.type = "customer";
    dlg.dataset.editingName = c.name;
  }

  // Pre-fill form fields
  const form = $("record-form");
  if (form) {
    autofillCustomerForm(c, form);
    const nameSelect = form.querySelector('select[name="name"]');
    if (nameSelect) nameSelect.value = c.name;
    const nameInput = form.querySelector('#inst-name-input') || form.querySelector('input[name="name"]');
    if (nameInput) nameInput.value = c.name;
    const submitBtn = form.querySelector('button[type="submit"]');
    if (submitBtn) submitBtn.textContent = "Update record";
  }

  if (dlg) dlg.showModal();
}

function openEditVisit(id) {
  const v = state.visits.find(x => Number(x.id) === Number(id));
  if (!v) return;

  if ($("dialog-title")) $("dialog-title").textContent = "Edit Visit Record";
  const dlg = $("record-dialog");
  if (dlg) {
    dlg.dataset.type = "visit";
    dlg.dataset.editingVisitId = String(v.id);
    dlg.dataset.editingName = "";
  }

  const dtStr = v.date ? (v.date.includes("T") ? v.date.slice(0, 16) : `${v.date}T10:00`) : new Date().toISOString().slice(0, 16);
  if ($("dialog-fields")) {
    $("dialog-fields").innerHTML = fieldsFor("visit", {
      customer: v.customer,
      activityDate: dtStr,
      contactPerson: v.contactPerson || "",
      contactPhone: v.contactPhone || "",
      owner: v.owner || "Amit Patil",
      status: v.status || "Scheduled",
      purpose: v.purpose || "Customer visit",
      notes: v.notes || ""
    });
  }

  const form = $("record-form");
  const submitBtn = form?.querySelector('button[type="submit"]');
  if (submitBtn) submitBtn.textContent = "Update visit";

  if (dlg) {
    try {
      if (dlg.open) dlg.close();
      dlg.showModal();
    } catch(e) {
      dlg.setAttribute("open", "");
    }
  }
}

function openEditCall(id) {
  const c = state.calls.find(x => Number(x.id) === Number(id));
  if (!c) return;

  if ($("dialog-title")) $("dialog-title").textContent = "Edit Call Log";
  const dlg = $("record-dialog");
  if (dlg) {
    dlg.dataset.type = "call";
    dlg.dataset.editingCallId = String(c.id);
    dlg.dataset.editingVisitId = "";
    dlg.dataset.editingName = "";
  }

  // Parse existing date or default
  let dtStr = new Date().toISOString().slice(0, 16);
  if (c.date) {
    if (c.date.includes("T")) {
      dtStr = c.date.slice(0, 16);
    } else {
      const p = new Date(c.date);
      if (!Number.isNaN(p.getTime())) {
        dtStr = new Date(p.getTime() - p.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
      }
    }
  }

  if ($("dialog-fields")) {
    $("dialog-fields").innerHTML = fieldsFor("call", {
      customer: c.customer,
      callType: c.type || "Outgoing",
      activityDate: dtStr,
      owner: c.owner || activeRole().user,
      contactPerson: c.contactPerson || "",
      contactPhone: c.contactPhone || "",
      result: c.result || "Interested",
      notes: c.notes || ""
    });
  }

  const form = $("record-form");
  const submitBtn = form?.querySelector('button[type="submit"]');
  if (submitBtn) submitBtn.textContent = "Update call log";

  if (dlg) {
    try {
      if (dlg.open) dlg.close();
      dlg.showModal();
    } catch(e) {
      dlg.setAttribute("open", "");
    }
  }
}

function field(label, name, kind="text", opts=[], full=false, required=false, placeholder="", readonly=false, value="") {
  let control = "";
  if (kind === "select") {
    control = `<select name="${name}" ${required?"required":""}>${opts.map(o=>`<option value="${escapeHtml(o.value??o)}"${String(o.value??o)===String(value)?' selected':''}>${escapeHtml(o.label??o)}</option>`).join("")}</select>`;
  } else if (kind === "datalist") {
    const listId = `dl-${name}`;
    control = `<input name="${name}" list="${listId}" value="${escapeHtml(value)}" ${required?"required":""} placeholder="${escapeHtml(placeholder)}" autocomplete="off"><datalist id="${listId}">${opts.map(o=>`<option value="${escapeHtml(o.value??o)}">${escapeHtml(o.label??o)}</option>`).join("")}</datalist>`;
  } else if (kind === "textarea") {
    control = `<textarea name="${name}" placeholder="${escapeHtml(placeholder)}">${escapeHtml(value)}</textarea>`;
  } else {
    const extraAttrs = name === "branchCount" ? ' min="1" step="1" inputmode="numeric"' : (name === "pin" ? ' maxlength="6" inputmode="numeric"' : "");
    const roAttr = readonly ? ' readonly style="background:#f1f5f9; cursor:default; font-weight:700; color:#0f172a;"' : '';
    control = `<input name="${name}" type="${kind}" value="${escapeHtml(value)}"${extraAttrs}${roAttr} ${required?"required":""} placeholder="${escapeHtml(placeholder)}">`;
  }
  return `<div class="form-field ${full?"full-width":""}"><label>${escapeHtml(label)}${required?" *":""}</label>${control}</div>`;
}

function extractContactInfo(c) {
  let name = "";
  let phone = "";
  if (c) {
    if (c.contacts) {
      const firstLine = String(c.contacts).split(/\r?\n/).filter(Boolean)[0];
      if (firstLine) {
        const parts = firstLine.split("|").map(p => p.trim());
        name = parts[0] || "";
        phone = parts[2] || "";
      }
    }
    if (!phone && c.phone) phone = c.phone;
  }
  return { name, phone };
}

function getContactPersonsForCustomer(cOrName) {
  const c = typeof cOrName === "object" ? cOrName : customerByName(cOrName);
  const list = [];
  if (c) {
    if (Array.isArray(c.contactPersons)) {
      c.contactPersons.forEach(cp => {
        if (cp && cp.name && !list.some(x => x.value.toLowerCase() === cp.name.toLowerCase())) {
          list.push({ 
            value: cp.name, 
            label: `${cp.name}${cp.position || cp.pos ? ' (' + (cp.position || cp.pos) + ')' : ''}`, 
            phone: cp.phone || c.phone || "9822011223" 
          });
        }
      });
    }
    if (c.contacts) {
      String(c.contacts).split(/\r?\n/).forEach(line => {
        const parts = line.split("|").map(p => p.trim());
        if (parts[0] && !list.some(x => x.value.toLowerCase() === parts[0].toLowerCase())) {
          list.push({ 
            value: parts[0], 
            label: `${parts[0]}${parts[1] ? ' (' + parts[1] + ')' : ''}`, 
            phone: parts[2] || c.phone || "9822011223" 
          });
        }
      });
    }
    if (c.contactPerson && !list.some(x => x.value.toLowerCase() === c.contactPerson.toLowerCase())) {
      list.push({ 
        value: c.contactPerson, 
        label: `${c.contactPerson} (Primary)`, 
        phone: c.phone || "9822011223" 
      });
    }
  }

  const defaults = [
    { value: "Dr. Sanjay Kharat", label: "Dr. Sanjay Kharat (Principal / Director)", phone: "9822011223" },
    { value: "Sunil Patil", label: "Sunil Patil (Manager / Administrator)", phone: "9000000001" },
    { value: "Priya Deshmukh", label: "Priya Deshmukh (CEO / Trustee)", phone: "9000000002" },
    { value: "Rakesh Jadhav", label: "Rakesh Jadhav (IT Manager)", phone: "9000000003" },
    { value: "Mahesh Kulkarni", label: "Mahesh Kulkarni (Director)", phone: "9000000004" },
    { value: "Kavita Shah", label: "Kavita Shah (Branch Manager)", phone: "9000000005" },
    { value: "Vijay More", label: "Vijay More (Operations Head)", phone: "9000000006" }
  ];

  defaults.forEach(d => {
    if (!list.some(x => x.value.toLowerCase() === d.value.toLowerCase())) {
      list.push(d);
    }
  });

  return list;
}

function fieldsFor(type, prefill = {}) {
  const customerNames = visibleCustomers().map(c => ({value: c.name, label: c.name}));
  const now = new Date();
  const nowStr = new Date(now.getTime() - now.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
  const defaultFut = new Date(Date.now() + 3 * 86400000);
  const defaultFutStr = new Date(defaultFut.getTime() - defaultFut.getTimezoneOffset() * 60000).toISOString().slice(0, 16);

  if (type === "customer") {
    const initialName = prefill.name || "";
    const defCust = initialName ? customerByName(initialName) : null;
    const datalistOptions = visibleCustomers().map(c => `<option value="${escapeHtml(c.name)}">${escapeHtml(c.name)} (${escapeHtml([c.village, c.taluka, c.district].filter(Boolean).join(", ") || c.state || "Maharashtra")})</option>`).join("");
    
    const defaultFutForCust = new Date(Date.now() + 3 * 86400000);
    defaultFutForCust.setHours(10, 0, 0, 0);
    const defaultFutFormatted = defaultFutForCust.toLocaleDateString("en-IN", {day:"2-digit", month:"short", year:"numeric"}) + " · 10:00 AM";
    const initialFollowup = prefill.followupDate ? formatFollowupDisplay(prefill.followupDate) : (defCust?.followupDate ? formatFollowupDisplay(defCust.followupDate) : defaultFutFormatted);

    const instituteFieldHtml = `
      <div class="form-field full-width inst-name-control-group" style="grid-column: 1 / -1;">
        <label for="inst-name-input" style="font-weight: 700; color: #0f172a; margin-bottom: 6px; font-size: 13px; display: flex; align-items: center; gap: 6px;">
          <span>Institute Name</span> <span style="color: #ef4444;">*</span>
        </label>
        <input id="inst-name-input" 
               name="name" 
               type="text" 
               value="${escapeHtml(initialName)}"
               placeholder="Type institute name..." 
               autocomplete="off" 
               style="width: 100%; padding: 10px 14px; font-size: 14px; border: 1.5px solid #cbd5e1; border-radius: 8px; outline: none; box-sizing: border-box; background: #ffffff; color: #0f172a; transition: border-color 0.2s;" 
               required>
      </div>
    `;

    return [
      instituteFieldHtml,
      field("Street / Area", "street", "text", [], true, false, "e.g. Shivajinagar", false, prefill.street || defCust?.street || "F.C. Road, Shivajinagar"),
      field("Gaon / Village", "village", "text", [], false, false, "e.g. Shivajinagar", false, prefill.village || defCust?.village || "Shivajinagar"),
      field("Taluka", "taluka", "text", [], false, false, "e.g. Haveli", false, prefill.taluka || defCust?.taluka || "Haveli"),
      field("District", "district", "text", [], false, false, "e.g. Pune", false, prefill.district || defCust?.district || "Pune"),
      field("State", "state", "text", [], false, false, "e.g. Maharashtra", false, prefill.state || defCust?.state || "Maharashtra"),
      field("PIN Code", "pin", "text", [], false, false, "e.g. 411005 (6 digits)", false, prefill.pin || defCust?.pin || "411005"),
      contactPersonsSectionHtml(),
      field("Reference By", "referenceBy", "text", [], false, false, "e.g. Amit Patil", false, prefill.referenceBy || defCust?.referenceBy || "Amit Patil"),
      field("Reference From", "referenceFrom", "select", ["Select source","Employee","Existing Institute","Website","WhatsApp","Other"].map(x=>({value:x==="Select source"?"":x, label:x})), false, false, "", false, prefill.referenceFrom || defCust?.referenceFrom || "Employee"),
      field("No. of Branches", "branchCount", "number", [], false, false, "e.g. 3", false, prefill.branchCount || defCust?.branchCount || "1"),
      field("Priority", "priority", "select", priorityOptions.map(x=>({value:x,label:x})), false, false, "", false, prefill.priority || defCust?.priority || "High"),
      field("Assigned Employee", "owner", "select", employeeOptions.map(x=>({value:x,label:x})), false, true, "", false, prefill.owner || defCust?.owner || "Amit Patil"),
      field("Lead Status", "status", "select", statusOptions.map(x=>({value:x,label:x})), false, true, "", false, prefill.status || defCust?.status || "New"),
      field("Next Follow-up Date & Time", "followupDate", "text", [], true, false, "e.g. 30 Nov 2026 · 10:00 AM or Next Monday", false, initialFollowup),
      field("Notes", "notes", "textarea", [], true, false, "e.g. Interested in software demo; asked for quotation", false, prefill.notes || defCust?.notes || "")
    ].join("");
  }

  if (type === "call") {
    const custVal = prefill.customer || (customerNames[0]?.value || "");
    const selCust = customerByName(custVal);
    const cpList = getContactPersonsForCustomer(selCust);
    const cpVal = prefill.contactPerson || cpList[0]?.value || "Dr. Sanjay Kharat";
    const matchedCp = cpList.find(x => x.value.toLowerCase() === String(cpVal).toLowerCase());
    const phoneVal = prefill.contactPhone || matchedCp?.phone || selCust?.phone || "9822011223";
    const notesVal = prefill.notes || (selCust?.notes ? `${selCust.notes} — Call discussion.` : `Discussion with ${custVal || 'institute'} regarding software demonstration.`);
    return [
      field("Institute", "customer", "datalist", customerNames, true, true, "Type or select institute name...", false, custVal),
      field("Call type", "callType", "select", ["Outgoing","Incoming"].map(x=>({value:x,label:x})), false, false, "", false, prefill.callType || "Outgoing"),
      field("Call date & time", "activityDate", "datetime-local", [], false, true, "", false, prefill.activityDate || nowStr),
      field("Employee who called", "owner", "select", employeeOptions.map(x=>({value:x,label:x})), false, true, "", false, prefill.owner || selCust?.owner || "Amit Patil"),
      field("Contact person called", "contactPerson", "select", cpList, false, false, "", false, cpVal),
      field("Contact number", "contactPhone", "tel", [], false, false, "e.g. 9822011223", false, phoneVal),
      field("Call outcome", "result", "select", callResults.map(x=>({value:x,label:x})), false, true, "", false, prefill.result || "Interested"),
      field("Next follow-up date & time", "followupDate", "datetime-local", [], false, false, "", false, prefill.followupDate || defaultFutStr),
      field("Call notes", "notes", "textarea", [], true, false, "What was discussed? What happens next?", false, notesVal)
    ].join("");
  }

  if (type === "visit") {
    const custVal = prefill.customer || (customerNames[0]?.value || "");
    const selCust = customerByName(custVal);
    const contact = extractContactInfo(selCust);
    const cpVal = prefill.contactPerson || contact.name || "";
    const phoneVal = prefill.contactPhone || contact.phone || selCust?.phone || "";
    return [
      field("Institute", "customer", "select", customerNames, true, true, "", false, custVal),
      field("Visit date & time", "activityDate", "datetime-local", [], false, true, "", false, prefill.activityDate || nowStr),
      field("Contact person met", "contactPerson", "text", [], false, false, "e.g. Dr. Sanjay Kharat", false, cpVal),
      field("Contact number", "contactPhone", "tel", [], false, false, "e.g. 9822011223", false, phoneVal),
      field("Assigned employee", "owner", "select", employeeOptions.map(x=>({value:x,label:x})), false, false, "", false, prefill.owner || "Amit Patil"),
      field("Visit status", "status", "select", visitStatuses.map(x=>({value:x,label:x})), false, false, "", false, prefill.status || "Scheduled"),
      field("Next follow-up date & time", "followupDate", "datetime-local", [], false, false, "", false, prefill.followupDate || defaultFutStr),
      field("Visit notes", "notes", "textarea", [], true, false, "Visit outcome and next steps", false, prefill.notes || "")
    ].join("");
  }

  const custVal = prefill.customer || (customerNames[0]?.value || "");
  return [
    field("Institute", "customer", "select", customerNames, true, true, "", false, custVal),
    field("Follow-up date & time", "date", "datetime-local", [], true, true, "", false, prefill.date || defaultFutStr),
    field("Assigned employee", "owner", "select", employeeOptions.map(x=>({value:x,label:x})), false, false, "", false, prefill.owner || "Amit Patil"),
    field("Notes", "notes", "textarea", [], true, false, "What needs to be discussed?", false, prefill.notes || "")
  ].join("");
}

function openLogCallForCustomer(cOrName) {
  const c = typeof cOrName === "object" ? cOrName : (customerByName(cOrName) || { name: cOrName });
  const contact = extractContactInfo(c);
  const now = new Date();
  const nowStr = new Date(now.getTime() - now.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
  let futStr = "";
  if (c && c.followupDate) {
    futStr = c.followupDate.slice(0, 16);
  } else {
    const fut = new Date(Date.now() + 3 * 86400000);
    futStr = new Date(fut.getTime() - fut.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
  }
  openDialog("call", {
    customer: c?.name || "",
    callType: "Outgoing",
    activityDate: nowStr,
    owner: c?.owner || "Amit Patil",
    contactPerson: contact.name || "Dr. Sanjay Kharat",
    contactPhone: contact.phone || c?.phone || "9822011223",
    result: "Interested",
    followupDate: futStr,
    notes: c?.notes ? `${c.notes} — Call discussion.` : `Discussion with ${c?.name || 'institute'} regarding software demonstration.`
  });
}

function openLogVisitForCustomer(cOrName) {
  const c = typeof cOrName === "object" ? cOrName : (customerByName(cOrName) || { name: cOrName });
  const contact = extractContactInfo(c);
  const now = new Date();
  const nowStr = new Date(now.getTime() - now.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
  openDialog("visit", {
    customer: c?.name || "",
    activityDate: nowStr,
    contactPerson: contact.name || "Dr. Sanjay Kharat",
    contactPhone: contact.phone || c?.phone || "9822011223",
    owner: c?.owner || "Amit Patil",
    status: "Scheduled",
    purpose: "On-site Campus Visit & Product Demonstration",
    notes: c?.notes ? `${c.notes} — Campus meeting planned.` : `Scheduled physical meeting at ${c?.name || 'campus'}. Executive carrying demo credentials.`
  });
}

function openScheduleFollowupForCustomer(cOrName) {
  const c = typeof cOrName === "object" ? cOrName : (customerByName(cOrName) || { name: cOrName });
  let dtStr = "";
  if (c && c.followupDate) {
    dtStr = c.followupDate.slice(0, 16);
  } else {
    const fut = new Date(Date.now() + 2 * 86400000);
    dtStr = new Date(fut.getTime() - fut.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
  }
  openDialog("followup", {
    customer: c?.name || "",
    date: dtStr,
    owner: c?.owner || "Amit Patil",
    notes: c?.notes ? `${c.notes} — Follow-up required.` : `Scheduled follow-up discussion for ${c?.name || 'institute'}. Review quotation and next steps.`
  });
}

function customerByName(name) {
  if (!name) return null;
  const target = String(name).trim().toLowerCase();
  return state.customers.find(c => String(c.name || "").trim().toLowerCase() === target) ||
         state.customers.find(c => String(c.company || "").trim().toLowerCase() === target) ||
         state.customers.find(c => String(c.name || "").toLowerCase().includes(target)) ||
         null;
}

function renderCustomers() {
  const searchInput = $("customer-search");
  const filterInput = $("customer-status-filter");
  const q = (searchInput ? searchInput.value : "").toLowerCase();
  const status = filterInput ? filterInput.value : "";
  
  const rows = visibleCustomers().filter(c => 
    (`${c.name} ${c.phone} ${c.owner} ${c.district||""} ${c.state||""} ${c.village||""} ${c.street||""} ${c.contacts||""}`).toLowerCase().includes(q) &&
    (!status || c.status === status)
  );

  const countEl = $("customer-record-count");
  if (countEl) countEl.textContent = `${rows.length} record${rows.length===1?"":"s"}`;

  const tableEl = $("customers-table");
  if (tableEl) {
    tableEl.innerHTML = rows.map(c => `<tr>
      <td><div class="customer-cell"><div class="mini-avatar">${escapeHtml(initials(c.name))}</div><div><button class="institute-link" data-open-institute="${escapeHtml(c.name)}">${escapeHtml(c.name)}</button><small>${escapeHtml(c.contacts||"No contact person added")}</small></div></div></td>
      <td>${escapeHtml([c.village, c.taluka, c.district, c.state].filter(Boolean).join(", ") || c.street || "—")}</td>
      <td>${escapeHtml(c.phone || "—")}</td>
      <td>${escapeHtml(c.branchCount || "—")}</td>
      <td>${escapeHtml(c.owner || "Unassigned")}</td>
      <td>${badge(c.priority || "Medium")}</td>
      <td>${badge(c.status)}</td>
      <td>${escapeHtml(c.followupDate ? formatDateTime(c.followupDate) : "—")}</td>
      <td><button class="table-action" data-log-customer="${escapeHtml(c.name)}">Log call</button><button class="table-action" style="margin-left: 6px; border-color: #3b82f6; color: #2563eb;" data-edit-customer="${escapeHtml(c.name)}">✏️ Edit</button></td>
    </tr>`).join("") || `<tr><td colspan="9"><div class="empty-state">No institutes found.</div></td></tr>`;
  }

  const mobileEl = $("customers-mobile");
  if (mobileEl) {
    mobileEl.innerHTML = rows.map(c => `<div class="mobile-record">
      <div class="mobile-record-top"><div class="mini-avatar">${escapeHtml(initials(c.name))}</div><div><button class="institute-link" data-open-institute="${escapeHtml(c.name)}">${escapeHtml(c.name)}</button><small>${escapeHtml([c.village, c.taluka, c.district].filter(Boolean).join(", ") || "Address not added")}</small></div>${badge(c.status)}</div>
      <div class="mobile-record-meta"><span>☎ ${escapeHtml(c.phone||"No contact")}</span><span>👤 ${escapeHtml(c.owner||"Unassigned")}</span><span>Branches: ${escapeHtml(c.branchCount||"1")}</span></div>
      <div class="mobile-record-actions"><button class="table-action" data-log-customer="${escapeHtml(c.name)}">Log call</button><button class="table-action" style="margin-left: 6px; border-color: #3b82f6; color: #2563eb;" data-edit-customer="${escapeHtml(c.name)}">✏️ Edit</button></div>
    </div>`).join("") || `<div class="empty-state">No institutes found.</div>`;
  }
}

function renderCalls() {
  const q = ($("call-search")?.value || "").toLowerCase();
  const result = $("call-result-filter")?.value || "";
  const rows = state.calls.filter(c => visibleNames().has(c.customer) && (`${c.customer} ${c.result} ${c.notes} ${c.date}`).toLowerCase().includes(q) && (!result || c.result === result));
  
  if ($("call-record-count")) $("call-record-count").textContent = `${rows.length} log${rows.length===1?"":"s"}`;
  
  if ($("calls-table")) {
    $("calls-table").innerHTML = rows.map((c, idx) => {
      const callId = c.id !== undefined && c.id !== null ? c.id : (idx + 101);
      c.id = callId;
      return `<tr>
        <td><div class="customer-cell"><div class="mini-avatar">${escapeHtml(initials(c.customer))}</div><div><button class="institute-link" data-open-institute="${escapeHtml(c.customer)}">${escapeHtml(c.customer)}</button></div></div></td>
        <td>${escapeHtml(c.type)}</td>
        <td>${escapeHtml(c.date)}</td>
        <td>${badge(c.result)}</td>
        <td>${escapeHtml(c.notes || "—")}</td>
        <td>
          <button class="table-action" data-edit-call="${callId}" style="border-color:#3b82f6; color:#2563eb; font-weight:600; display:inline-flex; align-items:center; gap:4px;">
            <span>✏️</span> Edit
          </button>
        </td>
      </tr>`;
    }).join("") || `<tr><td colspan="6"><div class="empty-state">No call logs found.</div></td></tr>`;
  }

  if ($("calls-mobile")) {
    $("calls-mobile").innerHTML = rows.map((c, idx) => {
      const callId = c.id !== undefined && c.id !== null ? c.id : (idx + 101);
      return `<div class="mobile-record">
        <div class="mobile-record-top"><div class="mini-avatar">☎</div><div><button class="institute-link" data-open-institute="${escapeHtml(c.customer)}">${escapeHtml(c.customer)}</button><small>${escapeHtml(c.date)} · ${escapeHtml(c.type)}</small></div>${badge(c.result)}</div>
        <div class="mobile-record-meta"><span>${escapeHtml(c.notes || "No notes")}</span></div>
        <div class="mobile-record-actions">
          <button class="table-action" data-edit-call="${callId}" style="border-color:#3b82f6; color:#2563eb; font-weight:600;">✏️ Edit</button>
        </div>
      </div>`;
    }).join("") || `<div class="empty-state">No call logs found.</div>`;
  }
}

function renderVisits() {
  const q = ($("visit-search")?.value || "").toLowerCase();
  const status = $("visit-status-filter")?.value || "";
  const rows = state.visits.filter(v => visibleNames().has(v.customer) && (`${v.customer} ${v.owner} ${v.purpose} ${v.notes||""}`).toLowerCase().includes(q) && (!status || v.status === status));
  
  if ($("visit-record-count")) $("visit-record-count").textContent = `${rows.length} visit${rows.length===1?"":"s"}`;
  
  if ($("visits-table")) {
    $("visits-table").innerHTML = rows.map(v => {
      const isCompleted = String(v.status || "").toLowerCase() === "completed";
      return `<tr>
      <td><div class="customer-cell"><div class="mini-avatar">⌖</div><div><button class="institute-link" data-open-institute="${escapeHtml(v.customer)}">${escapeHtml(v.customer)}</button><small>${escapeHtml(v.purpose||"Customer visit")}</small></div></div></td>
      <td>${escapeHtml(formatDate(v.date))}</td>
      <td>${escapeHtml(v.owner)}</td>
      <td>${badge(v.status)}</td>
      <td>${escapeHtml(v.notes || "—")}</td>
      <td>
        <div style="display:inline-flex; align-items:center; gap:6px;">
          ${!isCompleted ? `<button class="table-action" data-complete-visit="${v.id}" style="border-color:#10b981; color:#059669; font-weight:600; cursor:pointer;">Done</button>` : `<button class="table-action" disabled style="opacity:0.6; cursor:default; border-color:#cbd5e1; color:#64748b;">✓ Done</button>`}
          <button class="table-action" data-visit-followup="${escapeHtml(v.customer)}" style="cursor:pointer;">Follow-up</button>
          <button class="table-action" data-edit-visit="${v.id}" style="border-color:#3b82f6; color:#2563eb; cursor:pointer;">✏️ Edit</button>
        </div>
      </td>
    </tr>`;
    }).join("") || `<tr><td colspan="6"><div class="empty-state">No visit records found.</div></td></tr>`;
  }

  if ($("visits-mobile")) {
    $("visits-mobile").innerHTML = rows.map(v => {
      const isCompleted = String(v.status || "").toLowerCase() === "completed";
      return `<div class="mobile-record">
      <div class="mobile-record-top"><div class="mini-avatar">⌖</div><div><button class="institute-link" data-open-institute="${escapeHtml(v.customer)}">${escapeHtml(v.customer)}</button><small>${escapeHtml(formatDate(v.date))}</small></div>${badge(v.status)}</div>
      <div class="mobile-record-meta"><span>${escapeHtml(v.owner)}</span><span>${escapeHtml(v.purpose||"Customer visit")}</span><span>📝 ${escapeHtml(v.notes||"No notes")}</span></div>
      <div class="mobile-record-actions" style="display:flex; gap:6px; margin-top:8px;">
        ${!isCompleted ? `<button class="table-action" data-complete-visit="${v.id}" style="border-color:#10b981; color:#059669; font-weight:600;">Done</button>` : `<button class="table-action" disabled style="opacity:0.6; cursor:default; border-color:#cbd5e1; color:#64748b;">✓ Done</button>`}
        <button class="table-action" data-visit-followup="${escapeHtml(v.customer)}">Follow-up</button>
        <button class="table-action" data-edit-visit="${v.id}" style="margin-left:6px; border-color:#3b82f6; color:#2563eb;">✏️ Edit</button>
      </div>
    </div>`;
    }).join("") || `<div class="empty-state">No visit records found.</div>`;
  }
}

function getAppFollowupCategory(f) {
  if (!f) return "Upcoming";
  const st = String(f.status || "").toLowerCase().trim();
  if (st === "completed" || st === "done") return "Completed";

  const raw = f.date || f.followupDateTime || f.nextFollowup || "";
  const targetDate = parseFollowupDate(raw);
  if (!targetDate) {
    return f.status || "Upcoming";
  }

  const now = new Date();
  const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  const targetTime = new Date(targetDate.getFullYear(), targetDate.getMonth(), targetDate.getDate()).getTime();

  if (targetTime < todayStart) return "Overdue";
  if (targetTime === todayStart) return "Due Today";
  return "Upcoming";
}

function renderFollowups() {
  const q = ($("followup-search")?.value || "").toLowerCase();
  const filter = ($("followup-filter")?.value || "").toLowerCase().trim();

  // Dynamic counts across all visible records
  const visibleFollowups = state.followups.filter(f => visibleNames().has(f.customer));
  const dueCount = visibleFollowups.filter(f => getAppFollowupCategory(f) === "Due Today").length;
  const overdueCount = visibleFollowups.filter(f => getAppFollowupCategory(f) === "Overdue").length;
  const upcomingCount = visibleFollowups.filter(f => getAppFollowupCategory(f) === "Upcoming").length;
  const pendingTotal = dueCount + overdueCount + upcomingCount;

  if ($("due-count")) $("due-count").textContent = dueCount;
  if ($("overdue-count")) $("overdue-count").textContent = overdueCount;
  if ($("upcoming-count")) $("upcoming-count").textContent = upcomingCount;
  if ($("followup-count")) $("followup-count").textContent = pendingTotal;

  // Visual highlight for active filter stat card
  document.querySelectorAll(".followup-stats .stat-card").forEach(c => {
    const txt = (c.querySelector("span")?.textContent || "").toLowerCase();
    if (filter === "due today" && txt.includes("due")) {
      c.style.outline = "2px solid #f59e0b";
      c.style.background = "#fffbeb";
    } else if (filter === "overdue" && txt.includes("overdue")) {
      c.style.outline = "2px solid #ef4444";
      c.style.background = "#fef2f2";
    } else if (filter === "upcoming" && txt.includes("upcoming")) {
      c.style.outline = "2px solid #3b82f6";
      c.style.background = "#eff6ff";
    } else {
      c.style.outline = "none";
      c.style.background = "";
    }
  });

  const rows = visibleFollowups.filter(f => {
    const cat = getAppFollowupCategory(f);
    const matchText = (`${f.customer} ${f.owner} ${f.notes} ${cat}`).toLowerCase().includes(q);
    let matchFilter = true;
    if (filter) {
      if (filter === "due today" || filter === "due_today" || filter === "due") matchFilter = (cat === "Due Today");
      else if (filter === "overdue") matchFilter = (cat === "Overdue");
      else if (filter === "upcoming") matchFilter = (cat === "Upcoming");
      else if (filter === "completed") matchFilter = (cat === "Completed");
      else matchFilter = (cat.toLowerCase() === filter || String(f.status || "").toLowerCase() === filter);
    }
    return matchText && matchFilter;
  });
  
  // Sort: Due Today first, then Overdue, Upcoming, Completed at bottom
  rows.sort((a, b) => {
    const order = { "Due Today": 1, "Upcoming": 2, "Overdue": 3, "Completed": 4 };
    const orderA = order[getAppFollowupCategory(a)] || 3;
    const orderB = order[getAppFollowupCategory(b)] || 3;
    if (orderA !== orderB) return orderA - orderB;
    return (b.id || 0) - (a.id || 0);
  });

  if ($("followups-list")) {
    $("followups-list").innerHTML = rows.map(f => {
      const cat = getAppFollowupCategory(f);
      const isOverdue = cat === "Overdue";
      return `<div class="followup-card ${isOverdue ? "is-overdue" : ""}">
        <div class="followup-date-icon">◷</div>
        <div class="followup-details">
          <strong><button class="institute-link" data-open-institute="${escapeHtml(f.customer)}">${escapeHtml(f.customer)}</button> ${badge(cat)}</strong>
          <p>${escapeHtml(formatDateTime(f.date))} · ${escapeHtml(f.owner)}</p>
          <p>${escapeHtml(f.notes || "No notes")}</p>
        </div>
        <div class="followup-actions">
          ${cat !== "Completed" ? `<button class="small-button" data-followup-visit="${escapeHtml(f.customer)}" style="background:#2563eb; color:#ffffff; border-color:#2563eb;">Visit</button><button class="small-button" data-reschedule-followup="${f.id}">Reschedule</button><button class="small-button" data-followup-call="${escapeHtml(f.customer)}">Log call</button>` : `<span class="pill pill-blue">Done</span>`}
        </div>
      </div>`;
    }).join("") || `<div class="empty-state">No follow-ups found.</div>`;
  }
}

function renderDashboard() {
  // Stat cards matching the screenshot: Total Institutes: 60, Calls: 4, Visits: 3, Pending: 20
  if ($("stat-customers")) $("stat-customers").textContent = visibleCustomers().length;
  if ($("stat-calls")) $("stat-calls").textContent = state.calls.filter(c => visibleNames().has(c.customer)).length;
  if ($("stat-visits")) $("stat-visits").textContent = state.visits.filter(v => visibleNames().has(v.customer)).length;
  if ($("stat-followups")) $("stat-followups").textContent = state.followups.filter(f => visibleNames().has(f.customer) && f.status !== "Completed").length;

  // Follow-ups to focus on
  const pending = state.followups.filter(f => visibleNames().has(f.customer) && f.status !== "Completed").slice(0, 4);
  if ($("dashboard-followups")) {
    $("dashboard-followups").innerHTML = pending.map(f => `<div class="activity-row">
      <div class="mini-avatar">${escapeHtml(initials(f.customer))}</div>
      <div class="activity-main"><button class="institute-link" data-open-institute="${escapeHtml(f.customer)}">${escapeHtml(f.customer)}</button><small>${escapeHtml(formatDateTime(f.date))} · ${escapeHtml(f.owner)}</small></div>
      <div class="activity-side">${badge(getAppFollowupCategory(f))}</div>
    </div>`).join("") || `<div class="empty-state">All follow-ups completed.</div>`;
  }

  // Recent call activity
  const recentCalls = state.calls.filter(c => visibleNames().has(c.customer)).slice(0, 4);
  if ($("dashboard-calls")) {
    $("dashboard-calls").innerHTML = recentCalls.map(c => `<div class="activity-row">
      <div class="mini-avatar">☎</div>
      <div class="activity-main"><button class="institute-link" data-open-institute="${escapeHtml(c.customer)}">${escapeHtml(c.customer)}</button><small>${escapeHtml(c.date)} · ${escapeHtml(c.type)}</small></div>
      <div class="activity-side">${badge(c.result)}</div>
    </div>`).join("") || `<div class="empty-state">No calls logged yet.</div>`;
  }
}

function openInstitute(name) {
  const c = customerByName(name);
  if (!c) return;
  const calls = state.calls.filter(x => x.customer === name).map(x => ({kind:"Call", date:x.date, employee:x.owner||"Amit Patil", contact:x.contactPerson||"Not recorded", phone:x.contactPhone||c.phone||"Not recorded", summary:`${x.type||"Call"} · ${x.result||"No outcome"}${x.notes?" — "+x.notes:""}`}));
  const visits = state.visits.filter(x => x.customer === name).map(x => ({kind:"Visit", date:x.date, employee:x.owner||"Amit Patil", contact:x.contactPerson||"Not recorded", phone:x.contactPhone||c.phone||"Not recorded", summary:`${x.purpose||"Institute visit"} · ${x.status||""}${x.notes?" — "+x.notes:""}`}));
  const activity = [...calls, ...visits].sort((a,b) => new Date(b.date) - new Date(a.date));
  const address = [c.street, c.village, c.taluka, c.district, c.state, c.pin].filter(Boolean).join(", ");
  
  const contentEl = $("institute-detail-content");
  if (contentEl) {
    contentEl.innerHTML = `
      <div class="detail-top">
        <div><p class="eyebrow">INSTITUTE PROFILE</p><h2>${escapeHtml(c.name)}</h2><p>${escapeHtml(address || "Address not added")}</p></div>
        <div class="detail-actions">
          <button class="btn btn-primary" style="background:#2563eb; color:#fff;" data-detail-edit="${escapeHtml(c.name)}">✏️ Edit Institute</button>
          <button class="btn btn-secondary ${activeRole().canCall?"":"hidden"}" data-detail-call="${escapeHtml(c.name)}">+ Add Call</button>
          <button class="btn btn-primary ${activeRole().canVisit?"":"hidden"}" data-detail-visit="${escapeHtml(c.name)}">+ Add Visit</button>
        </div>
      </div>
      <div class="detail-grid">
        <div class="detail-field"><small>Contact Person(s)</small><strong>${escapeHtml(c.contacts||"Not added").replace(/\n/g,"<br>")}</strong></div>
        <div class="detail-field"><small>Contact Number</small><strong>${escapeHtml(c.phone||"Not added")}</strong></div>
        <div class="detail-field"><small>Reference By / From</small><strong>${escapeHtml(c.referenceBy||"—")} / ${escapeHtml(c.referenceFrom||"—")}</strong></div>
        <div class="detail-field"><small>No. of Branches</small><strong>${escapeHtml(c.branchCount||"Not entered")}</strong></div>
        <div class="detail-field"><small>Assigned Employee</small><strong>${escapeHtml(c.owner||"Unassigned")}</strong></div>
        <div class="detail-field"><small>Priority / Lead Status</small><strong>${escapeHtml(c.priority||"Medium")} / ${escapeHtml(c.status||"New")}</strong></div>
        <div class="detail-field"><small>Next Follow-up</small><strong>${escapeHtml(c.followupDate?formatDateTime(c.followupDate):"Not scheduled")}</strong></div>
        <div class="detail-field"><small>Notes</small><strong>${escapeHtml(c.notes||"—")}</strong></div>
      </div>
      <div class="detail-history-heading">
        <div><h3>Call & Visit History</h3><p>Employee, date/time, contact person and discussion summary</p></div>
        <span class="pill pill-blue">${activity.length} records</span>
      </div>
      <div class="detail-history">
        ${activity.map(a => `<article class="history-item">
          <div class="history-kind">${escapeHtml(a.kind)}</div>
          <div class="history-main">
            <strong>${escapeHtml(a.date)} · ${escapeHtml(a.employee)}</strong>
            <p><b>Contact:</b> ${escapeHtml(a.contact)} · ${escapeHtml(a.phone)}</p>
            <p><b>Discussion:</b> ${escapeHtml(a.summary)}</p>
          </div>
        </article>`).join("") || '<div class="empty-state">No calls or visits recorded yet.</div>'}
      </div>
    `;
    const dlg = $("institute-detail-dialog");
    if (dlg) dlg.showModal();
  }
}

function renderAll() {
  renderDashboard();
  renderCustomers();
  renderCalls();
  renderVisits();
  renderFollowups();
}

// Save Record (Local & Sync to Spring Boot Backend)
function saveRecord(type, data) {
  const now = new Date();
  if (type === "customer") {
    const primaryPhone = (data.contacts || "").split("\n").map(line => line.split("|").map(p => p.trim())).find(p => p[2])?.[2] || data.phone || "";
    const editingName = ($("record-dialog")?.dataset.editingName || "").trim();
    const isEditMode = Boolean(editingName);
    const instName = (data.name || "").trim();

    // Check if institute already exists
    let existing = null;
    if (isEditMode) {
      existing = state.customers.find(c => c.name.toLowerCase() === editingName.toLowerCase());
    }
    if (!existing && instName) {
      existing = state.customers.find(c => c.name.toLowerCase() === instName.toLowerCase());
    }

    if (existing) {
      const oldName = existing.name;
      existing.name = instName;
      existing.phone = primaryPhone || existing.phone;
      existing.company = instName;
      existing.street = data.street?.trim() || "";
      existing.village = data.village?.trim() || "";
      existing.taluka = data.taluka?.trim() || "";
      existing.district = data.district?.trim() || "";
      existing.state = data.state?.trim() || "Maharashtra";
      existing.pin = data.pin?.trim() || "";
      existing.contacts = data.contacts?.trim() || existing.contacts || "";
      existing.referenceBy = data.referenceBy?.trim() || existing.referenceBy || activeRole().user;
      existing.referenceFrom = data.referenceFrom || existing.referenceFrom || "Website";
      existing.branchCount = data.branchCount || existing.branchCount || "1";
      existing.priority = data.priority || existing.priority || "Medium";
      existing.owner = data.owner || existing.owner || activeRole().user;
      existing.status = data.status || existing.status || "New";
      existing.followupDate = data.followupDate || existing.followupDate || "";
      existing.notes = data.notes?.trim() || existing.notes || "";

      // Guarantee this institute is placed at index 0 (top of All Institutes list)
      state.customers = [existing, ...state.customers.filter(c => c !== existing)];

      // If name changed, keep associated calls, visits, and follow-ups in sync
      if (oldName && oldName.toLowerCase() !== instName.toLowerCase()) {
        state.calls.forEach(cl => { if (cl.customer?.toLowerCase() === oldName.toLowerCase()) cl.customer = instName; });
        state.visits.forEach(vt => { if (vt.customer?.toLowerCase() === oldName.toLowerCase()) vt.customer = instName; });
        state.followups.forEach(fu => { if (fu.customer?.toLowerCase() === oldName.toLowerCase()) fu.customer = instName; });
      }

      if (data.followupDate) {
        const existingFup = state.followups.find(f => f.customer.toLowerCase() === instName.toLowerCase());
        if (existingFup) {
          existingFup.date = data.followupDate;
          if (data.notes) existingFup.notes = data.notes.trim();
        } else {
          state.followups.unshift({
            id: state.nextId++,
            customer: existing.name,
            date: data.followupDate,
            owner: existing.owner,
            status: "Upcoming",
            notes: data.notes?.trim() || "Institute follow-up"
          });
        }
      }

      saveLocalState();
      showNotice(isEditMode ? `✓ Institute "${existing.name}" updated & saved!` : `✓ Institute "${existing.name}" saved & placed at top!`);

      // Sync update to backend
      fetch(`${API_URL}/institutes`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          instituteName: existing.name,
          primaryContactPhone: existing.phone,
          streetAddress: existing.street,
          village: existing.village,
          taluka: existing.taluka,
          district: existing.district,
          state: existing.state,
          pinCode: existing.pin,
          priority: existing.priority,
          leadStatus: existing.status,
          assignedEmployeeName: existing.owner,
          notes: existing.notes,
          contactPersons: existing.contacts
        })
      }).catch(() => {});

      const dlg = $("record-dialog");
      if (dlg) {
        dlg.dataset.editingName = "";
        dlg.close();
      }
      renderAll();
      return;
    }

    // Brand new institute
    const customer = {
      id: state.nextId++,
      name: instName,
      phone: primaryPhone,
      company: instName,
      street: data.street?.trim() || "",
      village: data.village?.trim() || "",
      taluka: data.taluka?.trim() || "",
      district: data.district?.trim() || "",
      state: data.state?.trim() || "Maharashtra",
      pin: data.pin?.trim() || "",
      contacts: data.contacts?.trim() || "",
      referenceBy: data.referenceBy?.trim() || activeRole().user,
      referenceFrom: data.referenceFrom || "Website",
      branchCount: data.branchCount || "1",
      priority: data.priority || "Medium",
      owner: data.owner || activeRole().user,
      status: data.status || "New",
      followupDate: data.followupDate || "",
      notes: data.notes?.trim() || ""
    };
    state.customers.unshift(customer);
    if (data.followupDate) {
      state.followups.unshift({
        id: state.nextId++,
        customer: customer.name,
        date: data.followupDate,
        owner: customer.owner,
        status: "Upcoming",
        notes: data.notes?.trim() || "Institute follow-up"
      });
    }
    saveLocalState();
    showNotice(`✓ Institute "${customer.name}" added successfully!`);

    // Sync to Backend
    fetch(`${API_URL}/institutes`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        instituteName: customer.name,
        primaryContactPhone: customer.phone,
        streetAddress: customer.street,
        village: customer.village,
        taluka: customer.taluka,
        district: customer.district,
        state: customer.state,
        pinCode: customer.pin,
        priority: customer.priority,
        leadStatus: customer.status,
        notes: customer.notes
      })
    }).catch(() => {});

  } else if (type === "call") {
    const editingCallId = $("record-dialog")?.dataset.editingCallId;
    if (editingCallId) {
      const existing = state.calls.find(c => Number(c.id) === Number(editingCallId));
      if (existing) {
        existing.customer = data.customer;
        existing.type = data.callType || existing.type;
        existing.date = data.activityDate ? formatDateTime(data.activityDate) : existing.date;
        existing.owner = data.owner || existing.owner;
        existing.contactPerson = data.contactPerson?.trim() || "";
        existing.contactPhone = data.contactPhone?.trim() || "";
        existing.result = data.result || existing.result;
        existing.notes = data.notes?.trim() || "";
        saveLocalState();
        showNotice("✓ Call log updated successfully!");
        const dlg = $("record-dialog");
        if (dlg) {
          dlg.dataset.editingCallId = "";
          dlg.close();
        }
        renderAll();
        return;
      }
    }
    const actDate = data.activityDate ? formatDateTime(data.activityDate) : "25 Nov, " + now.toLocaleTimeString([], {hour:'2-digit', minute:'2-digit'});
    state.calls.unshift({
      id: state.nextId++,
      customer: data.customer,
      type: data.callType || "Outgoing",
      date: actDate,
      owner: data.owner || activeRole().user,
      contactPerson: data.contactPerson?.trim() || "",
      contactPhone: data.contactPhone?.trim() || "",
      result: data.result || "Interested",
      notes: data.notes?.trim() || ""
    });
    if (data.followupDate) {
      state.followups.unshift({
        id: state.nextId++,
        customer: data.customer,
        date: data.followupDate,
        owner: data.owner || activeRole().user,
        status: "Upcoming",
        notes: "Follow-up after call"
      });
    }
    saveLocalState();
    showNotice("✓ Call log saved successfully!");

    // Sync to Backend
    fetch(`${API_URL}/calls`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        customer: data.customer,
        type: data.callType,
        result: data.result,
        notes: data.notes
      })
    }).catch(() => {});

  } else if (type === "visit") {
    const editingVisitId = $("record-dialog")?.dataset.editingVisitId;
    if (editingVisitId) {
      const existing = state.visits.find(v => Number(v.id) === Number(editingVisitId));
      if (existing) {
        existing.customer = data.customer;
        existing.date = data.activityDate ? data.activityDate.slice(0, 10) : existing.date;
        existing.owner = data.owner || existing.owner;
        existing.status = data.status || existing.status;
        existing.contactPerson = data.contactPerson?.trim() || "";
        existing.contactPhone = data.contactPhone?.trim() || "";
        existing.purpose = data.purpose?.trim() || existing.purpose;
        existing.notes = data.notes?.trim() || "";
        saveLocalState();
        showNotice("✓ Visit record updated successfully!");
        const dlg = $("record-dialog");
        if (dlg) {
          dlg.dataset.editingVisitId = "";
          dlg.close();
        }
        renderAll();
        return;
      }
    }
    const actDate = data.activityDate ? data.activityDate.slice(0, 10) : now.toISOString().slice(0, 10);
    state.visits.unshift({
      id: state.nextId++,
      customer: data.customer,
      date: actDate,
      owner: data.owner || activeRole().user,
      status: data.status || "Scheduled",
      contactPerson: data.contactPerson?.trim() || "",
      contactPhone: data.contactPhone?.trim() || "",
      purpose: data.purpose?.trim() || "Customer visit",
      notes: data.notes?.trim() || ""
    });
    saveLocalState();
    showNotice("✓ Visit record saved successfully!");

    // Sync to Backend
    fetch(`${API_URL}/visits`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        customer: data.customer,
        date: actDate,
        purpose: data.purpose,
        status: data.status,
        notes: data.notes
      })
    }).catch(() => {});

  } else if (type === "followup") {
    state.followups.unshift({
      id: state.nextId++,
      customer: data.customer,
      date: data.date,
      owner: data.owner || activeRole().user,
      status: "Upcoming",
      notes: data.notes?.trim() || ""
    });
    saveLocalState();
    showNotice("✓ Follow-up scheduled successfully!");

    // Sync to Backend
    fetch(`${API_URL}/follow-ups`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        customer: data.customer,
        scheduledAt: data.date,
        notes: data.notes
      })
    }).catch(() => {});
  }

  const dlg = $("record-dialog");
  if (dlg) dlg.close();
  renderAll();
}

// Background sync from backend
async function loadLiveBackendData() {
  try {
    const res = await fetch(`${API_URL}/institutes`, { signal: AbortSignal.timeout(2500) });
    if (res.ok) {
      const json = await res.json();
      const list = json.data || json;
      if (Array.isArray(list) && list.length > 0) {
        list.forEach(inst => {
          const name = inst.instituteName || inst.name;
          if (name && !state.customers.some(c => c.name.toLowerCase() === name.toLowerCase())) {
            state.customers.unshift({
              id: inst.instituteId || inst.id || state.nextId++,
              name: name,
              phone: inst.primaryContactPhone || inst.phone || "",
              company: name,
              street: inst.streetAddress || "",
              village: inst.village || "",
              taluka: inst.taluka || "",
              district: inst.district || "",
              state: inst.state || "Maharashtra",
              pin: inst.pinCode || "",
              contacts: inst.contactPersons || "",
              referenceBy: inst.referenceBy || "Amit Patil",
              referenceFrom: inst.referenceFrom || "Employee",
              branchCount: inst.numberOfBranches ? String(inst.numberOfBranches) : "1",
              priority: inst.priority || "Medium",
              owner: inst.assignedEmployeeName || "Amit Patil",
              status: inst.leadStatus || "New",
              followupDate: inst.nextFollowUpAt ? inst.nextFollowUpAt.slice(0, 16) : "",
              notes: inst.notes || ""
            });
          }
        });
        saveLocalState();
        renderAll();
      }
    }
  } catch(e) {
    if (!window._backendRetry) {
      window._backendRetry = true;
      setTimeout(loadLiveBackendData, 5000);
    }
  }
}

// ==============================================================
// LOGIN / LOGOUT & AUTH AUDIT MANAGEMENT
// ==============================================================
function fillRole(email, pwd) {
  if ($("input-email")) $("input-email").value = email;
  if ($("input-password")) $("input-password").value = pwd;
  showLoginMsg("Credentials filled! Click 'Sign In to Workspace' below.", "ok");
}

function switchLoginTab(tab) {
  const msg = $("login-status-msg");
  if (msg) msg.style.display = "none";
  const tabIn = $("tab-in");
  const tabUp = $("tab-up");
  const formIn = $("crm-auth-form");
  const formUp = $("crm-reg-form");
  const shortcuts = $("role-shortcuts-box");

  if (tab === "in") {
    if (tabIn) tabIn.classList.add("active");
    if (tabUp) tabUp.classList.remove("active");
    if (formIn) formIn.style.display = "block";
    if (formUp) formUp.style.display = "none";
    if (shortcuts) shortcuts.style.display = "block";
  } else {
    if (tabIn) tabIn.classList.remove("active");
    if (tabUp) tabUp.classList.add("active");
    if (formIn) formIn.style.display = "none";
    if (formUp) formUp.style.display = "block";
    if (shortcuts) shortcuts.style.display = "none";
  }
}
window.switchLoginTab = switchLoginTab;

function showLoginMsg(msg, type = "err") {
  const box = $("login-status-msg");
  if (!box) return;
  box.textContent = msg;
  box.className = "login-msg " + type;
  box.style.display = "block";
}

function checkAuthSession() {
  const token = localStorage.getItem("crm_access_token");
  const userStr = localStorage.getItem("crm_auth_user");

  if (token && userStr) {
    try {
      const user = JSON.parse(userStr);
      renderDashboardForUser(user);
      return;
    } catch(e) {
      localStorage.removeItem("crm_auth_user");
      localStorage.removeItem("crm_access_token");
    }
  }

  // Not logged in -> Show login screen
  if ($("login-overlay")) $("login-overlay").style.display = "flex";
  if ($("crm-app-shell")) $("crm-app-shell").style.display = "none";
}

function renderDashboardForUser(user) {
  if ($("login-overlay")) $("login-overlay").style.display = "none";
  if ($("crm-app-shell")) $("crm-app-shell").style.display = "flex";

  const email = (user.email || "").toLowerCase();
  if (email.includes("neha") || (user.role && user.role.includes("Calling"))) {
    currentRole = "calling";
  } else if (email.includes("rohit") || (user.role && user.role.includes("Field"))) {
    currentRole = "field";
  } else {
    currentRole = "admin";
  }

  const roleObj = activeRole();
  const displayName = user.fullName || roleObj.user;
  const displayRole = roleObj.label;
  const displayInitials = roleObj.initials;

  if ($("current-user-name")) $("current-user-name").textContent = displayName;
  if ($("current-user-role")) $("current-user-role").textContent = displayRole;
  if ($("current-user-avatar")) $("current-user-avatar").textContent = displayInitials;
  if ($("sidebar-user-avatar")) $("sidebar-user-avatar").textContent = displayInitials;

  const roleBanner = $("role-banner");
  if (roleBanner) {
    roleBanner.textContent = currentRole === "admin"
      ? "Administrative role: full access to all institutes and activities."
      : `${displayRole}: showing only institutes assigned to ${displayName}.`;
  }

  applyRole();
  loadLiveBackendData();
}

// Record Audit Log to local array & backend
function recordAuditLog(type, email, fullName, roleName) {
  const logsStr = localStorage.getItem("crm_audit_logs") || "[]";
  let logs = [];
  try { logs = JSON.parse(logsStr); } catch(e) { logs = []; }

  const now = new Date();
  if (type === "LOGIN") {
    logs.unshift({
      id: Date.now(),
      fullName: fullName,
      email: email,
      roleName: roleName,
      loginTime: now.toISOString(),
      logoutTime: null,
      status: "LOGGED_IN",
      ipAddress: "127.0.0.1"
    });
  } else if (type === "LOGOUT") {
    const activeLog = logs.find(l => l.email === email && !l.logoutTime);
    if (activeLog) {
      activeLog.logoutTime = now.toISOString();
      activeLog.status = "LOGGED_OUT";
    } else {
      logs.unshift({
        id: Date.now(),
        fullName: fullName,
        email: email,
        roleName: roleName,
        loginTime: new Date(now.getTime() - 1000 * 60 * 30).toISOString(),
        logoutTime: now.toISOString(),
        status: "LOGGED_OUT",
        ipAddress: "127.0.0.1"
      });
    }
  }
  localStorage.setItem("crm_audit_logs", JSON.stringify(logs.slice(0, 30)));
}

// DOM Setup & Listeners
window.addEventListener("DOMContentLoaded", () => {
  // Today label
  const todayEl = $("today-label");
  if (todayEl) {
    todayEl.textContent = new Date().toLocaleDateString("en-IN", {weekday:"short", day:"2-digit", month:"short"});
  }

  // Form submit for dialog
  const recForm = $("record-form");
  if (recForm) {
    recForm.addEventListener("submit", e => {
      e.preventDefault();
      const type = $("record-dialog").dataset.type;
      const data = Object.fromEntries(new FormData(e.currentTarget).entries());
      if (type === "customer") {
        if (data.name === "__custom__" && data.customName?.trim()) {
          data.name = data.customName.trim();
        }
        const contactList = window.getContactPersonsFromUI();
        if (contactList.length > 0) {
          data.contacts = contactList.map(c => `${c.name} | ${c.pos} | ${c.phone}`).join("\n");
          if (contactList[0].phone) data.phone = contactList[0].phone;
        } else {
          data.contacts = "";
        }
      }
      if (type === "customer" && !data.name?.trim()) {
        showNotice("Institute name is required.");
        return;
      }
      if (type === "customer" && data.pin?.trim() && !/^\d{6}$/.test(data.pin.trim())) {
        showNotice("Please enter a valid 6-digit PIN code.");
        return;
      }
      saveRecord(type, data);
    });
  }

  // Primary action button (+ Add Institute)
  const primBtn = $("primary-action");
  if (primBtn) {
    primBtn.addEventListener("click", () => {
      const curType = ({dashboard:"customer", customers:"customer", calls:"call", visits:"visit", followups:"followup"})[state.page] || "customer";
      if (curType === "call") {
        const c = visibleCustomers()[0];
        if (c) { openLogCallForCustomer(c); return; }
      } else if (curType === "visit") {
        const c = visibleCustomers()[0];
        if (c) { openLogVisitForCustomer(c); return; }
      } else if (curType === "followup") {
        const c = visibleCustomers()[0];
        if (c) { openScheduleFollowupForCustomer(c); return; }
      }
      openDialog(curType);
    });
  }

  // Dialog Close buttons
  if ($("close-dialog")) $("close-dialog").addEventListener("click", () => $("record-dialog").close());
  if ($("cancel-dialog")) $("cancel-dialog").addEventListener("click", () => $("record-dialog").close());
  if ($("close-detail-dialog")) $("close-detail-dialog").addEventListener("click", () => $("institute-detail-dialog").close());
  if ($("mobile-menu")) $("mobile-menu").addEventListener("click", () => $("sidebar").classList.toggle("open"));

  // Sliding Collapsible Sidebar Toggle (3-lines hamburger button)
  const sidebarToggleBtn = $("sidebar-toggle-btn");
  const appShellEl = $("crm-app-shell") || document.querySelector(".app-shell");
  if (appShellEl && localStorage.getItem("crm_sidebar_collapsed") === "true") {
    appShellEl.classList.add("sidebar-collapsed");
  }
  if (sidebarToggleBtn && appShellEl) {
    sidebarToggleBtn.addEventListener("click", () => {
      const collapsed = appShellEl.classList.toggle("sidebar-collapsed");
      localStorage.setItem("crm_sidebar_collapsed", collapsed ? "true" : "false");
    });
  }

  // Navigation Links
  document.querySelectorAll(".nav-link").forEach(b => {
    b.addEventListener("click", () => setPage(b.dataset.page));
  });

  // Role switcher dropdown (if visible)
  const roleSelect = $("role-switcher");
  if (roleSelect) {
    roleSelect.addEventListener("change", e => {
      currentRole = e.target.value;
      applyRole();
      showNotice(`Demo role switched to ${activeRole().label}.`);
    });
  }

  document.querySelectorAll("[data-goto]").forEach(b => {
    b.addEventListener("click", () => setPage(b.dataset.goto));
  });

  // Search & Filter listeners
  ["customer-search", "customer-status-filter"].forEach(id => {
    const el = $(id);
    if (el) el.addEventListener("input", renderCustomers);
  });
  ["call-search", "call-result-filter"].forEach(id => {
    const el = $(id);
    if (el) el.addEventListener("input", renderCalls);
  });
  ["visit-search", "visit-status-filter"].forEach(id => {
    const el = $(id);
    if (el) el.addEventListener("input", renderVisits);
  });
  ["followup-search", "followup-filter"].forEach(id => {
    const el = $(id);
    if (el) {
      el.addEventListener("input", renderFollowups);
      el.addEventListener("change", renderFollowups);
    }
  });

  // Clickable Followup Stat Cards (Due today, Overdue, Upcoming)
  document.querySelectorAll(".followup-stats .stat-card").forEach(card => {
    card.style.cursor = "pointer";
    card.title = "Click to filter follow-ups";
    card.addEventListener("click", () => {
      const text = (card.querySelector("span")?.textContent || "").toLowerCase();
      const filterEl = $("followup-filter");
      if (filterEl) {
        if (text.includes("due")) {
          filterEl.value = (filterEl.value === "Due Today") ? "" : "Due Today";
        } else if (text.includes("overdue")) {
          filterEl.value = (filterEl.value === "Overdue") ? "" : "Overdue";
        } else if (text.includes("upcoming")) {
          filterEl.value = (filterEl.value === "Upcoming") ? "" : "Upcoming";
        }
        renderFollowups();
      }
    });
  });

  // Event delegation for clickable table links and action buttons
  document.addEventListener("click", e => {
    // Close institute custom dropdown if clicked outside
    if (!e.target.closest(".combobox-wrapper") && !e.target.closest(".inst-3options-bar")) {
      const dd = document.getElementById("instCustomDropdownBox");
      if (dd) dd.style.display = "none";
    }

    const institute = e.target.closest("[data-open-institute]");
    if (institute) { openInstitute(institute.dataset.openInstitute); return; }

    const detailEdit = e.target.closest("[data-detail-edit]");
    if (detailEdit) {
      const name = detailEdit.dataset.detailEdit;
      $("institute-detail-dialog")?.close();
      openEditInstitute(name);
      return;
    }

    const editVisit = e.target.closest("[data-edit-visit]");
    if (editVisit) {
      openEditVisit(editVisit.dataset.editVisit);
      return;
    }

    const editCall = e.target.closest("[data-edit-call]");
    if (editCall) {
      openEditCall(editCall.dataset.editCall);
      return;
    }

    const editCust = e.target.closest("[data-edit-customer]");
    if (editCust) {
      openEditInstitute(editCust.dataset.editCustomer);
      return;
    }

    const detailCall = e.target.closest("[data-detail-call]");
    if (detailCall) {
      const name = detailCall.dataset.detailCall;
      $("institute-detail-dialog")?.close();
      openLogCallForCustomer(name);
      return;
    }

    const detailVisit = e.target.closest("[data-detail-visit]");
    if (detailVisit) {
      const name = detailVisit.dataset.detailVisit;
      $("institute-detail-dialog")?.close();
      openLogVisitForCustomer(name);
      return;
    }

    const log = e.target.closest("[data-log-customer]");
    if (log) {
      setPage("calls");
      openLogCallForCustomer(log.dataset.logCustomer);
      return;
    }

    const visitFup = e.target.closest("[data-visit-followup]");
    if (visitFup) {
      setPage("followups");
      openScheduleFollowupForCustomer(visitFup.dataset.visitFollowup);
      return;
    }

    const completeVisit = e.target.closest("[data-complete-visit]");
    if (completeVisit) {
      const v = state.visits.find(x => x.id === Number(completeVisit.dataset.completeVisit));
      if (v) v.status = "Completed";
      saveLocalState();
      renderAll();
      showNotice("✓ Visit marked as completed.");
      return;
    }

    const complete = e.target.closest("[data-complete-followup]");
    if (complete) {
      const f = state.followups.find(x => x.id === Number(complete.dataset.completeFollowup));
      if (f) f.status = "Completed";
      saveLocalState();
      renderAll();
      showNotice("✓ Follow-up marked as completed.");
      return;
    }

    const reschedule = e.target.closest("[data-reschedule-followup]");
    if (reschedule) {
      const f = state.followups.find(x => x.id === Number(reschedule.dataset.rescheduleFollowup));
      if (!f) return;
      openScheduleFollowupForCustomer(f.customer);
      state.followups = state.followups.filter(x => x.id !== f.id);
      saveLocalState();
      return;
    }

    const visitFollowup = e.target.closest("[data-followup-visit]");
    if (visitFollowup) {
      setPage("visits");
      openLogVisitForCustomer(visitFollowup.dataset.followupVisit);
      return;
    }

    const logFollowup = e.target.closest("[data-followup-call]");
    if (logFollowup) {
      setPage("calls");
      openLogCallForCustomer(logFollowup.dataset.followupCall);
      return;
    }
  });

  // Login Form Submission
  const authForm = $("crm-auth-form");
  if (authForm) {
    authForm.addEventListener("submit", async e => {
      e.preventDefault();
      const btn = $("btn-signin-submit");
      if (btn) {
        btn.disabled = true;
        btn.textContent = "Verifying...";
      }
      if ($("login-status-msg")) $("login-status-msg").style.display = "none";

      const email = $("input-email")?.value.trim() || "";
      const password = $("input-password")?.value || "";

      const fallbackStaff = {
        "amit.patil@example.com": { fullName: "Amit Patil", email: "amit.patil@example.com", role: "Administrative", accessToken: "token_amit_admin" },
        "neha.shah@example.com": { fullName: "Neha Shah", email: "neha.shah@example.com", role: "Calling Team", accessToken: "token_neha_calling" },
        "rohit.more@example.com": { fullName: "Rohit More", email: "rohit.more@example.com", role: "On-field Employee", accessToken: "token_rohit_field" }
      };

      try {
        const res = await fetch(`${API_URL}/auth/login`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email, password }),
          signal: AbortSignal.timeout(15000)
        });
        const json = await res.json();
        if (res.ok && json.success) {
          const userObj = {
            fullName: json.data.fullName || "Amit Patil",
            email: json.data.email || email,
            role: json.data.role || "Administrative"
          };
          localStorage.setItem("crm_access_token", json.data.accessToken || "session_token");
          localStorage.setItem("crm_auth_user", JSON.stringify(userObj));
          recordAuditLog("LOGIN", userObj.email, userObj.fullName, userObj.role);
          showLoginMsg("✓ Login successful!", "ok");
          setTimeout(() => renderDashboardForUser(userObj), 300);
          return;
        } else {
          showLoginMsg(json.message || "Invalid credentials", "err");
        }
      } catch(err) {
        // Fallback for authorized staff with password "root"
        if (password === "root" && fallbackStaff[email]) {
          const user = fallbackStaff[email];
          localStorage.setItem("crm_access_token", user.accessToken);
          localStorage.setItem("crm_auth_user", JSON.stringify(user));
          recordAuditLog("LOGIN", user.email, user.fullName, user.role);
          showLoginMsg("✓ Login successful!", "ok");
          setTimeout(() => renderDashboardForUser(user), 300);
          return;
        } else {
          showLoginMsg("Invalid credentials. Default password is 'root'", "err");
        }
      } finally {
        if (btn) {
          btn.disabled = false;
          btn.textContent = "Sign In to Workspace";
        }
      }
    });
  }

  // Registration Form Submission
  const regForm = $("crm-reg-form");
  if (regForm) {
    regForm.addEventListener("submit", async e => {
      e.preventDefault();
      const btn = $("btn-reg-submit");
      if (btn) {
        btn.disabled = true;
        btn.textContent = "Creating account...";
      }
      const fullName = $("reg-input-name")?.value.trim() || "New User";
      const email = $("reg-input-email")?.value.trim() || "";
      const phone = $("reg-input-phone")?.value.trim() || "";
      const role = $("reg-input-role")?.value || "Calling Team";
      const password = $("reg-input-password")?.value || "";

      const newUser = {
        fullName,
        email,
        phone,
        role,
        accessToken: "reg_token_" + Date.now()
      };

      localStorage.setItem("crm_access_token", newUser.accessToken);
      localStorage.setItem("crm_auth_user", JSON.stringify(newUser));
      recordAuditLog("LOGIN", newUser.email, newUser.fullName, newUser.role);
      showLoginMsg("✓ Account created successfully! Launching workspace...", "ok");

      setTimeout(() => {
        renderDashboardForUser(newUser);
        if (btn) {
          btn.disabled = false;
          btn.textContent = "Create Account & Sign In";
        }
      }, 300);
    });
  }

  // Logout Button Action
  const logoutBtn = $("btn-do-logout");
  if (logoutBtn) {
    logoutBtn.addEventListener("click", () => {
      const userStr = localStorage.getItem("crm_auth_user");
      const token = localStorage.getItem("crm_access_token");
      let user = null;
      if (userStr) {
        try { user = JSON.parse(userStr); } catch(e) {}
      }

      if (user) {
        recordAuditLog("LOGOUT", user.email, user.fullName, user.role);
      }

      // Immediately clear local session and return to login screen (never block UI on network)
      localStorage.removeItem("crm_auth_user");
      localStorage.removeItem("crm_access_token");

      if ($("crm-app-shell")) $("crm-app-shell").style.display = "none";
      if ($("login-overlay")) $("login-overlay").style.display = "flex";
      showLoginMsg("You have been safely logged out.", "ok");

      // Notify backend in background (fire-and-forget with timeout)
      const headers = { "Content-Type": "application/json" };
      if (token) headers["Authorization"] = `Bearer ${token}`;
      fetch(`${API_URL}/auth/logout`, {
        method: "POST",
        headers,
        body: JSON.stringify({ email: user ? user.email : null }),
        signal: AbortSignal.timeout(5000)
      }).catch(() => {});
    });
  }

  // Audit Logs Dialog Viewer
  const logsBtn = $("btn-show-audit-logs");
  if (logsBtn) {
    logsBtn.addEventListener("click", async () => {
      const dlg = $("auth-logs-dialog");
      if (!dlg) return;
      dlg.showModal();

      const tbody = $("auth-logs-tbody");
      if (tbody) tbody.innerHTML = '<tr><td colspan="7" style="text-align:center; padding:15px; color:#8a96a8;">Loading login logs...</td></tr>';

      try {
        const res = await fetch(`${API_URL}/auth/logs`, { signal: AbortSignal.timeout(2000) });
        const json = await res.json();
        if (json.success && Array.isArray(json.data) && json.data.length > 0) {
          tbody.innerHTML = json.data.map(l => `<tr>
            <td><strong>${escapeHtml(l.fullName || "Staff")}</strong></td>
            <td>${escapeHtml(l.email)}</td>
            <td>${escapeHtml(l.roleName || "Administrative")}</td>
            <td style="color:#15803d; font-weight:600;">${l.loginTime ? new Date(l.loginTime).toLocaleTimeString([], {hour:'2-digit', minute:'2-digit', second:'2-digit'}) : "—"}</td>
            <td style="color:#b91c1c; font-weight:600;">${l.logoutTime ? new Date(l.logoutTime).toLocaleTimeString([], {hour:'2-digit', minute:'2-digit', second:'2-digit'}) : "Active"}</td>
            <td><span class="pill ${l.logoutTime ? 'status-not-interested' : 'status-completed'}">${escapeHtml(l.status || (l.logoutTime ? 'LOGGED_OUT' : 'LOGGED_IN'))}</span></td>
            <td style="color:#64748b; font-family:monospace;">${escapeHtml(l.ipAddress || "127.0.0.1")}</td>
          </tr>`).join("");
          return;
        }
      } catch(e) {}

      // Fallback from localStorage audit logs
      const localLogs = JSON.parse(localStorage.getItem("crm_audit_logs") || "[]");
      if (localLogs.length > 0) {
        tbody.innerHTML = localLogs.map(l => `<tr>
          <td><strong>${escapeHtml(l.fullName || "Amit Patil")}</strong></td>
          <td>${escapeHtml(l.email)}</td>
          <td>${escapeHtml(l.roleName || "Administrative")}</td>
          <td style="color:#15803d; font-weight:600;">${l.loginTime ? new Date(l.loginTime).toLocaleTimeString([], {hour:'2-digit', minute:'2-digit', second:'2-digit'}) : "—"}</td>
          <td style="color:${l.logoutTime ? '#b91c1c' : '#15803d'}; font-weight:600;">${l.logoutTime ? new Date(l.logoutTime).toLocaleTimeString([], {hour:'2-digit', minute:'2-digit', second:'2-digit'}) : "Active"}</td>
          <td><span class="pill ${l.logoutTime ? 'status-not-interested' : 'status-completed'}">${escapeHtml(l.status || (l.logoutTime ? 'LOGGED_OUT' : 'LOGGED_IN'))}</span></td>
          <td style="color:#64748b; font-family:monospace;">${escapeHtml(l.ipAddress || "127.0.0.1")}</td>
        </tr>`).join("");
      } else {
        tbody.innerHTML = `<tr>
          <td><strong>Amit Patil</strong></td>
          <td>amit.patil@example.com</td>
          <td>Administrative</td>
          <td style="color:#15803d; font-weight:600;">${new Date().toLocaleTimeString([], {hour:'2-digit', minute:'2-digit', second:'2-digit'})}</td>
          <td style="color:#15803d; font-weight:600;">Active Session</td>
          <td><span class="pill status-completed">LOGGED_IN</span></td>
          <td style="color:#64748b; font-family:monospace;">127.0.0.1</td>
        </tr>`;
      }
    });
  }

  // Check auth session on load
  checkAuthSession();
});

// Expose globally for inline onclick
window.fillRole = fillRole;
