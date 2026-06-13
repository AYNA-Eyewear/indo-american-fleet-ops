const $ = (id) => document.getElementById(id);
const setText = (id, value) => { const el = $(id); if (el) el.textContent = value; };
const setCssVar = (id, name, value) => { const el = $(id); if (el) el.style.setProperty(name, value); };

const company = {
  name: "Indo American LLC",
  owner: "Abdul Mohammed Bari Khan",
  phone: "+1 630 915 1775",
  registeredAddress: "5412 Main St, Morton Grove",
  insuranceModel: "Driver-provided insurance proof tracked by the company"
};

let vehicles = JSON.parse(localStorage.getItem("indoAmericanFleetVehicles") || "[]");
let currentVehicleId = null;

function openModal() {
  const modal = $("vehicleDialog");
  if (modal) modal.hidden = false;
  document.body.style.overflow = "hidden";
}

function closeModal() {
  const modal = $("vehicleDialog");
  if (modal) modal.hidden = true;
  document.body.style.overflow = "";
}

const canvas = $("ambientCanvas");
const ctx = canvas.getContext("2d");
let particles = [];

function resizeCanvas() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = innerWidth * dpr;
  canvas.height = innerHeight * dpr;
  canvas.style.width = `${innerWidth}px`;
  canvas.style.height = `${innerHeight}px`;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

  particles = Array.from({ length: Math.min(80, Math.max(36, Math.floor(innerWidth / 18))) }, () => ({
    x: Math.random() * innerWidth,
    y: Math.random() * innerHeight,
    r: Math.random() * 2.3 + 0.7,
    vx: Math.random() * 0.36 + 0.06,
    vy: Math.random() * 0.22 + 0.03,
    hue: [190, 260, 42, 148][Math.floor(Math.random() * 4)],
    alpha: Math.random() * .32 + .10
  }));
}

function animateCanvas() {
  ctx.clearRect(0, 0, innerWidth, innerHeight);
  for (const p of particles) {
    p.x += p.vx;
    p.y += p.vy + Math.sin(p.x * .012) * .08;
    if (p.x > innerWidth + 30) p.x = -30;
    if (p.y > innerHeight + 30) p.y = -30;

    ctx.beginPath();
    ctx.fillStyle = `hsla(${p.hue}, 95%, 75%, ${p.alpha})`;
    ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
    ctx.fill();
  }
  requestAnimationFrame(animateCanvas);
}

function money(n) {
  return `$${Number(n || 0).toLocaleString(undefined, { maximumFractionDigits: 0 })}`;
}

function today() {
  return new Date(new Date().toDateString());
}

function isPast(date) {
  if (!date) return false;
  return new Date(date + "T00:00:00") < today();
}

function save() {
  localStorage.setItem("indoAmericanFleetVehicles", JSON.stringify(vehicles));
  renderAll();
}

function getHealth() {
  if (!vehicles.length) return 0;
  let points = 0;
  vehicles.forEach(v => {
    if (v.paymentStatus === "Paid" && Number(v.amountDue || 0) === 0) points += 25;
    if (v.insuranceStatus === "Verified" && !isPast(v.insuranceExpiry)) points += 25;
    if (v.maintenanceStatus === "Good") points += 25;
    if (!["Overdue", "Maintenance"].includes(v.status)) points += 25;
  });
  return Math.round(points / vehicles.length);
}

function renderMetrics() {
  const rented = vehicles.filter(v => ["Rented", "Overdue"].includes(v.status)).length;
  const due = vehicles.reduce((s, v) => s + Number(v.amountDue || 0), 0);
  const paid = vehicles.reduce((s, v) => s + Number(v.amountPaid || 0), 0);
  const weekly = vehicles.reduce((s, v) => s + Number(v.weeklyRent || 0), 0);
  const service = vehicles.reduce((s, v) => s + Number(v.maintenanceCost || 0), 0);
  const health = getHealth();

  setText("fleetHealth", `${health}%`);
  setText("fleetHealthLabel", health >= 80 ? "Strong operations" : health >= 55 ? "Needs follow-up" : vehicles.length ? "High attention needed" : "No vehicles loaded");
  setCssVar("healthRing", "--score", `${health}%`);
  setText("totalCars", vehicles.length);
  setText("onRent", rented);
  setText("totalDue", money(due));
  setText("weeklyPotential", money(weekly));
  setText("pendingDue", money(due));
  setText("paidBalance", money(paid));
  setText("serviceCost", money(service));
  setText("todayChip", new Date().toLocaleDateString(undefined, { month: "short", day: "numeric" }));
}

function issueLevel(v) {
  if (v.status === "Overdue" || v.paymentStatus === "Overdue" || v.insuranceStatus === "Expired") return "red";
  if (v.status === "Maintenance" || v.maintenanceStatus !== "Good" || v.insuranceStatus !== "Verified" || Number(v.amountDue || 0) > 0) return "gold";
  return "green";
}

