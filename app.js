/* ========== 护理白板系统 - 主应用逻辑 ========== */

// ===== 全局状态 =====
const state = {
  currentPage: "bedmap",
  currentBedView: "ward-log",
  desensitized: false,
  nightMode: false,
  currentShift: "day",
  currentWeekOffset: 0,
  orderAlert: true,
  orderFloat: true,
};

// ===== 初始化 =====
document.addEventListener("DOMContentLoaded", () => {
  initNavigation();
  initBedmap();
  initWardInfo();
  initTasks();
  initHandover();
  initCallMonitor();
  initSurgery();
  initSchedule();
  initDataPlatform();
  initSystemSettings();
  initBackendSettings();
  startClock();
  startOrderMarquee();
});

// ===== 页面导航 =====
function initNavigation() {
  document.querySelectorAll(".nav-item").forEach((item) => {
    item.addEventListener("click", (e) => {
      e.preventDefault();
      const page = item.dataset.page;
      switchPage(page);
    });
  });
}

function switchPage(pageId) {
  state.currentPage = pageId;
  document
    .querySelectorAll(".nav-item")
    .forEach((n) => n.classList.remove("active"));
  document
    .querySelector(`.nav-item[data-page="${pageId}"]`)
    .classList.add("active");
  document
    .querySelectorAll(".page")
    .forEach((p) => p.classList.remove("active"));
  document.getElementById(`page-${pageId}`).classList.add("active");
}

// ===== 床位图模块 =====
function initBedmap() {
  document.querySelectorAll("#bedmapTabs .tab-btn").forEach((btn) => {
    btn.addEventListener("click", () => switchBedView(btn.dataset.view));
  });
  renderFocusItems();
  renderWardLog();
  renderBedCards("fullBedCards", false);
  renderBedCards("mergedBedCards", true);
  renderMiniLog();
  initBedmapSwipe();
}

function switchBedView(viewId) {
  state.currentBedView = viewId;
  document
    .querySelectorAll("#bedmapTabs .tab-btn")
    .forEach((b) => b.classList.remove("active"));
  document
    .querySelector(`#bedmapTabs .tab-btn[data-view="${viewId}"]`)
    .classList.add("active");
  document
    .querySelectorAll(".bedmap-view")
    .forEach((v) => v.classList.remove("active"));
  document.getElementById(`view-${viewId}`).classList.add("active");
  const dots = document.querySelectorAll(".slider-indicators .dot");
  dots.forEach((d) => d.classList.remove("active"));
  const views = ["ward-log", "merged-bed", "bed-cards"];
  dots[views.indexOf(viewId)].classList.add("active");
}

function initBedmapSwipe() {
  const slider = document.getElementById("bedmapSlider");
  let startX = 0;
  slider.addEventListener("touchstart", (e) => {
    startX = e.touches[0].clientX;
  });
  slider.addEventListener("touchend", (e) => {
    const diff = startX - e.changedTouches[0].clientX;
    const views = ["ward-log", "merged-bed", "bed-cards"];
    const idx = views.indexOf(state.currentBedView);
    if (diff > 50 && idx < 2) switchBedView(views[idx + 1]);
    else if (diff < -50 && idx > 0) switchBedView(views[idx - 1]);
  });
  document.querySelectorAll(".slider-indicators .dot").forEach((dot, i) => {
    dot.addEventListener("click", () =>
      switchBedView(["ward-log", "merged-bed", "bed-cards"][i]),
    );
  });
}

function desensitizeName(name) {
  if (!state.desensitized || !name) return name;
  if (name.length <= 1) return "*";
  return name[0] + "*".repeat(name.length - 1);
}

function toggleDesensitize() {
  state.desensitized = !state.desensitized;
  const btn = document.getElementById("desensitizeBtn");
  btn.innerHTML = state.desensitized
    ? '<i class="ri-eye-off-line"></i>'
    : '<i class="ri-eye-line"></i>';
  renderFocusItems();
  renderWardLog();
  renderBedCards("fullBedCards", false);
  renderBedCards("mergedBedCards", true);
  renderMiniLog();
}

function renderFocusItems() {
  const container = document.getElementById("focusItems");
  container.innerHTML = MOCK_FOCUS_ITEMS.map(
    (item) => `
        <div class="focus-item ${item.type === "danger" ? "danger" : item.type === "warning" ? "warning" : ""}">
            <div class="fi-title">${item.title}</div>
            <div class="fi-count">${item.count} 人</div>
            <div class="fi-patients">${item.patients
              .map((p) => {
                const parts = p.split("-");
                return parts[0] + "-" + desensitizeName(parts[1]);
              })
              .join("、")}</div>
        </div>
    `,
  ).join("");
}

function renderWardLog() {
  const container = document.getElementById("wardLogList");
  container.innerHTML = MOCK_FOCUS_ITEMS.map(
    (item) => `
        <div class="log-card">
            <div class="log-card-header">
                <span>${item.title}</span>
                <span>${item.count}人</span>
            </div>
            <div class="log-card-body">
                ${item.patients
                  .map((p) => {
                    const parts = p.split("-");
                    return `<div class="log-patient">
                        <span class="bed-no">${parts[0]}床</span>
                        <span>${desensitizeName(parts[1])}</span>
                    </div>`;
                  })
                  .join("")}
            </div>
        </div>
    `,
  ).join("");
}

function renderBedCards(containerId, compact) {
  const container = document.getElementById(containerId);
  const enabled = BEDCARD_FIELDS.filter((f) => f.enabled).map((f) => f.id);
  container.innerHTML = MOCK_PATIENTS.map((p) => {
    if (!p.name)
      return `
            <div class="bed-card empty">
                <div class="bed-card-top"><span class="bed-number">${p.bed}</span></div>
                <div class="bed-card-body"><div class="patient-name" style="color:var(--text-muted)">空床</div></div>
            </div>`;
    const levelClass =
      p.level === "特级" || p.tags.includes("病危")
        ? "critical"
        : p.tags.includes("病重")
          ? "warning-level"
          : "";
    const showField = (id) => enabled.includes(id);
    return `
            <div class="bed-card ${levelClass}">
                <div class="bed-card-top">
                    ${showField("bedNo") ? `<span class="bed-number">${p.bed}</span>` : ""}
                    <div class="bed-status-tags">
                        ${showField("level") && p.level ? `<span class="tag ${p.level === "一级" || p.level === "特级" ? "tag-danger" : "tag-info"}">${p.level}</span>` : ""}
                        ${showField("gender") && p.gender ? `<span class="tag tag-info">${p.gender}</span>` : ""}
                    </div>
                </div>
                <div class="bed-card-body">
                    ${showField("name") ? `<div class="patient-name">${desensitizeName(p.name)}</div>` : ""}
                    ${showField("days") || showField("admitDate") ? `<div class="bed-info-row">${showField("days") ? `<span>住院 ${p.days} 天</span>` : "<span></span>"}${showField("admitDate") ? `<span>${p.admitDate}</span>` : ""}</div>` : ""}
                    ${showField("doctor") || showField("nurse") ? `<div class="bed-info-row">${showField("doctor") ? `<span>医生: ${p.doctor}</span>` : "<span></span>"}${showField("nurse") ? `<span>护士: ${p.nurse}</span>` : ""}</div>` : ""}
                    ${showField("diagnosis") && p.diagnosis ? `<div class="bed-info-row"><span>诊断: ${p.diagnosis}</span></div>` : ""}
                    ${showField("age") && p.age ? `<div class="bed-info-row"><span>年龄: ${p.age}岁</span></div>` : ""}
                    ${
                      showField("tags") && p.tags.length
                        ? `<div class="bed-label-row">${p.tags
                            .map((t) => {
                              const cls = ["病危", "病重", "输血"].includes(t)
                                ? "tag-danger"
                                : [
                                      "跌倒风险",
                                      "压疮风险",
                                      "高龄",
                                      "发热",
                                    ].includes(t)
                                  ? "tag-warning"
                                  : ["新入院"].includes(t)
                                    ? "tag-success"
                                    : "tag-info";
                              return `<span class="tag ${cls}">${t}</span>`;
                            })
                            .join("")}</div>`
                        : ""
                    }
                </div>
            </div>`;
  }).join("");
}

