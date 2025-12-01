// fam. Group Goal Planner – static concept
// Pure vanilla JS, no build step. Works locally and on GitHub Pages.

const STORAGE_KEY = "fam_group_goals_static_v1";

const uid = () => Math.random().toString(36).slice(2);

const formatCurrency = (value) => "₹" + value.toLocaleString("en-IN");
const daysBetween = (a, b) => Math.round((b - a) / 86400000);

const daysLeft = (iso) => {
  const now = new Date();
  const d = new Date(iso);
  return daysBetween(now, d);
};

const formatDate = (iso) => {
  const d = new Date(iso);
  return d.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const clamp = (v, min, max) => Math.max(min, Math.min(max, v));

const computeStatus = (goal) => {
  if (goal.currentAmount >= goal.targetAmount) return "completed";
  const left = daysLeft(goal.deadline);
  if (left <= 0) return "atRisk";
  const pct = goal.currentAmount / goal.targetAmount;
  if (pct > 0.75) return "onTrack";
  if (pct < 0.35 && left < 14) return "atRisk";
  return "onTrack";
};

const computeHealth = (goal) => {
  const pct = goal.currentAmount / goal.targetAmount;
  const left = daysLeft(goal.deadline);
  let health = pct * 70;
  if (left > 28) health += 15;
  else if (left > 14) health += 8;
  else if (left < 7 && pct < 0.5) health -= 16;
  return clamp(Math.round(health), 20, 98);
};

// Expanded demo data with more example goals
const sampleData = () => {
  const now = new Date();
  const plusDays = (d) => new Date(now.getTime() + d * 86400000).toISOString();

  return [
    {
      id: "g1",
      name: "Goa Trip 2025",
      emoji: "✈️",
      category: "Travel",
      targetAmount: 25000,
      currentAmount: 15600,
      deadline: plusDays(21),
      createdAt: now.toISOString(),
      splitType: "equal",
      members: [
        { id: "m1", name: "Aarav", avatarEmoji: "🧑🏻‍💻", role: "owner" },
        { id: "m2", name: "Sana", avatarEmoji: "🧑🏽‍🎨", role: "member" },
        { id: "m3", name: "Priya", avatarEmoji: "👩🏽‍💼", role: "member" },
        { id: "m4", name: "Kabir", avatarEmoji: "🧑🏽‍🔧", role: "member" },
      ],
      contributions: [
        {
          id: "c1",
          memberId: "m1",
          amount: 4500,
          date: plusDays(-20),
          source: "manual",
        },
        {
          id: "c2",
          memberId: "m2",
          amount: 3800,
          date: plusDays(-17),
          source: "manual",
        },
        {
          id: "c3",
          memberId: "m3",
          amount: 4200,
          date: plusDays(-15),
          source: "manual",
        },
        {
          id: "c4",
          memberId: "m4",
          amount: 3100,
          date: plusDays(-12),
          source: "manual",
        },
      ],
    },
    {
      id: "g2",
      name: "New Year's Party",
      emoji: "🎉",
      category: "Event",
      targetAmount: 12000,
      currentAmount: 9600,
      deadline: plusDays(9),
      createdAt: now.toISOString(),
      splitType: "flexible",
      members: [
        { id: "m1", name: "Aarav", avatarEmoji: "🧑🏻‍💻", role: "owner" },
        { id: "m5", name: "Riya", avatarEmoji: "🧑🏽‍🎤", role: "member" },
      ],
      contributions: [
        {
          id: "c5",
          memberId: "m1",
          amount: 5000,
          date: plusDays(-10),
          source: "manual",
        },
        {
          id: "c6",
          memberId: "m5",
          amount: 4600,
          date: plusDays(-8),
          source: "manual",
        },
      ],
    },
    {
      id: "g3",
      name: "PS5 Squad Fund",
      emoji: "🎮",
      category: "Gaming",
      targetAmount: 45000,
      currentAmount: 9000,
      deadline: plusDays(40),
      createdAt: now.toISOString(),
      splitType: "equal",
      members: [
        { id: "m1", name: "Aarav", avatarEmoji: "🧑🏻‍💻", role: "owner" },
        { id: "m2", name: "Sana", avatarEmoji: "🧑🏽‍🎨", role: "member" },
        { id: "m3", name: "Priya", avatarEmoji: "👩🏽‍💼", role: "member" },
      ],
      contributions: [
        {
          id: "c7",
          memberId: "m1",
          amount: 3000,
          date: plusDays(-5),
          source: "manual",
        },
        {
          id: "c8",
          memberId: "m2",
          amount: 3000,
          date: plusDays(-5),
          source: "manual",
        },
        {
          id: "c9",
          memberId: "m3",
          amount: 3000,
          date: plusDays(-5),
          source: "manual",
        },
      ],
    },
    {
      id: "g4",
      name: "Emergency Cushion",
      emoji: "💰",
      category: "Emergency",
      targetAmount: 20000,
      currentAmount: 20000,
      deadline: plusDays(60),
      createdAt: now.toISOString(),
      splitType: "flexible",
      members: [
        { id: "m1", name: "Aarav", avatarEmoji: "🧑🏻‍💻", role: "owner" },
        { id: "m6", name: "Family", avatarEmoji: "👨‍👩‍👧‍👦", role: "member" },
      ],
      contributions: [
        {
          id: "c10",
          memberId: "m1",
          amount: 8000,
          date: plusDays(-40),
          source: "manual",
        },
        {
          id: "c11",
          memberId: "m6",
          amount: 12000,
          date: plusDays(-30),
          source: "manual",
        },
      ],
    },
  ];
};

const loadGoals = () => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return sampleData();
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return sampleData();
    return parsed;
  } catch (e) {
    return sampleData();
  }
};

