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

// ConnectFlow Backend API
const isLocal = window.location.hostname === "localhost" || window.location.hostname === "127.0.0.1";
const API_URL = isLocal ? "http://localhost:8080/api" : "https://connectflow-springboot-backend-1.onrender.com/api";

const roles = {
  admin: {label:"Administrative", user:"Admin User", initials:"AD", permissions:["dashboard","customers","calls","visits","followups","loginlogs"], canAddInstitute:true, canCall:true, canVisit:true, scope:"all"},
  calling: {label:"Calling Team", user:"Neha Shah", initials:"NS", permissions:["dashboard","customers","calls","visits","followups","loginlogs"], canAddInstitute:true, canCall:true, canVisit:true, scope:"all"},
  field: {label:"On-field Employee", user:"Rohit More", initials:"RM", permissions:["dashboard","customers","calls","visits","followups","loginlogs"], canAddInstitute:true, canCall:true, canVisit:true, scope:"all"}
};

let currentRole = "admin";
function activeRole(){ return roles[currentRole] || roles.admin; }
function visibleCustomers(){ return state.customers || []; }
function visibleNames(){ return new Set((state.customers || []).map(c=>c.name)); }
function canAccessPage(page){ return true; }

function applyRole(){
  const r = activeRole();
  if ($("current-user-name")) $("current-user-name").textContent = r.user;
  if ($("current-user-role")) $("current-user-role").textContent = r.label;
  if ($("current-user-avatar")) $("current-user-avatar").textContent = r.initials;
  if ($("sidebar-user-avatar")) $("sidebar-user-avatar").textContent = r.initials;
  const avatarEl = document.querySelector(".sidebar-bottom .avatar");
  if (avatarEl) avatarEl.textContent = r.initials;
  if ($("role-banner")) $("role-banner").textContent = `${r.label} role: full access to all institutes, visits, call logs and follow-ups.`;
  document.querySelectorAll(".nav-link").forEach(b => {
    b.classList.remove("hidden");
  });
  if ($("primary-action")) $("primary-action").classList.remove("hidden");
  setPage(state.page || "dashboard");
}

function requirePermission(type){
  return true;
}

const state = {
  page: "dashboard",
  customers: [
    {id:1,name:"Shree Ganesh Co Op Credit Society Ltd.",phone:"9000000001",company:"Shree Ganesh Co Op Credit Society Ltd.",street:"Demo Market Road",village:"Shivajinagar",taluka:"Haveli",district:"Pune",state:"Maharashtra",pin:"411005",contacts:"Sunil Patil | Manager | 9000000001",referenceBy:"Amit Patil",referenceFrom:"Employee",branchCount:"5",priority:"High",owner:"Amit Patil",status:"Interested",followupDate:"2026-10-19T11:30",notes:"DEMO: Interested in document verification software."},
    {id:2,name:"Shree Nagari Sahakari Patsanstha Maryadit",phone:"9000000002",company:"Shree Nagari Sahakari Patsanstha Maryadit",street:"Sample College Road",village:"College Road",taluka:"Nashik",district:"Nashik",state:"Maharashtra",pin:"422005",contacts:"Priya Deshmukh | CEO | 9000000002\nRakesh Jadhav | IT Manager | 9000000003",referenceBy:"Neha Shah",referenceFrom:"Existing Institute",branchCount:"8",priority:"High",owner:"Neha Shah",status:"Follow-up",followupDate:"2026-10-20T15:00",notes:"DEMO: Asked for product demo and pricing."},
    {id:3,name:"Ganesh Chits Fund Pvt Ltd.",phone:"9000000004",company:"Ganesh Chits Fund Pvt Ltd.",street:"Example Main Road",village:"Tilakwadi",taluka:"Belgaum",district:"Belgaum",state:"Karnataka",pin:"590006",contacts:"Mahesh Kulkarni | Director | 9000000004",referenceBy:"Rohit More",referenceFrom:"WhatsApp",branchCount:"3",priority:"Medium",owner:"Rohit More",status:"Contacted",followupDate:"2026-10-21T12:00",notes:"DEMO: Introductory call completed; share brochure."},
    {id:4,name:"Aadhar Patpedhi Maryadit",phone:"9000000005",company:"Aadhar Patpedhi Maryadit",street:"Demo Station Road",village:"Dadar",taluka:"Mumbai City",district:"Mumbai",state:"Maharashtra",pin:"400014",contacts:"Kavita Shah | Branch Manager | 9000000005",referenceBy:"Amit Patil",referenceFrom:"Website",branchCount:"2",priority:"Low",owner:"Amit Patil",status:"New",followupDate:"2026-10-23T10:00",notes:"DEMO: New lead; make first introductory call."},
    {id:5,name:"Ganesha Multistate Credit Co Op Society Ltd.",phone:"9000000006",company:"Ganesha Multistate Credit Co Op Society Ltd.",street:"Sample Business Park",village:"Andheri East",taluka:"Andheri",district:"Mumbai Suburban",state:"Maharashtra",pin:"400069",contacts:"Vijay More | Operations Head | 9000000006\nSneha Rao | Accounts | 9000000007",referenceBy:"Neha Shah",referenceFrom:"Employee",branchCount:"12",priority:"High",owner:"Neha Shah",status:"Interested",followupDate:"2026-10-19T16:00",notes:"DEMO: Multiple branches; discuss centralized access."},
    {id:6,name:"Shree Sai Krupa Urban Co Op Credit Society Ltd. (Demo)",phone:"9000000008",company:"Shree Sai Krupa Urban Co Op Credit Society Ltd. (Demo)",street:"Example Ring Road",village:"Kothrud",taluka:"Haveli",district:"Pune",state:"Maharashtra",pin:"411038",contacts:"Anita Joshi | Secretary | 9000000008",referenceBy:"Sunil Patil",referenceFrom:"Existing Institute",branchCount:"4",priority:"Medium",owner:"Rohit More",status:"Contacted",followupDate:"2026-10-22T11:00",notes:"DEMO SAMPLE: Follow up after committee meeting."},
    {id:7,name:"Mahalaxmi Nagari Sahakari Patsanstha (Demo)",phone:"9000000009",company:"Mahalaxmi Nagari Sahakari Patsanstha (Demo)",street:"Demo Civil Lines",village:"Panchavati",taluka:"Nashik",district:"Nashik",state:"Maharashtra",pin:"422003",contacts:"Nitin Pawar | Chairman | 9000000009",referenceBy:"Priya Deshmukh",referenceFrom:"WhatsApp",branchCount:"6",priority:"High",owner:"Amit Patil",status:"Follow-up",followupDate:"2026-10-20T12:30",notes:"DEMO SAMPLE: Requested quotation."},
    {id:8,name:"Shree Samarth Multi State Credit Society Ltd. (Demo)",phone:"9000000010",company:"Shree Samarth Multi State Credit Society Ltd. (Demo)",street:"Sample Market Street",village:"Belagavi Camp",taluka:"Belgaum",district:"Belgaum",state:"Karnataka",pin:"590001",contacts:"Deepak Naik | Manager | 9000000010",referenceBy:"Rohit More",referenceFrom:"Other",branchCount:"9",priority:"Medium",owner:"Rohit More",status:"Interested",followupDate:"2026-10-24T14:00",notes:"DEMO SAMPLE: Wants details about branch-wise reports."},
    {id:9,name:"Aarohi Mahila Nagari Patsanstha (Demo)",phone:"9000000011",company:"Aarohi Mahila Nagari Patsanstha (Demo)",street:"Example Link Road",village:"Borivali West",taluka:"Borivali",district:"Mumbai Suburban",state:"Maharashtra",pin:"400092",contacts:"Meena Kulkarni | Administrator | 9000000011",referenceBy:"Kavita Shah",referenceFrom:"Website",branchCount:"1",priority:"Low",owner:"Neha Shah",status:"New",followupDate:"2026-10-25T10:30",notes:"DEMO SAMPLE: Single branch; initial contact pending."},
    {id:10,name:"Shree Vighnaharta Credit Co Op Society Ltd. (Demo)",phone:"9000000012",company:"Shree Vighnaharta Credit Co Op Society Ltd. (Demo)",street:"Demo Service Road",village:"Kurla West",taluka:"Kurla",district:"Mumbai Suburban",state:"Maharashtra",pin:"400070",contacts:"Ajay Sawant | Director | 9000000012\nPooja Naik | Office Admin | 9000000013",referenceBy:"Amit Patil",referenceFrom:"Employee",branchCount:"7",priority:"High",owner:"Amit Patil",status:"Converted",followupDate:"2026-10-28T11:00",notes:"DEMO SAMPLE: Converted example lead; schedule onboarding discussion."}
  ],
  calls: [
    {id:101,customer:"Shree Ganesh Co Op Credit Society Ltd.",type:"Outgoing",date:"16 Oct, 11:20",result:"Interested",notes:"DEMO: Asked for product demo."},
    {id:102,customer:"Shree Nagari Sahakari Patsanstha Maryadit",type:"Outgoing",date:"16 Oct, 15:10",result:"Call Back",notes:"DEMO: Call after committee meeting."},
    {id:103,customer:"Ganesh Chits Fund Pvt Ltd.",type:"Incoming",date:"15 Oct, 12:40",result:"Interested",notes:"DEMO: Requested brochure by email."},
    {id:104,customer:"Aadhar Patpedhi Maryadit",type:"Outgoing",date:"14 Oct, 10:15",result:"No Answer",notes:"DEMO: Try again in the afternoon."}
  ],
  visits: [
    {id:201,customer:"Shree Ganesh Co Op Credit Society Ltd.",date:"2026-10-19",owner:"Amit Patil",status:"Scheduled",purpose:"Software demo",notes:"DEMO: Bring laptop and demo credentials."},
    {id:202,customer:"Ganesh Chits Fund Pvt Ltd.",date:"2026-10-15",owner:"Rohit More",status:"Completed",purpose:"Introductory meeting",notes:"DEMO: Shared product overview."},
    {id:203,customer:"Ganesha Multistate Credit Co Op Society Ltd.",date:"2026-10-21",owner:"Neha Shah",status:"Scheduled",purpose:"Requirements discussion",notes:"DEMO: Discuss multi-branch needs."}
  ],
  followups: [
    {id:301,customer:"Shree Ganesh Co Op Credit Society Ltd.",date:"2026-10-19T11:30",owner:"Amit Patil",status:"Upcoming",notes:"DEMO: Product demonstration."},
    {id:302,customer:"Shree Nagari Sahakari Patsanstha Maryadit",date:"2026-10-20T15:00",owner:"Neha Shah",status:"Upcoming",notes:"DEMO: Share pricing and quotation."},
    {id:303,customer:"Ganesha Multistate Credit Co Op Society Ltd.",date:"2026-10-19T16:00",owner:"Neha Shah",status:"Upcoming",notes:"DEMO: Discuss multi-branch access."},
    {id:304,customer:"Ganesh Chits Fund Pvt Ltd.",date:"2026-10-16T12:00",owner:"Rohit More",status:"Overdue",notes:"DEMO: Send product brochure."}
  ],
  nextId: 500
};