function renderMiniLog() {
  const container = document.getElementById("miniLogPanel");
  container.innerHTML =
    '<h4 style="margin-bottom:10px;font-size:.9rem;color:var(--primary)">病区日志</h4>' +
    MOCK_FOCUS_ITEMS.map(
      (item) => `
            <div class="mini-log-item">
                <div class="mli-title">${item.title}</div>
                <div class="mli-count">${item.count}人</div>
            </div>
        `,
    ).join("");
}

function refreshBedmap() {
  initBedmap();
}

function openBedmapConfig() {
  openModal(
    "床位图配置管理",
    `
        <p style="color:var(--text-secondary);margin-bottom:12px;">选择需要在床位图中显示的信息字段</p>
        ${BEDCARD_FIELDS.map(
          (f) => `
            <div class="config-field">
                <i class="ri-draggable drag-handle"></i>
                <span class="field-name">${f.name}</span>
                <input type="checkbox" class="field-check" ${f.enabled ? "checked" : ""}>
            </div>
        `,
        ).join("")}
    `,
    true,
  );
}

function openFocusConfig() {
  openModal(
    "重点关注项目配置",
    `
        <p style="color:var(--text-secondary);margin-bottom:12px;">勾选需要在重点关注面板中显示的项目</p>
        ${MOCK_LOG_ITEMS.map(
          (item, i) => `
            <div class="config-field">
                <span class="field-name">${item.name} <span style="color:var(--text-muted);font-size:.75rem">(${item.category})</span></span>
                <input type="checkbox" class="field-check" data-idx="${i}" ${item.enabled ? "checked" : ""}>
            </div>
        `,
        ).join("")}
    `,
    true,
    saveFocusConfig,
  );
}

function saveFocusConfig() {
  const checks = document.querySelectorAll("#modalBody .field-check");
  checks.forEach((chk) => {
    const idx = parseInt(chk.dataset.idx);
    MOCK_LOG_ITEMS[idx] = { ...MOCK_LOG_ITEMS[idx], enabled: chk.checked };
  });
  // Rebuild MOCK_FOCUS_ITEMS based on enabled log items
  const enabledNames = MOCK_LOG_ITEMS.filter((i) => i.enabled).map(
    (i) => i.name,
  );
  const allFocusSource = [
    {
      title: "一级护理",
      count: 5,
      type: "danger",
      patients: ["01-王建国", "03-李志强", "06-赵美玲", "09-周丽华", "10-吴强"],
    },
    { title: "特级护理", count: 1, type: "danger", patients: ["02-张秀英"] },
    {
      title: "病重/病危",
      count: 4,
      type: "danger",
      patients: ["01-王建国", "02-张秀英", "09-周丽华", "10-吴强"],
    },
    {
      title: "跌倒风险",
      count: 2,
      type: "warning",
      patients: ["01-王建国", "04-刘淑珍"],
    },
    { title: "压疮风险", count: 1, type: "warning", patients: ["02-张秀英"] },
    {
      title: "输血",
      count: 2,
      type: "info",
      patients: ["01-王建国", "15-杨志刚"],
    },
    {
      title: "新入院",
      count: 2,
      type: "info",
      patients: ["05-陈国平", "10-吴强"],
    },
    {
      title: "术前/术后",
      count: 3,
      type: "info",
      patients: ["03-李志强", "07-孙伟明", "16-何秀兰"],
    },
    {
      title: "导管护理",
      count: 2,
      type: "info",
      patients: ["03-李志强", "10-吴强"],
    },
    { title: "隔离患者", count: 0, type: "info", patients: [] },
  ];
  MOCK_FOCUS_ITEMS.length = 0;
  allFocusSource.forEach((f) => {
    if (enabledNames.includes(f.title)) MOCK_FOCUS_ITEMS.push(f);
  });
  renderFocusItems();
  renderWardLog();
  renderMiniLog();
  showToast("重点关注项目已更新");
  closeModal();
}

// ===== 病区信息模块 =====
function initWardInfo() {
  renderDutyDoctors();
  renderWeekPlan();
  renderContacts();
  renderMessages();
}

function startClock() {
  function update() {
    const now = new Date();
    const h = String(now.getHours()).padStart(2, "0");
    const m = String(now.getMinutes()).padStart(2, "0");
    const el = document.getElementById("bigClock");
    if (el) el.textContent = `${h}:${m}`;
    const days = [
      "星期日",
      "星期一",
      "星期二",
      "星期三",
      "星期四",
      "星期五",
      "星期六",
    ];
    const dateEl = document.getElementById("clockDate");
    if (dateEl)
      dateEl.textContent = `${now.getFullYear()}年${now.getMonth() + 1}月${now.getDate()}日 ${days[now.getDay()]}`;
  }
  update();
  setInterval(update, 30000);
}

function startOrderMarquee() {
  const container = document.getElementById("orderMarquee");
  if (!container) return;
  let idx = 0;
  function renderOrders(isNew) {
    const visible = MOCK_ORDERS.slice(idx, idx + 3);
    container.innerHTML = visible
      .map(
        (o) => `
            <div class="order-item">
                <span class="order-time">${o.date} ${o.time}</span>
                <span class="order-content">${o.content}</span>
            </div>
        `,
      )
      .join("");

    // 应对后台设置：如果有新医嘱且相关开关开启，则触发提示
    if (isNew) {
      const firstNew = visible[0];
      if (state.orderFloat && firstNew) {
        const fw = document.getElementById("orderFloatWindow");
        const fb = document.getElementById("orderFloatBody");
        if (fw && fb) {
          fb.innerHTML = `
                        <div style="font-weight:600;margin-bottom:6px;color:var(--text);">${firstNew.content}</div>
                        <div style="font-size:.85rem;color:var(--text-secondary);display:flex;justify-content:space-between;">
                            <span>${firstNew.patient}</span>
                            <span>${firstNew.time}</span>
                        </div>
                    `;
          fw.style.display = "block";
          // 5秒后自动关闭浮窗
          setTimeout(() => closeOrderFloat(), 5000);
        }
      }
      if (state.orderAlert) {
        // 模拟简单的提示音
        try {
          const ctx = new (window.AudioContext || window.webkitAudioContext)();
          const osc = ctx.createOscillator();
          osc.type = "sine";
          osc.frequency.setValueAtTime(880, ctx.currentTime);
          osc.connect(ctx.destination);
          osc.start();
          osc.stop(ctx.currentTime + 0.1);
        } catch (e) {}
      }
    }
  }
  renderOrders(false);
  setInterval(() => {
    idx = (idx + 1) % (MOCK_ORDERS.length - 2);
    renderOrders(true);
  }, 8000); // 改长一点避免太频繁弹窗
}

function renderDutyDoctors() {
  document.getElementById("dutyDoctors").innerHTML = MOCK_DUTY_DOCTORS.map(
    (d) => `
        <div class="doctor-item">
            <div class="doc-avatar"><i class="ri-user-3-line"></i></div>
            <div class="doc-info">
                <div class="doc-name">${d.name}</div>
                <div class="doc-title">${d.title} · ${d.shift}</div>
            </div>
        </div>
    `,
  ).join("");
}

function renderWeekPlan() {
  document.getElementById("weekPlan").innerHTML = MOCK_WEEK_PLAN.map(
    (p) => `
        <div class="plan-item"><span class="plan-day">${p.day}</span><span>${p.content}</span></div>
    `,
  ).join("");
}

function renderContacts() {
  document.getElementById("contactList").innerHTML = MOCK_CONTACTS.map(
    (c) => `
        <div class="contact-item"><span class="dept-name">${c.dept}</span><span class="dept-phone">${c.phone}</span></div>
    `,
  ).join("");
}

