const { createApp, ref, reactive, onMounted, nextTick, computed } = Vue;
const { createRouter, createWebHashHistory } = VueRouter;

// --- Global State ---
const globalState = reactive({
  toasts: [],
  user: null,
});

function addToast(msg, type = 'info') {
  const id = Date.now();
  globalState.toasts.push({ id, msg, type });
  setTimeout(() => {
    globalState.toasts = globalState.toasts.filter(t => t.id !== id);
  }, 3000);
}

const mockDatabases = [
  { id: 1, name: 'production-db-01', status: 'Active', size: '42.5 GB', region: 'us-east-1' },
  { id: 2, name: 'staging-cache', status: 'Active', size: '12.0 GB', region: 'eu-west-1' },
  { id: 3, name: 'analytics-warehouse', status: 'Stopped', size: '105.2 GB', region: 'ap-south-1' },
];

// --- Components ---

const ToastContainer = {
  template: `
    <div class="toast-container">
      <div v-for="toast in globalState.toasts" :key="toast.id" class="toast">
        <i data-lucide="info" v-if="toast.type==='info'"></i>
        <i data-lucide="check-circle" v-if="toast.type==='success'"></i>
        <i data-lucide="alert-circle" v-if="toast.type==='error'"></i>
        <span>{{ toast.msg }}</span>
      </div>
    </div>
  `,
  setup() {
    return { globalState };
  },
  updated() { lucide.createIcons(); }
};

const Navbar = {
  template: `
    <nav class="navbar">
      <router-link to="/" class="brand">
        <i data-lucide="database" class="brand-icon"></i>
        <span>Serverless<span style="color:var(--text-muted)">DB</span></span>
      </router-link>
      <div class="nav-links">
        <router-link to="/" class="nav-link">Home</router-link>
        <a href="#features" class="nav-link">Features</a>
        <a href="#pricing" class="nav-link">Pricing</a>
        <router-link v-if="!globalState.user" to="/auth" class="btn btn-primary" style="padding: 0.5rem 1rem">
          Get Started
        </router-link>
        <router-link v-if="globalState.user" to="/dashboard/home" class="btn btn-outline" style="padding: 0.5rem 1rem">
          Go to Console
        </router-link>
      </div>
    </nav>
  `,
  setup() { return { globalState }; }
};

// --- Pages ---