function renderPriority() {
  const issues = vehicles
    .filter(v => issueLevel(v) !== "green")
    .sort((a, b) => Number(b.amountDue || 0) - Number(a.amountDue || 0))
    .slice(0, 6);

  $("priorityList").innerHTML = issues.length ? issues.map(v => `
    <article class="priority-item">
      <span class="priority-dot ${issueLevel(v)}"></span>
      <div>
        <strong>${v.vehicleName}</strong>
        <p>${v.driverName || "No driver"} · ${v.paymentStatus} · Insurance: ${v.insuranceStatus} · Service: ${v.maintenanceStatus}</p>
      </div>
      <strong>${money(v.amountDue)}</strong>
    </article>
  `).join("") : `<div class="empty-card">No urgent issues. Load demo data or add vehicles to start tracking.</div>`;
}

function filteredVehicles() {
  const query = $("searchInput")?.value?.trim().toLowerCase() || "";
  const filter = $("statusFilter")?.value || "all";
  return vehicles.filter(v => {
    const text = `${v.vehicleName} ${v.plateNumber} ${v.vinNumber} ${v.driverName} ${v.driverPhone} ${v.status} ${v.paymentStatus} ${v.insuranceStatus}`.toLowerCase();
    const matchQuery = !query || text.includes(query);
    const matchStatus = filter === "all" || v.status === filter;
    return matchQuery && matchStatus;
  });
}

function vehicleCard(v) {
  return `
    <article class="wallet-card">
      <div class="card-top">
        <div>
          <h3 class="vehicle-name">${v.vehicleName || "Unnamed Vehicle"}</h3>
          <p class="plate">${v.plateNumber || "No plate"} · ${v.vinNumber || "No unit ID"}</p>
        </div>
        <span class="status-pill status-${v.status}">${v.status}</span>
      </div>

      <div class="card-grid">
        <div><span>Driver</span><strong>${v.driverName || "Unassigned"}</strong></div>
        <div><span>Phone</span><strong>${v.driverPhone || "—"}</strong></div>
        <div><span>Weekly Rent</span><strong>${money(v.weeklyRent)}</strong></div>
        <div><span>Amount Due</span><strong>${money(v.amountDue)}</strong></div>
        <div><span>Payment</span><strong>${v.paymentStatus}</strong></div>
        <div><span>Insurance</span><strong>${v.insuranceStatus}</strong></div>
        <div><span>Next Pay</span><strong>${v.nextPaymentDate || "—"}</strong></div>
        <div><span>Service</span><strong>${v.maintenanceStatus}</strong></div>
      </div>

      <div class="card-actions">
        <button class="primary-action" onclick="editVehicle('${v.id}')">Edit</button>
        <button class="soft-action" onclick="markPaid('${v.id}')">Mark Paid</button>
        <button class="soft-action" onclick="markService('${v.id}')">Service</button>
      </div>
    </article>
  `;
}

function renderVehicleLists() {
  const list = filteredVehicles();
  $("vehicleCards").innerHTML = list.length ? list.map(vehicleCard).join("") : `<div class="empty-card">No matching vehicles found.</div>`;
  $("recentCards").innerHTML = vehicles.slice(0, 3).map(vehicleCard).join("") || `<div class="empty-card">No vehicles yet. Add a car or load demo data.</div>`;
}

function renderPaymentTimeline() {
  const rows = [...vehicles].sort((a, b) => Number(b.amountDue || 0) - Number(a.amountDue || 0));
  $("paymentTimeline").innerHTML = rows.length ? rows.map(v => `
    <article class="timeline-item">
      <span class="timeline-icon">${v.paymentStatus === "Paid" ? "✓" : "$"}</span>
      <div>
        <strong>${v.vehicleName}</strong>
        <p>${v.driverName || "No driver"} · ${v.paymentStatus} · Next: ${v.nextPaymentDate || "not set"}</p>
      </div>
      <strong>${money(v.amountDue)}</strong>
    </article>
  `).join("") : `<div class="empty-card">No payment records yet.</div>`;
}

function renderMaintenanceTimeline() {
  const rows = [...vehicles].sort((a, b) => Number(b.maintenanceCost || 0) - Number(a.maintenanceCost || 0));
  $("maintenanceTimeline").innerHTML = rows.length ? rows.map(v => `
    <article class="timeline-item">
      <span class="timeline-icon">${v.maintenanceStatus === "Good" ? "✓" : "⚙"}</span>
      <div>
        <strong>${v.vehicleName}</strong>
        <p>${v.plateNumber || "No plate"} · ${v.maintenanceStatus} · ${v.notes || "No notes"}</p>
      </div>
      <strong>${money(v.maintenanceCost)}</strong>
    </article>
  `).join("") : `<div class="empty-card">No maintenance records yet.</div>`;
}