function filterContacts() {
  const q = document.getElementById("contactSearch").value.toLowerCase();
  const filtered = MOCK_CONTACTS.filter((c) =>
    c.dept.toLowerCase().includes(q),
  );
  document.getElementById("contactList").innerHTML = filtered
    .map(
      (c) => `
        <div class="contact-item"><span class="dept-name">${c.dept}</span><span class="dept-phone">${c.phone}</span></div>
    `,
    )
    .join("");
}

function renderMessages() {
  document.getElementById("messageBoard").innerHTML = MOCK_MESSAGES.map(
    (m) => `
        <div class="message-item">
            <div class="msg-avatar"><i class="ri-user-line"></i></div>
            <div class="msg-body">
                <div class="msg-author">${m.author}</div>
                <div class="msg-text">${m.text}</div>
                <div class="msg-time">${m.time}</div>
            </div>
        </div>
    `,
  ).join("");
}

function addMessage() {
  openModal(
    "新建留言",
    `
        <div style="display:flex;flex-direction:column;gap:10px;">
            <textarea id="newMsgText" rows="4" placeholder="请输入留言内容..." style="width:100%;padding:10px;border:1px solid var(--border);border-radius:var(--radius-sm);resize:vertical;font-family:inherit;background:var(--bg);"></textarea>
        </div>
    `,
    true,
  );
}

function toggleSidebarSection(header) {
  header.closest(".sidebar-section").classList.toggle("collapsed");
}

// ===== 护理任务模块 =====
function initTasks() {
  renderTaskSummary();
  renderTaskBoard();
}

function renderTaskSummary() {
  const total = MOCK_TASKS.reduce((s, t) => s + t.patients.length, 0);
  const done = MOCK_TASKS.reduce(
    (s, t) => s + t.patients.filter((p) => p.done).length,
    0,
  );
  document.getElementById("taskSummaryBar").innerHTML = `
        <div class="task-stat pending"><i class="ri-time-line"></i> 待执行 ${total - done}</div>
        <div class="task-stat done"><i class="ri-check-line"></i> 已完成 ${done}</div>
    `;
}

function renderTaskBoard(teamFilter, typeFilter) {
  teamFilter = teamFilter || "all";
  typeFilter = typeFilter || "all";
  const filtered = MOCK_TASKS.filter(
    (t) => typeFilter === "all" || t.type === typeFilter,
  );
  document.getElementById("taskBoard").innerHTML = filtered
    .map((task, idx) => {
      const patients = task.patients.filter(
        (p) => teamFilter === "all" || p.team === teamFilter,
      );
      if (!patients.length) return "";
      const typeIcons = {
        vitals: "ri-heart-pulse-line",
        medication: "ri-capsule-line",
        infusion: "ri-drop-line",
        care: "ri-hand-heart-line",
      };
      return `
            <div class="task-block">
                <div class="task-block-header">
                    <h4><i class="${typeIcons[task.type] || "ri-task-line"}"></i> ${task.name}</h4>
                    <div style="display:flex;align-items:center;gap:8px;">
                        <span class="task-freq">${task.freq} · ${task.time}</span>
                        <button class="btn-icon fullscreen-btn" onclick="openTaskFullscreen(${idx})" title="全屏"><i class="ri-fullscreen-line"></i></button>
                    </div>
                </div>
                <div class="task-block-body">
                    ${patients
                      .map(
                        (p) => `
                        <div class="task-row" style="${p.done ? "opacity:.5;text-decoration:line-through;" : ""}">
                            <div class="task-patient">
                                <span class="bed-badge">${p.bed}床</span>
                                <span>${desensitizeName(p.name)}</span>
                                <span class="tag tag-info">${p.team}组</span>
                            </div>
                            <span class="task-time">${p.done ? "✓ 已完成" : task.time}</span>
                        </div>
                    `,
                      )
                      .join("")}
                </div>
            </div>`;
    })
    .join("");
}

function filterTasks() {
  const team = document.getElementById("teamFilter").value;
  const type = document.getElementById("taskTypeFilter").value;
  renderTaskBoard(team, type);
}

function openTaskFullscreen(taskIdx) {
  const task = MOCK_TASKS[taskIdx];
  if (!task) return;
  document.getElementById("fullscreenTitle").textContent = task.name;
  const typeIcons = {
    vitals: "ri-heart-pulse-line",
    medication: "ri-capsule-line",
    infusion: "ri-drop-line",
    care: "ri-hand-heart-line",
  };
  document.getElementById("fullscreenBody").innerHTML = `
        <div style="max-width:800px;margin:0 auto;">
            <div style="display:flex;align-items:center;gap:10px;margin-bottom:16px;">
                <i class="${typeIcons[task.type]}" style="font-size:1.5rem;color:var(--primary)"></i>
                <div><div style="font-size:1.1rem;font-weight:600">${task.name}</div><div style="color:var(--text-secondary);font-size:.85rem;">频次: ${task.freq} · 计划时间: ${task.time}</div></div>
            </div>
            <div style="display:flex;flex-direction:column;gap:8px;">
                ${task.patients
                  .map(
                    (p) => `
                    <div class="task-row" style="background:var(--bg-card);padding:14px;border-radius:var(--radius);box-shadow:var(--shadow-sm);${p.done ? "opacity:.5;" : ""}">
                        <div class="task-patient"><span class="bed-badge" style="font-size:.9rem;padding:4px 10px;">${p.bed}床</span><span style="font-size:.95rem;">${desensitizeName(p.name)}</span><span class="tag tag-info">${p.team}组</span></div>
                        <span style="font-size:.88rem;color:${p.done ? "var(--success)" : "var(--warning)"};">${p.done ? "✓ 已完成" : "待执行"}</span>
                    </div>
                `,
                  )
                  .join("")}
            </div>
        </div>`;
  document.getElementById("fullscreenOverlay").classList.add("active");
}

function closeFullscreenPanel() {
  document.getElementById("fullscreenOverlay").classList.remove("active");
}

// ===== 护理交班模块 =====
function initHandover() {
  renderHandover("day");
}

function switchShift(shift) {
  state.currentShift = shift;
  document
    .querySelectorAll(".shift-btn")
    .forEach((b) => b.classList.remove("active"));
  document
    .querySelector(`.shift-btn[data-shift="${shift}"]`)
    .classList.add("active");
  renderHandover(shift);
}

function renderHandover(shift) {
  const stats = MOCK_HANDOVER_STATS[shift];
  const items = [
    { label: "现有患者", value: stats.total },
    { label: "入院", value: stats.admit },
    { label: "出院", value: stats.discharge },
    { label: "转入", value: stats.transferIn },
    { label: "转出", value: stats.transferOut },
    { label: "手术", value: stats.surgery, cls: "warning-stat" },
    { label: "死亡", value: stats.death, cls: "danger-stat" },
    { label: "一级护理", value: stats.level1 },
    { label: "二级护理", value: stats.level2 },
    { label: "特级护理", value: stats.special },
    { label: "病重", value: stats.critical, cls: "danger-stat" },
    { label: "输血", value: stats.transfusion, cls: "warning-stat" },
  ];
  document.getElementById("handoverStats").innerHTML = items
    .map(
      (i) => `
        <div class="ho-stat ${i.cls || ""}"><div class="ho-num">${i.value}</div><div class="ho-label">${i.label}</div></div>
    `,
    )
    .join("");
  document.getElementById("handoverTable").innerHTML = `
        <table class="handover-table">
            <thead><tr><th>交班项目</th><th>床号</th><th>姓名</th><th>诊断</th><th>交班内容</th></tr></thead>
            <tbody>${MOCK_HANDOVER_DETAIL.map(
              (d) => `
                <tr><td><span class="tag ${["病危", "输血", "病重"].includes(d.item) ? "tag-danger" : d.item === "手术" ? "tag-warning" : "tag-info"}">${d.item}</span></td><td>${d.bed}</td><td>${desensitizeName(d.name)}</td><td>${d.diagnosis}</td><td>${d.content}</td></tr>
            `,
            ).join("")}</tbody>
        </table>`;
}