const saveGoals = () => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state.goals));
  } catch (e) {}
};

let state = {
  view: "home", // home | create1 | create2 | create3 | goal | insights | profile
  goals: loadGoals(),
  selectedGoalId: null,
  goalTab: "overview", // overview | contributions | stats
  draft: null,
  toast: null,
};

const setToast = (msg) => {
  state.toast = { id: uid(), message: msg };
  render();
  setTimeout(() => {
    const el = document.querySelector(".toast");
    if (el) el.remove();
    state.toast = null;
  }, 2600);
};

const navigate = (view) => {
  state.view = view;
  render();
};

const resetDraft = () => {
  const now = new Date();
  const defaultDeadline = new Date(now.getTime() + 21 * 86400000)
    .toISOString()
    .slice(0, 10);
  state.draft = {
    id: "draft-" + uid(),
    name: "",
    emoji: "💸",
    category: "",
    targetAmount: "",
    deadline: defaultDeadline,
    splitType: "equal",
    members: [
      { id: "m1", name: "You", avatarEmoji: "🧑🏻‍💻", role: "owner" },
      { id: "m2", name: "Friend 1", avatarEmoji: "🧑🏽‍🎨", role: "member" },
      { id: "m3", name: "Friend 2", avatarEmoji: "👩🏽‍💼", role: "member" },
    ],
  };
};

const getSelectedGoal = () =>
  state.goals.find((g) => g.id === state.selectedGoalId) || null;

/* Shell renderer */
const renderShell = (content) => {
  const app = document.getElementById("app");

  const navItem = (id, label, icon) => {
    const active = state.view === id || (id === "home" && state.view === "goal");
    return `
      <div class="nav-item ${active ? "nav-item-active" : ""}" data-nav="${id}">
        <div class="nav-item-icon">${icon}</div>
        <div>${label}</div>
      </div>
    `;
  };

  app.innerHTML = `
    <div class="app-shell">
      <header class="app-header">
        <div class="app-header-left">
          <div class="brand-mark">fam</div>
          <div class="brand-text">
            <div class="brand-text-title">Group goal planner</div>
            <div class="brand-text-main">
              Save together, flex together
              <span class="brand-badge">concept demo</span>
            </div>
          </div>
        </div>
        <div class="app-header-right">
          <div class="pill">
            <span style="width:6px;height:6px;border-radius:999px;background:#0cf29c;"></span>
            Static prototype · local only
          </div>
          <div class="avatar-pill">
            <div class="avatar-circle">🧑🏻‍💻</div>
            <div style="display:flex;flex-direction:column;gap:1px;">
              <span style="font-size:12px;">You</span>
              <span style="font-size:10px;color:var(--text-soft);">PM · fam candidate</span>
            </div>
          </div>
        </div>
      </header>

      <div class="app-main">
        <aside class="app-sidebar">
          <div class="nav-group-label">Workspace</div>
          <div class="nav-group">
            ${navItem("home", "Goals", "🎯")}
            ${navItem("insights", "Insights", "📈")}
            ${navItem("profile", "Profile", "🧑🏻‍💻")}
          </div>
          <div class="nav-group-label" style="margin-top:10px;">Demo controls</div>
          <div class="nav-group">
            <div class="nav-item" data-reset="true">
              <div class="nav-item-icon">🧹</div>
              <div>Reset local data</div>
            </div>
            <div class="nav-item" data-sample="true">
              <div class="nav-item-icon">✨</div>
              <div>Reload sample goals</div>
            </div>
          </div>
          <div class="sidebar-footer">
            Not connected to real money.<br/>
            Just a concept UI for how fam<br/>
            could do shared goals.
          </div>
        </aside>
        <main class="app-content">
          ${content}
        </main>
      </div>
    </div>
    ${
      state.toast
        ? `<div class="toast"><span>✅</span><span>${state.toast.message}</span></div>`
        : ""
    }
  `;

  // attach shell handlers
  document.querySelectorAll("[data-nav]").forEach((el) => {
    el.addEventListener("click", () => {
      const id = el.getAttribute("data-nav");
      if (id === "home") {
        state.view = "home";
        state.selectedGoalId = null;
      } else {
        state.view = id;
      }
      render();
    });
  });

  const resetBtn = document.querySelector("[data-reset]");
  if (resetBtn) {
    resetBtn.addEventListener("click", () => {
      localStorage.removeItem(STORAGE_KEY);
      state.goals = [];
      setToast("Cleared local data. Reload or use sample goals.");
      render();
    });
  }

  const sampleBtn = document.querySelector("[data-sample]");
  if (sampleBtn) {
    sampleBtn.addEventListener("click", () => {
      state.goals = sampleData();
      saveGoals();
      setToast("Sample goals loaded.");
      render();
    });
  }
};