const LandingPage = {
  template: `
    <div>
      <Navbar />
      <header class="hero fade-in">
        <h1 class="hero-title">Manage your databases without servers</h1>
        <p class="hero-subtitle">Auto-scaling, highly available, and pay-as-you-go. The ultimate zero-devops database platform designed for modern applications.</p>
        <div class="hero-ctas">
          <router-link to="/auth" class="btn btn-primary btn-lg">Get Started</router-link>
          <a href="#api-mock" class="btn btn-outline btn-lg">View Docs</a>
        </div>
      </header>

      <section id="features" class="feature-grid fade-in">
        <div class="card">
          <div class="feature-icon"><i data-lucide="zap"></i></div>
          <h3 class="feature-title">Auto-Scaling</h3>
          <p class="feature-desc">Dynamically scale storage and compute resources based on real-time application demand without zero downtime.</p>
        </div>
        <div class="card">
          <div class="feature-icon"><i data-lucide="credit-card"></i></div>
          <h3 class="feature-title">Pay-as-you-go</h3>
          <p class="feature-desc">Stop paying for idle resources. Our true serverless architecture bills you only for the exact queries you run.</p>
        </div>
        <div class="card">
          <div class="feature-icon"><i data-lucide="activity"></i></div>
          <h3 class="feature-title">Monitoring</h3>
          <p class="feature-desc">Real-time dashboards, deep query analytics, and slow-query alerting out of the box.</p>
        </div>
        <div class="card">
          <div class="feature-icon"><i data-lucide="shield"></i></div>
          <h3 class="feature-title">Fort Knox Security</h3>
          <p class="feature-desc">Enterprise-grade encryption at rest and in transit, with granular row-level access controls.</p>
        </div>
      </section>

      <section class="hero" style="padding: 4rem 2rem;">
        <h2>Built with Modern Tools</h2>
        <p class="hero-subtitle">Seamless integration with AWS Lambda, Vercel, Supabase, and more.</p>
        <div style="display:flex; justify-content:center; gap: 2rem; color: var(--text-muted); font-size: 2rem;">
          <i data-lucide="cloud"></i> <i data-lucide="box"></i> <i data-lucide="cpu"></i>
        </div>
      </section>

      <section id="pricing" class="pricing-grid fade-in">
        <div class="pricing-card">
          <h3 class="price-title">Starter</h3>
          <div class="price-amount">$0<span>/mo</span></div>
          <ul class="price-features">
            <li><i data-lucide="check"></i> 5 GB Storage</li>
            <li><i data-lucide="check"></i> 10M Reads/month</li>
            <li><i data-lucide="check"></i> Community Support</li>
          </ul>
          <button class="btn btn-outline" style="width:100%">Choose Starter</button>
        </div>
        <div class="pricing-card popular">
          <h3 class="price-title">Pro</h3>
          <div class="price-amount">$29<span>/mo</span></div>
          <ul class="price-features">
            <li><i data-lucide="check"></i> 50 GB Storage</li>
            <li><i data-lucide="check"></i> 100M Reads/month</li>
            <li><i data-lucide="check"></i> Priority Email Support</li>
            <li><i data-lucide="check"></i> Point-in-time Recovery</li>
          </ul>
          <button class="btn btn-primary" style="width:100%">Choose Pro</button>
        </div>
        <div class="pricing-card">
          <h3 class="price-title">Enterprise</h3>
          <div class="price-amount">Custom</div>
          <ul class="price-features">
            <li><i data-lucide="check"></i> Unlimited Storage</li>
            <li><i data-lucide="check"></i> Custom SLAs</li>
            <li><i data-lucide="check"></i> Dedicated Account Mgr</li>
            <li><i data-lucide="check"></i> VPC Peering</li>
          </ul>
          <button class="btn btn-outline" style="width:100%">Contact Sales</button>
        </div>
      </section>
    </div>
  `
};

const AuthPage = {
  template: `
    <div>
      <Navbar />
      <div class="auth-container fade-in">
        <div class="auth-card">
          <h2 class="auth-title">{{ isLogin ? 'Welcome Back' : 'Create Account' }}</h2>
          <form @submit.prevent="handleAuth">
            <div class="form-group" v-if="!isLogin">
              <label class="form-label">Name</label>
              <input type="text" class="form-input" placeholder="John Doe" required>
            </div>
            <div class="form-group">
              <label class="form-label">Email</label>
              <input type="email" class="form-input" placeholder="john@example.com" required>
            </div>
            <div class="form-group">
              <label class="form-label">Password</label>
              <input type="password" v-model="pwd" class="form-input" placeholder="••••••••" required>
            </div>
            <button type="submit" class="btn btn-primary" style="width:100%; margin-top: 1rem;">
              {{ isLogin ? 'Sign In' : 'Sign Up' }}
            </button>
          </form>
          <div style="text-align:center; margin-top: 1.5rem; color: var(--text-muted); font-size: 0.9rem;">
            {{ isLogin ? "Don't have an account?" : "Already have an account?" }}
            <a href="#" @click.prevent="isLogin = !isLogin" style="color:var(--accent-cyan)">
              {{ isLogin ? 'Sign up' : 'Login' }}
            </a>
          </div>
        </div>
      </div>
    </div>
  `,
  setup() {
    const isLogin = ref(true);
    const pwd = ref('');
    const router = VueRouter.useRouter();

    const handleAuth = () => {
      // Mock auth logic
      if (pwd.value.length < 3) {
        addToast('Password must be at least 3 characters', 'error');
        return;
      }
      globalState.user = { email: 'user@example.com' };
      addToast('Authentication successful!', 'success');
      router.push('/dashboard/home');
    };
    return { isLogin, pwd, handleAuth };
  }
};