function openHandoverConfig() {
  openModal(
    "交班项目配置",
    '<p style="color:var(--text-secondary)">可自定义各病区的交班统计项目和交班详情项目。</p><div class="config-list" style="margin-top:12px;">' +
      [
        "现有患者",
        "入院",
        "出院",
        "转入",
        "转出",
        "手术",
        "死亡",
        "一级护理",
        "二级护理",
        "特级护理",
        "病重",
        "输血",
      ]
        .map(
          (n) =>
            `<div class="config-field"><i class="ri-draggable drag-handle"></i><span class="field-name">${n}</span><input type="checkbox" class="field-check" checked></div>`,
        )
        .join("") +
      "</div>",
    true,
  );
}
function printHandover() {
  window.print();
}

// ===== 术检排程模块 =====
function initSurgery() {
  renderSurgeryCards();
  renderExamCards();
}

function renderSurgeryCards() {
  const statusColors = {
    已预约: "background:#fef9ee;color:#d97706",
    恢复中: "background:#ecfdf5;color:var(--success)",
    已完成: "background:var(--primary-bg);color:var(--primary)",
  };
  function cards(list, containerId) {
    document.getElementById(containerId).innerHTML = list
      .map(
        (s) => `
            <div class="surgery-card">
                <div class="sc-top"><span class="sc-bed">${s.bed}床</span><span class="sc-status" style="${statusColors[s.statusLabel] || ""};padding:2px 8px;border-radius:10px;font-size:.72rem;">${s.statusLabel}</span></div>
                <div class="sc-name">${desensitizeName(s.name)}</div>
                <div class="sc-info">${s.surgery}</div>
                <div class="sc-info">术者: ${s.surgeon}</div>
            </div>
        `,
      )
      .join("");
  }
  cards(MOCK_SURGERIES.preparing, "surgeryPreparing");
  cards(MOCK_SURGERIES.ongoing, "surgeryOngoing");
  cards(MOCK_SURGERIES.completed, "surgeryCompleted");
  document.getElementById("surgeryPreparingCount").textContent =
    MOCK_SURGERIES.preparing.length;
  document.getElementById("surgeryOngoingCount").textContent =
    MOCK_SURGERIES.ongoing.length;
  document.getElementById("surgeryCompletedCount").textContent =
    MOCK_SURGERIES.completed.length;
}

function renderExamCards() {
  function cards(list, containerId) {
    document.getElementById(containerId).innerHTML = list
      .map(
        (e) => `
            <div class="exam-card">
                <div class="sc-top"><span class="sc-bed">${e.bed}床</span><span class="sc-status" style="background:${e.status === "预约" ? "#fef9ee;color:#d97706" : "var(--primary-bg);color:var(--primary)"};padding:2px 8px;border-radius:10px;font-size:.72rem;">${e.statusLabel}</span></div>
                <div class="sc-name">${desensitizeName(e.name)}</div>
                <div class="sc-info">${e.exam}</div>
                <div class="sc-info">科室: ${e.dept}</div>
            </div>
        `,
      )
      .join("");
  }
  cards(MOCK_EXAMS.preparing, "examPreparing");
  cards(MOCK_EXAMS.completed, "examCompleted");
  document.getElementById("examPreparingCount").textContent =
    MOCK_EXAMS.preparing.length;
  document.getElementById("examCompletedCount").textContent =
    MOCK_EXAMS.completed.length;
}

// ===== 护理排班模块 =====
function initSchedule() {
  renderSchedule();
}

function renderSchedule() {
  const baseDate = new Date(2026, 1, 23);
  baseDate.setDate(baseDate.getDate() + state.currentWeekOffset * 7);
  const weekNum = Math.ceil(
    (baseDate.getTime() - new Date(baseDate.getFullYear(), 0, 1).getTime()) /
      (7 * 864e5),
  );
  document.getElementById("scheduleWeekTitle").textContent =
    `${baseDate.getFullYear()}年 第${weekNum}周`;
  const dayNames = ["周一", "周二", "周三", "周四", "周五", "周六", "周日"];
  const dates = [];
  for (let i = 0; i < 7; i++) {
    const d = new Date(baseDate);
    d.setDate(d.getDate() + i);
    dates.push(d);
  }
  let html = "<thead><tr><th>护士</th><th>层级</th>";
  dates.forEach((d, i) => {
    const isWeekend = i >= 5;
    html += `<th class="${isWeekend ? "weekend" : ""}">${dayNames[i]}<br><span style="font-weight:400;font-size:.75rem">${d.getMonth() + 1}/${d.getDate()}</span></th>`;
  });
  html += "</tr></thead><tbody>";
  MOCK_SCHEDULE.forEach((nurse) => {
    html += `<tr><td class="nurse-name">${nurse.name}</td><td><span class="nurse-level">${nurse.level}</span></td>`;
    nurse.shifts.forEach((s, i) => {
      const isWeekend = i >= 5;
      const isNight = s === "大夜";
      const cls = isNight ? "night" : s === "休" ? "rest" : "";
      html += `<td class="${isWeekend ? "weekend" : ""}"><span class="shift-cell ${cls}">${s}</span></td>`;
    });
    html += "</tr>";
  });
  html += "</tbody>";
  document.getElementById("scheduleTable").innerHTML = html;
}

function prevWeek() {
  state.currentWeekOffset--;
  renderSchedule();
}
function nextWeek() {
  state.currentWeekOffset++;
  renderSchedule();
}
function goToCurrentWeek() {
  state.currentWeekOffset = 0;
  renderSchedule();
}

// ===== 数据平台模块 =====
function initDataPlatform() {
  document.getElementById("platformGrid").innerHTML = MOCK_PLATFORMS.map(
    (p) => `
        <div class="platform-card">
            <i class="${p.icon}"></i>
            <div class="pc-name">${p.name}</div>
            <div class="pc-status ${p.connected ? "connected" : "disconnected"}">
                <i class="${p.connected ? "ri-checkbox-circle-fill" : "ri-close-circle-fill"}"></i>
                ${p.connected ? "已连接" : "未连接"}
            </div>
            <div style="font-size:.72rem;color:var(--text-muted);margin-top:4px;">${p.fullName}</div>
        </div>
    `,
  ).join("");
  const nodes = [
    "HIS",
    "智能护理系统",
    "PACS",
    "护理白板",
    "手术麻醉系统",
    "EMR",
    "护理管理系统",
  ];
  document.getElementById("dataFlowDiagram").innerHTML = nodes
    .map(
      (n, i) =>
        `${i === 3 ? `<div class="flow-node center-node">${n}</div>` : `<div class="flow-node">${n}</div>`}${i < nodes.length - 1 && i !== 3 ? '<div class="flow-arrow"><i class="ri-arrow-left-right-line"></i></div>' : i === 2 ? '<div class="flow-arrow"><i class="ri-arrow-right-line"></i></div>' : i === 3 ? '<div class="flow-arrow"><i class="ri-arrow-left-line"></i></div>' : ""}`,
    )
    .join("");
}

// ===== 系统设置模块 =====
function initSystemSettings() {
  renderBedcardConfig();
  renderLogItemConfig();
  renderTemplateConfig();
  renderTaskConfig();
}

function switchSysTab(tabId) {
  document
    .querySelectorAll(".sys-tab")
    .forEach((t) => t.classList.remove("active"));
  document
    .querySelector(`.sys-tab[data-systab="${tabId}"]`)
    .classList.add("active");
  document
    .querySelectorAll(".sys-panel")
    .forEach((p) => p.classList.remove("active"));
  document.getElementById(`panel-${tabId}`).classList.add("active");
}

function renderBedcardConfig() {
  document.getElementById("bedcardConfigList").innerHTML = BEDCARD_FIELDS.map(
    (f, i) => `
        <div class="config-field"><i class="ri-draggable drag-handle"></i><span class="field-name">${f.name}</span><input type="checkbox" class="field-check" data-idx="${i}" ${f.enabled ? "checked" : ""}></div>
    `,
  ).join("");
}