/* Home view */
const renderHome = () => {
  const goals = state.goals;
  const active = goals.filter((g) => computeStatus(g) !== "completed");
  const completed = goals.filter((g) => computeStatus(g) === "completed");

  const totalSaved = goals.reduce((sum, g) => sum + (g.currentAmount || 0), 0);
  const avgHealth =
    goals.length === 0
      ? 0
      : Math.round(
          goals.reduce((sum, g) => sum + computeHealth(g), 0) / goals.length
        );

  const goalCard = (g) => {
    const pct = Math.min(100, Math.round((g.currentAmount / g.targetAmount) * 100));
    const left = daysLeft(g.deadline);
    const status = computeStatus(g);
    const statusClass =
      status === "onTrack"
        ? "status-pill status-ontrack"
        : status === "atRisk"
        ? "status-pill status-atrisk"
        : "status-pill status-completed";

    const statusText =
      status === "onTrack"
        ? "On track"
        : status === "atRisk"
        ? "At risk"
        : "Completed";

    return `
      <div class="goal-card" data-goalid="${g.id}">
        <div class="goal-card-header">
          <div class="goal-card-title">${g.emoji || "💸"} ${g.name}</div>
          <div class="${statusClass}">
            <span style="width:6px;height:6px;border-radius:999px;background:#0cf29c;"></span>
            ${statusText}
          </div>
        </div>
        <div class="goal-card-progress">
          ${formatCurrency(g.currentAmount)} of ${formatCurrency(g.targetAmount)} · ${pct}%
        </div>
        <div class="progress-bar">
          <div class="progress-bar-fill" style="width:${pct}%;"></div>
        </div>
        <div class="goal-card-meta">
          <span>${
            status === "completed"
              ? "Done 🎉"
              : left > 0
              ? left + " days left"
              : "Past deadline"
          }</span>
          <span style="opacity:0.8;font-size:10px;">${g.members.length} people</span>
        </div>
      </div>
    `;
  };

  const hero = `
    <section class="hero-card">
      <div class="hero-left">
        <div class="hero-kicker">Squad wallets · Gen Z money</div>
        <div class="hero-title">Turn shared plans into shared savings.</div>
        <div class="hero-subtitle">
          Create a group goal, invite friends, and track who is actually saving vs just talking.
        </div>
      </div>
      <div class="hero-right">
        <div class="hero-metric-pill">
          <span>Saved together so far</span>
          <strong>${formatCurrency(totalSaved)}</strong>
          <span style="font-size:10px;">Demo data only</span>
        </div>
        <div class="hero-metric-pill">
          <span>Avg goal health</span>
          <strong>${avgHealth}/100</strong>
          <span style="font-size:10px;">Most goals are ${
            avgHealth > 70 ? "on track 😎" : "recoverable 💪"
          }</span>
        </div>
        <button class="button-primary" id="btnCreateGoal">
          <span class="icon">➕</span>
          <span>New group goal</span>
        </button>
      </div>
    </section>
  `;

  const activeSection =
    active.length === 0
      ? `
      <div class="card">
        <div class="card-header">
          <div class="card-title">Active goals</div>
        </div>
        <div class="empty-state">
          No active goals yet. Start one with your friends and see it show up here.
          <br/><br/>
          <button class="button-primary" id="btnCreateGoalEmpty">
            <span class="icon">✨</span><span>Create your first goal</span>
          </button>
        </div>
      </div>
    `
      : `
      <div class="card">
        <div class="card-header">
          <div class="card-title">Active goals</div>
          <div class="card-subtitle">${active.length} group${
          active.length > 1 ? "s" : ""
        } in progress</div>
        </div>
        <div class="goals-grid">
          ${active.map(goalCard).join("")}
        </div>
      </div>
    `;

  const completedSection =
    completed.length === 0
      ? ""
      : `
      <div class="card">
        <div class="card-header">
          <div class="card-title">Completed goals</div>
          <div class="card-subtitle">${completed.length} flex moment${
          completed.length > 1 ? "s" : ""
        }</div>
        </div>
        <div class="goals-grid">
          ${completed.map(goalCard).join("")}
        </div>
      </div>
    `;

  const rightPanel = `
    <div class="card">
      <div class="card-header">
        <div>
          <div class="card-title">This week at a glance</div>
          <div class="card-subtitle">Mini PM console (demo only)</div>
        </div>
      </div>
      <ul class="simple-list">
        <li class="simple-list-item">
          <div>Goals created</div>
          <div><strong>${goals.length}</strong></div>
        </li>
        <li class="simple-list-item">
          <div>Completion rate</div>
          <div><strong>${
            goals.length === 0
              ? "0%"
              : Math.round((completed.length / goals.length) * 100) + "%"
          }</strong></div>
        </li>
        <li class="simple-list-item">
          <div>Active participants</div>
          <div><strong>${
            goals.reduce((set, g) => {
              g.members.forEach((m) => set.add(m.id));
              return set;
            }, new Set()).size
          }</strong></div>
        </li>
        <li class="simple-list-item">
          <div>Hypothesis</div>
          <div style="max-width:190px;text-align:right;">
            <span style="color:var(--text-soft);">
              Smart nudges on at-risk goals can lift completion by ~10–15%.
            </span>
          </div>
        </li>
      </ul>
    </div>
  `;

  const content = `
    ${hero}
    <section class="grid">
      <div style="display:flex;flex-direction:column;gap:10px;">
        ${activeSection}
        ${completedSection}
      </div>
      ${rightPanel}
    </section>
  `;

  renderShell(content);

  const btnCreate = document.getElementById("btnCreateGoal");
  if (btnCreate) {
    btnCreate.addEventListener("click", () => {
      resetDraft();
      state.view = "create1";
      render();
    });
  }

  const btnCreateEmpty = document.getElementById("btnCreateGoalEmpty");
  if (btnCreateEmpty) {
    btnCreateEmpty.addEventListener("click", () => {
      resetDraft();
      state.view = "create1";
      render();
    });
  }

  document.querySelectorAll("[data-goalid]").forEach((el) => {
    el.addEventListener("click", () => {
      const id = el.getAttribute("data-goalid");
      state.selectedGoalId = id;
      state.view = "goal";
      state.goalTab = "overview";
      render();
    });
  });
};

