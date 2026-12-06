(function () {
  'use strict';

  window.AEROPREDICT_API_BASE = window.AEROPREDICT_API_BASE || 'http://127.0.0.1:8000';

  if (window.lucide && typeof window.lucide.createIcons === 'function') {
    window.lucide.createIcons();
  }

  var VALID_VIEWS = { landing: true, about: true, dashboard: true, predict: true };
  var currentView = 'landing';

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
  // Single-Website Router (#landing -> #about -> #dashboard -> #predict)
  // =========================================================================
  var publicShell = document.getElementById('public-shell');
  var viewLanding = document.getElementById('view-landing');
  var viewAbout = document.getElementById('view-about');
  var pubNavLanding = document.getElementById('pub-nav-landing');
  var pubNavAbout = document.getElementById('pub-nav-about');
  var landingCreatorTrigger = document.getElementById('landing-creator-trigger');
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

  function setPublicNavActive(el, isActive) {
    if (!el) return;
    el.classList.toggle('text-on-surface', isActive);
    el.classList.toggle('text-on-surface-variant', !isActive);
    if (isActive) {
      el.setAttribute('aria-current', 'page');
    } else {
      el.removeAttribute('aria-current');
    }
  }

  function showView(viewName, scrollTargetId, updateHash) {
    if (!VALID_VIEWS[viewName]) viewName = 'landing';
    currentView = viewName;
    closeDrawers();

    var inPublic = viewName === 'landing' || viewName === 'about';
    if (publicShell) {
      publicShell.classList.toggle('hidden', !inPublic);
      publicShell.classList.toggle('flex', inPublic);
    }

    if (inPublic) {
      viewLanding.classList.toggle('hidden', viewName !== 'landing');
      viewLanding.classList.toggle('flex', viewName === 'landing');
      if (viewAbout) viewAbout.classList.toggle('hidden', viewName !== 'about');
      setPublicNavActive(pubNavLanding, viewName === 'landing');
      setPublicNavActive(pubNavAbout, viewName === 'about');
    }

    if (landingCreatorTrigger) {
      landingCreatorTrigger.classList.toggle('hidden', viewName !== 'landing');
    }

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

    var titles = {
      landing: 'AeroPredict — Flight Delay & Cancellation Prediction Platform',
      about: 'About — AeroPredict',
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
      showView('about', hash, false);
    } else if (hash === 'flight-search' || hash === 'weather-summary' || hash === 'popular-routes' || hash === 'recent-predictions' || hash === 'delay-trends') {
      showView('dashboard', hash, false);
    } else {
      showView('landing', null, false);
    }
  }

  window.addEventListener('hashchange', syncFromHash);
  window.addEventListener('popstate', syncFromHash);

  // =========================================================================
  // View 1: Landing Page Interactions & Plane Cursor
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
      dot.className = 'fixed top-0 left-0 w-1 h-1 rounded-full bg-secondary/50 pointer-events-none z-[55]';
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
      if (active) {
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

  // ---------------------------------------------------------------------------
  // 8. Landing Hero Interactive Corridor & Live Hub Weather API (Open-Meteo)
  // ---------------------------------------------------------------------------
  (function initHeroRadar() {
    var arcEl = document.getElementById('hero-corridor-arc');
    var originDot = document.getElementById('hero-origin-dot');
    var destDot = document.getElementById('hero-dest-dot');
    var originLabel = document.getElementById('hero-origin-label');
    var destLabel = document.getElementById('hero-dest-label');
    var routeLabel = document.getElementById('hero-route-label');
    var routeSubtitle = document.getElementById('hero-route-subtitle');
    var originWxEl = document.getElementById('hero-origin-wx');
    var destWxEl = document.getElementById('hero-dest-wx');
    var apiDot = document.getElementById('hero-api-dot');
    var apiLabel = document.getElementById('hero-api-label');
    var statusBadge = document.getElementById('hero-status-badge');
    var statusDot = document.getElementById('hero-status-dot');
    var statusText = document.getElementById('hero-status-text');
    var buttons = document.querySelectorAll('[data-hero-corridor]');

    if (!arcEl || !buttons.length) return;

    var hubs = {
      JFK: { lat: 40.6413, lon: -73.7781, x: 383, y: 154, lx: 392, ly: 158, sample: { temp: 52, wind: 9, code: 1 } },
      LAX: { lat: 33.9416, lon: -118.4085, x: 219, y: 184, lx: 187, ly: 188, sample: { temp: 68, wind: 6, code: 0 } },
      ORD: { lat: 41.9742, lon: -87.9073, x: 337, y: 152, lx: 330, ly: 141, sample: { temp: 44, wind: 13, code: 3 } },
      SFO: { lat: 37.6213, lon: -122.3790, x: 208, y: 162, lx: 175, ly: 165, sample: { temp: 59, wind: 11, code: 2 } },
      ATL: { lat: 33.6407, lon: -84.4277, x: 350, y: 184, lx: 342, ly: 199, sample: { temp: 61, wind: 7, code: 1 } },
      BOS: { lat: 42.3656, lon: -71.0096, x: 394, y: 144, lx: 403, ly: 144, sample: { temp: 48, wind: 14, code: 3 } },
      DEN: { lat: 39.8561, lon: -104.6737, x: 272, y: 164, lx: 256, ly: 179, sample: { temp: 46, wind: 10, code: 2 } }
    };

    var hubOrder = ['JFK', 'LAX', 'ORD', 'SFO', 'ATL', 'BOS', 'DEN'];

    var corridors = {
      'JFK-LAX': { from: 'JFK', to: 'LAX', path: 'M 383 154 Q 300 105 219 184', distNm: '2,144 NM' },
      'ORD-SFO': { from: 'ORD', to: 'SFO', path: 'M 337 152 Q 272 112 208 162', distNm: '1,604 NM' },
      'ATL-BOS': { from: 'ATL', to: 'BOS', path: 'M 350 184 Q 360 154 394 144', distNm: '822 NM' },
      'DEN-ORD': { from: 'DEN', to: 'ORD', path: 'M 272 164 Q 304 132 337 152', distNm: '771 NM' }
    };

    var activeCorridorKey = 'JFK-LAX';
    var isLive = false;
    var liveWeather = {};

    function describeWmo(code) {
      if (code === 0 || code === 1) return 'Clear';
      if (code === 2 || code === 3) return 'Cloudy';
      if (code === 45 || code === 48) return 'Fog';
      if ((code >= 51 && code <= 67) || (code >= 80 && code <= 82)) return 'Rain';
      if ((code >= 71 && code <= 77) || code === 85 || code === 86) return 'Snow';
      if (code >= 95) return 'Storm';
      return 'VFR';
    }

    function computeRisk(origWx, destWx) {
      var maxWind = Math.max(origWx.wind, destWx.wind);
      var maxCode = Math.max(origWx.code, destWx.code);
      if (maxCode >= 95 || maxCode === 45 || maxCode === 48 || maxWind >= 24) {
        return {
          label: 'Adverse WX Alert',
          badge: 'inline-flex items-center gap-1.5 px-2.5 py-1 rounded-sm bg-cancelled/15 border border-cancelled/40 text-cancelled font-label text-label-md',
          dot: 'w-1.5 h-1.5 rounded-full bg-cancelled'
        };
      }
      if (maxCode >= 51 || maxWind >= 15) {
        return {
          label: 'Moderate WX Factor',
          badge: 'inline-flex items-center gap-1.5 px-2.5 py-1 rounded-sm bg-delayed/15 border border-delayed/40 text-delayed font-label text-label-md',
          dot: 'w-1.5 h-1.5 rounded-full bg-delayed'
        };
      }
      return {
        label: 'Favorable WX',
        badge: 'inline-flex items-center gap-1.5 px-2.5 py-1 rounded-sm bg-on-time/15 border border-on-time/40 text-on-time font-label text-label-md',
        dot: 'w-1.5 h-1.5 rounded-full bg-on-time'
      };
    }

    function formatWx(code, wx) {
      return code + ' · ' + Math.round(wx.temp) + '°F · ' + Math.round(wx.wind) + ' kt · ' + describeWmo(wx.code);
    }

    function renderCorridor(key) {
      var cfg = corridors[key];
      if (!cfg) return;
      activeCorridorKey = key;

      var orig = hubs[cfg.from];
      var dest = hubs[cfg.to];
      var origWx = isLive && liveWeather[cfg.from] ? liveWeather[cfg.from] : orig.sample;
      var destWx = isLive && liveWeather[cfg.to] ? liveWeather[cfg.to] : dest.sample;

      arcEl.setAttribute('d', cfg.path);
      originDot.setAttribute('cx', String(orig.x));
      originDot.setAttribute('cy', String(orig.y));
      destDot.setAttribute('cx', String(dest.x));
      destDot.setAttribute('cy', String(dest.y));

      originLabel.setAttribute('x', String(orig.lx));
      originLabel.setAttribute('y', String(orig.ly));
      originLabel.textContent = cfg.from;

      destLabel.setAttribute('x', String(dest.lx));
      destLabel.setAttribute('y', String(dest.ly));
      destLabel.textContent = cfg.to;

      routeLabel.textContent = cfg.from + ' → ' + cfg.to;
      routeSubtitle.textContent = isLive ? ('Live METAR Feed · ' + cfg.distNm) : ('Sample Corridor Telemetry · ' + cfg.distNm);

      originWxEl.textContent = formatWx(cfg.from, origWx);
      destWxEl.textContent = formatWx(cfg.to, destWx);

      if (isLive) {
        var risk = computeRisk(origWx, destWx);
        statusBadge.className = risk.badge;
        statusDot.className = risk.dot;
        statusText.textContent = risk.label;
      } else {
        statusBadge.className = 'inline-flex items-center gap-1.5 px-2.5 py-1 rounded-sm bg-on-time/15 border border-on-time/40 text-on-time font-label text-label-md';
        statusDot.className = 'w-1.5 h-1.5 rounded-full bg-on-time';
        statusText.textContent = 'Model Ready';
      }

      buttons.forEach(function (btn) {
        var active = btn.getAttribute('data-hero-corridor') === key;
        btn.setAttribute('aria-pressed', active ? 'true' : 'false');
        btn.className = active
          ? 'px-2 py-0.5 rounded-sm font-mono text-[11px] bg-secondary/20 text-secondary border border-secondary/40 transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-secondary'
          : 'px-2 py-0.5 rounded-sm font-mono text-[11px] text-on-surface-variant hover:text-on-surface border border-transparent transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-secondary';
      });
    }

    buttons.forEach(function (btn) {
      btn.addEventListener('click', function () {
        renderCorridor(btn.getAttribute('data-hero-corridor'));
      });
    });

    renderCorridor(activeCorridorKey);

    var lats = hubOrder.map(function (c) { return hubs[c].lat; }).join(',');
    var lons = hubOrder.map(function (c) { return hubs[c].lon; }).join(',');
    var apiUrl = 'https://api.open-meteo.com/v1/forecast?latitude=' + lats +
      '&longitude=' + lons +
      '&current=temperature_2m,wind_speed_10m,weather_code&temperature_unit=fahrenheit&wind_speed_unit=kn';

    fetch(apiUrl)
      .then(function (r) {
        if (!r.ok) throw new Error('Weather API status ' + r.status);
        return r.json();
      })
      .then(function (data) {
        if (!Array.isArray(data) || data.length !== hubOrder.length) {
          throw new Error('Unexpected weather payload');
        }
        hubOrder.forEach(function (code, idx) {
          var cur = data[idx] && data[idx].current;
          if (!cur) return;
          liveWeather[code] = {
            temp: Number(cur.temperature_2m),
            wind: Number(cur.wind_speed_10m),
            code: Number(cur.weather_code)
          };
        });
        isLive = true;
        if (apiLabel) apiLabel.textContent = 'Live Weather API · Open-Meteo';
        if (apiDot) apiDot.className = 'w-1.5 h-1.5 rounded-full bg-on-time';
        renderCorridor(activeCorridorKey);
      })
      .catch(function () {
        isLive = false;
        if (apiLabel) apiLabel.textContent = 'Sample Corridor Telemetry';
        if (apiDot) apiDot.className = 'w-1.5 h-1.5 rounded-full bg-secondary';
        renderCorridor(activeCorridorKey);
      });
  })();

  // Initial route sync
  syncFromHash();
})();