function saveBedcardConfig() {
  const checks = document.querySelectorAll("#bedcardConfigList .field-check");
  checks.forEach((chk) => {
    const idx = parseInt(chk.dataset.idx);
    BEDCARD_FIELDS[idx] = { ...BEDCARD_FIELDS[idx], enabled: chk.checked };
  });
  renderBedCards("fullBedCards", false);
  renderBedCards("mergedBedCards", true);
  showToast("床位卡配置已保存并生效");
}
function resetBedcardConfig() {
  BEDCARD_FIELDS.forEach((f, i) => {
    BEDCARD_FIELDS[i] = {
      ...f,
      enabled: [
        "bedNo",
        "name",
        "gender",
        "days",
        "doctor",
        "nurse",
        "admitDate",
        "level",
        "tags",
      ].includes(f.id),
    };
  });
  renderBedcardConfig();
  renderBedCards("fullBedCards", false);
  renderBedCards("mergedBedCards", true);
  showToast("已恢复默认配置并刷新床位卡");
}

function renderLogItemConfig() {
  document.getElementById("logItemTable").innerHTML = `
        <div class="config-table-row header"><span>ID</span><span>项目名称</span><span>分类</span><span>所属病区</span><span>状态</span></div>
        ${MOCK_LOG_ITEMS.map(
          (item) => `
            <div class="config-table-row">
                <span>${item.id}</span><span>${item.name}</span><span>${item.category}</span><span style="font-size:.75rem">${item.ward}</span>
                <span><span class="tag ${item.enabled ? "tag-success" : "tag-warning"}">${item.enabled ? "启用" : "禁用"}</span></span>
            </div>
        `,
        ).join("")}`;
}

function addLogItem() {
  openModal(
    "新增日志项目",
    '<div style="display:flex;flex-direction:column;gap:10px;"><label style="font-size:.85rem;font-weight:600;">项目名称</label><input type="text" placeholder="请输入项目名称" style="padding:8px;border:1px solid var(--border);border-radius:var(--radius-sm);background:var(--bg);"><label style="font-size:.85rem;font-weight:600;">分类</label><select style="padding:8px;border:1px solid var(--border);border-radius:var(--radius-sm);background:var(--bg);"><option>护理等级</option><option>重点关注</option><option>安全管理</option><option>治疗项目</option><option>患者动态</option><option>手术管理</option><option>护理操作</option><option>感染控制</option></select></div>',
    true,
  );
}

function renderTemplateConfig() {
  document.getElementById("templateGrid").innerHTML = `
        <div class="template-card"><div class="tpl-name">默认模板</div><div class="tpl-desc">适用于一般内科病区的标准日志模板</div><div class="tpl-actions"><button class="btn-sm" onclick="editTemplate('默认模板')"><i class="ri-edit-line"></i> 编辑</button><button class="btn-sm" onclick="previewTemplate('默认模板')"><i class="ri-eye-line"></i> 预览</button></div></div>
        <div class="template-card"><div class="tpl-name">心内科专用</div><div class="tpl-desc">包含心电监护、心功能分级等专科项目</div><div class="tpl-actions"><button class="btn-sm" onclick="editTemplate('心内科专用')"><i class="ri-edit-line"></i> 编辑</button><button class="btn-sm" onclick="previewTemplate('心内科专用')"><i class="ri-eye-line"></i> 预览</button></div></div>
        <div class="template-card"><div class="tpl-name">术后护理</div><div class="tpl-desc">针对术后患者的专项关注模板</div><div class="tpl-actions"><button class="btn-sm" onclick="editTemplate('术后护理')"><i class="ri-edit-line"></i> 编辑</button><button class="btn-sm" onclick="previewTemplate('术后护理')"><i class="ri-eye-line"></i> 预览</button></div></div>
        <div class="template-card add-new" onclick="openModal('新建模板','<p>创建新的病区日志展示模板</p>',true)"><i class="ri-add-line"></i><span>新建模板</span></div>
    `;
}

// 存储各个模板自定义的配置数据
const templateConfigs = {
  默认模板: MOCK_LOG_ITEMS.map((i) => ({ ...i })),
  心内科专用: MOCK_LOG_ITEMS.map((i) => ({ ...i })),
  术后护理: MOCK_LOG_ITEMS.map((i) => ({ ...i })),
};

function editTemplate(name) {
  if (!templateConfigs[name])
    templateConfigs[name] = MOCK_LOG_ITEMS.map((i) => ({ ...i }));
  const currentConfig = templateConfigs[name];

  openModal(
    `编辑模板：${name}`,
    `
        <div style="display:flex;flex-direction:column;gap:10px;">
            <p style="color:var(--text-secondary);font-size:.85rem;">请勾选需要在此模板中展示的项目：</p>
            ${currentConfig
              .map(
                (item, i) => `
                <div class="config-field">
                    <i class="ri-draggable drag-handle"></i>
                    <span class="field-name">${item.name}</span>
                    <input type="checkbox" class="field-check template-chk" data-idx="${i}" ${item.enabled ? "checked" : ""}>
                </div>
            `,
              )
              .join("")}
        </div>
    `,
    true,
    () => {
      // 保存时更新对应模板的数据
      const checks = document.querySelectorAll("#modalBody .template-chk");
      checks.forEach((chk) => {
        const idx = parseInt(chk.dataset.idx);
        templateConfigs[name][idx].enabled = chk.checked;
      });
      showToast(`模板 [${name}] 已保存`);
      closeModal();
    },
  );
}

function previewTemplate(name) {
  if (!templateConfigs[name])
    templateConfigs[name] = MOCK_LOG_ITEMS.map((i) => ({ ...i }));
  const currentConfig = templateConfigs[name];

  openModal(
    `预览模板：${name}`,
    `
        <div style="padding: 10px; background: var(--bg-card); border-radius: var(--radius); border: 1px solid var(--border);">
            <h4 style="margin-bottom:12px;color:var(--primary);text-align:center;">${name} - 预览效果</h4>
            <div style="display:flex;flex-direction:column;gap:8px;">
                ${currentConfig
                  .filter((i) => i.enabled)
                  .map(
                    (item) => `
                    <div style="display:flex;justify-content:space-between;padding:8px;background:var(--bg);border-radius:4px;">
                        <span>${item.name}</span>
                        <span style="color:var(--text-muted);font-size:.85rem;">X 人</span>
                    </div>
                `,
                  )
                  .join("")}
                ${currentConfig.filter((i) => i.enabled).length === 0 ? '<div style="text-align:center;color:var(--text-muted);font-size:.8rem;padding:10px;">（未选择任何展示项目）</div>' : ""}
            </div>
        </div>
    `,
    false,
  );
}

function renderTaskConfig() {
  document.getElementById("taskConfigGrid").innerHTML = MOCK_TASK_CONFIGS.map(
    (c) => `
        <div class="task-config-card">
            <h4><i class="ri-settings-4-line"></i> ${c.name}</h4>
            <div class="tcc-row"><span>任务类型</span><span>${c.type}</span></div>
            <div class="tcc-row"><span>频次</span><span>${c.freq}</span></div>
            <div class="tcc-row"><span>执行规则</span><span>${c.rule}</span></div>
            <div style="margin-top:8px;"><button class="btn-sm" style="width:100%;justify-content:center;"><i class="ri-edit-line"></i> 编辑</button></div>
        </div>
    `,
  ).join("");
}

// ===== 后台设置 =====
function initBackendSettings() {
  // 监听：脱敏开关联动
  document
    .getElementById("desensitizeSwitch")
    .addEventListener("change", (e) => {
      if (state.desensitized !== e.target.checked) toggleDesensitize();
    });

  // 监听：手术信息优先 (Mock重新渲染)
  document
    .getElementById("surgeryPrioritySwitch")
    .addEventListener("change", () => {
      showToast("排程优先级已更新");
      renderSurgeryCards();
      renderExamCards();
    });

  // 监听：医嘱相关设置
  document
    .getElementById("orderAlertSwitch")
    .addEventListener("change", (e) => {
      state.orderAlert = e.target.checked;
      showToast(e.target.checked ? "新医嘱提示音已开启" : "新医嘱提示音已关闭");
    });

  document
    .getElementById("orderFloatSwitch")
    .addEventListener("change", (e) => {
      state.orderFloat = e.target.checked;
      if (!e.target.checked) closeOrderFloat();
      showToast(e.target.checked ? "医嘱浮动窗口已开启" : "医嘱浮动窗口已关闭");
    });
}