/* Create flow */
const renderCreateStep1 = () => {
  if (!state.draft) resetDraft();
  const draft = state.draft;

  const content = `
    <section class="hero-card">
      <div class="hero-left">
        <div class="hero-kicker">New group goal</div>
        <div class="hero-title">What are you saving for together?</div>
        <div class="hero-subtitle">
          Name the goal, pick a vibe and set how much you want to hit.
        </div>
      </div>
    </section>
    <section class="card">
      <div class="card-header">
        <div class="card-title">Step 1 · Basics</div>
        <div class="card-subtitle">Goal details that everyone will see</div>
      </div>
      <div class="form">
        <div class="form-row">
          <label class="form-label">Goal name</label>
          <input class="input" id="inpGoalName" placeholder="Goa Trip, PS5 Squad, NYE Party..." value="${draft.name ||
            ""}" />
        </div>
        <div class="form-row">
          <label class="form-label">Emoji</label>
          <input class="input" id="inpGoalEmoji" maxlength="2" value="${draft.emoji ||
            "💸"}" />
        </div>
        <div class="form-row">
          <label class="form-label">Category</label>
          <div class="chip-row" id="chipsCategory">
            ${["Travel", "Gaming", "Shopping", "Event", "Course", "Emergency"]
              .map(
                (cat) => `
              <div class="chip ${
                draft.category === cat ? "chip-selected" : ""
              }" data-cat="${cat}">${cat}</div>
            `
              )
              .join("")}
          </div>
        </div>
        <div class="form-row">
          <label class="form-label">Target amount</label>
          <input class="input" id="inpTarget" type="number" min="0" placeholder="e.g. 25000" value="${draft.targetAmount ||
            ""}" />
        </div>
        <div class="form-row">
          <label class="form-label">Deadline</label>
          <input class="input" id="inpDeadline" type="date" value="${draft.deadline ||
            ""}" />
        </div>
        <div class="button-row">
          <button class="button-secondary" id="btnCancelCreate">Cancel</button>
          <button class="button-primary" id="btnNextStep1">
            <span class="icon">➡️</span><span>Next: Squad</span>
          </button>
        </div>
      </div>
    </section>
  `;

  renderShell(content);

  document.getElementById("btnCancelCreate").addEventListener("click", () => {
    state.view = "home";
    state.draft = null;
    render();
  });

  document.getElementById("btnNextStep1").addEventListener("click", () => {
    const name = document.getElementById("inpGoalName").value.trim();
    const emoji = document.getElementById("inpGoalEmoji").value.trim() || "💸";
    const target = parseInt(document.getElementById("inpTarget").value || "0", 10);
    const deadline = document.getElementById("inpDeadline").value;

    if (!name || !target || !deadline) {
      setToast("Fill goal name, amount and deadline to continue.");
      return;
    }

    draft.name = name;
    draft.emoji = emoji;
    draft.targetAmount = target;
    draft.deadline = deadline;
    state.view = "create2";
    render();
  });

  document.querySelectorAll("[data-cat]").forEach((el) => {
    el.addEventListener("click", () => {
      const cat = el.getAttribute("data-cat");
      state.draft.category = cat;
      render();
    });
  });
};