function renderAll() {
  renderMetrics();
  renderPriority();
  renderVehicleLists();
  renderPaymentTimeline();
  renderMaintenanceTimeline();
}

function switchScreen(screen) {
  document.querySelectorAll(".screen").forEach(s => s.classList.remove("active"));
  document.querySelectorAll(".tab").forEach(t => t.classList.toggle("active", t.dataset.tab === screen));
  $(screen).classList.add("active");
  scrollTo({ top: 0, behavior: "smooth" });
}

function setModalStatus(status) {
  $("vehicleStatus").value = status;
  document.querySelectorAll("#modalStatusSegment button").forEach(btn => btn.classList.toggle("active", btn.dataset.status === status));
}

function openVehicleModal(vehicle = null) {
  currentVehicleId = vehicle?.id || null;
  $("modalTitle").textContent = vehicle ? "Edit Vehicle" : "Add Vehicle";
  $("deleteVehicle").style.display = vehicle ? "inline-flex" : "none";

  const d = vehicle || {
    id: "",
    vehicleName: "",
    plateNumber: "",
    vinNumber: "",
    mileage: "",
    status: "Available",
    driverName: "",
    driverPhone: "",
    weeklyRent: "",
    depositHeld: "",
    amountDue: "",
    amountPaid: "",
    paymentStatus: "Paid",
    nextPaymentDate: "",
    insuranceStatus: "Pending Proof",
    insuranceExpiry: "",
    maintenanceStatus: "Good",
    maintenanceCost: "",
    notes: ""
  };

  $("vehicleId").value = d.id || "";
  $("vehicleName").value = d.vehicleName || "";
  $("plateNumber").value = d.plateNumber || "";
  $("vinNumber").value = d.vinNumber || "";
  $("mileage").value = d.mileage || "";
  setModalStatus(d.status || "Available");
  $("driverName").value = d.driverName || "";
  $("driverPhone").value = d.driverPhone || "";
  $("weeklyRent").value = d.weeklyRent || "";
  $("depositHeld").value = d.depositHeld || "";
  $("amountDue").value = d.amountDue || "";
  $("amountPaid").value = d.amountPaid || "";
  $("paymentStatus").value = d.paymentStatus || "Paid";
  $("nextPaymentDate").value = d.nextPaymentDate || "";
  $("insuranceStatus").value = d.insuranceStatus || "Pending Proof";
  $("insuranceExpiry").value = d.insuranceExpiry || "";
  $("maintenanceStatus").value = d.maintenanceStatus || "Good";
  $("maintenanceCost").value = d.maintenanceCost || "";
  $("notes").value = d.notes || "";

  openModal();
}

function collectForm() {
  return {
    id: $("vehicleId").value || crypto.randomUUID(),
    vehicleName: $("vehicleName").value.trim(),
    plateNumber: $("plateNumber").value.trim(),
    vinNumber: $("vinNumber").value.trim(),
    mileage: Number($("mileage").value || 0),
    status: $("vehicleStatus").value,
    driverName: $("driverName").value.trim(),
    driverPhone: $("driverPhone").value.trim(),
    weeklyRent: Number($("weeklyRent").value || 0),
    depositHeld: Number($("depositHeld").value || 0),
    amountDue: Number($("amountDue").value || 0),
    amountPaid: Number($("amountPaid").value || 0),
    paymentStatus: $("paymentStatus").value,
    nextPaymentDate: $("nextPaymentDate").value,
    insuranceStatus: $("insuranceStatus").value,
    insuranceExpiry: $("insuranceExpiry").value,
    maintenanceStatus: $("maintenanceStatus").value,
    maintenanceCost: Number($("maintenanceCost").value || 0),
    notes: $("notes").value.trim(),
    updatedAt: new Date().toISOString()
  };
}

function editVehicle(id) {
  const v = vehicles.find(item => item.id === id);
  if (v) openVehicleModal(v);
}

function markPaid(id) {
  vehicles = vehicles.map(v => v.id === id ? { ...v, amountDue: 0, paymentStatus: "Paid", updatedAt: new Date().toISOString() } : v);
  save();
}

function markService(id) {
  vehicles = vehicles.map(v => v.id === id ? { ...v, status: "Maintenance", maintenanceStatus: "Service Due", updatedAt: new Date().toISOString() } : v);
  save();
}