function setDisplayMode(mode) {
  document
    .querySelectorAll(".mode-btn")
    .forEach((b) => b.classList.remove("active"));
  document
    .querySelector(`.mode-btn[data-mode="${mode}"]`)
    .classList.add("active");
  if (mode === "night") {
    document.body.classList.add("night-mode");
    state.nightMode = true;
    document.getElementById("themeToggle").innerHTML =
      '<i class="ri-moon-line"></i>';
  } else {
    document.body.classList.remove("night-mode");
    state.nightMode = false;
    document.getElementById("themeToggle").innerHTML =
      '<i class="ri-sun-line"></i>';
  }
}

document.getElementById("themeToggle").addEventListener("click", () => {
  setDisplayMode(state.nightMode ? "day" : "night");
});

// ===== 通用功能 =====
let _modalSaveCallback = null;
function openModal(title, body, showSave, onSave) {
  _modalSaveCallback = onSave || null;
  document.getElementById("modalTitle").textContent = title;
  document.getElementById("modalBody").innerHTML = body;
  document.getElementById("modalFooter").innerHTML = `
        ${showSave ? '<button class="btn-primary" onclick="handleModalSave()"><i class="ri-save-line"></i> 保存</button>' : ""}
        <button class="btn-secondary" onclick="closeModal()">关闭</button>
    `;
  document.getElementById("modalOverlay").classList.add("active");
}
function handleModalSave() {
  if (_modalSaveCallback) {
    _modalSaveCallback();
  } else {
    closeModal();
  }
}

function closeModal() {
  document.getElementById("modalOverlay").classList.remove("active");
}

function closeOrderFloat() {
  document.getElementById("orderFloatWindow").style.display = "none";
}

function showToast(msg) {
  const toast = document.createElement("div");
  toast.style.cssText =
    "position:fixed;bottom:30px;left:50%;transform:translateX(-50%);background:var(--primary);color:#fff;padding:10px 24px;border-radius:8px;font-size:.88rem;z-index:999;box-shadow:var(--shadow-lg);animation:fadeIn .3s;";
  toast.textContent = msg;
  document.body.appendChild(toast);
  setTimeout(() => {
    toast.style.opacity = "0";
    toast.style.transition = "opacity .3s";
    setTimeout(() => toast.remove(), 300);
  }, 2000);
}

// ESC关闭弹窗
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") {
    closeModal();
    closeFullscreenPanel();
  }
});

// ===== 全局按钮点击反馈 =====
document.addEventListener("click", (e) => {
  const btn = e.target.closest(
    "button, .btn-primary, .btn-secondary, .btn-sm, .btn-icon, .nav-item, .tab-btn, .shift-btn, .sys-tab, .mode-btn",
  );
  if (!btn) return;
  btn.style.transform = "scale(0.93)";
  btn.style.transition = "transform 0.1s ease";
  setTimeout(() => {
    btn.style.transform = "";
    setTimeout(() => {
      btn.style.transition = "";
    }, 150);
  }, 100);
});

// ===== 呼叫监控模块 =====
let callRecords = [...MOCK_CALL_RECORDS];
let callCountdownInterval = null;
let callSimulationInterval = null;
let currentCallFilter = "active";
let selectedCallReason = null;
let selectedSubReason = null;

function initCallMonitor() {
  renderCallStats();
  renderCallList();
  renderReasonChart();
  renderResponseTrend();
  renderBedHeatmap();
  startCallCountdown();
  startCallSimulation();
}

function renderCallStats() {
  const stats = {
    pending: callRecords.filter((c) => c.status === CALL_STATUS.PENDING).length,
    accepted: callRecords.filter((c) => c.status === CALL_STATUS.ACCEPTED)
      .length,
    processing: callRecords.filter((c) => c.status === CALL_STATUS.PROCESSING)
      .length,
    completed: callRecords.filter((c) => c.status === CALL_STATUS.COMPLETED)
      .length,
  };

  const completedRecords = callRecords.filter(
    (c) => c.status === CALL_STATUS.COMPLETED && c.responseDuration,
  );
  const avgResponse =
    completedRecords.length > 0
      ? Math.round(
          completedRecords.reduce((sum, c) => sum + c.responseDuration, 0) /
            completedRecords.length,
        )
      : 0;
  const avgProcess =
    completedRecords.length > 0
      ? Math.round(
          completedRecords.reduce((sum, c) => sum + (c.totalDuration || 0), 0) /
            completedRecords.length,
        )
      : 0;

  document.getElementById("pendingCallCount").textContent = stats.pending;
  document.getElementById("acceptedCallCount").textContent = stats.accepted;
  document.getElementById("processingCallCount").textContent = stats.processing;
  document.getElementById("completedCallCount").textContent = stats.completed;
  document.getElementById("avgResponseTime").textContent = avgResponse + "s";
  document.getElementById("avgProcessTime").textContent = avgProcess + "s";
}

function renderCallList() {
  const container = document.getElementById("callList");
  let filteredRecords =
    currentCallFilter === "active"
      ? callRecords.filter((c) =>
          [
            CALL_STATUS.PENDING,
            CALL_STATUS.ACCEPTED,
            CALL_STATUS.PROCESSING,
          ].includes(c.status),
        )
      : callRecords;

  filteredRecords.sort((a, b) => new Date(b.callTime) - new Date(a.callTime));

  if (filteredRecords.length === 0) {
    container.innerHTML =
      '<div style="text-align:center;padding:40px;color:var(--text-muted);"><i class="ri-checkbox-circle-line" style="font-size:2rem;margin-bottom:10px;display:block;"></i>暂无呼叫记录</div>';
    return;
  }

  container.innerHTML = filteredRecords
    .map((call) => {
      const elapsed = Math.floor((Date.now() - new Date(call.callTime)) / 1000);
      const warningLevel = getWarningLevel(elapsed, call.status);
      const statusInfo = CALL_STATUS_LABELS[call.status];

      return `
            <div class="call-card ${warningLevel}" data-call-id="${call.id}" onclick="openCallDetail('${call.id}')">
                <div class="call-card-header">
                    <div class="call-bed-info">
                        <span class="call-bed-no">${call.bed}床</span>
                        <span class="call-patient-name">${desensitizeName(call.patientName)}</span>
                    </div>
                    ${
                      call.status === CALL_STATUS.PENDING
                        ? `
                        <div class="call-countdown ${warningLevel}" id="countdown-${call.id}">
                            <i class="ri-timer-line"></i>
                            <span>${formatCountdown(elapsed)}</span>
                        </div>
                    `
                        : ""
                    }
                </div>
                <div class="call-card-body">
                    <div class="call-status-row">
                        <span class="call-status-tag ${call.status}">${statusInfo.label}</span>
                        <span class="call-time-info">呼叫时间: ${formatTime(call.callTime)}</span>
                    </div>
                    ${
                      call.reason
                        ? `
                        <div class="call-reason">
                            <span class="call-reason-text">原因:</span>
                            <span class="call-reason-value">${call.reason}${call.subReason ? " - " + call.subReason : ""}</span>
                        </div>
                    `
                        : ""
                    }
                    ${
                      call.acceptedBy
                        ? `
                        <div class="call-accepted-by">接单护士: <span>${call.acceptedBy}</span></div>
                    `
                        : ""
                    }
                    ${
                      call.status === CALL_STATUS.PENDING
                        ? `
                        <div class="call-card-actions">
                            <button class="call-action-btn primary" onclick="event.stopPropagation();acceptCall('${call.id}')">
                                <i class="ri-check-line"></i> 接单
                            </button>
                        </div>
                    `
                        : ""
                    }
                    ${
                      call.status === CALL_STATUS.ACCEPTED
                        ? `
                        <div class="call-card-actions">
                            <button class="call-action-btn primary" onclick="event.stopPropagation();startProcessing('${call.id}')">
                                <i class="ri-play-line"></i> 开始处理
                            </button>
                        </div>
                    `
                        : ""
                    }
                    ${
                      call.status === CALL_STATUS.PROCESSING
                        ? `
                        <div class="call-card-actions">
                            <button class="call-action-btn primary" onclick="event.stopPropagation();completeCall('${call.id}')">
                                <i class="ri-check-double-line"></i> 完成
                            </button>
                        </div>
                    `
                        : ""
                    }
                </div>
            </div>
        `;
    })
    .join("");
}