const renderCreateStep2 = () => {
  if (!state.draft) resetDraft();
  const draft = state.draft;

  const membersList = draft.members
    .map(
      (m) => `
    <li class="simple-list-item">
      <div>${m.avatarEmoji} ${m.name}</div>
      <div>${m.role === "owner" ? "Owner" : "Member"}</div>
    </li>
  `
    )
    .join("");

  const content = `
    <section class="hero-card">
      <div class="hero-left">
        <div class="hero-kicker">New group goal</div>
        <div class="hero-title">Who is saving with you?</div>
        <div class="hero-subtitle">
          Add friends who'll be part of this goal. This is just a demo – no real invites are sent.
        </div>
      </div>
    </section>
    <section class="card">
      <div class="card-header">
        <div class="card-title">Step 2 · Squad</div>
        <div class="card-subtitle">Add or tweak your group</div>
      </div>
      <div class="form">
        <div class="form-row">
          <label class="form-label">Current members</label>
          <ul class="simple-list">
            ${membersList}
          </ul>
        </div>
        <div class="form-row">
          <label class="form-label">Add another member (demo only)</label>
          <input class="input" id="inpNewMemberName" placeholder="Friend name" />
        </div>
        <div class="form-row">
          <label class="form-label">Split type</label>
          <div class="chip-row" id="chipsSplit">
            ${[
              { id: "equal", label: "Equal split" },
              { id: "flexible", label: "Flexible split" },
            ]
              .map(
                (opt) => `
              <div class="chip ${
                draft.splitType === opt.id ? "chip-selected" : ""
              }" data-split="${opt.id}">${opt.label}</div>
            `
              )
              .join("")}
          </div>
        </div>
        <div class="button-row">
          <button class="button-secondary" id="btnBack1">Back</button>
          <button class="button-primary" id="btnNext2">
            <span class="icon">➡️</span><span>Next: Plan</span>
          </button>
        </div>
      </div>
    </section>
  `;

  renderShell(content);

  document.getElementById("btnBack1").addEventListener("click", () => {
    state.view = "create1";
    render();
  });

  document.getElementById("btnNext2").addEventListener("click", () => {
    const newMember = document.getElementById("inpNewMemberName").value.trim();
    if (newMember) {
      draft.members.push({
        id: "m" + uid(),
        name: newMember,
        avatarEmoji: "🧑🏽",
        role: "member",
      });
    }
    state.view = "create3";
    render();
  });

  document.querySelectorAll("[data-split]").forEach((el) => {
    el.addEventListener("click", () => {
      const s = el.getAttribute("data-split");
      draft.splitType = s;
      render();
    });
  });
};

const renderCreateStep3 = () => {
  if (!state.draft) resetDraft();
  const draft = state.draft;

  const perPerson =
    draft.members.length > 0 && draft.targetAmount
      ? Math.round(draft.targetAmount / draft.members.length)
      : 0;

  const deadlineDate = draft.deadline ? new Date(draft.deadline) : null;
  const daysToDeadline = deadlineDate
    ? daysBetween(new Date(), new Date(draft.deadline))
    : null;
  const weekly =
    daysToDeadline && daysToDeadline > 0
      ? Math.round(draft.targetAmount / (daysToDeadline / 7))
      : null;

  const content = `
    <section class="hero-card">
      <div class="hero-left">
        <div class="hero-kicker">New group goal</div>
        <div class="hero-title">How do you want to reach it?</div>
        <div class="hero-subtitle">
          This is just a planning view. In a real fam build, this would drive nudges and auto-debits.
        </div>
      </div>
    </section>
    <section class="card">
      <div class="card-header">
        <div class="card-title">Step 3 · Plan</div>
        <div class="card-subtitle">Light-weight simulator for your squad</div>
      </div>
      <div class="form">
        <div class="form-row">
          <label class="form-label">Summary</label>
          <div style="font-size:13px;color:var(--text-soft);">
            Target <strong>${formatCurrency(
              draft.targetAmount || 0
            )}</strong> split between <strong>${
    draft.members.length
  }</strong> people.
          </div>
        </div>
        <div class="form-row">
          <label class="form-label">Rough math</label>
          <ul class="simple-list">
            <li class="simple-list-item">
              <div>Per person (overall)</div>
              <div><strong>${formatCurrency(perPerson || 0)}</strong></div>
            </li>
            <li class="simple-list-item">
              <div>If saved weekly</div>
              <div><strong>${
                weekly ? formatCurrency(weekly) + "/week" : "--"
              }</strong></div>
            </li>
            <li class="simple-list-item">
              <div>Days to deadline</div>
              <div><strong>${daysToDeadline ?? "--"}</strong></div>
            </li>
          </ul>
        </div>
        <div class="button-row">
          <button class="button-secondary" id="btnBack2">Back</button>
          <button class="button-primary" id="btnCreate">
            <span class="icon">✅</span><span>Create goal</span>
          </button>
        </div>
      </div>
    </section>
  `;

  renderShell(content);

  document.getElementById("btnBack2").addEventListener("click", () => {
    state.view = "create2";
    render();
  });

  document.getElementById("btnCreate").addEventListener("click", () => {
    const g = {
      id: "g" + uid(),
      name: draft.name,
      emoji: draft.emoji || "💸",
      category: draft.category || "Goal",
      targetAmount: parseInt(draft.targetAmount || "0", 10),
      currentAmount: 0,
      deadline: new Date(draft.deadline).toISOString(),
      createdAt: new Date().toISOString(),
      splitType: draft.splitType,
      members: draft.members,
      contributions: [],
    };
    state.goals.push(g);
    saveGoals();
    state.selectedGoalId = g.id;
    state.view = "goal";
    state.goalTab = "overview";
    state.draft = null;
    setToast("Goal created (demo only).");
    render();
  });
};

