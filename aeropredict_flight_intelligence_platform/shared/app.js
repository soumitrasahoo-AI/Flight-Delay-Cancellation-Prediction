(function () {
  'use strict';

  window.AEROPREDICT_API_BASE = window.AEROPREDICT_API_BASE || 'http://127.0.0.1:8000';

  if (window.lucide && typeof window.lucide.createIcons === 'function') {
    window.lucide.createIcons();
  }

  var VALID_VIEWS = { login: true, landing: true, dashboard: true, predict: true };
  var currentView = 'login';

  // =========================================================================
  // Loading Overlay Helper (used for backend API calls)
  // =========================================================================
  var loaderEl = document.getElementById('page-transition-loader');
  var loaderStatusEl = document.getElementById('page-transition-status');
  var activeRequests = 0;

  function showLoader(msg) {
    if (!loaderEl) return;
    if (loaderStatusEl && msg) loaderStatusEl.textContent = msg;
    loaderEl.classList.remove('hidden', 'pointer-events-none');
    requestAnimationFrame(function () {
      loaderEl.classList.remove('opacity-0');
      loaderEl.classList.add('opacity-100');
    });
  }

  function hideLoader() {
    if (!loaderEl) return;
    loaderEl.classList.add('hidden', 'opacity-0', 'pointer-events-none');
    loaderEl.classList.remove('opacity-100');
  }

  window.aeroLoader = { show: showLoader, hide: hideLoader };

  if (window.fetch) {
    var origFetch = window.fetch.bind(window);
    window.fetch = function (input, init) {
      var url = typeof input === 'string' ? input : (input && input.url) || '';
      var isServerCall = url.indexOf('/api/') !== -1 || url.indexOf(window.AEROPREDICT_API_BASE) !== -1;
      if (!isServerCall) return origFetch(input, init);
      activeRequests += 1;
      showLoader('Connecting to server...');
      return origFetch(input, init).finally(function () {
        activeRequests = Math.max(0, activeRequests - 1);
        if (activeRequests === 0) hideLoader();
      });
    };
  }

  // =========================================================================
  // Single-Website Router (#login -> #landing -> #dashboard -> #predict)
  // =========================================================================
  var viewLogin = document.getElementById('view-login');
  var viewLanding = document.getElementById('view-landing');
  var appShell = document.getElementById('app-shell');
  var viewDashboard = document.getElementById('view-dashboard');
  var viewPredict = document.getElementById('view-predict');
  var navOverview = document.getElementById('nav-overview');
  var navPredict = document.getElementById('nav-predict');
  var headerTitle = document.getElementById('shell-header-title');
  var headerSubtitle = document.getElementById('shell-header-subtitle');
  var modeBadge = document.getElementById('shell-mode-badge');
  var sidebarEl = document.getElementById('app-sidebar');
  var sidebarBackdrop = document.getElementById('sidebar-backdrop');
  var mobileNavEl = document.getElementById('mobile-nav');
  var mobileMenuBtn = document.getElementById('mobile-menu-btn');
  var planeCursorEl = document.getElementById('plane-cursor');

  function closeDrawers() {
    if (sidebarEl) sidebarEl.classList.add('-translate-x-full');
    if (sidebarBackdrop) sidebarBackdrop.classList.add('hidden');
    if (mobileNavEl) mobileNavEl.classList.add('hidden');
    if (mobileMenuBtn) mobileMenuBtn.setAttribute('aria-expanded', 'false');
  }

  function setNavActive(el, isActive) {
    if (!el) return;
    el.classList.toggle('bg-primary', isActive);
    el.classList.toggle('text-on-primary', isActive);
    el.classList.toggle('text-on-surface-variant', !isActive);
    el.classList.toggle('hover:text-on-surface', !isActive);
    el.classList.toggle('hover:bg-surface-container', !isActive);
    if (isActive) {
      el.setAttribute('aria-current', 'page');
    } else {
      el.removeAttribute('aria-current');
    }
  }

  function showView(viewName, scrollTargetId, updateHash) {
    if (!VALID_VIEWS[viewName]) viewName = 'login';
    currentView = viewName;
    closeDrawers();

    viewLogin.classList.toggle('hidden', viewName !== 'login');
    viewLogin.classList.toggle('flex', viewName === 'login');

    viewLanding.classList.toggle('hidden', viewName !== 'landing');
    viewLanding.classList.toggle('flex', viewName === 'landing');

    var inWorkspace = viewName === 'dashboard' || viewName === 'predict';
    appShell.classList.toggle('hidden', !inWorkspace);
    appShell.classList.toggle('flex', inWorkspace);

    if (inWorkspace) {
      viewDashboard.classList.toggle('hidden', viewName !== 'dashboard');
      viewPredict.classList.toggle('hidden', viewName !== 'predict');
      setNavActive(navOverview, viewName === 'dashboard');
      setNavActive(navPredict, viewName === 'predict');

      if (viewName === 'dashboard') {
        if (headerTitle) headerTitle.textContent = 'Flight Operations Overview';
        if (headerSubtitle) headerSubtitle.textContent = 'Dec 6, 2026 · Sample Telemetry Mode';
        if (modeBadge) modeBadge.textContent = 'Sample Data';
      } else {
        if (headerTitle) headerTitle.textContent = 'Flight Delay & Cancellation Prediction';
        if (headerSubtitle) headerSubtitle.textContent = 'Dec 6, 2026 · ML Inference Workspace';
        if (modeBadge) modeBadge.textContent = 'Schema Preview';
      }
    }

    if (viewName !== 'landing' && planeCursorEl) {
      planeCursorEl.classList.add('hidden');
      document.body.classList.remove('plane-cursor-active');
    }

    var titles = {
      login: 'Sign In or Create Account — AeroPredict',
      landing: 'AeroPredict — Flight Delay & Cancellation Prediction Platform',
      dashboard: 'Overview — AeroPredict',
      predict: 'Predict Delay — AeroPredict'
    };
    document.title = titles[viewName] || 'AeroPredict';

    if (updateHash !== false && window.location.hash !== '#' + viewName) {
      history.pushState({ view: viewName }, '', '#' + viewName);
    }

    if (scrollTargetId) {
      requestAnimationFrame(function () {
        var target = document.getElementById(scrollTargetId);
        if (target) {
          target.scrollIntoView({ behavior: 'smooth', block: 'start' });
          if (scrollTargetId === 'flight-search') {
            var input = document.getElementById('flight-search-input');
            if (input) input.focus({ preventScroll: true });
          }
        }
      });
    } else {
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
  }

  window.aeroNavigate = function (target) {
    var clean = String(target || '').replace(/^#/, '');
    if (VALID_VIEWS[clean]) {
      showView(clean, null, true);
    }
  };

  // Delegate clicks on [data-route] and [data-scroll-target]
  document.addEventListener('click', function (e) {
    var link = e.target.closest('[data-route], [data-scroll-target]');
    if (!link) return;
    var route = link.getAttribute('data-route');
    var scrollId = link.getAttribute('data-scroll-target');
    if (route && VALID_VIEWS[route]) {
      e.preventDefault();
      showView(route, scrollId || null, true);
    } else if (scrollId) {
      e.preventDefault();
      closeDrawers();
      var el = document.getElementById(scrollId);
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  });

  function syncFromHash() {
    var hash = (window.location.hash || '').replace(/^#/, '');
    if (VALID_VIEWS[hash]) {
      showView(hash, null, false);
    } else if (hash === 'capabilities' || hash === 'how-it-works') {
      showView('landing', hash, false);
    } else if (hash === 'flight-search' || hash === 'weather-summary' || hash === 'popular-routes' || hash === 'recent-predictions' || hash === 'delay-trends') {
      showView('dashboard', hash, false);
    } else {
      showView('login', null, false);
    }
  }

  window.addEventListener('hashchange', syncFromHash);
  window.addEventListener('popstate', syncFromHash);

  // =========================================================================
  // View 1: Login / Sign Up Handlers
  // =========================================================================
  (function initAuthView() {
    var btnLogin = document.getElementById('tab-btn-login');
    var btnSignup = document.getElementById('tab-btn-signup');
    var panelLogin = document.getElementById('panel-login');
    var panelSignup = document.getElementById('panel-signup');

    function showTab(mode) {
      var isLogin = mode === 'login';
      btnLogin.setAttribute('aria-selected', isLogin ? 'true' : 'false');
      btnSignup.setAttribute('aria-selected', isLogin ? 'false' : 'true');
      btnLogin.classList.toggle('bg-primary', isLogin);
      btnLogin.classList.toggle('text-on-primary', isLogin);
      btnLogin.classList.toggle('text-on-surface-variant', !isLogin);
      btnSignup.classList.toggle('bg-primary', !isLogin);
      btnSignup.classList.toggle('text-on-primary', !isLogin);
      btnSignup.classList.toggle('text-on-surface-variant', isLogin);
      panelLogin.classList.toggle('hidden', !isLogin);
      panelLogin.classList.toggle('flex', isLogin);
      panelSignup.classList.toggle('hidden', isLogin);
      panelSignup.classList.toggle('flex', !isLogin);
    }

    if (btnLogin) btnLogin.addEventListener('click', function () { showTab('login'); });
    if (btnSignup) btnSignup.addEventListener('click', function () { showTab('signup'); });

    document.querySelectorAll('.pwd-toggle').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var target = document.getElementById(btn.getAttribute('data-toggle-pwd'));
        if (!target) return;
        var isPwd = target.type === 'password';
        target.type = isPwd ? 'text' : 'password';
        btn.setAttribute('aria-label', isPwd ? 'Hide password' : 'Show password');
      });
    });

    var loginForm = document.getElementById('panel-login');
    var loginErr = document.getElementById('login-error');
    var loginBtn = document.getElementById('login-submit-btn');
    if (loginForm) {
      loginForm.addEventListener('submit', function (e) {
        e.preventDefault();
        loginErr.classList.add('hidden');
        var email = document.getElementById('login-email').value.trim();
        var pwd = document.getElementById('login-password').value;
        if (!email || !pwd) {
          loginErr.textContent = 'Please enter both your email address and password.';
          loginErr.classList.remove('hidden');
          return;
        }
        loginBtn.disabled = true;
        loginBtn.textContent = 'Verifying...';
        fetch(window.AEROPREDICT_API_BASE + '/api/auth/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'include',
          body: JSON.stringify({ email: email, password: pwd })
        })
          .then(function (r) {
            if (r.status === 401) throw new Error('Incorrect email or password.');
            if (!r.ok) throw new Error('Authentication server unavailable.');
            showView('landing', null, true);
          })
          .catch(function (ex) {
            loginErr.textContent = ex.message || 'Authentication server unavailable. Start backend /api/auth/login.';
            loginErr.classList.remove('hidden');
          })
          .finally(function () {
            loginBtn.disabled = false;
            loginBtn.textContent = 'Verify & Log In';
          });
      });
    }

    var signupForm = document.getElementById('panel-signup');
    var signupFb = document.getElementById('signup-feedback');
    var signupBtn = document.getElementById('signup-submit-btn');
    if (signupForm) {
      signupForm.addEventListener('submit', function (e) {
        e.preventDefault();
        signupFb.classList.add('hidden');
        var name = document.getElementById('signup-name').value.trim();
        var email = document.getElementById('signup-email').value.trim();
        var pwd = document.getElementById('signup-password').value;
        var confirm = document.getElementById('signup-confirm').value;
        if (!name || !email || pwd.length < 8) {
          signupFb.textContent = 'Provide your name, a valid email, and a password of at least 8 characters.';
          signupFb.classList.remove('hidden');
          return;
        }
        if (pwd !== confirm) {
          signupFb.textContent = 'Passwords do not match.';
          signupFb.classList.remove('hidden');
          return;
        }
        signupBtn.disabled = true;
        signupBtn.textContent = 'Creating account...';
        fetch(window.AEROPREDICT_API_BASE + '/api/auth/register', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'include',
          body: JSON.stringify({ name: name, email: email, password: pwd })
        })
          .then(function (r) {
            if (r.status === 409) throw new Error('An account with this email already exists. Use Log In.');
            if (!r.ok) throw new Error('Registration server unavailable.');
            return r.json();
          })
          .then(function () {
            showView('landing', null, true);
          })
          .catch(function (ex) {
            signupFb.textContent = ex.message || 'Registration server unavailable. Start backend /api/auth/register.';
            signupFb.classList.remove('hidden');
          })
          .finally(function () {
            signupBtn.disabled = false;
            signupBtn.textContent = 'Create Account & Sign In';
          });
      });
    }
  })();

  // =========================================================================
  // View 2: Landing Page Interactions & Plane Cursor
  // =========================================================================
  (function initLandingView() {
    if (mobileMenuBtn && mobileNavEl) {
      mobileMenuBtn.addEventListener('click', function () {
        var isHidden = mobileNavEl.classList.contains('hidden');
        mobileNavEl.classList.toggle('hidden');
        mobileMenuBtn.setAttribute('aria-expanded', isHidden ? 'true' : 'false');
      });
    }

    var prefersReduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!prefersReduced && 'IntersectionObserver' in window) {
      var items = document.querySelectorAll('.reveal-on-scroll');
      var observer = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.remove('is-waiting');
            observer.unobserve(entry.target);
          }
        });
      }, { threshold: 0.12 });
      items.forEach(function (el) { observer.observe(el); });
    }

    var hasFinePointer = window.matchMedia && window.matchMedia('(pointer: fine)').matches;
    var rotator = document.getElementById('plane-rotator');
    if (prefersReduced || !hasFinePointer || !planeCursorEl || !rotator) return;

    var targetX = -100, targetY = -100, currentX = -100, currentY = -100, angle = 45;
    var active = false, frameCount = 0;

    function spawnContrail(x, y) {
      var dot = document.createElement('span');
      dot.className = 'fixed top-0 left-0 w-1 h-1 rounded-full bg-secondary/50 pointer-events-none z-40';
      dot.style.transform = 'translate3d(' + x + 'px, ' + y + 'px, 0)';
      dot.style.transition = 'opacity 450ms ease-out, transform 450ms ease-out';
      document.body.appendChild(dot);
      requestAnimationFrame(function () {
        dot.style.opacity = '0';
        dot.style.transform = 'translate3d(' + x + 'px, ' + y + 'px, 0) scale(0.4)';
      });
      setTimeout(function () {
        if (dot.parentNode) dot.parentNode.removeChild(dot);
      }, 460);
    }

    document.addEventListener('mousemove', function (e) {
      if (currentView !== 'landing') {
        if (active) {
          active = false;
          planeCursorEl.classList.add('hidden');
          document.body.classList.remove('plane-cursor-active');
        }
        return;
      }
      targetX = e.clientX;
      targetY = e.clientY;
      if (!active) {
        active = true;
        currentX = targetX;
        currentY = targetY;
        planeCursorEl.classList.remove('hidden');
        document.body.classList.add('plane-cursor-active');
      }
    });

    document.addEventListener('mouseleave', function () {
      planeCursorEl.classList.add('hidden');
      document.body.classList.remove('plane-cursor-active');
      active = false;
    });

    function tick() {
      if (active && currentView === 'landing') {
        var dx = targetX - currentX;
        var dy = targetY - currentY;
        var dist = Math.hypot(dx, dy);
        currentX += dx * 0.22;
        currentY += dy * 0.22;
        if (dist > 0.75) {
          angle = Math.atan2(dy, dx) * (180 / Math.PI) + 90;
        }
        planeCursorEl.style.transform = 'translate3d(' + (currentX - 16) + 'px, ' + (currentY - 16) + 'px, 0)';
        rotator.style.transform = 'rotate(' + angle + 'deg)';
        frameCount++;
        if (dist > 4 && frameCount % 3 === 0) {
          spawnContrail(currentX, currentY);
        }
      }
      requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  })();

  // =========================================================================
  // Workspace Shell: Mobile Sidebar Drawer
  // =========================================================================
  (function initSidebar() {
    var openBtn = document.getElementById('open-sidebar-btn');
    var closeBtn = document.getElementById('close-sidebar-btn');
    if (!sidebarEl || !sidebarBackdrop) return;

    function openSidebar() {
      sidebarEl.classList.remove('-translate-x-full');
      sidebarBackdrop.classList.remove('hidden');
    }
    function closeSidebar() {
      sidebarEl.classList.add('-translate-x-full');
      sidebarBackdrop.classList.add('hidden');
    }
    if (openBtn) openBtn.addEventListener('click', openSidebar);
    if (closeBtn) closeBtn.addEventListener('click', closeSidebar);
    sidebarBackdrop.addEventListener('click', closeSidebar);
  })();

  // =========================================================================
  // View 3: Dashboard Chart, Flight Filter & Creator Schedule Sync
  // =========================================================================
  (function initDashboard() {
    var data = [
      { day: 'Mon', onTime: 1020, delayed: 190, cancelled: 24 },
      { day: 'Tue', onTime: 1080, delayed: 165, cancelled: 18 },
      { day: 'Wed', onTime: 990, delayed: 230, cancelled: 31 },
      { day: 'Thu', onTime: 940, delayed: 280, cancelled: 38 },
      { day: 'Fri', onTime: 1010, delayed: 245, cancelled: 29 },
      { day: 'Sat', onTime: 1042, delayed: 214, cancelled: 28 },
      { day: 'Sun', onTime: 1110, delayed: 175, cancelled: 19 }
    ];
    var svgNS = 'http://www.w3.org/2000/svg';
    var container = document.getElementById('chart-bars');
    var tooltip = document.getElementById('chart-tooltip');
    var tooltipDay = document.getElementById('tooltip-day');
    var tooltipStats = document.getElementById('tooltip-stats');

    if (container) {
      var maxTotal = 1500, chartHeight = 150, baseY = 180;
      data.forEach(function (d, idx) {
        var x = 68 + idx * 86;
        var w = 36;
        var hOn = (d.onTime / maxTotal) * chartHeight;
        var hDel = (d.delayed / maxTotal) * chartHeight;
        var hCan = (d.cancelled / maxTotal) * chartHeight;

        var g = document.createElementNS(svgNS, 'g');
        g.setAttribute('class', 'cursor-pointer');

        var r1 = document.createElementNS(svgNS, 'rect');
        r1.setAttribute('x', x);
        r1.setAttribute('y', baseY - hOn);
        r1.setAttribute('width', w);
        r1.setAttribute('height', hOn);
        r1.setAttribute('fill', '#22C55E');
        r1.setAttribute('rx', '2');

        var r2 = document.createElementNS(svgNS, 'rect');
        r2.setAttribute('x', x);
        r2.setAttribute('y', baseY - hOn - hDel);
        r2.setAttribute('width', w);
        r2.setAttribute('height', hDel);
        r2.setAttribute('fill', '#F59E0B');

        var r3 = document.createElementNS(svgNS, 'rect');
        r3.setAttribute('x', x);
        r3.setAttribute('y', baseY - hOn - hDel - hCan);
        r3.setAttribute('width', w);
        r3.setAttribute('height', hCan);
        r3.setAttribute('fill', '#EF4444');
        r3.setAttribute('rx', '2');

        var label = document.createElementNS(svgNS, 'text');
        label.setAttribute('x', x + w / 2);
        label.setAttribute('y', 202);
        label.setAttribute('text-anchor', 'middle');
        label.setAttribute('fill', '#94A3B8');
        label.setAttribute('font-family', 'Instrument Sans, sans-serif');
        label.setAttribute('font-size', '12');
        label.textContent = d.day;

        g.appendChild(r1);
        g.appendChild(r2);
        g.appendChild(r3);
        g.appendChild(label);

        g.addEventListener('mouseenter', function () {
          tooltipDay.textContent = d.day + ' (Sample Data)';
          tooltipStats.textContent = 'On Time: ' + d.onTime + ' · Delayed: ' + d.delayed + ' · Cancelled: ' + d.cancelled;
          tooltip.classList.remove('hidden');
          tooltip.style.left = Math.min(x, 420) + 'px';
          tooltip.style.top = '12px';
        });
        g.addEventListener('mouseleave', function () {
          tooltip.classList.add('hidden');
        });

        container.appendChild(g);
      });
    }

    var STORAGE_KEY = 'aeropredict_creator_flights';
    var UPDATED_KEY = 'aeropredict_creator_updated';
    var tbody = document.getElementById('recent-flights-tbody');
    var countEl = document.getElementById('recent-flights-count');
    var banner = document.getElementById('creator-update-banner');
    var bannerText = document.getElementById('creator-update-text');
    var bannerTime = document.getElementById('creator-update-time');
    var searchInput = document.getElementById('flight-search-input');
    var headerSearchBtn = document.getElementById('header-search-btn');
    var isLiveMode = false;

    function createBadge(status) {
      var map = {
        'On Time': 'bg-on-time/15 border-on-time/40 text-on-time',
        'In Time': 'bg-on-time/15 border-on-time/40 text-on-time',
        'Boarding': 'bg-boarding/15 border-boarding/40 text-boarding',
        'Delayed': 'bg-delayed/15 border-delayed/40 text-delayed',
        'Cancelled': 'bg-cancelled/20 border-cancelled/50 text-on-error-container'
      };
      var dotMap = {
        'On Time': 'bg-on-time',
        'In Time': 'bg-on-time',
        'Boarding': 'bg-boarding',
        'Delayed': 'bg-delayed',
        'Cancelled': 'bg-cancelled'
      };
      var badge = document.createElement('span');
      badge.className = 'inline-flex items-center gap-1.5 px-2.5 py-1 rounded-sm border font-label text-label-md ' + (map[status] || map['On Time']);
      badge.setAttribute('role', 'status');

      var dot = document.createElement('span');
      dot.className = 'w-1.5 h-1.5 rounded-full ' + (dotMap[status] || dotMap['On Time']);
      dot.setAttribute('aria-hidden', 'true');

      var text = document.createElement('span');
      text.textContent = String(status || 'On Time');
      badge.appendChild(dot);
      badge.appendChild(text);
      return badge;
    }

    function createCell(className, text) {
      var td = document.createElement('td');
      td.className = className;
      td.textContent = String(text || '');
      return td;
    }

    function filterRows() {
      if (!tbody) return;
      var q = searchInput ? searchInput.value.trim().toLowerCase() : '';
      var rows = tbody.querySelectorAll('tr');
      var visible = 0;
      rows.forEach(function (tr) {
        var match = !q || tr.textContent.toLowerCase().indexOf(q) !== -1;
        tr.classList.toggle('hidden', !match);
        if (match) visible += 1;
      });
      if (countEl) {
        countEl.textContent = 'Showing ' + visible + (isLiveMode ? ' live flights' : ' sample flights');
      }
    }

    function applyCreatorUpdates() {
      try {
        var raw = localStorage.getItem(STORAGE_KEY);
        if (!raw || !tbody) return;
        var list = JSON.parse(raw);
        if (!Array.isArray(list) || !list.length) return;
        tbody.textContent = '';
        list.forEach(function (fl) {
          var tr = document.createElement('tr');
          tr.className = 'hover:bg-surface-container-high/50 transition-colors duration-state-change';
          var arrCls = fl.status === 'Delayed' ? 'text-delayed' : (fl.status === 'Cancelled' ? 'text-on-error-container' : 'text-on-surface-variant');

          var tdNum = createCell('px-4 py-3.5 font-mono text-mono-md text-on-surface whitespace-nowrap', fl.number);
          if (fl.note) {
            var noteDiv = document.createElement('div');
            noteDiv.className = 'font-body text-label-md text-on-surface-variant';
            noteDiv.textContent = String(fl.note);
            tdNum.appendChild(noteDiv);
          }

          var tdBadge = document.createElement('td');
          tdBadge.className = 'px-4 py-3.5 whitespace-nowrap';
          tdBadge.appendChild(createBadge(fl.status));

          tr.appendChild(tdNum);
          tr.appendChild(createCell('px-4 py-3.5 font-body text-body-md text-on-surface whitespace-nowrap', fl.airline));
          tr.appendChild(createCell('px-4 py-3.5 font-mono text-mono-md text-on-surface-variant whitespace-nowrap', (fl.origin || '') + ' → ' + (fl.dest || '')));
          tr.appendChild(createCell('px-4 py-3.5 font-mono text-mono-sm text-on-surface-variant tabular-nums whitespace-nowrap', fl.dep));
          tr.appendChild(createCell('px-4 py-3.5 font-mono text-mono-sm ' + arrCls + ' tabular-nums whitespace-nowrap', fl.arr));
          tr.appendChild(tdBadge);
          tbody.appendChild(tr);
        });
        isLiveMode = true;
        filterRows();

        var metaRaw = localStorage.getItem(UPDATED_KEY);
        if (metaRaw && banner) {
          var meta = JSON.parse(metaRaw);
          if (bannerText && meta.summary) bannerText.textContent = meta.summary;
          if (bannerTime && meta.time) bannerTime.textContent = 'Updated ' + meta.time;
          banner.classList.remove('hidden');
        }
      } catch (e) {}
    }

    if (searchInput) searchInput.addEventListener('input', filterRows);
    if (headerSearchBtn) {
      headerSearchBtn.addEventListener('click', function () {
        showView('dashboard', 'flight-search', true);
      });
    }

    applyCreatorUpdates();
    window.addEventListener('storage', function (e) {
      if (e.key === STORAGE_KEY || e.key === UPDATED_KEY) applyCreatorUpdates();
    });
  })();

  // =========================================================================
  // View 4: Predict Delay Form Submission
  // =========================================================================
  (function initPredictView() {
    var form = document.getElementById('predict-form');
    if (!form) return;

    var submitBtn = document.getElementById('predict-submit-btn');
    var feedback = document.getElementById('form-feedback');
    var resultBadge = document.getElementById('result-badge');
    var resStatus = document.getElementById('res-status');
    var resDelay = document.getElementById('res-delay');
    var resConfidence = document.getElementById('res-confidence');
    var resRisk = document.getElementById('res-risk');
    var resFactors = document.getElementById('res-factors');
    var resTimestamp = document.getElementById('res-timestamp');

    function setResultBadge(label, variant) {
      if (!resultBadge) return;
      var styles = {
        'on-time': 'bg-on-time/15 border-on-time/40 text-on-time',
        'delayed': 'bg-delayed/15 border-delayed/40 text-delayed',
        'cancelled': 'bg-cancelled/20 border-cancelled/50 text-on-error-container',
        'unknown': 'bg-unknown/15 border-unknown/40 text-unknown'
      };
      var dotStyles = {
        'on-time': 'bg-on-time',
        'delayed': 'bg-delayed',
        'cancelled': 'bg-cancelled',
        'unknown': 'bg-unknown'
      };
      resultBadge.className = 'inline-flex items-center gap-1.5 px-2.5 py-1 rounded-sm border font-label text-label-md shrink-0 whitespace-nowrap ' + (styles[variant] || styles.unknown);
      resultBadge.textContent = '';
      var dot = document.createElement('span');
      dot.className = 'w-1.5 h-1.5 rounded-full ' + (dotStyles[variant] || dotStyles.unknown);
      dot.setAttribute('aria-hidden', 'true');
      var text = document.createElement('span');
      text.textContent = label;
      resultBadge.appendChild(dot);
      resultBadge.appendChild(text);
    }

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      submitBtn.disabled = true;
      feedback.textContent = 'Connecting to prediction server...';

      var controller = new AbortController();
      var timer = setTimeout(function () { controller.abort(); }, 4000);

      var payload = {
        airline: form.airline.value,
        flight_number: form.flight_number.value,
        origin: form.origin.value.toUpperCase(),
        destination: form.destination.value.toUpperCase(),
        departure_date: form.departure_date.value,
        departure_time: form.departure_time.value,
        arrival_time: form.arrival_time.value,
        distance: Number(form.distance.value),
        day_of_week: Number(form.day_of_week.value),
        previous_delay: Number(form.previous_delay.value)
      };
      if (form.temperature.value !== '') payload.temperature = Number(form.temperature.value);
      if (form.wind_speed.value !== '') payload.wind_speed = Number(form.wind_speed.value);
      if (form.visibility.value !== '') payload.visibility = Number(form.visibility.value);

      fetch(window.AEROPREDICT_API_BASE + '/api/predict', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify(payload)
      })
        .then(function (r) {
          if (!r.ok) throw new Error('HTTP ' + r.status);
          return r.json();
        })
        .then(function (data) {
          var statusText = data.prediction || 'Not available';
          var lower = String(statusText).toLowerCase();
          var variant = lower.indexOf('cancel') !== -1 ? 'cancelled' : (lower.indexOf('delay') !== -1 ? 'delayed' : (lower.indexOf('on') !== -1 ? 'on-time' : 'unknown'));
          setResultBadge(statusText, variant);
          resStatus.textContent = statusText;
          resDelay.textContent = data.estimated_delay_minutes != null ? data.estimated_delay_minutes + ' min' : 'Not available';
          resConfidence.textContent = data.confidence != null ? Math.round(data.confidence * 100) + '%' : 'Not available';
          resRisk.textContent = data.risk_level || 'Not available';
          resFactors.textContent = Array.isArray(data.factors) && data.factors.length ? data.factors.join(', ') : 'Not available';
          resTimestamp.textContent = new Date().toISOString();
          feedback.textContent = 'Prediction received from backend.';
        })
        .catch(function () {
          setResultBadge('Unavailable', 'unknown');
          resStatus.textContent = 'Not available';
          resDelay.textContent = 'Not available';
          resConfidence.textContent = 'Not available';
          resRisk.textContent = 'Not available';
          resFactors.textContent = 'Prediction server unavailable at ' + window.AEROPREDICT_API_BASE + '/api/predict. No synthetic score was generated.';
          resTimestamp.textContent = new Date().toISOString();
          feedback.textContent = 'Prediction server unavailable. Start the ML API to run live inference.';
        })
        .finally(function () {
          clearTimeout(timer);
          submitBtn.disabled = false;
        });
    });
  })();

  // =========================================================================
  // Shared Creator Login Modal
  // =========================================================================
  (function initCreatorModal() {
    var modal = document.getElementById('creator-login-modal');
    if (!modal) return;

    var closeBtn = document.getElementById('creator-modal-close');
    var cancelBtn = document.getElementById('creator-modal-cancel');
    var form = document.getElementById('creator-login-form');
    var emailInput = document.getElementById('creator-email');
    var pwdInput = document.getElementById('creator-password');
    var toggleBtn = document.getElementById('toggle-password-btn');
    var errorBox = document.getElementById('creator-login-error');
    var submitBtn = document.getElementById('creator-login-submit');

    function openModal() {
      modal.classList.remove('hidden');
      modal.classList.add('flex');
      if (errorBox) errorBox.classList.add('hidden');
    }

    function closeModal() {
      modal.classList.add('hidden');
      modal.classList.remove('flex');
      if (form) form.reset();
    }

    document.querySelectorAll('[data-open-creator]').forEach(function (btn) {
      btn.addEventListener('click', openModal);
    });
    if (closeBtn) closeBtn.addEventListener('click', closeModal);
    if (cancelBtn) cancelBtn.addEventListener('click', closeModal);

    modal.addEventListener('click', function (e) {
      if (e.target === modal) closeModal();
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && !modal.classList.contains('hidden')) closeModal();
    });

    if (toggleBtn && pwdInput) {
      toggleBtn.addEventListener('click', function () {
        var isPwd = pwdInput.type === 'password';
        pwdInput.type = isPwd ? 'text' : 'password';
        toggleBtn.setAttribute('aria-label', isPwd ? 'Hide password' : 'Show password');
      });
    }

    if (form) {
      form.addEventListener('submit', function (e) {
        e.preventDefault();
        errorBox.classList.add('hidden');
        if (!emailInput.value.trim() || !pwdInput.value) {
          errorBox.textContent = 'Enter both your authorized creator email and password.';
          errorBox.classList.remove('hidden');
          return;
        }
        submitBtn.disabled = true;
        submitBtn.textContent = 'Verifying...';
        fetch(window.AEROPREDICT_API_BASE + '/api/admin/auth/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'include',
          body: JSON.stringify({ email: emailInput.value.trim(), password: pwdInput.value })
        })
          .then(function (r) {
            if (r.status === 401 || r.status === 403) throw new Error('Invalid creator credentials.');
            if (r.status === 429) throw new Error('Too many login attempts. Please wait and retry.');
            if (!r.ok) throw new Error('Authentication service unavailable.');
            closeModal();
            showView('dashboard', null, true);
          })
          .catch(function (err) {
            errorBox.textContent = err.message || 'Authentication server unavailable. No local bypass permitted.';
            errorBox.classList.remove('hidden');
          })
          .finally(function () {
            submitBtn.disabled = false;
            submitBtn.textContent = 'Login';
          });
      });
    }
  })();

  // Initial route sync
  syncFromHash();
})();