function getWarningLevel(elapsed, status) {
  if (status !== CALL_STATUS.PENDING) return "";
  if (elapsed >= CALL_WARNING_THRESHOLDS.red) return "danger-level";
  if (elapsed >= CALL_WARNING_THRESHOLDS.orange) return "warning-level";
  return "";
}

function formatCountdown(seconds) {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins}:${secs.toString().padStart(2, "0")}`;
}

function formatTime(date) {
  const d = new Date(date);
  return `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}:${String(d.getSeconds()).padStart(2, "0")}`;
}

function startCallCountdown() {
  if (callCountdownInterval) clearInterval(callCountdownInterval);
  callCountdownInterval = setInterval(() => {
    const pendingCalls = callRecords.filter(
      (c) => c.status === CALL_STATUS.PENDING,
    );
    pendingCalls.forEach((call) => {
      const elapsed = Math.floor((Date.now() - new Date(call.callTime)) / 1000);
      const countdownEl = document.getElementById(`countdown-${call.id}`);
      if (countdownEl) {
        countdownEl.querySelector("span").textContent =
          formatCountdown(elapsed);
        const warningLevel = getWarningLevel(elapsed, call.status);
        countdownEl.className = `call-countdown ${warningLevel.replace("-level", "")}`;

        const cardEl = countdownEl.closest(".call-card");
        if (cardEl) {
          cardEl.className = `call-card ${warningLevel}`;
          const bedNo = cardEl.querySelector(".call-bed-no");
          if (bedNo) {
            bedNo.className = `call-bed-no ${warningLevel ? "danger" : ""}`;
          }
        }
      }
    });
    renderCallStats();
  }, 1000);
}

function startCallSimulation() {
  if (callSimulationInterval) clearInterval(callSimulationInterval);
  callSimulationInterval = setInterval(() => {
    if (
      Math.random() > 0.7 &&
      callRecords.filter((c) => c.status === CALL_STATUS.PENDING).length < 5
    ) {
      simulateNewCall();
    }
  }, 15000);
}

function simulateNewCall() {
  const availableBeds = MOCK_PATIENTS.filter(
    (p) =>
      p.name &&
      !callRecords.some(
        (c) =>
          c.bed === p.bed &&
          [
            CALL_STATUS.PENDING,
            CALL_STATUS.ACCEPTED,
            CALL_STATUS.PROCESSING,
          ].includes(c.status),
      ),
  );
  if (availableBeds.length === 0) return;

  const patient =
    availableBeds[Math.floor(Math.random() * availableBeds.length)];
  const newCall = {
    id: "C" + String(Date.now()).slice(-6),
    bed: patient.bed,
    patientName: patient.name,
    callTime: new Date(),
    status: CALL_STATUS.PENDING,
    reason: null,
    subReason: null,
    acceptedBy: null,
    acceptedTime: null,
    completedTime: null,
    responseDuration: null,
    totalDuration: null,
    notes: "",
  };

  callRecords.unshift(newCall);
  renderCallList();
  renderCallStats();
  renderBedHeatmap();
  showToast(`新呼叫: ${patient.bed}床 ${patient.name}`);
}

function filterCallList(filter) {
  currentCallFilter = filter;
  document.querySelectorAll(".filter-tab").forEach((tab) => {
    tab.classList.toggle("active", tab.dataset.filter === filter);
  });
  renderCallList();
}

function acceptCall(callId) {
  const call = callRecords.find((c) => c.id === callId);
  if (!call) return;

  call.status = CALL_STATUS.ACCEPTED;
  call.acceptedBy = "张护士";
  call.acceptedTime = new Date();
  call.responseDuration = Math.floor(
    (call.acceptedTime - new Date(call.callTime)) / 1000,
  );

  openCallDetail(callId);
  renderCallList();
  renderCallStats();
}

function startProcessing(callId) {
  const call = callRecords.find((c) => c.id === callId);
  if (!call) return;

  call.status = CALL_STATUS.PROCESSING;
  renderCallList();
  renderCallStats();
}

function completeCall(callId) {
  const call = callRecords.find((c) => c.id === callId);
  if (!call) return;

  call.status = CALL_STATUS.COMPLETED;
  call.completedTime = new Date();
  call.totalDuration = Math.floor(
    (call.completedTime - new Date(call.callTime)) / 1000,
  );

  renderCallList();
  renderCallStats();
  renderReasonChart();
  renderBedHeatmap();
  showToast(`呼叫 ${call.bed}床 已完成处理`);
}

function openCallDetail(callId) {
  const call = callRecords.find((c) => c.id === callId);
  if (!call) return;

  selectedCallReason = call.reason;
  selectedSubReason = call.subReason;

  const statusInfo = CALL_STATUS_LABELS[call.status];
  const elapsed = Math.floor((Date.now() - new Date(call.callTime)) / 1000);

  let bodyContent = `
        <div class="call-detail-section">
            <div class="call-detail-label">患者信息</div>
            <div class="call-detail-value">${call.bed}床 - ${desensitizeName(call.patientName)}</div>
        </div>
        
        <div class="call-detail-section">
            <div class="call-detail-label">呼叫时间</div>
            <div class="call-detail-value">${formatDateTime(call.callTime)}</div>
        </div>
        
        <div class="call-detail-section">
            <div class="call-detail-label">当前状态</div>
            <div class="call-detail-value">
                <span class="call-status-tag ${call.status}">${statusInfo.label}</span>
                ${call.status === CALL_STATUS.PENDING ? `<span style="margin-left:10px;color:var(--text-secondary);">等待 ${formatCountdown(elapsed)}</span>` : ""}
            </div>
        </div>
        
        <div class="call-detail-section">
            <div class="call-detail-label">呼叫原因</div>
            <div class="reason-select-grid">
                ${CALL_REASON_CATEGORIES.map(
                  (cat) => `
                    <div class="reason-select-item ${selectedCallReason === cat.name ? "selected" : ""}" 
                         onclick="selectCallReason('${cat.name}')" 
                         style="${selectedCallReason === cat.name ? `border-color:${cat.color}` : ""}">
                        <div class="rs-icon" style="color:${cat.color}"><i class="${cat.icon}"></i></div>
                        <div class="rs-name">${cat.name}</div>
                    </div>
                `,
                ).join("")}
            </div>
            ${
              selectedCallReason
                ? `
                <div class="sub-reason-list" id="subReasonList">
                    ${
                      CALL_REASON_CATEGORIES.find(
                        (c) => c.name === selectedCallReason,
                      )
                        ?.subReasons.map(
                          (sr) => `
                        <button class="sub-reason-btn ${selectedSubReason === sr ? "selected" : ""}" 
                                onclick="selectSubReason('${sr}')">${sr}</button>
                    `,
                        )
                        .join("") || ""
                    }
                </div>
            `
                : ""
            }
        </div>
        
        <div class="call-detail-section">
            <div class="call-detail-label">处理备注</div>
            <textarea class="call-notes-input" id="callNotes" placeholder="请输入处理备注...">${call.notes || ""}</textarea>
        </div>
        
        ${
          call.acceptedBy
            ? `
            <div class="call-detail-section">
                <div class="call-detail-label">处理时间线</div>
                <div class="call-timeline">
                    <div class="timeline-item">
                        <div class="timeline-dot pending"></div>
                        <div class="timeline-content">
                            <div class="timeline-title">发起呼叫</div>
                            <div class="timeline-time">${formatDateTime(call.callTime)}</div>
                        </div>
                    </div>
                    ${
                      call.acceptedTime
                        ? `
                        <div class="timeline-item">
                            <div class="timeline-dot accepted"></div>
                            <div class="timeline-content">
                                <div class="timeline-title">护士接单</div>
                                <div class="timeline-time">${formatDateTime(call.acceptedTime)}</div>
                                <div class="timeline-user">${call.acceptedBy}</div>
                            </div>
                        </div>
                    `
                        : ""
                    }
                    ${
                      call.status === CALL_STATUS.PROCESSING ||
                      call.status === CALL_STATUS.COMPLETED
                        ? `
                        <div class="timeline-item">
                            <div class="timeline-dot processing"></div>
                            <div class="timeline-content">
                                <div class="timeline-title">开始处理</div>
                            </div>
                        </div>
                    `
                        : ""
                    }
                    ${
                      call.completedTime
                        ? `
                        <div class="timeline-item">
                            <div class="timeline-dot completed"></div>
                            <div class="timeline-content">
                                <div class="timeline-title">处理完成</div>
                                <div class="timeline-time">${formatDateTime(call.completedTime)}</div>
                            </div>
                        </div>
                    `
                        : ""
                    }
                </div>
            </div>
        `
            : ""
        }
    `;

  let footerContent = "";
  if (call.status === CALL_STATUS.PENDING) {
    footerContent = `
            <button class="btn-secondary" onclick="cancelCall('${call.id}')">
                <i class="ri-close-line"></i> 取消呼叫
            </button>
            <button class="btn-primary" onclick="confirmAcceptCall('${call.id}')">
                <i class="ri-check-line"></i> 接单
            </button>
        `;
  } else if (call.status === CALL_STATUS.ACCEPTED) {
    footerContent = `
            <button class="btn-primary" onclick="confirmStartProcessing('${call.id}')">
                <i class="ri-play-line"></i> 开始处理
            </button>
        `;
  } else if (call.status === CALL_STATUS.PROCESSING) {
    footerContent = `
            <button class="btn-primary" onclick="confirmCompleteCall('${call.id}')">
                <i class="ri-check-double-line"></i> 完成处理
            </button>
        `;
  } else {
    footerContent = `<button class="btn-secondary" onclick="closeCallModal()">关闭</button>`;
  }

  document.getElementById("callModalBody").innerHTML = bodyContent;
  document.getElementById("callModalFooter").innerHTML = footerContent;
  document.getElementById("callModalOverlay").classList.add("active");
}

function formatDateTime(date) {
  const d = new Date(date);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")} ${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}:${String(d.getSeconds()).padStart(2, "0")}`;
}