const DashboardLayout = {
  template: `
    <div class="app-container">
      <nav class="navbar" style="border-bottom: 1px solid var(--border-color); background: var(--bg-panel)">
        <router-link to="/" class="brand">
          <i data-lucide="database" class="brand-icon"></i>
          <span>Serverless<span style="color:var(--text-muted)">DB Console</span></span>
        </router-link>
        <div class="nav-links">
          <span style="color: var(--text-muted); font-size: 0.85rem">admin@example.com</span>
          <button @click="logout" class="btn btn-ghost btn-sm"><i data-lucide="log-out" style="width:16px;height:16px"></i></button>
        </div>
      </nav>
      <div class="dashboard-container">
        <aside class="sidebar">
          <div class="sidebar-nav">
             <router-link to="/dashboard/home" class="sidebar-item"><i data-lucide="home"></i> Home</router-link>
             <router-link to="/dashboard/databases" class="sidebar-item"><i data-lucide="server"></i> Databases</router-link>
             <router-link to="/dashboard/queries" class="sidebar-item"><i data-lucide="terminal"></i> Query Editor</router-link>
             <router-link to="/dashboard/analytics" class="sidebar-item"><i data-lucide="pie-chart"></i> Analytics</router-link>
             <router-link to="/dashboard/settings" class="sidebar-item"><i data-lucide="settings"></i> Settings</router-link>
          </div>
        </aside>
        <main class="dashboard-content fade-in">
          <router-view></router-view>
        </main>
      </div>
    </div>
  `,
  setup() {
    const router = VueRouter.useRouter();
    const logout = () => {
      globalState.user = null;
      addToast('Logged out');
      router.push('/');
    };
    return { logout };
  }
};

const DBHome = {
  template: `
    <div>
      <div class="page-header">
        <h2 class="page-title">Databases</h2>
        <button class="btn btn-primary" @click="showModal = true"><i data-lucide="plus"></i> Create Database</button>
      </div>
      <div class="card" style="padding: 0; overflow-x: auto;">
        <table class="data-table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Status</th>
              <th>Size</th>
              <th>Region</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="db in dbs" :key="db.id">
              <td style="font-weight: 500"><i data-lucide="database" style="width:16px; margin-right:8px; color:var(--text-muted); vertical-align:middle"></i>{{ db.name }}</td>
              <td>
                <span :class="['status-badge', db.status === 'Active' ? 'status-active' : 'status-stopped']">
                  <span class="status-dot"></span> {{ db.status }}
                </span>
              </td>
              <td>{{ db.size }}</td>
              <td>{{ db.region }}</td>
              <td>
                <button class="btn btn-ghost" style="padding:0.25rem"><i data-lucide="more-vertical" style="width:18px"></i></button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <div class="modal-overlay" v-if="showModal">
        <div class="modal-content">
          <h3 style="margin-bottom:1.5rem; font-size:1.25rem;">Create New Database</h3>
          <div class="form-group">
            <label class="form-label">Database Name</label>
            <input type="text" v-model="newDbName" class="form-input" placeholder="e.g. analytics-prod">
          </div>
          <div class="form-group">
            <label class="form-label">Region</label>
            <select class="form-input" v-model="newDbRegion">
              <option value="us-east-1">US East (N. Virginia)</option>
              <option value="eu-west-1">EU (Ireland)</option>
              <option value="ap-south-1">Asia Pacific (Mumbai)</option>
            </select>
          </div>
          <div style="display:flex; justify-content:flex-end; gap: 1rem; margin-top: 2rem;">
            <button class="btn btn-ghost" @click="showModal = false">Cancel</button>
            <button class="btn btn-primary" @click="createDb">Create Instance</button>
          </div>
        </div>
      </div>
    </div>
  `,
  setup() {
    const dbs = ref(mockDatabases);
    const showModal = ref(false);
    const newDbName = ref('');
    const newDbRegion = ref('us-east-1');

    const createDb = () => {
      if(!newDbName.value) { addToast('Name required', 'error'); return; }
      dbs.value.push({
        id: Date.now(),
        name: newDbName.value,
        status: 'Active',
        size: '0.1 GB', // fresh db
        region: newDbRegion.value
      });
      addToast('Database created successfully!', 'success');
      showModal.value = false;
      newDbName.value = '';
    }

    return { dbs, showModal, newDbName, newDbRegion, createDb };
  }
};