function loadDemoFleet() {
  const makes = ["Toyota Camry", "Honda Accord", "Nissan Rogue", "Toyota Corolla", "Hyundai Elantra", "Kia Forte", "Chevy Malibu", "Honda Civic", "Toyota RAV4", "Nissan Altima"];
  const firstNames = ["Omar", "Sarah", "Ahmed", "Ali", "Fatima", "Daniel", "Mariam", "Hassan", "Jason", "Nadia"];
  const lastNames = ["Khan", "Patel", "Lee", "Ahmed", "Smith", "Quadri", "Johnson", "Hussain", "Garcia", "Rehman"];
  const statuses = ["Rented", "Rented", "Rented", "Available", "Maintenance", "Overdue"];
  const payments = ["Paid", "Pending", "Partial", "Overdue"];
  const insurance = ["Verified", "Verified", "Pending Proof", "Expired", "Not Provided"];
  const service = ["Good", "Good", "Service Due", "In Service", "Repair Needed"];

  vehicles = Array.from({ length: 30 }, (_, i) => {
    const status = statuses[i % statuses.length];
    const paymentStatus = payments[i % payments.length];
    const maintenanceStatus = service[i % service.length];
    const amountDue = paymentStatus === "Paid" ? 0 : [125, 250, 375, 525][i % 4];
    const name = `${makes[i % makes.length]} ${2018 + (i % 7)}`;
    const driverAssigned = status !== "Available" && status !== "Maintenance";
    return {
      id: crypto.randomUUID(),
      vehicleName: name,
      plateNumber: `IL ${String(2000 + i * 73).slice(0, 4)}`,
      vinNumber: `IA-${String(i + 1).padStart(3, "0")}`,
      mileage: 42000 + i * 1311,
      status,
      driverName: driverAssigned ? `${firstNames[i % firstNames.length]} ${lastNames[(i + 3) % lastNames.length]}` : "",
      driverPhone: driverAssigned ? `+1 630 915 ${String(1700 + i).padStart(4, "0")}` : "",
      weeklyRent: [330, 350, 375, 400, 425][i % 5],
      depositHeld: [0, 250, 500][i % 3],
      amountDue,
      amountPaid: paymentStatus === "Paid" ? [330, 350, 375, 400, 425][i % 5] : [0, 100, 175][i % 3],
      paymentStatus,
      nextPaymentDate: `2026-06-${String(14 + (i % 14)).padStart(2, "0")}`,
      insuranceStatus: insurance[i % insurance.length],
      insuranceExpiry: insurance[i % insurance.length] === "Verified" ? `2026-0${7 + (i % 3)}-${String(10 + (i % 18)).padStart(2, "0")}` : "",
      maintenanceStatus,
      maintenanceCost: maintenanceStatus === "Good" ? 0 : [65, 120, 240, 410][i % 4],
      notes: maintenanceStatus === "Good" ? "No current service issue." : "Follow up with service shop and update cost.",
      updatedAt: new Date().toISOString()
    };
  });

  save();
}


document.addEventListener("DOMContentLoaded", () => {
  resizeCanvas();
  animateCanvas();
  renderAll();

  document.querySelectorAll(".tab,[data-tab]").forEach(el => {
    el.addEventListener("click", () => {
      const tab = el.dataset.tab;
      if (tab) switchScreen(tab);
    });
  });

  $("themeToggle").addEventListener("click", () => {
    document.documentElement.dataset.theme = document.documentElement.dataset.theme === "midnight" ? "daylight" : "midnight";
  });

  $("openAddVehicle").addEventListener("click", () => openVehicleModal());
  $("openAddVehicleFleet").addEventListener("click", () => openVehicleModal());
  $("closeModal").addEventListener("click", () => $("vehicleDialog").close());
  $("loadDemoFleet").addEventListener("click", loadDemoFleet);

  $("searchInput").addEventListener("input", renderVehicleLists);
  $("statusFilter").addEventListener("change", () => {
    document.querySelectorAll(".status-chip").forEach(c => c.classList.toggle("active", c.dataset.status === $("statusFilter").value));
    renderVehicleLists();
  });

  document.querySelectorAll(".status-chip").forEach(chip => {
    chip.addEventListener("click", () => {
      $("statusFilter").value = chip.dataset.status;
      document.querySelectorAll(".status-chip").forEach(c => c.classList.toggle("active", c === chip));
      renderVehicleLists();
    });
  });

  document.querySelectorAll("#modalStatusSegment button").forEach(btn => {
    btn.addEventListener("click", () => setModalStatus(btn.dataset.status));
  });

  $("vehicleForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const record = collectForm();
    const exists = vehicles.some(v => v.id === record.id);
    vehicles = exists ? vehicles.map(v => v.id === record.id ? record : v) : [record, ...vehicles];
    closeModal();
    save();
  });

  $("deleteVehicle").addEventListener("click", () => {
    if (!currentVehicleId) return;
    if (confirm("Delete this vehicle record?")) {
      vehicles = vehicles.filter(v => v.id !== currentVehicleId);
      closeModal();
      save();
    }
  });

});

window.addEventListener("resize", resizeCanvas);