function selectCallReason(reason) {
  selectedCallReason = reason;
  selectedSubReason = null;
  document.querySelectorAll(".reason-select-item").forEach((item) => {
    item.classList.toggle("selected", item.textContent.includes(reason));
  });
  const category = CALL_REASON_CATEGORIES.find((c) => c.name === reason);
  if (category) {
    const subReasonList = document.getElementById("subReasonList");
    if (subReasonList) {
      subReasonList.innerHTML = category.subReasons
        .map(
          (sr) => `
                <button class="sub-reason-btn" onclick="selectSubReason('${sr}')">${sr}</button>
            `,
        )
        .join("");
    }
  }
}

function selectSubReason(subReason) {
  selectedSubReason = subReason;
  document.querySelectorAll(".sub-reason-btn").forEach((btn) => {
    btn.classList.toggle("selected", btn.textContent === subReason);
  });
}

function confirmAcceptCall(callId) {
  const call = callRecords.find((c) => c.id === callId);
  if (!call) return;

  call.status = CALL_STATUS.ACCEPTED;
  call.acceptedBy = "张护士";
  call.acceptedTime = new Date();
  call.responseDuration = Math.floor(
    (call.acceptedTime - new Date(call.callTime)) / 1000,
  );
  call.reason = selectedCallReason;
  call.subReason = selectedSubReason;
  call.notes = document.getElementById("callNotes")?.value || "";

  closeCallModal();
  renderCallList();
  renderCallStats();
  showToast(`已接单: ${call.bed}床`);
}

function confirmStartProcessing(callId) {
  const call = callRecords.find((c) => c.id === callId);
  if (!call) return;

  call.status = CALL_STATUS.PROCESSING;
  call.reason = selectedCallReason || call.reason;
  call.subReason = selectedSubReason || call.subReason;
  call.notes = document.getElementById("callNotes")?.value || call.notes;

  closeCallModal();
  renderCallList();
  renderCallStats();
  showToast(`开始处理: ${call.bed}床`);
}

function confirmCompleteCall(callId) {
  const call = callRecords.find((c) => c.id === callId);
  if (!call) return;

  call.status = CALL_STATUS.COMPLETED;
  call.completedTime = new Date();
  call.totalDuration = Math.floor(
    (call.completedTime - new Date(call.callTime)) / 1000,
  );
  call.reason = selectedCallReason || call.reason;
  call.subReason = selectedSubReason || call.subReason;
  call.notes = document.getElementById("callNotes")?.value || call.notes;

  closeCallModal();
  renderCallList();
  renderCallStats();
  renderReasonChart();
  renderBedHeatmap();
  showToast(`已完成: ${call.bed}床`);
}

function cancelCall(callId) {
  const call = callRecords.find((c) => c.id === callId);
  if (!call) return;

  call.status = CALL_STATUS.CANCELLED;
  call.notes = "护士取消";

  closeCallModal();
  renderCallList();
  renderCallStats();
  showToast(`已取消: ${call.bed}床`);
}

function closeCallModal() {
  document.getElementById("callModalOverlay").classList.remove("active");
  selectedCallReason = null;
  selectedSubReason = null;
}

function renderReasonChart() {
  const container = document.getElementById("reasonChart");
  const completedCalls = callRecords.filter(
    (c) => c.status === CALL_STATUS.COMPLETED && c.reason,
  );
  const reasonCounts = {};

  completedCalls.forEach((call) => {
    reasonCounts[call.reason] = (reasonCounts[call.reason] || 0) + 1;
  });

  const total = completedCalls.length || 1;

  container.innerHTML = CALL_REASON_CATEGORIES.map((cat) => {
    const count = reasonCounts[cat.name] || 0;
    const percentage = Math.round((count / total) * 100);
    return `
            <div class="reason-bar-item">
                <span class="reason-bar-label">${cat.name}</span>
                <div class="reason-bar-wrapper">
                    <div class="reason-bar" style="width:${percentage}%;background:${cat.color}"></div>
                </div>
                <span class="reason-bar-value">${count}</span>
            </div>
        `;
  }).join("");
}

function renderResponseTrend() {
  const container = document.getElementById("responseTrendChart");
  const hours = ["06", "08", "10", "12", "14", "16", "18", "20"];
  const mockData = [65, 78, 92, 85, 70, 88, 95, 72];
  const maxVal = Math.max(...mockData);

  container.innerHTML = `
        <div class="trend-chart">
            ${mockData
              .map(
                (val, i) => `
                <div class="trend-bar" style="height:${(val / maxVal) * 100}%" data-value="${val}s" title="${hours[i]}时: ${val}s"></div>
            `,
              )
              .join("")}
        </div>
        <div class="trend-labels">
            ${hours.map((h) => `<span class="trend-label">${h}</span>`).join("")}
        </div>
    `;
}

function renderBedHeatmap() {
  const container = document.getElementById("bedHeatmap");
  const bedCallCounts = {};

  callRecords.forEach((call) => {
    bedCallCounts[call.bed] = (bedCallCounts[call.bed] || 0) + 1;
  });

  const maxCalls = Math.max(...Object.values(bedCallCounts), 1);

  container.innerHTML = MOCK_PATIENTS.map((patient) => {
    const calls = bedCallCounts[patient.bed] || 0;
    const level = patient.name
      ? Math.min(5, Math.floor((calls / maxCalls) * 5))
      : -1;
    const levelClass = level === -1 ? "empty" : `level-${level}`;
    return `
            <div class="heatmap-cell ${levelClass}" title="${patient.bed}床: ${calls}次呼叫">
                ${patient.bed}
            </div>
        `;
  }).join("");
}