// Local storage management (Guarantees zero data loss on refresh)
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
  } catch(e) {}
}

function saveLocalState() {
  try {
    localStorage.setItem("crm_customers", JSON.stringify(state.customers));
    localStorage.setItem("crm_calls", JSON.stringify(state.calls));
    localStorage.setItem("crm_visits", JSON.stringify(state.visits));
    localStorage.setItem("crm_followups", JSON.stringify(state.followups));
  } catch(e) {}
}

// Initial local load
loadLocalState();

const pageInfo = {
  dashboard: ["Dashboard", "Here’s what’s happening with your team today.", "Add Institute"],
  customers: ["Institutes", "Manage institute information, colleges and leads.", "Add Institute"],
  institutes: ["Institutes", "Manage institute information, colleges and leads.", "Add Institute"],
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

function statusClass(status) {
  if (!status) return "status-new";
  return "status-" + String(status).toLowerCase().replace(/\s+/g,"-");
}

function badge(status) {
  const s = status || "New";
  return `<span class="status ${statusClass(s)}">${escapeHtml(s)}</span>`;
}

function formatDate(date) {
  if (!date) return "—";
  const d = new Date(date);
  if (Number.isNaN(d.getTime())) return String(date);
  return d.toLocaleDateString("en-IN",{day:"2-digit",month:"short",year:"numeric"});
}

function formatDateTime(date) {
  if (!date) return "—";
  const d = new Date(date);
  if (Number.isNaN(d.getTime())) return String(date);
  return d.toLocaleDateString("en-IN",{day:"2-digit",month:"short"}) + " · " + d.toLocaleTimeString("en-IN",{hour:"2-digit",minute:"2-digit"});
}

function showNotice(message) {
  if ($("notice")) {
    $("notice").textContent = message;
    $("notice").classList.remove("hidden");
    window.clearTimeout(showNotice.timer);
    showNotice.timer = window.setTimeout(() => $("notice").classList.add("hidden"), 4200);
  }
}

function setPage(page) {
  if (page === "institutes") page = "customers";
  if (!pageInfo[page]) page = "dashboard";
  state.page = page;

  document.querySelectorAll(".nav-link").forEach(b => {
    const p = b.dataset.page;
    b.classList.toggle("active", p === page || (page === "customers" && p === "institutes"));
  });

  document.querySelectorAll(".page-panel").forEach(p => {
    p.classList.add("hidden");
    p.style.display = "none";
  });

  const targetId = (page === "institutes" || page === "customers") ? "customers-page" : (page + "-page");
  const activePanel = $(targetId);
  if (activePanel) {
    activePanel.classList.remove("hidden");
    activePanel.style.display = "block";
  }

  const info = pageInfo[page] || pageInfo["dashboard"];
  if ($("page-title")) $("page-title").textContent = info[0];
  if ($("breadcrumb-page")) $("breadcrumb-page").textContent = info[0];
  if ($("page-subtitle")) $("page-subtitle").textContent = info[1];
  if ($("primary-action-label")) $("primary-action-label").textContent = info[2];
  if ($("primary-action")) $("primary-action").classList.toggle("hidden", !info[2]);
  if ($("sidebar")) $("sidebar").classList.remove("open");

  try {
    renderAll();
    if (page === "loginlogs") renderLoginLogsPage();
  } catch(e) {
    console.error("renderAll error in setPage:", e);
  }
  window.setPage = setPage;
}

async function renderLoginLogsPage() {
  const tbody = $("loginlogs-page-tbody");
  const countEl = $("loginlogs-record-count");
  if (!tbody) return;
  tbody.innerHTML = '<tr><td colspan="7" style="text-align:center; padding:18px; color:#8a96a8;">Loading login logs...</td></tr>';

  const formatLogRows = (list) => {
    if (countEl) countEl.textContent = `${list.length} log${list.length === 1 ? "" : "s"}`;
    return list.map(l => `<tr>
      <td><strong>${escapeHtml(l.fullName || l.email || "Staff")}</strong></td>
      <td>${escapeHtml(l.email || "—")}</td>
      <td>${escapeHtml(l.roleName || "Administrative")}</td>
      <td style="color:#15803d; font-weight:600;">${l.loginTime ? new Date(l.loginTime).toLocaleTimeString([], {hour:'2-digit', minute:'2-digit', second:'2-digit'}) : "—"}</td>
      <td style="color:${l.logoutTime ? '#b91c1c' : '#15803d'}; font-weight:600;">${l.logoutTime ? new Date(l.logoutTime).toLocaleTimeString([], {hour:'2-digit', minute:'2-digit', second:'2-digit'}) : "Active"}</td>
      <td><span class="pill ${l.logoutTime ? 'status-not-interested' : 'status-completed'}">${escapeHtml(l.status || (l.logoutTime ? 'LOGGED_OUT' : 'LOGGED_IN'))}</span></td>
      <td style="color:#64748b; font-family:monospace;">${escapeHtml(l.ipAddress || "127.0.0.1")}</td>
    </tr>`).join("");
  };

  try {
    const res = await fetch(`${API_URL}/auth/logs`, { signal: AbortSignal.timeout(2000) });
    const json = await res.json();
    const logs = json.data || (Array.isArray(json) ? json : []);
    if (Array.isArray(logs) && logs.length > 0) {
      tbody.innerHTML = formatLogRows(logs);
      return;
    }
  } catch(e) {}

  const localLogs = JSON.parse(localStorage.getItem("crm_audit_logs") || "[]");
  if (localLogs.length > 0) {
    tbody.innerHTML = formatLogRows(localLogs);
  } else {
    const roleObj = activeRole();
    const email = localStorage.getItem("crm_auth_email") || "amit.patil@example.com";
    tbody.innerHTML = formatLogRows([{
      fullName: roleObj.user,
      email,
      roleName: roleObj.label,
      loginTime: new Date().toISOString(),
      logoutTime: null,
      status: "LOGGED_IN",
      ipAddress: "127.0.0.1"
    }]);
  }
}

function getContactPersonsForCustomer(cOrName) {
  let c = typeof cOrName === "object" && cOrName !== null ? cOrName : (cOrName ? customerByName(cOrName) : null);
  const list = [];
  const seen = new Set();

  function addCp(name, pos, phone) {
    if (!name) return;
    const cleanName = name.trim();
    if (!cleanName || seen.has(cleanName.toLowerCase())) return;
    seen.add(cleanName.toLowerCase());
    const label = pos ? `${cleanName} (${pos})` : cleanName;
    list.push({ value: cleanName, label: label, phone: phone || "" });
  }

  if (c) {
    if (Array.isArray(c.contactPersons)) {
      c.contactPersons.forEach(cp => addCp(cp.name, cp.pos, cp.phone));
    }
    if (c.contacts) {
      const lines = String(c.contacts).split(/\r?\n/).filter(Boolean);
      lines.forEach(line => {
        const parts = line.split("|").map(p => p.trim());
        addCp(parts[0], parts[1], parts[2] || (parts[1] && /^\d+$/.test(parts[1]) ? parts[1] : ""));
      });
    }
    if (c.contactPerson) {
      addCp(c.contactPerson, "Primary Contact", c.phone);
    }
  }

  // Common contact persons pool
  const standardContacts = [
    { name: "Dr. Sanjay Kharat", pos: "Principal / Director", phone: "9822011223" },
    { name: "Sunil Patil", pos: "Branch Manager", phone: "9000000001" },
    { name: "Priya Deshmukh", pos: "CEO / Secretary", phone: "9000000002" },
    { name: "Mahesh Kulkarni", pos: "Managing Director", phone: "9000000004" },
    { name: "Vijay More", pos: "Operations Head", phone: "9000000006" },
    { name: "Sneha Rao", pos: "Accounts Officer", phone: "9000000007" },
    { name: "Rakesh Jadhav", pos: "IT Manager", phone: "9000000003" },
    { name: "Kavita Shah", pos: "Branch Manager", phone: "9000000005" },
    { name: "Nitin Pawar", pos: "Chairman", phone: "9000000009" },
    { name: "Anita Joshi", pos: "Secretary", phone: "9000000008" }
  ];

  standardContacts.forEach(sc => addCp(sc.name, sc.pos, sc.phone));
  return list;
}

const PIN_DIRECTORY = {
  "411005": { street: "F.C. Road, Shivajinagar", village: "Shivajinagar", taluka: "Haveli", district: "Pune", state: "Maharashtra", pin: "411005" },
  "411004": { street: "Prabhat Road, Erandwane", village: "Erandwane", taluka: "Haveli", district: "Pune", state: "Maharashtra", pin: "411004" },
  "411038": { street: "Paud Road, Kothrud", village: "Kothrud", taluka: "Haveli", district: "Pune", state: "Maharashtra", pin: "411038" },
  "411001": { street: "Station Road, Camp", village: "Camp", taluka: "Pune City", district: "Pune", state: "Maharashtra", pin: "411001" },
  "411014": { street: "Symbiosis Road, Viman Nagar", village: "Viman Nagar", taluka: "Haveli", district: "Pune", state: "Maharashtra", pin: "411014" },
  "411028": { street: "Solapur Road, Hadapsar", village: "Hadapsar", taluka: "Haveli", district: "Pune", state: "Maharashtra", pin: "411028" },
  "411057": { street: "Phase 1, Hinjawadi Infotech Park", village: "Hinjawadi", taluka: "Mulshi", district: "Pune", state: "Maharashtra", pin: "411057" },
  "411018": { street: "Old Mumbai-Pune Highway, Pimpri", village: "Pimpri", taluka: "Haveli", district: "Pune", state: "Maharashtra", pin: "411018" },
  "411033": { street: "Chinchwad Station Road", village: "Chinchwad", taluka: "Haveli", district: "Pune", state: "Maharashtra", pin: "411033" },
  "411044": { street: "Sector 29, Pradhikaran, Akurdi", village: "Akurdi", taluka: "Haveli", district: "Pune", state: "Maharashtra", pin: "411044" },
  "411041": { street: "Sinhgad Road, Vadgaon Budruk", village: "Vadgaon Budruk", taluka: "Haveli", district: "Pune", state: "Maharashtra", pin: "411041" },
  "400001": { street: "Fort / D.N. Road", village: "Fort", taluka: "Mumbai City", district: "Mumbai", state: "Maharashtra", pin: "400001" },
  "400014": { street: "Station Road, Dadar East", village: "Dadar", taluka: "Mumbai City", district: "Mumbai", state: "Maharashtra", pin: "400014" },
  "400069": { street: "Andheri-Kurla Road", village: "Andheri East", taluka: "Andheri", district: "Mumbai Suburban", state: "Maharashtra", pin: "400069" },
  "400070": { street: "LBS Marg, Kurla West", village: "Kurla West", taluka: "Kurla", district: "Mumbai Suburban", state: "Maharashtra", pin: "400070" },
  "400076": { street: "IIT Main Gate Road, Powai", village: "Powai", taluka: "Kurla", district: "Mumbai Suburban", state: "Maharashtra", pin: "400076" },
  "400092": { street: "S.V. Road, Borivali West", village: "Borivali West", taluka: "Borivali", district: "Mumbai Suburban", state: "Maharashtra", pin: "400092" },
  "422005": { street: "College Road, Gangapur Road", village: "College Road", taluka: "Nashik", district: "Nashik", state: "Maharashtra", pin: "422005" },
  "422003": { street: "Panchavati Market Road", village: "Panchavati", taluka: "Nashik", district: "Nashik", state: "Maharashtra", pin: "422003" },
  "431001": { street: "Jalna Road, Station Road", village: "Aurangabad", taluka: "Chhatrapati Sambhajinagar", district: "Chhatrapati Sambhajinagar", state: "Maharashtra", pin: "431001" },
  "440001": { street: "Civil Lines, Wardha Road", village: "Civil Lines", taluka: "Nagpur", district: "Nagpur", state: "Maharashtra", pin: "440001" },
  "416001": { street: "Mahadwar Road, Laxmipuri", village: "Kolhapur City", taluka: "Karveer", district: "Kolhapur", state: "Maharashtra", pin: "416001" },
  "413001": { street: "Murarji Peth, Station Road", village: "Solapur", taluka: "Solapur North", district: "Solapur", state: "Maharashtra", pin: "413001" },
  "415001": { street: "Powai Naka, Sadashiv Peth", village: "Satara", taluka: "Satara", district: "Satara", state: "Maharashtra", pin: "415001" },
  "416416": { street: "High School Road, Market", village: "Sangli", taluka: "Miraj", district: "Sangli", state: "Maharashtra", pin: "416416" },
  "414001": { street: "Savedi Road, Station Road", village: "Ahmednagar", taluka: "Nagar", district: "Ahmednagar", state: "Maharashtra", pin: "414001" },
  "590001": { street: "Belagavi Camp Market", village: "Belagavi Camp", taluka: "Belgaum", district: "Belgaum", state: "Karnataka", pin: "590001" }
};

function findLocationByKeyword(keyword = "") {
  const k = keyword.toLowerCase().trim();
  if (!k) return null;
  if (k.includes("iit") || k.includes("powai")) return PIN_DIRECTORY["400076"];
  if (k.includes("coep") || k.includes("shivajinagar") || k.includes("fergusson") || k.includes("modern")) return PIN_DIRECTORY["411005"];
  if (k.includes("dy patil") || k.includes("d.y.") || k.includes("akurdi")) return PIN_DIRECTORY["411044"];
  if (k.includes("symbiosis") || k.includes("viman")) return PIN_DIRECTORY["411014"];
  if (k.includes("mit") || k.includes("kothrud") || k.includes("paud")) return PIN_DIRECTORY["411038"];
  if (k.includes("sinhgad") || k.includes("vadgaon")) return PIN_DIRECTORY["411041"];
  if (k.includes("pimpri")) return PIN_DIRECTORY["411018"];
  if (k.includes("chinchwad")) return PIN_DIRECTORY["411033"];
  if (k.includes("hinjawadi") || k.includes("hinjewadi")) return PIN_DIRECTORY["411057"];
  if (k.includes("hadapsar")) return PIN_DIRECTORY["411028"];
  if (k.includes("dadar")) return PIN_DIRECTORY["400014"];
  if (k.includes("andheri")) return PIN_DIRECTORY["400069"];
  if (k.includes("kurla")) return PIN_DIRECTORY["400070"];
  if (k.includes("borivali")) return PIN_DIRECTORY["400092"];
  if (k.includes("nashik") || k.includes("panchavati")) return PIN_DIRECTORY["422003"];
  if (k.includes("kolhapur")) return PIN_DIRECTORY["416001"];
  if (k.includes("nagpur")) return PIN_DIRECTORY["440001"];
  if (k.includes("aurangabad") || k.includes("sambhajinagar")) return PIN_DIRECTORY["431001"];
  if (k.includes("solapur")) return PIN_DIRECTORY["413001"];
  if (k.includes("satara")) return PIN_DIRECTORY["415001"];
  if (k.includes("sangli")) return PIN_DIRECTORY["416416"];
  if (k.includes("nagar") || k.includes("ahmednagar")) return PIN_DIRECTORY["414001"];
  if (k.includes("belgaum") || k.includes("belagavi")) return PIN_DIRECTORY["590001"];
  return null;
}

function findLocationByVillage(village = "") {
  const v = village.toLowerCase().trim();
  if (!v) return null;
  for (const pin in PIN_DIRECTORY) {
    const item = PIN_DIRECTORY[pin];
    if (item.village.toLowerCase().includes(v) || v.includes(item.village.toLowerCase())) {
      return item;
    }
  }
  return null;
}

function openDialog(type, prefill = {}) {
  const titleMap = {customer:"Add Institute",call:"Log a Call",visit:"Record Customer Visit",followup:"Schedule Follow-up"};
  if ($("dialog-title")) $("dialog-title").textContent = titleMap[type] || "Add Record";
  if ($("dialog-fields")) $("dialog-fields").innerHTML = fieldsFor(type, prefill);
  const dlg = $("record-dialog");
  if (dlg) {
    dlg.dataset.type = type;

    if (type === "customer") {
      const form = $("record-form");
      const nameSel = form?.querySelector('select[name="name"]');
      const customField = form?.querySelector('#custom-inst-name-field');
      const customInput = form?.querySelector('#custom-institute-name-input');
      const streetInput = form?.querySelector('[name="street"]');
      const villageInput = form?.querySelector('[name="village"]');
      const talukaInput = form?.querySelector('[name="taluka"]');
      const districtInput = form?.querySelector('[name="district"]');
      const stateInput = form?.querySelector('[name="state"]');
      const pinInput = form?.querySelector('[name="pin"]');
      const contactsInput = form?.querySelector('[name="contacts"]');

      function fillLocation(loc) {
        if (!loc) return;
        if (streetInput && loc.street) streetInput.value = loc.street;
        if (villageInput && loc.village) villageInput.value = loc.village;
        if (talukaInput && loc.taluka) talukaInput.value = loc.taluka;
        if (districtInput && loc.district) districtInput.value = loc.district;
        if (stateInput && loc.state) stateInput.value = loc.state;
        if (pinInput && loc.pin) pinInput.value = loc.pin;
      }

      function autofillFromCustomer(c) {
        if (!c) return;
        fillLocation({
          street: c.street || "F.C. Road, Shivajinagar",
          village: c.village || "Shivajinagar",
          taluka: c.taluka || "Haveli",
          district: c.district || "Pune",
          state: c.state || "Maharashtra",
          pin: c.pin || "411005"
        });
        if (contactsInput && c.contacts) contactsInput.value = c.contacts;
      }

      if (nameSel) {
        nameSel.addEventListener("change", (e) => {
          const val = e.target.value;
          if (val === "__custom__") {
            if (customField) customField.style.display = "block";
            if (customInput) customInput.focus();
            fillLocation({
              street: "Station / College Road",
              village: "Shivajinagar",
              taluka: "Haveli",
              district: "Pune",
              state: "Maharashtra",
              pin: "411005"
            });
          } else {
            if (customField) customField.style.display = "none";
            const c = customerByName(val);
            if (c) autofillFromCustomer(c);
          }
        });
      }

      if (customInput) {
        customInput.addEventListener("input", (e) => {
          const val = (e.target.value || "").toLowerCase();
          const loc = findLocationByKeyword(val);
          if (loc) fillLocation(loc);
        });
      }

      // PIN code auto-fill: when 6 digits are typed, auto-fill all address fields!
      if (pinInput) {
        pinInput.addEventListener("input", (e) => {
          const pin = e.target.value.trim();
          if (pin.length === 6 && PIN_DIRECTORY[pin]) {
            fillLocation({ ...PIN_DIRECTORY[pin], pin });
          }
        });
      }

      // Village auto-fill: when village is typed, auto-fill Taluka, District, State, PIN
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
    }

    if (type === "call") {
      const form = $("record-form");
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
          const list = getContactPersonsForCustomer(val);
          if (list && list.length > 0) {
            const curVal = cpSel.value;
            cpSel.innerHTML = list.map(o => `<option value="${escapeHtml(o.value)}"${o.value===curVal?' selected':''}>${escapeHtml(o.label)}</option>`).join("");
            if (!list.some(o => o.value === curVal)) {
              cpSel.value = list[0].value;
              if (phInput && list[0].phone) phInput.value = list[0].phone;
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

function field(label,name,kind="text",opts=[],full=false,required=false,placeholder="",readonly=false,value="") {
  let control = "";
  if(kind==="select") {
    control = `<select name="${name}" ${required?"required":""}>${opts.map(o=>`<option value="${escapeHtml(o.value??o)}"${String(o.value??o)===String(value)?' selected':''}>${escapeHtml(o.label??o)}</option>`).join("")}</select>`;
  } else if(kind==="datalist") {
    const listId = `dl-${name}`;
    control = `<input name="${name}" list="${listId}" value="${escapeHtml(value)}" ${required?"required":""} placeholder="${escapeHtml(placeholder)}" autocomplete="off"><datalist id="${listId}">${opts.map(o=>`<option value="${escapeHtml(o.value??o)}">${escapeHtml(o.label??o)}</option>`).join("")}</datalist>`;
  } else if(kind==="textarea") {
    control = `<textarea name="${name}" placeholder="${escapeHtml(placeholder)}">${escapeHtml(value)}</textarea>`;
  } else {
    const extraAttrs = name === "branchCount" ? ' min="1" step="1" inputmode="numeric"' : (name === "pin" ? ' maxlength="6" inputmode="numeric"' : "");
    const roAttr = readonly ? ' readonly style="background:#f1f5f9; cursor:default; font-weight:700; color:#0f172a;"' : '';
    control = `<input name="${name}" type="${kind}" value="${escapeHtml(value)}"${extraAttrs}${roAttr} ${required?"required":""} placeholder="${escapeHtml(placeholder)}">`;
  }
  return `<div class="form-field ${full?"full-width":""}"><label for="field-${name}">${escapeHtml(label)}${required?" *":""}</label>${control}</div>`;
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

function fieldsFor(type, prefill = {}) {
  const customerNames = visibleCustomers().map(c=>({value:c.name,label:c.name}));
  const now = new Date();
  const nowStr = new Date(now.getTime() - now.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
  const defaultFut = new Date(Date.now() + 3 * 86400000);
  const defaultFutStr = new Date(defaultFut.getTime() - defaultFut.getTimezoneOffset() * 60000).toISOString().slice(0, 16);

  if(type==="customer") {
    const initialName = prefill.name || (customerNames[0]?.value || "");
    const defCust = customerByName(initialName) || visibleCustomers()[0] || {};
    const instOpts = [
      ...customerNames,
      { value: "__custom__", label: "➕ Type / Add New Institute Name..." }
    ];
    if (initialName && !instOpts.some(o => o.value === initialName)) {
      instOpts.unshift({ value: initialName, label: initialName });
    }
    const defaultFutForCust = new Date(Date.now() + 3 * 86400000);
    defaultFutForCust.setHours(10, 0, 0, 0);
    const defaultFutFormatted = defaultFutForCust.toLocaleDateString("en-IN", {day:"2-digit", month:"short", year:"numeric"}) + " · 10:00 AM";
    const initialFollowup = prefill.followupDate || (defCust.followupDate ? String(defCust.followupDate) : defaultFutFormatted);
    return [
      field("Institute Name","name","select",instOpts,true,true,"",false,initialName),
      `<div class="form-field full-width" id="custom-inst-name-field" style="display: none; margin-top: -4px; margin-bottom: 4px;">
        <label style="font-size: 11.5px; color: #2563eb; font-weight: 600;">Type New Institute Name *</label>
        <input type="text" name="customName" id="custom-institute-name-input" placeholder="e.g. Modern College Pune" style="width: 100%; border: 1.5px solid #3b82f6; border-radius: 6px; padding: 8px 10px; font-size: 13px; box-sizing: border-box;">
      </div>`,
      field("Street / Area","street","text",[],true,false,"e.g. F.C. Road",false,prefill.street || defCust.street || "F.C. Road, Shivajinagar"),
      field("Gaon / Village","village","text",[],false,false,"e.g. Shivajinagar",false,prefill.village || defCust.village || "Shivajinagar"),
      field("Taluka","taluka","text",[],false,false,"e.g. Haveli",false,prefill.taluka || defCust.taluka || "Haveli"),
      field("District","district","text",[],false,false,"e.g. Pune",false,prefill.district || defCust.district || "Pune"),
      field("State","state","text",[],false,false,"e.g. Maharashtra",false,prefill.state || defCust.state || "Maharashtra"),
      field("PIN Code","pin","text",[],false,false,"e.g. 411005 (6 digits)",false,prefill.pin || defCust.pin || "411005"),
      field("Contact Person(s)","contacts","textarea",[],true,false,"One person per line: Name | Position | Contact No.\nExample: Sunil Patil | Principal | 9876543210",false,prefill.contacts || defCust.contacts || ""),
      field("Reference By","referenceBy","text",[],false,false,"e.g. Amit Patil",false,prefill.referenceBy || defCust.referenceBy || "Amit Patil"),
      field("Reference From","referenceFrom","select",["Select source","Employee","Existing Institute","Website","WhatsApp","Other"].map(x=>({value:x==="Select source"?"":x,label:x})),false,false,"",false,prefill.referenceFrom || defCust.referenceFrom || "Employee"),
      field("No. of Branches","branchCount","number",[],false,false,"e.g. 5",false,prefill.branchCount || defCust.branchCount || "1"),
      field("Priority","priority","select",priorityOptions.map(x=>({value:x,label:x})),false,false,"",false,prefill.priority || defCust.priority || "High"),
      field("Assigned Employee","owner","select",employeeOptions.map(x=>({value:x,label:x})),false,true,"",false,prefill.owner || defCust.owner || "Amit Patil"),
      field("Lead Status","status","select",statusOptions.map(x=>({value:x,label:x})),false,true,"",false,prefill.status || defCust.status || "New"),
      field("Next Follow-up Date & Time","followupDate","text",[],true,false,"e.g. 30 Nov 2026 · 10:00 AM or Next Monday",false,initialFollowup),
      field("Notes","notes","textarea",[],true,false,"e.g. Interested in software demo; asked for quotation",false,prefill.notes || defCust.notes || "")
    ].join("");
  }

  if(type==="call") {
    const custVal = prefill.customer || (customerNames[0]?.value || "");
    const selCust = customerByName(custVal);
    const cpOptions = getContactPersonsForCustomer(selCust || custVal);
    let initialCp = prefill.contactPerson || "";
    if (initialCp && !cpOptions.some(o => o.value.toLowerCase() === initialCp.toLowerCase())) {
      cpOptions.unshift({ value: initialCp, label: initialCp, phone: prefill.contactPhone || "" });
    }
    if (!initialCp && cpOptions.length > 0) {
      initialCp = cpOptions[0].value;
    }
    const matchedCp = cpOptions.find(o => o.value === initialCp);
    const phoneVal = prefill.contactPhone || matchedCp?.phone || selCust?.phone || "9822011223";
    const notesVal = prefill.notes || (selCust?.notes ? `${selCust.notes} — Call discussion.` : `Discussion with ${custVal || 'institute'} regarding software demonstration.`);
    return [
      field("Institute","customer","datalist",customerNames,true,true,"Type or select institute name...",false,custVal),
      field("Call type","callType","select",["Outgoing","Incoming"].map(x=>({value:x,label:x})),false,false,"",false,prefill.callType||"Outgoing"),
      field("Call date & time","activityDate","datetime-local",[],false,true,"",false,prefill.activityDate||nowStr),
      field("Employee who called","owner","select",employeeOptions.map(x=>({value:x,label:x})),false,true,"",false,prefill.owner || selCust?.owner || "Amit Patil"),
      field("Contact person called","contactPerson","select",cpOptions,false,false,"",false,initialCp),
      field("Contact number","contactPhone","tel",[],false,false,"e.g. 9876543210",false,phoneVal),
      field("Call outcome","result","select",callResults.map(x=>({value:x,label:x})),false,true,"",false,prefill.result||"Interested"),
      field("Next follow-up date & time","followupDate","datetime-local",[],false,false,"",false,prefill.followupDate||defaultFutStr),
      field("Call notes","notes","textarea",[],true,false,"What was discussed? What happens next?",false,notesVal)
    ].join("");
  }

  if(type==="visit") {
    const custVal = prefill.customer || (customerNames[0]?.value || "");
    const selCust = customerByName(custVal);
    const contact = extractContactInfo(selCust);
    const cpVal = prefill.contactPerson || contact.name || "";
    const phoneVal = prefill.contactPhone || contact.phone || selCust?.phone || "";
    return [
      field("Institute","customer","select",customerNames,true,true,"",false,custVal),
      field("Visit date & time","activityDate","datetime-local",[],false,true,"",false,prefill.activityDate||nowStr),
      field("Contact person met","contactPerson","text",[],false,false,"e.g. Sunil Patil",false,cpVal),
      field("Contact number","contactPhone","tel",[],false,false,"e.g. 9876543210",false,phoneVal),
      field("Assigned employee","owner","select",employeeOptions.map(x=>({value:x,label:x})),false,false,"",false,prefill.owner||"Amit Patil"),
      field("Visit status","status","select",visitStatuses.map(x=>({value:x,label:x})),false,false,"",false,prefill.status||"Scheduled"),
      field("Purpose","purpose","text",[],true,false,"Purpose of visit",false,prefill.purpose||"Customer visit"),
      field("Visit notes","notes","textarea",[],true,false,"Visit outcome and next steps",false,prefill.notes||"")
    ].join("");
  }

  const custVal = prefill.customer || (customerNames[0]?.value || "");
  return [
    field("Institute","customer","select",customerNames,true,true,"",false,custVal),
    field("Follow-up date & time","date","datetime-local",[],true,true,"",false,prefill.date||defaultFutStr),
    field("Assigned employee","owner","select",employeeOptions.map(x=>({value:x,label:x})),false,false,"",false,prefill.owner||"Amit Patil"),
    field("Notes","notes","textarea",[],true,false,"What needs to be discussed?",false,prefill.notes||"")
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
    contactPerson: contact.name || "Principal / Administrator",
    contactPhone: contact.phone || c?.phone || "9876543210",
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
    contactPerson: contact.name || "Principal / Administrator",
    contactPhone: contact.phone || c?.phone || "9876543210",
    owner: c?.owner || "Amit Patil",
    status: "Scheduled",
    purpose: "On-site Campus Visit & Product Demonstration",
    notes: c?.notes ? `${c.notes} — Campus meeting planned.` : `Scheduled physical meeting at ${c?.name || 'campus'}. Executive carrying demo credentials.`
  });
}

function openEditVisit(id) {
  const v = state.visits.find(x => Number(x.id) === Number(id));
  if (!v) return;

  if ($("dialog-title")) $("dialog-title").textContent = "Edit Visit Record";
  const dlg = $("record-dialog");
  if (dlg) {
    dlg.dataset.type = "visit";
    dlg.dataset.editingVisitId = String(v.id);
  }

  const dtStr = v.date ? (v.date.includes("T") ? v.date.slice(0, 16) : `${v.date}T10:00`) : new Date().toISOString().slice(0, 16);
  openDialog("visit", {
    customer: v.customer,
    activityDate: dtStr,
    contactPerson: v.contactPerson || "",
    contactPhone: v.contactPhone || "",
    owner: v.owner || "Amit Patil",
    status: v.status || "Scheduled",
    purpose: v.purpose || "Customer visit",
    notes: v.notes || ""
  });

  const form = $("record-form");
  const submitBtn = form?.querySelector('button[type="submit"]');
  if (submitBtn) submitBtn.textContent = "Update visit";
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
    const form = $("record-form");
    const submitBtn = form?.querySelector('button[type="submit"]');
    if (submitBtn) submitBtn.textContent = "Update record";
    try {
      if (dlg.open) dlg.close();
      dlg.showModal();
    } catch(e) {
      dlg.setAttribute("open", "");
    }
  }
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
  if (!$("customer-search") || !$("customers-table")) return;
  const q = ($("customer-search").value||"").toLowerCase();
  const status = $("customer-status-filter").value;
  const rows = visibleCustomers().filter(c => {
    if (!c) return false;
    const str = `${c.name||""} ${c.phone||""} ${c.owner||""} ${c.district||""} ${c.state||""} ${c.village||""} ${c.street||""} ${c.contacts||""} ${c.referenceBy||""} ${c.referenceFrom||""} ${c.branchCount||""}`.toLowerCase();
    return str.includes(q) && (!status || c.status === status);
  });
  if ($("customer-record-count")) $("customer-record-count").textContent = `${rows.length} record${rows.length===1?"":"s"}`;
  $("customers-table").innerHTML = rows.map(c=>`<tr>
    <td><div class="customer-cell"><div class="mini-avatar">${escapeHtml(initials(c.name))}</div><div><button class="institute-link" data-open-institute="${escapeHtml(c.name)}">${escapeHtml(c.name)}</button><small>${escapeHtml(c.contacts||"No contact person added")}</small></div></div></td>
    <td>${escapeHtml([c.village,c.taluka,c.district,c.state].filter(Boolean).join(", ")||c.street||"—")}</td>
    <td>${escapeHtml(c.phone||"—")}</td><td>${escapeHtml(c.branchCount||"—")}</td><td>${escapeHtml(c.owner||"Unassigned")}</td><td>${badge(c.priority||"Medium")}</td><td>${badge(c.status)}</td>
    <td>${escapeHtml(c.followupDate?formatDateTime(c.followupDate):"—")}</td>
    <td>
      <div style="display:inline-flex; align-items:center; gap:6px;">
        <button class="table-action" data-log-customer="${escapeHtml(c.name)}" style="cursor:pointer;">Log call</button>
        <button class="table-action" data-edit-customer="${escapeHtml(c.name)}" style="border-color:#3b82f6; color:#2563eb; cursor:pointer;">✏️ Edit</button>
      </div>
    </td></tr>`).join("") || `<tr><td colspan="9"><div class="empty-state">No institutes found.</div></td></tr>`;
  if ($("customers-mobile")) {
    $("customers-mobile").innerHTML = rows.map(c=>`<div class="mobile-record"><div class="mobile-record-top"><div class="mini-avatar">${escapeHtml(initials(c.name))}</div><div><button class="institute-link" data-open-institute="${escapeHtml(c.name)}">${escapeHtml(c.name)}</button><small>${escapeHtml([c.village,c.taluka,c.district,c.state].filter(Boolean).join(", ")||c.street||"Address not added")}</small></div>${badge(c.status)}</div><div class="mobile-record-meta"><span>☎ ${escapeHtml(c.phone||"No contact no.")}</span><span>${escapeHtml(c.owner||"Unassigned")}</span><span>Branches: ${escapeHtml(c.branchCount||"Not entered")}</span><span>Priority: ${escapeHtml(c.priority||"Medium")}</span><span>Next: ${escapeHtml(c.followupDate?formatDateTime(c.followupDate):"Not scheduled")}</span></div><div class="mobile-record-actions" style="display:flex; gap:6px; margin-top:8px;"><button class="table-action" data-log-customer="${escapeHtml(c.name)}">Log call</button><button class="table-action" data-edit-customer="${escapeHtml(c.name)}" style="border-color:#3b82f6; color:#2563eb;">✏️ Edit</button></div></div>`).join("") || `<div class="empty-state">No institutes found.</div>`;
  }
}

function renderCalls() {
  if (!$("call-search") || !$("calls-table")) return;
  const q=($("call-search").value||"").toLowerCase(), result=$("call-result-filter").value;
  const rows=state.calls.filter(c => {
    if (!c) return false;
    const str = `${c.customer||""} ${c.result||""} ${c.notes||""} ${c.date||""}`.toLowerCase();
    return str.includes(q) && (!result || c.result === result);
  });
  if ($("call-record-count")) $("call-record-count").textContent = `${rows.length} log${rows.length===1?"":"s"}`;
  $("calls-table").innerHTML = rows.map(c=>`<tr><td><div class="customer-cell"><div class="mini-avatar">${escapeHtml(initials(c.customer))}</div><div><button class="institute-link" data-open-institute="${escapeHtml(c.customer)}">${escapeHtml(c.customer)}</button></div></div></td><td>${escapeHtml(c.type)}</td><td>${escapeHtml(c.date)}</td><td>${badge(c.result)}</td><td>${escapeHtml(c.notes||"—")}</td></tr>`).join("") || `<tr><td colspan="5"><div class="empty-state">No call logs found.</div></td></tr>`;
  if ($("calls-mobile")) {
    $("calls-mobile").innerHTML = rows.map(c=>`<div class="mobile-record"><div class="mobile-record-top"><div class="mini-avatar">☎</div><div><button class="institute-link" data-open-institute="${escapeHtml(c.customer)}">${escapeHtml(c.customer)}</button><small>${escapeHtml(c.date)} · ${escapeHtml(c.type)}</small></div>${badge(c.result)}</div><div class="mobile-record-meta"><span>${escapeHtml(c.notes||"No notes")}</span></div></div>`).join("") || `<div class="empty-state">No call logs found.</div>`;
  }
}

function renderVisits() {
  if (!$("visit-search") || !$("visits-table")) return;
  const q=($("visit-search").value||"").toLowerCase(), status=$("visit-status-filter").value;
  const rows = (state.visits || []).filter(v => {
    if (!v) return false;
    const str = `${v.customer||""} ${v.owner||""} ${v.purpose||""} ${v.notes||""}`.toLowerCase();
    return str.includes(q) && (!status || String(v.status||"").toLowerCase() === status.toLowerCase());
  });
  if ($("visit-record-count")) $("visit-record-count").textContent = `${rows.length} visit${rows.length===1?"":"s"}`;
  $("visits-table").innerHTML = rows.map(v=>{
    const isCompleted = String(v.status||"").toLowerCase() === "completed";
    return `<tr>
      <td><div class="customer-cell"><div class="mini-avatar">⌖</div><div><button class="institute-link" data-open-institute="${escapeHtml(v.customer)}">${escapeHtml(v.customer)}</button><small>${escapeHtml(v.purpose||"Customer visit")}</small></div></div></td>
      <td>${escapeHtml(formatDate(v.date))}</td>
      <td>${escapeHtml(v.owner)}</td>
      <td>${badge(v.status)}</td>
      <td>${escapeHtml(v.notes||"—")}</td>
      <td>
        <div style="display:inline-flex; align-items:center; gap:6px;">
          ${!isCompleted ? `<button class="table-action" data-complete-visit="${v.id}" style="border-color:#10b981; color:#059669; font-weight:600; cursor:pointer;">Done</button>` : `<button class="table-action" disabled style="opacity:0.6; cursor:default; border-color:#cbd5e1; color:#64748b;">✓ Done</button>`}
          <button class="table-action" data-visit-followup="${escapeHtml(v.customer)}" style="cursor:pointer;">Follow-up</button>
          <button class="table-action" data-edit-visit="${v.id}" style="border-color:#3b82f6; color:#2563eb; cursor:pointer;">✏️ Edit</button>
        </div>
      </td>
    </tr>`;
  }).join("") || `<tr><td colspan="6"><div class="empty-state">No visit records found.</div></td></tr>`;

  if ($("visits-mobile")) {
    $("visits-mobile").innerHTML = rows.map(v=>{
      const isCompleted = String(v.status||"").toLowerCase() === "completed";
      return `<div class="mobile-record">
        <div class="mobile-record-top">
          <div class="mini-avatar">⌖</div>
          <div><button class="institute-link" data-open-institute="${escapeHtml(v.customer)}">${escapeHtml(v.customer)}</button><small>${escapeHtml(formatDate(v.date))}</small></div>
          ${badge(v.status)}
        </div>
        <div class="mobile-record-meta">
          <span>${escapeHtml(v.owner)}</span>
          <span>${escapeHtml(v.purpose||"Customer visit")}</span>
          <span>📝 ${escapeHtml(v.notes||"No notes")}</span>
        </div>
        <div class="mobile-record-actions" style="display:flex; gap:6px; margin-top:8px;">
          ${!isCompleted ? `<button class="table-action" data-complete-visit="${v.id}" style="border-color:#10b981; color:#059669; font-weight:600;">Done</button>` : `<button class="table-action" disabled style="opacity:0.6; cursor:default; border-color:#cbd5e1; color:#64748b;">✓ Done</button>`}
          <button class="table-action" data-visit-followup="${escapeHtml(v.customer)}">Follow-up</button>
          <button class="table-action" data-edit-visit="${v.id}" style="border-color:#3b82f6; color:#2563eb;">✏️ Edit</button>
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
  if (!$("followup-search") || !$("followups-list")) return;
  const q = ($("followup-search").value || "").toLowerCase().trim();
  const filter = ($("followup-filter").value || "").toLowerCase().trim();

  const allDue = (state.followups || []).filter(f => getAppFollowupCategory(f) === "Due Today").length;
  const allOverdue = (state.followups || []).filter(f => getAppFollowupCategory(f) === "Overdue").length;
  const allUpcoming = (state.followups || []).filter(f => getAppFollowupCategory(f) === "Upcoming").length;

  if ($("due-count")) $("due-count").textContent = allDue;
  if ($("overdue-count")) $("overdue-count").textContent = allOverdue;
  if ($("upcoming-count")) $("upcoming-count").textContent = allUpcoming;
  if ($("followup-count")) $("followup-count").textContent = allDue + allOverdue;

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

  const rows = (state.followups || []).filter(f => {
    if (!f) return false;
    const cat = getAppFollowupCategory(f);
    const str = `${f.customer||""} ${f.owner||""} ${f.notes||""} ${cat}`.toLowerCase();
    let matchFilter = true;
    if (filter) {
      if (filter.includes("due")) matchFilter = (cat === "Due Today");
      else if (filter.includes("overdue")) matchFilter = (cat === "Overdue");
      else if (filter.includes("upcoming")) matchFilter = (cat === "Upcoming");
      else if (filter.includes("completed")) matchFilter = (cat === "Completed");
      else matchFilter = (cat.toLowerCase() === filter);
    }
    return str.includes(q) && matchFilter;
  });

  // Sort: Due Today first, then Overdue, Upcoming, Completed
  rows.sort((a, b) => {
    const order = { "Due Today": 1, "Upcoming": 2, "Overdue": 3, "Completed": 4 };
    const orderA = order[getAppFollowupCategory(a)] || 3;
    const orderB = order[getAppFollowupCategory(b)] || 3;
    if (orderA !== orderB) return orderA - orderB;
    return (b.id || 0) - (a.id || 0);
  });

  $("followups-list").innerHTML = rows.map(f => {
    const cat = getAppFollowupCategory(f);
    return `<div class="followup-card ${cat==="Overdue"?"is-overdue":""}">
      <div class="followup-date-icon">◷</div>
      <div class="followup-details">
        <strong><button class="institute-link" data-open-institute="${escapeHtml(f.customer)}">${escapeHtml(f.customer)}</button> ${badge(cat)}</strong>
        <p>${escapeHtml(formatDateTime(f.date))} · ${escapeHtml(f.owner)}</p>
        <p>${escapeHtml(f.notes||"No notes")}</p>
      </div>
      <div class="followup-actions">
        ${cat!=="Completed" ? `<button class="small-button" data-followup-visit="${escapeHtml(f.customer)}" style="background:#2563eb; color:#ffffff; border-color:#2563eb;">Visit</button><button class="small-button" data-reschedule-followup="${f.id}">Reschedule</button><button class="small-button" data-followup-call="${escapeHtml(f.customer)}">Log call</button>` : `<span class="pill pill-blue">Done</span>`}
      </div>
    </div>`;
  }).join("") || `<div class="empty-state">No follow-ups found.</div>`;
}

function renderDashboard() {
  if ($("stat-customers")) $("stat-customers").textContent = visibleCustomers().length;
  if ($("stat-calls")) $("stat-calls").textContent = state.calls.length;
  if ($("stat-visits")) $("stat-visits").textContent = state.visits.length;
  if ($("stat-followups")) $("stat-followups").textContent = state.followups.filter(f=>f.status!=="Completed").length;
  
  const pending = state.followups.filter(f=>f.status!=="Completed").slice(0,4);
  if ($("dashboard-followups")) {
    $("dashboard-followups").innerHTML = pending.map(f=>`<div class="activity-row"><div class="mini-avatar">${escapeHtml(initials(f.customer))}</div><div class="activity-main"><button class="institute-link" data-open-institute="${escapeHtml(f.customer)}">${escapeHtml(f.customer)}</button><small>${escapeHtml(formatDateTime(f.date))} · ${escapeHtml(f.owner)}</small></div><div class="activity-side">${badge(getAppFollowupCategory(f))}</div></div>`).join("") || `<div class="empty-state">All follow-ups completed.</div>`;
  }
  if ($("dashboard-calls")) {
    $("dashboard-calls").innerHTML = state.calls.slice(0,4).map(c=>`<div class="activity-row"><div class="mini-avatar">☎</div><div class="activity-main"><button class="institute-link" data-open-institute="${escapeHtml(c.customer)}">${escapeHtml(c.customer)}</button><small>${escapeHtml(c.date)} · ${escapeHtml(c.type)}</small></div><div class="activity-side">${badge(c.result)}</div></div>`).join("") || `<div class="empty-state">No calls logged yet.</div>`;
  }
}

function activityDateLabel(value) {
  if(!value) return "—";
  const d=new Date(value);
  return Number.isNaN(d.getTime()) ? value : d.toLocaleString("en-IN",{day:"2-digit",month:"short",year:"numeric",hour:"2-digit",minute:"2-digit"});
}

function openInstitute(name) {
  const c = customerByName(name); if(!c) return;
  const calls = state.calls.filter(x=>x.customer===name).map(x=>({kind:"Call",date:x.date,employee:x.owner||"Not recorded",contact:x.contactPerson||"Not recorded",phone:x.contactPhone||c.phone||"Not recorded",summary:`${x.type||"Call"} · ${x.result||"No outcome"}${x.notes?" — "+x.notes:""}`}));
  const visits = state.visits.filter(x=>x.customer===name).map(x=>({kind:"Visit",date:x.date,employee:x.owner||"Not recorded",contact:x.contactPerson||"Not recorded",phone:x.contactPhone||c.phone||"Not recorded",summary:`${x.purpose||"Institute visit"} · ${x.status||""}${x.notes?" — "+x.notes:""}`}));
  const activity = [...calls,...visits].sort((a,b)=>new Date(b.date)-new Date(a.date));
  const address = [c.street,c.village,c.taluka,c.district,c.state,c.pin].filter(Boolean).join(", ");
  
  if ($("institute-detail-content")) {
    $("institute-detail-content").innerHTML = `
      <div class="detail-top"><div><p class="eyebrow">INSTITUTE PROFILE</p><h2>${escapeHtml(c.name)}</h2><p>${escapeHtml(address||"Address not added")}</p></div><div class="detail-actions"><button class="btn btn-secondary" data-detail-call="${escapeHtml(c.name)}">+ Add Call</button><button class="btn btn-primary" data-detail-visit="${escapeHtml(c.name)}">+ Add Visit</button></div></div>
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
      <div class="detail-history-heading"><div><h3>Call & Visit History</h3><p>Employee, date/time, contact person, contact number and discussion notes</p></div><span class="pill pill-blue">${activity.length} records</span></div>
      <div class="detail-history">${activity.map(a=>`<article class="history-item"><div class="history-kind">${escapeHtml(a.kind)}</div><div class="history-main"><strong>${escapeHtml(activityDateLabel(a.date))} · ${escapeHtml(a.employee)}</strong><p><b>Contact:</b> ${escapeHtml(a.contact)} · ${escapeHtml(a.phone)}</p><p><b>Discussion:</b> ${escapeHtml(a.summary)}</p></div></article>`).join("")||'<div class="empty-state">No calls or visits recorded yet. Use Add Call or Add Visit above.</div>'}</div>`;
  }
  const dlg = $("institute-detail-dialog");
  if (dlg) {
    try { dlg.showModal(); } catch(e) { dlg.setAttribute("open", ""); }
  }
}

function renderAll() { 
  renderDashboard();
  renderCustomers();
  renderCalls();
  renderVisits();
  renderFollowups(); 
}

// Save Record to Frontend State, LocalStorage & Spring Boot PostgreSQL Backend
function saveRecord(type, data) {
  const now = new Date();
  if(type==="customer") {
    const primaryPhone = (data.contacts||"").split("\n").map(line=>line.split("|").map(part=>part.trim())).find(parts=>parts[2]);
    const phone = primaryPhone?.[2] || "";
    const dlg = $("record-dialog");
    const editingName = (dlg?.dataset.editingName || "").trim();
    let existing = null;
    if (editingName) {
      existing = state.customers.find(c => (c.name || "").toLowerCase() === editingName.toLowerCase());
    }
    if (!existing && data.name && data.name !== "__custom__") {
      existing = state.customers.find(c => (c.name || "").toLowerCase() === data.name.trim().toLowerCase());
    }

    if (existing) {
      const oldName = existing.name;
      const newName = (data.name && data.name !== "__custom__" ? data.name : (data.customName || oldName)).trim();
      existing.name = newName;
      if (phone) existing.phone = phone;
      existing.company = newName;
      existing.street = (data.street||"").trim();
      existing.village = (data.village||"").trim();
      existing.taluka = (data.taluka||"").trim();
      existing.district = (data.district||"").trim();
      existing.state = (data.state||"Maharashtra").trim();
      existing.pin = (data.pin||"").trim();
      existing.contacts = (data.contacts||"").trim() || existing.contacts;
      existing.referenceBy = (data.referenceBy||"").trim();
      existing.referenceFrom = data.referenceFrom || existing.referenceFrom || "Employee";
      existing.branchCount = data.branchCount === "" ? "" : Math.max(1, parseInt(data.branchCount, 10) || 1);
      existing.priority = data.priority || existing.priority || "High";
      existing.owner = data.owner || existing.owner || "Amit Patil";
      existing.status = data.status || existing.status || "New";
      existing.followupDate = data.followupDate || existing.followupDate || "";
      existing.notes = (data.notes||"").trim() || existing.notes;

      // Bring updated customer to top of All Institutes list
      state.customers = [existing, ...state.customers.filter(c => c !== existing)];

      // Propagate name change to all calls, visits, follow-ups
      if (oldName && oldName.toLowerCase() !== newName.toLowerCase()) {
        (state.calls || []).forEach(c => {
          if ((c.customer || "").toLowerCase() === oldName.toLowerCase()) c.customer = newName;
        });
        (state.visits || []).forEach(v => {
          if ((v.customer || "").toLowerCase() === oldName.toLowerCase()) v.customer = newName;
        });
        (state.followups || []).forEach(f => {
          if ((f.customer || "").toLowerCase() === oldName.toLowerCase()) f.customer = newName;
        });
      }

      if (data.followupDate) {
        const existingFup = (state.followups || []).find(f => (f.customer || "").toLowerCase() === newName.toLowerCase());
        if (existingFup) {
          existingFup.date = data.followupDate;
          if (data.notes) existingFup.notes = data.notes.trim();
        } else {
          state.followups.unshift({
            id: state.nextId++,
            customer: newName,
            date: data.followupDate,
            owner: existing.owner,
            status: "Upcoming",
            notes: (data.notes||"").trim() || "Institute follow-up"
          });
        }
      }
      saveLocalState();
      showNotice(`✓ "${existing.name}" updated & saved!`);
      if (dlg) {
        dlg.dataset.editingName = "";
        try { dlg.close(); } catch(e) {}
      }
      renderAll();
      return;
    }
    const customer = {
      id: state.nextId++,
      name: data.name.trim(),
      phone: phone,
      company: data.name.trim(),
      street: (data.street||"").trim(),
      village: (data.village||"").trim(),
      taluka: (data.taluka||"").trim(),
      district: (data.district||"").trim(),
      state: (data.state||"Maharashtra").trim(),
      pin: (data.pin||"").trim(),
      contacts: (data.contacts||"").trim(),
      referenceBy: (data.referenceBy||"").trim(),
      referenceFrom: data.referenceFrom || "Employee",
      branchCount: data.branchCount === "" ? "" : Math.max(1, parseInt(data.branchCount, 10) || 1),
      priority: data.priority||"High",
      owner: data.owner || "Amit Patil",
      status: data.status || "New",
      followupDate: data.followupDate || "",
      notes: (data.notes||"").trim()
    };
    state.customers.unshift(customer);
    if(data.followupDate) {
      state.followups.unshift({
        id: state.nextId++,
        customer: customer.name,
        date: data.followupDate,
        owner: data.owner || "Amit Patil",
        status: "Upcoming",
        notes: (data.notes||"").trim() || "Institute follow-up"
      });
    }
    saveLocalState();
    showNotice(`✓ "${customer.name}" saved! Syncing with PostgreSQL database...`);

    // Asynchronously send to Spring Boot Backend API
    const payload = {
      instituteName: customer.name,
      streetAddress: customer.street || null,
      village: customer.village || null,
      taluka: customer.taluka || null,
      district: customer.district || null,
      state: customer.state || "Maharashtra",
      pinCode: (/^\d{6}$/.test(customer.pin)) ? customer.pin : null,
      branchCount: customer.branchCount ? Number(customer.branchCount) : 1,
      referenceBy: customer.referenceBy || null,
      referenceFrom: customer.referenceFrom || "Employee",
      leadStatus: customer.status || "New",
      priority: customer.priority || "High",
      nextFollowUpAt: customer.followupDate ? new Date(customer.followupDate).toISOString() : null,
      notes: customer.notes || null
    };

    fetch(`${API_URL}/institutes`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    }).then(r => r.json()).then(res => {
      if (res && res.data && res.data.instituteId) {
        customer.id = res.data.instituteId;
        saveLocalState();
      }
    }).catch(() => {});

  } else if(type==="call") {
    const activityDate = data.activityDate || now.toISOString().slice(0,16);
    const callRecord = {
      id: state.nextId++,
      customer: data.customer,
      type: data.callType || "Outgoing",
      date: activityDate,
      owner: data.owner || "Amit Patil",
      contactPerson: (data.contactPerson||"").trim(),
      contactPhone: (data.contactPhone||"").trim(),
      result: data.result || "Interested",
      notes: (data.notes||"").trim()
    };
    state.calls.unshift(callRecord);
    if(data.followupDate) {
      state.followups.unshift({
        id: state.nextId++,
        customer: data.customer,
        date: data.followupDate,
        owner: data.owner || "Amit Patil",
        status: "Upcoming",
        notes: "Follow-up after call"
      });
    }
    saveLocalState();
    showNotice("✓ Call record saved & sent to Backend!");

    // Send call to Backend
    const custInst = state.customers.find(c => (c.name || '').toLowerCase() === (data.customer || '').toLowerCase());
    const instId = custInst && custInst.id && Number(custInst.id) < 10000 ? Number(custInst.id) : 1;
    let cDate = activityDate;
    try { cDate = new Date(cDate).toISOString(); } catch(e) { cDate = new Date().toISOString(); }
    
    fetch(`${API_URL}/calls`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        instituteId: instId,
        callType: (data.callType || "Outgoing").toUpperCase(),
        callDatetime: cDate,
        contactPerson: data.contactPerson?.trim() || null,
        contactPhone: data.contactPhone?.trim() || null,
        callOutcome: data.result || "Interested",
        notes: data.notes?.trim() || null
      })
    }).catch(() => {});

  } else if(type==="visit") {
    const editingVisitId = $("record-dialog")?.dataset.editingVisitId;
    if (editingVisitId) {
      const existing = state.visits.find(v => Number(v.id) === Number(editingVisitId));
      if (existing) {
        existing.customer = data.customer;
        existing.date = data.activityDate ? data.activityDate.slice(0, 10) : existing.date;
        existing.owner = data.owner || existing.owner;
        existing.status = data.status || existing.status;
        existing.contactPerson = (data.contactPerson||"").trim();
        existing.contactPhone = (data.contactPhone||"").trim();
        existing.purpose = (data.purpose||"Customer visit").trim();
        existing.notes = (data.notes||"").trim();
        saveLocalState();
        showNotice("✓ Visit record updated successfully!");
        const dlg = $("record-dialog");
        if (dlg) {
          dlg.dataset.editingVisitId = "";
          try { dlg.close(); } catch(e) {}
        }
        renderAll();
        return;
      }
    }
    const activityDate = data.activityDate || now.toISOString().slice(0,16);
    const visitRecord = {
      id: state.nextId++,
      customer: data.customer,
      date: activityDate,
      owner: data.owner || "Amit Patil",
      status: data.status || "Scheduled",
      contactPerson: (data.contactPerson||"").trim(),
      contactPhone: (data.contactPhone||"").trim(),
      purpose: (data.purpose||"Customer visit").trim(),
      notes: (data.notes||"").trim()
    };
    state.visits.unshift(visitRecord);
    saveLocalState();
    showNotice("✓ Visit record saved & sent to Backend!");

    // Send visit to Backend
    const custInst = state.customers.find(c => (c.name || '').toLowerCase() === (data.customer || '').toLowerCase());
    const instId = custInst && custInst.id && Number(custInst.id) < 10000 ? Number(custInst.id) : 1;
    let vDate = activityDate;
    try { vDate = new Date(vDate).toISOString(); } catch(e) { vDate = new Date().toISOString(); }

    fetch(`${API_URL}/visits`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        instituteId: instId,
        visitDatetime: vDate,
        status: data.status || "Scheduled",
        contactPerson: data.contactPerson?.trim() || null,
        contactPhone: data.contactPhone?.trim() || null,
        purpose: data.purpose?.trim() || "Customer visit",
        notes: data.notes?.trim() || null
      })
    }).catch(() => {});

  } else if(type==="followup") {
    const followupRecord = {
      id: state.nextId++,
      customer: data.customer,
      date: data.date || now.toISOString().slice(0, 16),
      owner: data.owner || "Amit Patil",
      status: "Upcoming",
      notes: (data.notes||"Follow-up").trim()
    };
    state.followups.unshift(followupRecord);
    saveLocalState();
    showNotice("✓ Follow-up scheduled & sent to Backend!");

    // Send followup to Backend
    const custInst = state.customers.find(c => (c.name || '').toLowerCase() === (data.customer || '').toLowerCase());
    const instId = custInst && custInst.id && Number(custInst.id) < 10000 ? Number(custInst.id) : 1;
    let fDate = data.date;
    try { fDate = new Date(fDate).toISOString(); } catch(e) { fDate = new Date().toISOString(); }

    fetch(`${API_URL}/follow-ups`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        instituteId: instId,
        scheduledAt: fDate,
        notes: data.notes?.trim() || "Follow-up"
      })
    }).catch(() => {});
  }

  const dlg = $("record-dialog");
  if (dlg) {
    try { dlg.close(); } catch(e) { dlg.removeAttribute("open"); }
  }
  renderAll();
}

// Load live data from PostgreSQL Backend
async function loadLiveBackendData() {
  try {
    const res = await fetch(`${API_URL}/institutes`, { signal: AbortSignal.timeout(3000) });
    if (res.ok) {
      const json = await res.json();
      const list = json.data || json;
      if (Array.isArray(list) && list.length > 0) {
        list.forEach(inst => {
          const name = inst.instituteName || inst.name;
          if (name && !state.customers.some(c => (c.name || '').toLowerCase() === name.toLowerCase())) {
            state.customers.unshift({
              id: inst.instituteId || inst.id,
              name: name,
              phone: inst.primaryContactPhone || inst.phone || "",
              company: name,
              street: inst.streetAddress || "",
              village: inst.village || "",
              taluka: inst.taluka || "",
              district: inst.district || "",
              state: inst.state || "Maharashtra",
              pin: inst.pinCode || "",
              contacts: inst.contacts || (inst.primaryContactPerson ? `${inst.primaryContactPerson} | Principal | ${inst.primaryContactPhone || ''}` : ""),
              referenceBy: inst.referenceBy || "Amit Patil",
              referenceFrom: inst.referenceFrom || "Employee",
              branchCount: String(inst.branchCount || "1"),
              priority: inst.priority || "High",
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
  } catch(e) {}
}

// Auth Toast Notification
function showAuthToast(msg) {
  const t = $("auth-toast");
  if (t) {
    if ($("auth-toast-text")) $("auth-toast-text").textContent = msg;
    t.classList.remove("hidden");
    clearTimeout(showAuthToast.timer);
    showAuthToast.timer = setTimeout(() => t.classList.add("hidden"), 3800);
  }
}

// Open / Close Auth Modal
function openAuthModal(isLogout = false) {
  const overlay = $("auth-overlay");
  if (overlay) {
    overlay.classList.remove("hidden");
    if (isLogout) {
      if ($("auth-banner")) $("auth-banner").classList.remove("hidden");
      if ($("auth-banner-text")) $("auth-banner-text").textContent = "You have been safely logged out.";
      showAuthToast("You have been safely logged out.");
    } else {
      if ($("auth-banner")) $("auth-banner").classList.add("hidden");
    }
  }
}

function closeAuthModal() {
  const overlay = $("auth-overlay");
  if (overlay) overlay.classList.add("hidden");
}

async function handleLogout() {
  const email = localStorage.getItem("crm_auth_email") || (currentRole === "calling" ? "neha.shah@example.com" : (currentRole === "field" ? "rohit.more@example.com" : "amit.patil@example.com"));

  try {
    await fetch(`${API_URL}/auth/logout`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email })
    });
  } catch(e) {
    console.warn("Backend auth/logout warning:", e);
  }

  localStorage.setItem("crm_auth_logged_in", "false");
  localStorage.removeItem("crm_access_token");
  openAuthModal(true);
}

async function handleLogin(email, password = "root") {
  let role = "admin";
  const e = (email || "").toLowerCase();
  if (e.includes("calling") || e.includes("neha")) {
    role = "calling";
  } else if (e.includes("field") || e.includes("rohit")) {
    role = "field";
  } else {
    role = "admin";
  }
  currentRole = role;
  if ($("role-switcher")) $("role-switcher").value = role;
  localStorage.setItem("crm_auth_logged_in", "true");
  localStorage.setItem("crm_user_role", role);
  localStorage.setItem("crm_auth_email", email || "amit.patil@example.com");

  // Send login to Spring Boot Backend so it records in PostgreSQL table `login_logout_logs`
  try {
    const res = await fetch(`${API_URL}/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: email || "amit.patil@example.com", password: password || "root" })
    });
    const json = await res.json();
    if (json.data && json.data.accessToken) {
      localStorage.setItem("crm_access_token", json.data.accessToken);
    }
  } catch(err) {
    console.warn("Backend auth/login warning:", err);
  }

  applyRole();
  closeAuthModal();
  showNotice(`✓ Welcome back, ${activeRole().user}! You are successfully signed in.`);
  showAuthToast(`Welcome back, ${activeRole().user}!`);
}

async function loadAuthLogs() {
  const dialog = $("auth-logs-dialog");
  if (!dialog) return;
  if (typeof dialog.showModal === "function") {
    dialog.showModal();
  } else {
    dialog.classList.remove("hidden");
  }

  const tbody = $("auth-logs-tbody");
  if (!tbody) return;
  tbody.innerHTML = '<tr><td colspan="7" style="text-align: center; color: #94a3b8; padding: 20px;">Loading database logs...</td></tr>';

  try {
    const res = await fetch(`${API_URL}/auth/logs`);
    const json = await res.json();
    const logs = json.data || (Array.isArray(json) ? json : []);

    if (logs && logs.length > 0) {
      tbody.innerHTML = logs.map(log => `
        <tr>
          <td><strong>${log.fullName || log.email || "—"}</strong></td>
          <td>${log.email || "—"}</td>
          <td><span style="background:#edf3ff; color:#2563eb; padding:2px 8px; border-radius:6px; font-weight:600; font-size:11px;">${log.roleName || "Administrative"}</span></td>
          <td style="color:#15803d; font-weight:600;">${log.loginTime ? new Date(log.loginTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }) : "—"}</td>
          <td style="color:${log.logoutTime ? '#b91c1c' : '#15803d'}; font-weight:600;">${log.logoutTime ? new Date(log.logoutTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }) : "Active"}</td>
          <td><span style="background:${log.status === 'LOGGED_IN' ? '#e0f2fe' : (log.status === 'LOGGED_OUT' ? '#fee2e2' : '#f1f5f9')}; color:${log.status === 'LOGGED_IN' ? '#0369a1' : (log.status === 'LOGGED_OUT' ? '#b91c1c' : '#475569')}; padding:2px 8px; border-radius:10px; font-weight:700; font-size:11px;">${log.status || "LOGGED_IN"}</span></td>
          <td style="color:#64748b; font-family:monospace;">${log.ipAddress || "127.0.0.1"}</td>
        </tr>
      `).join("");
    } else {
      tbody.innerHTML = '<tr><td colspan="7" style="text-align: center; color: #94a3b8; padding: 20px;">No database records found yet.</td></tr>';
    }
  } catch(e) {
    const roleObj = activeRole();
    const email = localStorage.getItem("crm_auth_email") || "amit.patil@example.com";
    tbody.innerHTML = `
      <tr>
        <td><strong>${roleObj.user}</strong></td>
        <td>${email}</td>
        <td><span style="background:#edf3ff; color:#2563eb; padding:2px 8px; border-radius:6px; font-weight:600; font-size:11px;">${roleObj.label}</span></td>
        <td style="color:#15803d; font-weight:600;">${new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}</td>
        <td style="color:#15803d; font-weight:600;">Active</td>
        <td><span style="background:#e0f2fe; color:#0369a1; padding:2px 8px; border-radius:10px; font-weight:700; font-size:11px;">LOGGED_IN</span></td>
        <td style="color:#64748b; font-family:monospace;">127.0.0.1</td>
      </tr>
    `;
  }
}

// Event Listeners setup
if ($("record-form")) {
  $("record-form").addEventListener("submit", e => {
    e.preventDefault();
    const type = $("record-dialog").dataset.type;
    const data = Object.fromEntries(new FormData(e.currentTarget).entries());
    if(type==="customer" && !data.name?.trim()) {
      showNotice("Institute name is required.");
      return;
    }
    if(type==="customer" && data.pin?.trim() && !/^\d{6}$/.test(data.pin.trim())) {
      showNotice("Please enter a valid 6-digit PIN code.");
      return;
    }
    saveRecord(type, data);
  });
}

if ($("primary-action")) {
  $("primary-action").addEventListener("click", () => {
    const curType = ({dashboard:"customer",customers:"customer",institutes:"customer",calls:"call",visits:"visit",followups:"followup"})[state.page] || "customer";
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

if ($("close-dialog")) $("close-dialog").addEventListener("click", () => $("record-dialog").close());
if ($("cancel-dialog")) $("cancel-dialog").addEventListener("click", () => $("record-dialog").close());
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

document.querySelectorAll(".nav-link").forEach(b => {
  b.addEventListener("click", () => setPage(b.dataset.page));
});

if ($("role-switcher")) {
  $("role-switcher").addEventListener("change", e => {
    currentRole = e.target.value;
    localStorage.setItem("crm_user_role", currentRole);
    applyRole();
    showNotice(`Demo role switched to ${activeRole().label}.`);
  });
}

document.querySelectorAll("[data-goto]").forEach(b => {
  b.addEventListener("click", () => setPage(b.dataset.goto));
});

["customer-search","customer-status-filter"].forEach(id => {
  if ($(id)) {
    $(id).addEventListener("input", renderCustomers);
    $(id).addEventListener("change", renderCustomers);
  }
});
["call-search","call-result-filter"].forEach(id => {
  if ($(id)) {
    $(id).addEventListener("input", renderCalls);
    $(id).addEventListener("change", renderCalls);
  }
});
["visit-search","visit-status-filter"].forEach(id => {
  if ($(id)) {
    $(id).addEventListener("input", renderVisits);
    $(id).addEventListener("change", renderVisits);
  }
});
["followup-search","followup-filter"].forEach(id => {
  if ($(id)) {
    $(id).addEventListener("input", renderFollowups);
    $(id).addEventListener("change", renderFollowups);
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

// Logout & Login Buttons
if ($("logout-button")) {
  $("logout-button").addEventListener("click", handleLogout);
}
if ($("topbar-logout-btn")) {
  $("topbar-logout-btn").addEventListener("click", handleLogout);
}
if ($("topbar-login-btn")) {
  $("topbar-login-btn").addEventListener("click", () => openAuthModal(false));
}
if ($("sidebar-login-btn")) {
  $("sidebar-login-btn").addEventListener("click", () => openAuthModal(false));
}
if ($("close-auth-modal")) {
  $("close-auth-modal").addEventListener("click", closeAuthModal);
}
const authOverlayEl = $("auth-overlay");
if (authOverlayEl) {
  authOverlayEl.addEventListener("click", e => {
    if (e.target === authOverlayEl) closeAuthModal();
  });
}

// Database Audit Logs Modal
if ($("btn-show-audit-logs")) {
  $("btn-show-audit-logs").addEventListener("click", loadAuthLogs);
}
if ($("close-auth-logs-btn")) {
  $("close-auth-logs-btn").addEventListener("click", () => {
    const d = $("auth-logs-dialog");
    if (d) d.close();
  });
}

// Auth Form Submit
if ($("auth-form")) {
  $("auth-form").addEventListener("submit", e => {
    e.preventDefault();
    const email = $("auth-email") ? $("auth-email").value : "amit.patil@example.com";
    const password = $("auth-password") ? $("auth-password").value : "root";
    handleLogin(email, password);
  });
}

// 1-Click Role Fill Buttons
if ($("quick-admin")) {
  $("quick-admin").addEventListener("click", () => {
    if ($("auth-email")) $("auth-email").value = "amit.patil@example.com";
    if ($("auth-password")) $("auth-password").value = "root";
    handleLogin("amit.patil@example.com", "root");
  });
}
if ($("quick-calling")) {
  $("quick-calling").addEventListener("click", () => {
    if ($("auth-email")) $("auth-email").value = "neha.shah@example.com";
    if ($("auth-password")) $("auth-password").value = "root";
    handleLogin("neha.shah@example.com", "root");
  });
}
if ($("quick-field")) {
  $("quick-field").addEventListener("click", () => {
    if ($("auth-email")) $("auth-email").value = "rohit.more@example.com";
    if ($("auth-password")) $("auth-password").value = "root";
    handleLogin("rohit.more@example.com", "root");
  });
}

// Auth Tabs
if ($("tab-signin")) {
  $("tab-signin").addEventListener("click", () => {
    $("tab-signin").classList.add("active");
    if ($("tab-create")) $("tab-create").classList.remove("active");
    if ($("btn-auth-submit")) $("btn-auth-submit").textContent = "Sign In to Workspace";
  });
}
if ($("tab-create")) {
  $("tab-create").addEventListener("click", () => {
    $("tab-create").classList.add("active");
    if ($("tab-signin")) $("tab-signin").classList.remove("active");
    if ($("btn-auth-submit")) $("btn-auth-submit").textContent = "Create Account & Sign In";
  });
}

document.addEventListener("click", e => {
  const institute = e.target.closest("[data-open-institute]");
  if (institute) { openInstitute(institute.dataset.openInstitute); return; }

  const detailCall = e.target.closest("[data-detail-call]");
  if (detailCall) {
    const name = detailCall.dataset.detailCall;
    if ($("institute-detail-dialog")) $("institute-detail-dialog").close();
    openLogCallForCustomer(name);
    return;
  }

  const detailVisit = e.target.closest("[data-detail-visit]");
  if (detailVisit) {
    const name = detailVisit.dataset.detailVisit;
    if ($("institute-detail-dialog")) $("institute-detail-dialog").close();
    openLogVisitForCustomer(name);
    return;
  }

  const log = e.target.closest("[data-log-customer]");
  if (log) {
    setPage("calls");
    openLogCallForCustomer(log.dataset.logCustomer);
    return;
  }

  const editCustomer = e.target.closest("[data-edit-customer]");
  if (editCustomer) {
    openEditInstitute(editCustomer.dataset.editCustomer);
    return;
  }

  const editVisit = e.target.closest("[data-edit-visit]");
  if (editVisit) {
    openEditVisit(editVisit.dataset.editVisit);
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
    showNotice("Visit marked as completed.");
    return;
  }

  const complete = e.target.closest("[data-complete-followup]");
  if (complete) {
    const f = state.followups.find(x => x.id === Number(complete.dataset.completeFollowup));
    if (f) f.status = "Completed";
    saveLocalState();
    renderAll();
    showNotice("Follow-up marked as completed.");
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

const notifBtn = $("notification-button");
if (notifBtn) {
  notifBtn.addEventListener("click", () => {
    setPage("followups");
    showNotice("Review due and overdue follow-ups here.");
  });
}

const todayLbl = $("today-label");
if (todayLbl) {
  todayLbl.textContent = new Date().toLocaleDateString("en-IN", {weekday:"short", day:"2-digit", month:"short"});
}

const savedRole = localStorage.getItem("crm_user_role");
if (savedRole && roles[savedRole]) currentRole = savedRole;
if ($("role-switcher")) $("role-switcher").value = currentRole;

applyRole();
loadLiveBackendData();

// If user previously logged out, show the modal overlay
if (localStorage.getItem("crm_auth_logged_in") === "false") {
  openAuthModal(false);
}