/* Goal detail */
const renderGoalDetail = () => {
  const goal =
    state.goals.find((g) => g.id === state.selectedGoalId) || null;
  if (!goal) {
    state.view = "home";
    render();
    return;
  }

  const pct = Math.min(100, Math.round((goal.currentAmount / goal.targetAmount) * 100));
  const health = computeHealth(goal);
  const left = daysLeft(goal.deadline);
  const status = computeStatus(goal);

  const statusClass =
    status === "onTrack"
      ? "status-pill status-ontrack"
      : status === "atRisk"
      ? "status-pill status-atrisk"
      : "status-pill status-completed";

  const statusText =
    status === "onTrack" ? "On track" : status === "atRisk" ? "At risk" : "Completed";

  const tabs = [
    { id: "overview", label: "Overview" },
    { id: "contributions", label: "Contributions" },
    { id: "stats", label: "Squad stats" },
  ];

  const tabHtml = `
    <div class="tabs">
      ${tabs
        .map(
          (t) => `
        <div class="tab ${
          state.goalTab === t.id ? "tab-active" : ""
        }" data-tab="${t.id}">${t.label}</div>
      `
        )
        .join("")}
    </div>
  `;

  const overviewContent = `
    <div style="display:flex;gap:12px;align-items:center;margin-top:6px;">
      <div class="circle-progress">
        <div class="circle-progress-inner">
          <strong>${pct}%</strong>
          <span style="font-size:11px;">${formatCurrency(
            goal.currentAmount
          )}</span>
          <span style="font-size:10px;color:var(--text-soft);">of ${formatCurrency(
    goal.targetAmount
  )}</span>
        </div>
      </div>
      <div style="font-size:13px;color:var(--text-soft);">
        <div style="margin-bottom:4px;">
          Deadline <strong>${formatDate(goal.deadline)}</strong> · ${
    left > 0 ? left + " days left" : "past deadline"
  }
        </div>
        <div style="margin-bottom:4px;">
          Split type: <strong>${goal.splitType}</strong> · ${
    goal.members.length
  } people in this goal
        </div>
        <div>
          Goal health: <strong>${health}/100</strong> ·
          <span style="opacity:0.9;">${
            health > 75
              ? "looking solid 😎"
              : health > 55
              ? "needs a bit of focus 💪"
              : "rescue time 🚨"
          }</span>
        </div>
      </div>
    </div>
  `;

  const contributionsByMember = goal.members.map((m) => {
    const total = goal.contributions
      .filter((c) => c.memberId === m.id)
      .reduce((sum, c) => sum + c.amount, 0);
    return { member: m, total };
  });

  const contributionsContent = `
    <div style="margin-top:8px;">
      ${
        goal.contributions.length === 0
          ? `<div class="empty-state">
               No contributions logged in this demo yet.
               Use the button below to simulate who is adding money.
             </div>`
          : `
             <table class="table">
               <thead>
                 <tr>
                   <th>Date</th><th>Member</th><th>Amount</th><th>Type</th>
                 </tr>
               </thead>
               <tbody>
                 ${goal.contributions
                   .slice()
                   .sort((a, b) => new Date(b.date) - new Date(a.date))
                   .map((c) => {
                     const m = goal.members.find((mm) => mm.id === c.memberId);
                     return `
                       <tr>
                         <td>${formatDate(c.date)}</td>
                         <td>${m ? m.avatarEmoji + " " + m.name : "Unknown"}</td>
                         <td>${formatCurrency(c.amount)}</td>
                         <td>${c.source}</td>
                       </tr>
                     `;
                   })
                   .join("")}
               </tbody>
             </table>
           `
      }
      <div class="button-row" style="margin-top:10px;">
        <button class="button-primary" id="btnAddContribution">
          <span class="icon">➕</span><span>Add fake contribution</span>
        </button>
      </div>
    </div>
  `;

  const statsContent = `
    <div style="margin-top:8px;">
      <div class="card-subtitle" style="margin-bottom:6px;">Per-person totals (demo only)</div>
      <ul class="simple-list">
        ${contributionsByMember
          .map(
            ({ member, total }) => `
          <li class="simple-list-item">
            <div>${member.avatarEmoji} ${member.name}</div>
            <div><strong>${formatCurrency(total)}</strong></div>
          </li>
        `
          )
          .join("")}
      </ul>
      <div style="font-size:11px;color:var(--text-soft);margin-top:6px;">
        In a real fam build, this view would power streaks, badges and friendly roasting.
      </div>
    </div>
  `;

  const tabContent =
    state.goalTab === "overview"
      ? overviewContent
      : state.goalTab === "contributions"
      ? contributionsContent
      : statsContent;

  const content = `
    <section class="hero-card">
      <div class="hero-left">
        <div class="hero-kicker">Group goal</div>
        <div class="hero-title">${goal.emoji || "💸"} ${goal.name}</div>
        <div class="hero-subtitle">
          Shared savings for <strong>${goal.category}</strong> · ${
    goal.members.length
  } people · created ${formatDate(goal.createdAt)}.
        </div>
      </div>
      <div class="hero-right">
        <div class="hero-metric-pill">
          <span>Status</span>
          <span class="${statusClass}" style="border:none;padding:0;background:none;">
            ${statusText}
          </span>
          <span style="font-size:10px;">Health ${health}/100</span>
        </div>
        <button class="button-secondary" id="btnBackToHome">← All goals</button>
      </div>
    </section>
    <section class="card">
      <div class="card-header">
        <div class="card-title">Goal details</div>
      </div>
      ${tabHtml}
      ${tabContent}
    </section>
  `;

  renderShell(content);

  document.getElementById("btnBackToHome").addEventListener("click", () => {
    state.view = "home";
    state.selectedGoalId = null;
    render();
  });

  document.querySelectorAll("[data-tab]").forEach((el) => {
    el.addEventListener("click", () => {
      const id = el.getAttribute("data-tab");
      state.goalTab = id;
      render();
    });
  });

  const btnAddContribution = document.getElementById("btnAddContribution");
  if (btnAddContribution) {
    btnAddContribution.addEventListener("click", () => {
      if (!goal.members.length) return;
      const randMember =
        goal.members[Math.floor(Math.random() * goal.members.length)];
      const amount = Math.round(500 + Math.random() * 2500);
      const contrib = {
        id: "c" + uid(),
        memberId: randMember.id,
        amount,
        date: new Date().toISOString(),
        source: "manual",
      };
      goal.contributions.push(contrib);
      goal.currentAmount += amount;
      saveGoals();
      setToast(`Added ${formatCurrency(amount)} for ${randMember.name} (demo only).`);
      render();
    });
  }
};