const QueryEditor = {
  template: `
    <div style="height: 100%;">
      <div class="page-header">
        <h2 class="page-title">Query Editor</h2>
        <div style="display:flex; gap: 1rem;">
          <select class="form-input" style="width: 200px;">
            <option>production-db-01</option>
            <option>staging-cache</option>
          </select>
          <button class="btn btn-primary" @click="runQuery"><i data-lucide="play"></i> Run Query</button>
        </div>
      </div>

      <div class="editor-container">
        <div class="editor-pane">
           <div class="editor-header">
             <span>Query 1</span>
             <span>SQL</span>
           </div>
           <textarea class="editor-body" v-model="query" spellcheck="false"></textarea>
        </div>
        
        <div class="editor-pane logs-pane">
           <div class="editor-header border-b">
             <span><i data-lucide="terminal" style="width:14px; margin-right:4px; vertical-align:middle;"></i> Logs</span>
           </div>
           <div style="padding: 1rem; overflow-y:auto; flex:1">
             <div v-for="log in logs" :key="log.id" class="log-line">
               <span class="log-time">{{ log.time }}</span>
               <span :class="'log-msg-' + log.type">{{ log.msg }}</span>
             </div>
             <div v-if="logs.length === 0" style="color:var(--text-muted); font-size:0.85rem;">No recent executions.</div>
           </div>
        </div>
      </div>
      
      <!-- Mock Results Table Area -->
      <div v-if="showResults" class="card fade-in" style="margin-top: 1.5rem; padding: 0; overflow:hidden">
        <div class="editor-header" style="background:var(--bg-panel)">
          <span>Query Results (3 rows)</span>
          <span style="color: var(--accent-green)">Success (14ms)</span>
        </div>
        <table class="data-table">
          <thead><tr><th>id</th><th>email</th><th>created_at</th></tr></thead>
          <tbody>
            <tr><td>1</td><td>admin@system.local</td><td>2023-01-10</td></tr>
            <tr><td>2</td><td>john@example.com</td><td>2023-02-15</td></tr>
            <tr><td>3</td><td>jane@doe.co</td><td>2023-03-22</td></tr>
          </tbody>
        </table>
      </div>
    </div>
  `,
  setup() {
    const query = ref("SELECT * FROM users\nWHERE status = 'active'\nORDER BY created_at DESC\nLIMIT 10;");
    const logs = ref([]);
    const showResults = ref(false);

    const runQuery = () => {
      showResults.value = false;
      const t = new Date().toLocaleTimeString();
      logs.value.push({ id: Date.now(), time: t, msg: 'Executing query...', type: 'info' });
      addToast('Query initiated');
      
      setTimeout(() => {
        const tf = new Date().toLocaleTimeString();
        logs.value.push({ id: Date.now() + 1, time: tf, msg: 'Query executed successfully. 3 rows fetched in 14ms.', type: 'success' });
        showResults.value = true;
      }, 700);
    };

    return { query, logs, runQuery, showResults };
  }
};


// Dummy Placeholders
const PlaceholderPage = {
  template: `<div style="color:var(--text-muted)">This section is under construction.</div>`
}

// --- Router ---
const routes = [
  { path: '/', component: LandingPage },
  { path: '/auth', component: AuthPage },
  { 
    path: '/dashboard', 
    component: DashboardLayout,
    children: [
      { path: 'home', component: DBHome },
      { path: 'databases', component: DBHome },
      { path: 'queries', component: QueryEditor },
      { path: 'analytics', component: PlaceholderPage },
      { path: 'settings', component: PlaceholderPage },
    ]
  }
];

const router = createRouter({
  history: createWebHashHistory(),
  routes
});

// App Initiation
const app = createApp({
  template: `
    <div>
      <router-view></router-view>
      <ToastContainer />
    </div>
  `,
  updated() {
    this.$nextTick(() => { lucide.createIcons(); });
  }
});

app.use(router);

// Hack to ensure icons render properly initially and after routing
router.afterEach(() => {
  setTimeout(() => {
    lucide.createIcons();
  }, 100);
});

app.mount('#app');