/* Insights view with richer metrics */
const renderInsights = () => {
  const goals = state.goals;
  const completed = goals.filter((g) => computeStatus(g) === "completed");
  const active = goals.filter((g) => computeStatus(g) !== "completed");
  const onTrack = active.filter((g) => computeStatus(g) === "onTrack");
  const atRisk = active.filter((g) => computeStatus(g) === "atRisk");

  const avgHealth =
    goals.length === 0
      ? 0
      : Math.round(
          goals.reduce((sum, g) => sum + computeHealth(g), 0) / goals.length
        );

  // Category breakdown
  const categoryMap = {};
  goals.forEach((g) => {
    categoryMap[g.category] = (categoryMap[g.category] || 0) + 1;
  });
  const categoryRows = Object.entries(categoryMap)
    .map(
      ([cat, count]) => `
    <li class="simple-list-item">
      <div>${cat}</div>
      <div><strong>${count}</strong></div>
    </li>
  `
    )
    .join("");

  const content = `
    <section class="hero-card">
      <div class="hero-left">
        <div class="hero-kicker">PM console (demo)</div>
        <div class="hero-title">How are your squad goals behaving?</div>
        <div class="hero-subtitle">
          This is the internal view you'd use as a PM at fam to track activation, retention & goal health.
        </div>
      </div>
    </section>
    <section class="grid">
      <div class="card">
        <div class="card-header">
          <div class="card-title">Core metrics</div>
        </div>
        <ul class="simple-list">
          <li class="simple-list-item">
            <div>Total goals created</div>
            <div><strong>${goals.length}</strong></div>
          </li>
          <li class="simple-list-item">
            <div>Active · on track / at risk</div>
            <div><strong>${onTrack.length}</strong> on track · <strong>${atRisk.length}</strong> at risk</div>
          </li>
          <li class="simple-list-item">
            <div>Completed</div>
            <div><strong>${completed.length}</strong></div>
          </li>
          <li class="simple-list-item">
            <div>Avg goal health</div>
            <div><strong>${avgHealth}/100</strong></div>
          </li>
          <li class="simple-list-item">
            <div>Rough completion rate</div>
            <div><strong>${
              goals.length === 0
                ? "0%"
                : Math.round((completed.length / goals.length) * 100) + "%"
            }</strong></div>
          </li>
        </ul>
      </div>
      <div class="card">
        <div class="card-header">
          <div class="card-title">Experiment ideas</div>
        </div>
        <ul class="simple-list">
          <li class="simple-list-item">
            <div>Auto-nudges</div>
            <div style="max-width:190px;text-align:right;">
              <span style="color:var(--text-soft);">
                If goal health drops below 60, trigger a personalised nudge.
              </span>
            </div>
          </li>
          <li class="simple-list-item">
            <div>Boosters</div>
            <div style="max-width:190px;text-align:right;">
              <span style="color:var(--text-soft);">
                Limited-time bonus for making a booster contribution on weekends.
              </span>
            </div>
          </li>
          <li class="simple-list-item">
            <div>Onboarding</div>
            <div style="max-width:190px;text-align:right;">
              <span style="color:var(--text-soft);">
                A/B test asking users to create a first goal vs join a template goal.
              </span>
            </div>
          </li>
        </ul>
      </div>
    </section>
    <section class="grid" style="margin-top:6px;">
      <div class="card">
        <div class="card-header">
          <div class="card-title">Category mix</div>
          <div class="card-subtitle">Where squads are saving</div>
        </div>
        <ul class="simple-list">
          ${
            categoryRows ||
            '<li class="simple-list-item"><div>No goals yet</div><div>--</div></li>'
          }
        </ul>
      </div>
      <div class="card">
        <div class="card-header">
          <div class="card-title">Ops alerts</div>
          <div class="card-subtitle">Potential fires to look at</div>
        </div>
        <ul class="simple-list">
          <li class="simple-list-item">
            <div>At-risk goals</div>
            <div><strong>${atRisk.length}</strong></div>
          </li>
          <li class="simple-list-item">
            <div>High-value goals (&gt; ₹30k)</div>
            <div><strong>${
              goals.filter((g) => g.targetAmount > 30000).length
            }</strong></div>
          </li>
          <li class="simple-list-item">
            <div>Suggestion</div>
            <div style="max-width:190px;text-align:right;">
              <span style="color:var(--text-soft);">
                Prioritise nudges for at-risk + high-ticket goals to drive revenue and delight.
              </span>
            </div>
          </li>
        </ul>
      </div>
    </section>
  `;

  renderShell(content);
};

/* Profile view with clearer value */
const renderProfile = () => {
  const goals = state.goals;

  const youId = "m1"; // in this demo, m1 is "you"
  const myGoals = goals.filter((g) => g.members.some((m) => m.id === youId));
  const activeMy = myGoals.filter((g) => computeStatus(g) !== "completed");
  const completedMy = myGoals.filter((g) => computeStatus(g) === "completed");

  const myContributionTotal = myGoals.reduce((sum, g) => {
    return (
      sum +
      g.contributions
        .filter((c) => c.memberId === youId)
        .reduce((s, c) => s + c.amount, 0)
    );
  }, 0);

  const totalGroupSavings = myGoals.reduce(
    (sum, g) => sum + (g.currentAmount || 0),
    0
  );

  const persona =
    myContributionTotal === 0
      ? "Observer"
      : myContributionTotal < totalGroupSavings / 4
      ? "Chill saver"
      : myContributionTotal < totalGroupSavings / 2
      ? "Solid contributor"
      : "Goal captain";

  const content = `
    <section class="hero-card">
      <div class="hero-left">
        <div class="hero-kicker">Profile</div>
        <div class="hero-title">You · PM candidate at fam</div>
        <div class="hero-subtitle">
          This is a lightweight account-style view to show how we'd summarise your impact across goals.
        </div>
      </div>
    </section>
    <section class="grid">
      <div class="card">
        <div class="card-header">
          <div class="card-title">Squad footprint</div>
        </div>
        <ul class="simple-list">
          <li class="simple-list-item">
            <div>Goals you're part of</div>
            <div><strong>${myGoals.length}</strong></div>
          </li>
          <li class="simple-list-item">
            <div>Currently active</div>
            <div><strong>${activeMy.length}</strong></div>
          </li>
          <li class="simple-list-item">
            <div>Completed with your squad</div>
            <div><strong>${completedMy.length}</strong></div>
          </li>
          <li class="simple-list-item">
            <div>Total saved across your groups</div>
            <div><strong>${formatCurrency(totalGroupSavings)}</strong></div>
          </li>
        </ul>
      </div>
      <div class="card">
        <div class="card-header">
          <div class="card-title">Your contribution</div>
        </div>
        <ul class="simple-list">
          <li class="simple-list-item">
            <div>Your total contributions</div>
            <div><strong>${formatCurrency(myContributionTotal)}</strong></div>
          </li>
          <li class="simple-list-item">
            <div>Your saver persona</div>
            <div><strong>${persona}</strong></div>
          </li>
          <li class="simple-list-item">
            <div>Concept note</div>
            <div style="max-width:210px;text-align:right;color:var(--text-soft);">
              In a live build this space can power streaks, badges and rewards personalised to you.
            </div>
          </li>
        </ul>
      </div>
    </section>
  `;

  renderShell(content);
};

/* Main render switch */
const render = () => {
  if (state.view === "home") renderHome();
  else if (state.view === "create1") renderCreateStep1();
  else if (state.view === "create2") renderCreateStep2();
  else if (state.view === "create3") renderCreateStep3();
  else if (state.view === "goal") renderGoalDetail();
  else if (state.view === "insights") renderInsights();
  else if (state.view === "profile") renderProfile();
  else renderHome();
};

document.addEventListener("DOMContentLoaded", () => {
  render();
});
