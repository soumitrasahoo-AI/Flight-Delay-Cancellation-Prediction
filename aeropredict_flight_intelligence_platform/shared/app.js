(function () {
  'use strict';

  window.AEROPREDICT_API_BASE = window.AEROPREDICT_API_BASE || 'http://127.0.0.1:8000';

  if (window.lucide && typeof window.lucide.createIcons === 'function') {
    window.lucide.createIcons();
  }

  var VALID_VIEWS = { landing: true, about: true, 'flight-search': true, predict: true };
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
  // Single-Website Router (#landing -> #about -> #flight-search -> #predict)
  // =========================================================================
  var publicShell = document.getElementById('public-shell');
  var viewLanding = document.getElementById('view-landing');
  var viewAbout = document.getElementById('view-about');
  var pubNavLanding = document.getElementById('pub-nav-landing');
  var pubNavAbout = document.getElementById('pub-nav-about');
  var landingCreatorTrigger = document.getElementById('landing-creator-trigger');
  var appShell = document.getElementById('app-shell');
  var viewFlightSearch = document.getElementById('view-flight-search');
  var viewPredict = document.getElementById('view-predict');
  var navFlightSearch = document.getElementById('nav-flight-search');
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
    if (viewName === 'dashboard') viewName = 'flight-search';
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

    var inWorkspace = viewName === 'flight-search' || viewName === 'predict';
    appShell.classList.toggle('hidden', !inWorkspace);
    appShell.classList.toggle('flex', inWorkspace);

    if (inWorkspace) {
      if (viewFlightSearch) viewFlightSearch.classList.toggle('hidden', viewName !== 'flight-search');
      if (viewPredict) viewPredict.classList.toggle('hidden', viewName !== 'predict');
      setNavActive(navFlightSearch, viewName === 'flight-search');
      setNavActive(navPredict, viewName === 'predict');

      if (viewName === 'flight-search') {
        if (headerTitle) headerTitle.textContent = 'Flight Search & Live 3D Tracker';
        if (headerSubtitle) headerSubtitle.textContent = 'Search global & India flights · Live route weather & globe tracking';
        if (modeBadge) modeBadge.textContent = 'Live WX + Route Globe';
        window.dispatchEvent(new CustomEvent('aero:flight-search-shown'));
      } else {
        if (headerTitle) headerTitle.textContent = 'Flight Delay & Cancellation Prediction';
        if (headerSubtitle) headerSubtitle.textContent = 'Dec 6, 2026 · ML Inference Workspace';
        if (modeBadge) modeBadge.textContent = 'Schema Preview';
      }
    }

    var titles = {
      landing: 'AeroPredict — Flight Delay & Cancellation Prediction Platform',
      about: 'About — AeroPredict',
      'flight-search': 'Flight Search — AeroPredict',
      predict: 'Predict Delay — AeroPredict'
    };
    document.title = titles[viewName] || 'AeroPredict';

    if (typeof syncVantaCells === 'function') {
      syncVantaCells(viewName);
    }

    if (updateHash !== false && window.location.hash !== '#' + viewName) {
      history.pushState({ view: viewName }, '', '#' + viewName);
    }

    if (scrollTargetId) {
      requestAnimationFrame(function () {
        var target = document.getElementById(scrollTargetId);
        if (target) {
          target.scrollIntoView({ behavior: 'smooth', block: 'start' });
          if (scrollTargetId === 'flight-search-input') {
            target.focus({ preventScroll: true });
          }
        }
      });
    } else {
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
  }

  window.aeroNavigate = function (target) {
    var clean = String(target || '').replace(/^#/, '');
    if (clean === 'dashboard') clean = 'flight-search';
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
    if (route === 'dashboard') route = 'flight-search';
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
    if (hash === 'dashboard') {
      showView('flight-search', null, false);
    } else if (VALID_VIEWS[hash]) {
      showView(hash, null, false);
    } else if (hash === 'capabilities' || hash === 'how-it-works') {
      showView('about', hash, false);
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
  // Workspace Header Search Focus & Creator Schedule Banner Sync
  // =========================================================================
  (function initWorkspaceHeaderSearch() {
    var UPDATED_KEY = 'aeropredict_creator_updated';
    var banner = document.getElementById('creator-update-banner');
    var bannerText = document.getElementById('creator-update-text');
    var bannerTime = document.getElementById('creator-update-time');
    var headerSearchBtn = document.getElementById('header-search-btn');

    function syncCreatorBanner() {
      try {
        var metaRaw = localStorage.getItem(UPDATED_KEY);
        if (metaRaw && banner) {
          var meta = JSON.parse(metaRaw);
          if (bannerText && meta.summary) bannerText.textContent = meta.summary;
          if (bannerTime && meta.time) bannerTime.textContent = 'Updated ' + meta.time;
          banner.classList.remove('hidden');
        }
      } catch (e) {}
    }

    if (headerSearchBtn) {
      headerSearchBtn.addEventListener('click', function () {
        showView('flight-search', 'flight-search-input', true);
      });
    }

    syncCreatorBanner();
    window.addEventListener('storage', function (e) {
      if (e.key === UPDATED_KEY) syncCreatorBanner();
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
            showView('flight-search', null, true);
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
  // 8. Dedicated Flight Search + Global & India Live 3D Globe Tracker
  // ---------------------------------------------------------------------------
  (function initHeroRouteExplorer() {
    var canvasEl = document.getElementById('hero-globe-canvas');
    var viewportEl = document.getElementById('hero-globe-viewport');
    var recenterBtn = document.getElementById('hero-globe-recenter');
    var zoomInBtn = document.getElementById('hero-globe-zoom-in');
    var zoomOutBtn = document.getElementById('hero-globe-zoom-out');
    var fallbackImg = document.getElementById('hero-map-fallback');
    var flightSearchInput = document.getElementById('flight-search-input');
    var flightResultsList = document.getElementById('flight-results-list');
    var recentFlightsCount = document.getElementById('recent-flights-count');
    var trackerBadgeEl = document.getElementById('tracker-flight-badge');
    var trackerCoordsEl = document.getElementById('tracker-coords');
    var trackerTelemetryEl = document.getElementById('tracker-telemetry');
    var fromInput = document.getElementById('hero-from-input');
    var toInput = document.getElementById('hero-to-input');
    var fromMenu = document.getElementById('hero-from-menu');
    var toMenu = document.getElementById('hero-to-menu');
    var swapBtn = document.getElementById('hero-swap-btn');
    var routeForm = document.getElementById('hero-route-form');
    var presetBtns = document.querySelectorAll('[data-hero-preset]');
    var routeLabel = document.getElementById('hero-route-label');
    var routeSubtitle = document.getElementById('hero-route-subtitle');
    var originWxEl = document.getElementById('hero-origin-wx');
    var destWxEl = document.getElementById('hero-dest-wx');
    var apiDot = document.getElementById('hero-api-dot');
    var apiLabel = document.getElementById('hero-api-label');
    var statusBadge = document.getElementById('hero-status-badge');
    var statusDot = document.getElementById('hero-status-dot');
    var statusText = document.getElementById('hero-status-text');
    var predictBtn = document.getElementById('hero-predict-route-btn');

    if (!canvasEl || !fromInput || !toInput) return;

    // Synchronously available worldwide & India hubs (merged with 7,918-airport JSON)
    var coreRows = [
      // North America
      ['JFK', 'John F Kennedy International Airport', 'New York', 'US', 40.6413, -73.7781],
      ['LAX', 'Los Angeles International Airport', 'Los Angeles', 'US', 33.9416, -118.4085],
      ['ORD', 'Chicago O\'Hare International Airport', 'Chicago', 'US', 41.9742, -87.9073],
      ['SFO', 'San Francisco International Airport', 'San Francisco', 'US', 37.6213, -122.3790],
      ['ATL', 'Hartsfield Jackson Atlanta International Airport', 'Atlanta', 'US', 33.6407, -84.4277],
      ['BOS', 'General Edward Lawrence Logan International Airport', 'Boston', 'US', 42.3656, -71.0096],
      ['DEN', 'Denver International Airport', 'Denver', 'US', 39.8561, -104.6737],
      ['DFW', 'Dallas Fort Worth International Airport', 'Dallas-Fort Worth', 'US', 32.8998, -97.0403],
      ['SEA', 'Seattle Tacoma International Airport', 'Seattle', 'US', 47.4502, -122.3088],
      ['MIA', 'Miami International Airport', 'Miami', 'US', 25.7959, -80.2870],
      ['YYZ', 'Lester B. Pearson International Airport', 'Toronto', 'CA', 43.6777, -79.6248],
      ['MEX', 'Licenciado Benito Juarez International Airport', 'Mexico City', 'MX', 19.4363, -99.0721],
      // India Major Hubs
      ['DEL', 'Indira Gandhi International Airport', 'New Delhi', 'IN', 28.5562, 77.1000],
      ['BOM', 'Chhatrapati Shivaji Maharaj International Airport', 'Mumbai', 'IN', 19.0896, 72.8656],
      ['BLR', 'Kempegowda International Airport', 'Bengaluru', 'IN', 13.1986, 77.7066],
      ['MAA', 'Chennai International Airport', 'Chennai', 'IN', 12.9941, 80.1709],
      ['HYD', 'Rajiv Gandhi International Airport', 'Hyderabad', 'IN', 17.2403, 78.4294],
      ['CCU', 'Netaji Subhas Chandra Bose International Airport', 'Kolkata', 'IN', 22.6547, 88.4467],
      ['BBI', 'Biju Patnaik International Airport', 'Bhubaneswar', 'IN', 20.2444, 85.8178],
      ['AMD', 'Sardar Vallabhbhai Patel International Airport', 'Ahmedabad', 'IN', 23.0772, 72.6347],
      ['COK', 'Cochin International Airport', 'Kochi', 'IN', 10.1520, 76.4019],
      ['PNQ', 'Pune Airport', 'Pune', 'IN', 18.5822, 73.9197],
      ['GOI', 'Dabolim Airport', 'Goa', 'IN', 15.3808, 73.8314],
      ['GAU', 'Lokpriya Gopinath Bordoloi International Airport', 'Guwahati', 'IN', 26.1061, 91.5859],
      // Europe, Middle East, Asia-Pacific, South America & Africa
      ['LHR', 'London Heathrow Airport', 'London', 'GB', 51.4700, -0.4543],
      ['CDG', 'Charles de Gaulle International Airport', 'Paris', 'FR', 49.0097, 2.5479],
      ['FRA', 'Frankfurt am Main Airport', 'Frankfurt', 'DE', 50.0379, 8.5622],
      ['AMS', 'Amsterdam Airport Schiphol', 'Amsterdam', 'NL', 52.3105, 4.7683],
      ['DXB', 'Dubai International Airport', 'Dubai', 'AE', 25.2532, 55.3657],
      ['DOH', 'Hamad International Airport', 'Doha', 'QA', 25.2731, 51.6081],
      ['SIN', 'Singapore Changi Airport', 'Singapore', 'SG', 1.3644, 103.9915],
      ['BKK', 'Suvarnabhumi Airport', 'Bangkok', 'TH', 13.6900, 100.7501],
      ['HND', 'Tokyo Haneda International Airport', 'Tokyo', 'JP', 35.5494, 139.7798],
      ['ICN', 'Incheon International Airport', 'Seoul', 'KR', 37.4602, 126.4407],
      ['HKG', 'Hong Kong International Airport', 'Hong Kong', 'HK', 22.3080, 113.9185],
      ['SYD', 'Sydney Kingsford Smith International Airport', 'Sydney', 'AU', -33.9399, 151.1753],
      ['GRU', 'Sao Paulo Guarulhos International Airport', 'Sao Paulo', 'BR', -23.4356, -46.4731],
      ['JNB', 'O.R. Tambo International Airport', 'Johannesburg', 'ZA', -26.1392, 28.2460]
    ];

    var defaultFeaturedCodes = ['DEL', 'BOM', 'BLR', 'JFK', 'LHR', 'DXB', 'SIN', 'LAX', 'HND', 'SYD'];
    var globalTrunkPairs = [
      ['DEL', 'BOM'], ['DEL', 'BLR'], ['DEL', 'CCU'], ['BOM', 'BLR'], ['HYD', 'MAA'], ['CCU', 'BBI'],
      ['DEL', 'DXB'], ['BOM', 'DXB'], ['DEL', 'LHR'], ['BLR', 'SIN'], ['MAA', 'SIN'], ['BOM', 'JFK'],
      ['JFK', 'LHR'], ['LHR', 'DXB'], ['DXB', 'SIN'], ['SIN', 'HND'], ['SIN', 'SYD'], ['SFO', 'HND'],
      ['ORD', 'FRA'], ['JFK', 'GRU'], ['LHR', 'JNB'], ['MIA', 'GRU']
    ];

    var airportsByCode = {};
    var airportList = [];
    var majorSet = {};

    function toAirportObj(row, isMajor) {
      return {
        code: row[0],
        name: row[1] || row[0],
        city: row[2] || row[0],
        country: row[3] || '',
        lat: Number(row[4]),
        lon: Number(row[5]),
        major: Boolean(isMajor)
      };
    }

    coreRows.forEach(function (r) {
      majorSet[r[0]] = true;
      var obj = toAirportObj(r, true);
      airportsByCode[obj.code] = obj;
      airportList.push(obj);
    });

    // Lazy-load full 7,918 global IATA airport database
    fetch('./aeropredict_flight_intelligence_platform/assets/airports_iata.json')
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (rows) {
        if (!Array.isArray(rows)) return;
        rows.forEach(function (r) {
          var code = r[0];
          if (!code || airportsByCode[code]) return;
          var obj = toAirportObj(r, false);
          airportsByCode[code] = obj;
          airportList.push(obj);
        });
      })
      .catch(function () { /* core hubs remain active */ });

    var originAirport = airportsByCode.JFK;
    var destAirport = airportsByCode.LAX;
    var weatherCache = {};
    var lastDistanceMiles = 2475;
    var activeWeather = { origin: null, dest: null };

    function formatInputLabel(ap) {
      return ap.code + ' · ' + ap.city;
    }

    function haversineKm(lat1, lon1, lat2, lon2) {
      var R = 6371;
      var toRad = Math.PI / 180;
      var dLat = (lat2 - lat1) * toRad;
      var dLon = (lon2 - lon1) * toRad;
      var a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
        Math.cos(lat1 * toRad) * Math.cos(lat2 * toRad) *
        Math.sin(dLon / 2) * Math.sin(dLon / 2);
      return 2 * R * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    }

    function computeGreatCirclePoints(orig, dest, segments) {
      var toRad = Math.PI / 180;
      var toDeg = 180 / Math.PI;
      var lat1 = orig.lat * toRad;
      var lon1 = orig.lon * toRad;
      var lat2 = dest.lat * toRad;
      var lon2 = dest.lon * toRad;

      var x1 = Math.cos(lat1) * Math.cos(lon1);
      var y1 = Math.cos(lat1) * Math.sin(lon1);
      var z1 = Math.sin(lat1);

      var x2 = Math.cos(lat2) * Math.cos(lon2);
      var y2 = Math.cos(lat2) * Math.sin(lon2);
      var z2 = Math.sin(lat2);

      var dot = Math.min(1, Math.max(-1, x1 * x2 + y1 * y2 + z1 * z2));
      var omega = Math.acos(dot);
      var sinOmega = Math.sin(omega);

      var points = [];
      var prevLon = null;

      for (var i = 0; i <= segments; i++) {
        var t = i / segments;
        var scale1 = sinOmega < 1e-6 ? (1 - t) : Math.sin((1 - t) * omega) / sinOmega;
        var scale2 = sinOmega < 1e-6 ? t : Math.sin(t * omega) / sinOmega;

        var x = scale1 * x1 + scale2 * x2;
        var y = scale1 * y1 + scale2 * y2;
        var z = scale1 * z1 + scale2 * z2;

        var lat = Math.atan2(z, Math.sqrt(x * x + y * y)) * toDeg;
        var lon = Math.atan2(y, x) * toDeg;

        if (prevLon !== null) {
          while (lon - prevLon > 180) lon -= 360;
          while (lon - prevLon < -180) lon += 360;
        }
        prevLon = lon;
        points.push([lat, lon]);
      }
      return points;
    }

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

    function formatDuration(km) {
      var totalMin = Math.max(45, Math.round((km / 835 + 0.42) * 60));
      var hrs = Math.floor(totalMin / 60);
      var mins = totalMin % 60;
      return hrs + 'h ' + (mins < 10 ? '0' : '') + mins + 'm est.';
    }

    // Search helper across 7,918 airports
    function searchAirports(rawQuery) {
      var q = (rawQuery || '').trim().toLowerCase();
      if (!q) {
        return defaultFeaturedCodes
          .map(function (c) { return airportsByCode[c]; })
          .filter(Boolean);
      }
      var iataPrefix = q.split(/[\s·\-]+/)[0].toUpperCase();
      var matches = [];

      for (var i = 0; i < airportList.length; i++) {
        var ap = airportList[i];
        var codeLower = ap.code.toLowerCase();
        var cityLower = ap.city.toLowerCase();
        var nameLower = ap.name.toLowerCase();
        var score = 0;

        if (codeLower === q || ap.code === iataPrefix) score += 1000;
        else if (codeLower.indexOf(q) === 0) score += 600;
        else if (cityLower.indexOf(q) === 0) score += 450;
        else if (cityLower.indexOf(q) !== -1) score += 250;
        else if (nameLower.indexOf(q) !== -1) score += 150;
        else continue;

        if (ap.major) score += 120;
        else if (nameLower.indexOf('international') !== -1) score += 40;

        matches.push({ ap: ap, score: score });
      }

      matches.sort(function (a, b) {
        if (b.score !== a.score) return b.score - a.score;
        return a.ap.code.localeCompare(b.ap.code);
      });

      return matches.slice(0, 8).map(function (m) { return m.ap; });
    }

    function resolveAirportAsync(rawQuery) {
      var results = searchAirports(rawQuery);
      if (results.length > 0) return Promise.resolve(results[0]);

      var clean = (rawQuery || '').trim();
      if (!clean) return Promise.resolve(null);

      var geoUrl = 'https://geocoding-api.open-meteo.com/v1/search?name=' +
        encodeURIComponent(clean) + '&count=1&language=en&format=json';

      return fetch(geoUrl)
        .then(function (r) { return r.ok ? r.json() : null; })
        .then(function (data) {
          var first = data && Array.isArray(data.results) ? data.results[0] : null;
          if (!first) return null;
          var pseudoCode = clean.replace(/[^A-Za-z]/g, '').slice(0, 3).toUpperCase() || 'CTY';
          return {
            code: pseudoCode,
            name: first.name + (first.admin1 ? ', ' + first.admin1 : ''),
            city: first.name,
            country: first.country_code || '',
            lat: Number(first.latitude),
            lon: Number(first.longitude),
            major: false
          };
        })
        .catch(function () { return null; });
    }

    // Interactive 3D Orthographic Globe + Animated Flight Symbol
    var hasD3Globe = typeof window.d3 !== 'undefined' && typeof window.topojson !== 'undefined';
    var prefersReduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var ctx = canvasEl.getContext ? canvasEl.getContext('2d') : null;
    var countriesFeature = null;
    var bordersMesh = null;
    var graticuleObj = hasD3Globe ? window.d3.geoGraticule10() : null;
    var projection = hasD3Globe ? window.d3.geoOrthographic().clipAngle(90) : null;
    var pathGen = hasD3Globe && ctx ? window.d3.geoPath(projection, ctx) : null;

    var globeWidth = 600;
    var globeHeight = 352;
    var globeRotation = [96, -38, 0];
    var zoomFactor = 1.15;
    var activeSpokeArcs = [];
    var activeSpokePeers = [];
    var activeRouteArc = null;
    var activeOrigin = originAirport;
    var activeDest = destAirport;
    var routeGeoInterp = null;
    var animRaf = null;
    var camAnimRaf = null;
    var dashPhase = 0;

    if (!hasD3Globe || !ctx) {
      if (fallbackImg) fallbackImg.classList.remove('hidden');
    } else {
      fetch('./aeropredict_flight_intelligence_platform/assets/world_110m.json')
        .then(function (r) { return r.ok ? r.json() : null; })
        .then(function (world) {
          if (!world || !world.objects || !world.objects.countries) return;
          countriesFeature = window.topojson.feature(world, world.objects.countries);
          bordersMesh = window.topojson.mesh(world, world.objects.countries, function (a, b) { return a !== b; });
          renderGlobeFrame();
        })
        .catch(function () { /* ocean + graticule + arcs continue working */ });
    }

    function sizeCanvas() {
      var host = viewportEl || canvasEl;
      var w = host.clientWidth || 600;
      var h = host.clientHeight || 352;
      var dpr = Math.min(window.devicePixelRatio || 1, 2);
      if (canvasEl.width !== Math.round(w * dpr) || canvasEl.height !== Math.round(h * dpr)) {
        canvasEl.width = Math.round(w * dpr);
        canvasEl.height = Math.round(h * dpr);
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      globeWidth = w;
      globeHeight = h;
    }

    function isFrontHemisphere(lon, lat) {
      var center = [-globeRotation[0], -globeRotation[1]];
      return window.d3.geoDistance([lon, lat], center) < (Math.PI / 2 - 0.015);
    }

    function drawAirplaneSymbol(x, y, angleRad) {
      ctx.save();
      ctx.translate(x, y);

      // Soft glowing beacon under aircraft
      var glow = ctx.createRadialGradient(0, 0, 2, 0, 0, 18);
      glow.addColorStop(0, 'rgba(56, 189, 248, 0.55)');
      glow.addColorStop(1, 'rgba(56, 189, 248, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(0, 0, 18, 0, Math.PI * 2);
      ctx.fill();

      ctx.rotate(angleRad);
      ctx.beginPath();
      ctx.moveTo(0, -10);
      ctx.lineTo(1.8, -3.5);
      ctx.lineTo(9.5, 1.8);
      ctx.lineTo(9.5, 3.8);
      ctx.lineTo(1.8, 1.2);
      ctx.lineTo(1.4, 6.2);
      ctx.lineTo(4.2, 8.6);
      ctx.lineTo(4.2, 10.2);
      ctx.lineTo(0, 8.8);
      ctx.lineTo(-4.2, 10.2);
      ctx.lineTo(-4.2, 8.6);
      ctx.lineTo(-1.4, 6.2);
      ctx.lineTo(-1.8, 1.2);
      ctx.lineTo(-9.5, 3.8);
      ctx.lineTo(-9.5, 1.8);
      ctx.lineTo(-1.8, -3.5);
      ctx.closePath();

      ctx.fillStyle = '#F8FAFC';
      ctx.fill();
      ctx.lineWidth = 1;
      ctx.strokeStyle = '#38BDF8';
      ctx.stroke();
      ctx.restore();
    }

    function drawAirportPin(ap, color, labelSide) {
      if (!isFrontHemisphere(ap.lon, ap.lat)) return;
      var pt = projection([ap.lon, ap.lat]);
      if (!pt) return;

      // Outer pulse ring
      ctx.beginPath();
      ctx.arc(pt[0], pt[1], 8.5, 0, Math.PI * 2);
      ctx.fillStyle = color === '#38BDF8' ? 'rgba(56, 189, 248, 0.22)' : 'rgba(34, 197, 94, 0.22)';
      ctx.fill();

      // Pin core
      ctx.beginPath();
      ctx.arc(pt[0], pt[1], 4.5, 0, Math.PI * 2);
      ctx.fillStyle = color;
      ctx.fill();
      ctx.lineWidth = 1.6;
      ctx.strokeStyle = '#F8FAFC';
      ctx.stroke();

      // Pill badge label
      var text = ap.code + ' · ' + ap.city;
      ctx.font = '600 11px "Source Code Pro", monospace';
      var padX = 6;
      var textW = ctx.measureText(text).width;
      var boxW = textW + padX * 2;
      var boxH = 20;
      var offsetX = labelSide === 'left' ? -(boxW + 10) : 10;
      var bx = Math.max(8, Math.min(globeWidth - boxW - 8, pt[0] + offsetX));
      var by = Math.max(8, Math.min(globeHeight - boxH - 8, pt[1] - boxH / 2));

      ctx.fillStyle = 'rgba(11, 27, 50, 0.92)';
      ctx.strokeStyle = color === '#38BDF8' ? 'rgba(56, 189, 248, 0.55)' : 'rgba(34, 197, 94, 0.55)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      if (ctx.roundRect) {
        ctx.roundRect(bx, by, boxW, boxH, 4);
      } else {
        ctx.rect(bx, by, boxW, boxH);
      }
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#F8FAFC';
      ctx.textBaseline = 'middle';
      ctx.fillText(text, bx + padX, by + boxH / 2 + 0.5);
    }

    function renderGlobeFrame(nowTs) {
      if (!hasD3Globe || !ctx || !projection) return;
      sizeCanvas();

      var cx = globeWidth / 2;
      var cy = globeHeight / 2;
      var radius = Math.min(globeWidth, globeHeight) * 0.43 * zoomFactor;

      projection
        .translate([cx, cy])
        .scale(radius)
        .rotate(globeRotation);

      // Deep space backdrop
      ctx.fillStyle = '#030A16';
      ctx.fillRect(0, 0, globeWidth, globeHeight);

      // Outer atmospheric cyan horizon halo
      var atmo = ctx.createRadialGradient(cx, cy, radius * 0.92, cx, cy, radius * 1.16);
      atmo.addColorStop(0, 'rgba(56, 189, 248, 0.22)');
      atmo.addColorStop(0.55, 'rgba(37, 99, 235, 0.08)');
      atmo.addColorStop(1, 'rgba(3, 10, 22, 0)');
      ctx.fillStyle = atmo;
      ctx.beginPath();
      ctx.arc(cx, cy, radius * 1.16, 0, Math.PI * 2);
      ctx.fill();

      // 3D Ocean sphere shading
      var oceanGrad = ctx.createRadialGradient(
        cx - radius * 0.35, cy - radius * 0.35, radius * 0.1,
        cx, cy, radius
      );
      oceanGrad.addColorStop(0, '#0E294B');
      oceanGrad.addColorStop(0.65, '#07172E');
      oceanGrad.addColorStop(1, '#040D1A');

      ctx.beginPath();
      pathGen({ type: 'Sphere' });
      ctx.fillStyle = oceanGrad;
      ctx.fill();
      ctx.lineWidth = 1.2;
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.32)';
      ctx.stroke();

      // Clip interior features cleanly inside sphere
      ctx.save();
      ctx.beginPath();
      pathGen({ type: 'Sphere' });
      ctx.clip();

      // Graticules
      if (graticuleObj) {
        ctx.beginPath();
        pathGen(graticuleObj);
        ctx.strokeStyle = 'rgba(56, 189, 248, 0.08)';
        ctx.lineWidth = 0.7;
        ctx.stroke();
      }

      // Continents & country borders
      if (countriesFeature) {
        ctx.beginPath();
        pathGen(countriesFeature);
        ctx.fillStyle = '#112B4F';
        ctx.fill();
      }
      if (bordersMesh) {
        ctx.beginPath();
        pathGen(bordersMesh);
        ctx.strokeStyle = 'rgba(56, 189, 248, 0.24)';
        ctx.lineWidth = 0.7;
        ctx.stroke();
      }

      // Always-on Global & India Trunk Network
      for (var g = 0; g < globalTrunkPairs.length; g++) {
        var ga = airportsByCode[globalTrunkPairs[g][0]];
        var gb = airportsByCode[globalTrunkPairs[g][1]];
        if (!ga || !gb) continue;
        ctx.beginPath();
        pathGen({ type: 'LineString', coordinates: [[ga.lon, ga.lat], [gb.lon, gb.lat]] });
        ctx.strokeStyle = 'rgba(56, 189, 248, 0.14)';
        ctx.lineWidth = 0.85;
        ctx.stroke();
      }

      // Dynamic Origin-to-World & Regional Connecting Spokes
      for (var s = 0; s < activeSpokeArcs.length; s++) {
        ctx.beginPath();
        pathGen(activeSpokeArcs[s]);
        ctx.strokeStyle = 'rgba(56, 189, 248, 0.28)';
        ctx.lineWidth = 1.2;
        ctx.setLineDash([3, 5]);
        ctx.stroke();
      }
      ctx.setLineDash([]);

      // Visible Worldwide & India Hub Dots + Anchor Labels
      ctx.font = '500 9px "Source Code Pro", monospace';
      ctx.textBaseline = 'middle';
      for (var h = 0; h < coreRows.length; h++) {
        var hub = airportsByCode[coreRows[h][0]];
        if (!hub || (activeOrigin && hub.code === activeOrigin.code) || (activeDest && hub.code === activeDest.code)) continue;
        if (!isFrontHemisphere(hub.lon, hub.lat)) continue;
        var hp = projection([hub.lon, hub.lat]);
        if (!hp) continue;
        ctx.beginPath();
        ctx.arc(hp[0], hp[1], 2.2, 0, Math.PI * 2);
        ctx.fillStyle = hub.country === 'IN' ? 'rgba(56, 189, 248, 0.72)' : 'rgba(148, 163, 184, 0.65)';
        ctx.fill();

        if (defaultFeaturedCodes.indexOf(hub.code) !== -1 || hub.country === 'IN') {
          ctx.fillStyle = 'rgba(203, 213, 225, 0.68)';
          ctx.fillText(hub.code, hp[0] + 5, hp[1]);
        }
      }

      // Active Route Geodesic Great-Circle Arc
      if (activeRouteArc) {
        ctx.beginPath();
        pathGen(activeRouteArc);
        ctx.strokeStyle = 'rgba(37, 99, 235, 0.42)';
        ctx.lineWidth = 6;
        ctx.stroke();

        ctx.beginPath();
        pathGen(activeRouteArc);
        ctx.strokeStyle = '#38BDF8';
        ctx.lineWidth = 2.2;
        ctx.setLineDash([7, 5]);
        ctx.lineDashOffset = -dashPhase;
        ctx.stroke();
        ctx.setLineDash([]);
      }

      ctx.restore();

      // Origin & Destination Beacons + Labels
      if (activeOrigin && activeDest) {
        var origPt = projection([activeOrigin.lon, activeOrigin.lat]);
        var destPt = projection([activeDest.lon, activeDest.lat]);
        var origOnLeft = !origPt || !destPt || origPt[0] <= destPt[0];
        drawAirportPin(activeOrigin, '#38BDF8', origOnLeft ? 'left' : 'right');
        drawAirportPin(activeDest, '#22C55E', origOnLeft ? 'right' : 'left');
      }

      // Flight Symbol Along the Active Route Between Origin & Destination
      if (routeGeoInterp && activeOrigin && activeDest) {
        var t = prefersReduced ? 0.5 : (0.1 + 0.8 * (((nowTs || 0) % 6200) / 6200));
        var tPrev = Math.max(0.01, t - 0.025);
        var tNext = Math.min(0.99, t + 0.025);
        var curLonLat = routeGeoInterp(t);

        if (trackerCoordsEl && (!renderGlobeFrame.lastHud || ((nowTs || 0) - renderGlobeFrame.lastHud) > 180)) {
          renderGlobeFrame.lastHud = nowTs || 0;
          var latDir = curLonLat[1] >= 0 ? 'N' : 'S';
          var lonDir = curLonLat[0] >= 0 ? 'E' : 'W';
          trackerCoordsEl.textContent = Math.abs(curLonLat[1]).toFixed(2) + '°' + latDir + ', ' + Math.abs(curLonLat[0]).toFixed(2) + '°' + lonDir;
        }

        if (isFrontHemisphere(curLonLat[0], curLonLat[1])) {
          var pCur = projection(curLonLat);
          var pPrev = projection(routeGeoInterp(tPrev));
          var pNext = projection(routeGeoInterp(tNext));
          if (pCur && pPrev && pNext) {
            var angle = Math.atan2(pNext[1] - pPrev[1], pNext[0] - pPrev[0]) + Math.PI / 2;
            drawAirplaneSymbol(pCur[0], pCur[1], angle);
          }
        }
      }
    }

    window.addEventListener('aero:flight-search-shown', function () {
      if (!hasD3Globe) return;
      requestAnimationFrame(function () {
        focusGlobeOnRoute(activeOrigin, activeDest);
        renderGlobeFrame(performance.now());
      });
    });

    function startGlobeLoop() {
      if (animRaf || !hasD3Globe) return;
      function loop(ts) {
        dashPhase = (dashPhase + 0.45) % 48;
        renderGlobeFrame(ts);
        if (!prefersReduced) {
          animRaf = window.requestAnimationFrame(loop);
        } else {
          animRaf = null;
        }
      }
      if (prefersReduced) {
        renderGlobeFrame(0);
      } else {
        animRaf = window.requestAnimationFrame(loop);
      }
    }

    function focusGlobeOnRoute(orig, dest) {
      if (!hasD3Globe) return;
      if (camAnimRaf) {
        window.cancelAnimationFrame(camAnimRaf);
        camAnimRaf = null;
      }

      var interpMid = window.d3.geoInterpolate([orig.lon, orig.lat], [dest.lon, dest.lat]);
      var mid = interpMid(0.5);
      var angularDist = window.d3.geoDistance([orig.lon, orig.lat], [dest.lon, dest.lat]);
      var targetZoom = angularDist < 0.35 ? 1.65 : (angularDist < 0.9 ? 1.3 : 1.04);
      var targetRot = [-mid[0], -Math.max(-68, Math.min(68, mid[1])), 0];

      if (prefersReduced) {
        globeRotation = targetRot;
        zoomFactor = targetZoom;
        renderGlobeFrame(0);
        return;
      }

      var rotInterp = window.d3.interpolate(globeRotation, targetRot);
      var zoomInterp = window.d3.interpolateNumber(zoomFactor, targetZoom);
      var startTs = null;
      var duration = 700;

      function camStep(ts) {
        if (!startTs) startTs = ts;
        var raw = Math.min(1, (ts - startTs) / duration);
        var eased = 1 - Math.pow(1 - raw, 3);
        globeRotation = rotInterp(eased);
        zoomFactor = zoomInterp(eased);
        if (raw < 1) {
          camAnimRaf = window.requestAnimationFrame(camStep);
        } else {
          camAnimRaf = null;
        }
      }
      camAnimRaf = window.requestAnimationFrame(camStep);
    }

    // Pointer drag-to-rotate + wheel zoom + control buttons
    if (hasD3Globe) {
      var dragging = false;
      var lastX = 0;
      var lastY = 0;

      canvasEl.addEventListener('pointerdown', function (e) {
        dragging = true;
        lastX = e.clientX;
        lastY = e.clientY;
        if (camAnimRaf) {
          window.cancelAnimationFrame(camAnimRaf);
          camAnimRaf = null;
        }
        if (canvasEl.setPointerCapture) {
          try { canvasEl.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ }
        }
      });

      canvasEl.addEventListener('pointermove', function (e) {
        if (!dragging) return;
        var dx = e.clientX - lastX;
        var dy = e.clientY - lastY;
        lastX = e.clientX;
        lastY = e.clientY;
        var sens = 0.32 / Math.max(0.7, zoomFactor);
        globeRotation[0] += dx * sens;
        globeRotation[1] = Math.max(-80, Math.min(80, globeRotation[1] - dy * sens));
        if (prefersReduced) renderGlobeFrame(0);
      });

      function stopDrag() { dragging = false; }
      canvasEl.addEventListener('pointerup', stopDrag);
      canvasEl.addEventListener('pointercancel', stopDrag);

      canvasEl.addEventListener('wheel', function (e) {
        e.preventDefault();
        var factor = e.deltaY > 0 ? 0.9 : 1.1;
        zoomFactor = Math.max(0.75, Math.min(2.8, zoomFactor * factor));
        if (prefersReduced) renderGlobeFrame(0);
      }, { passive: false });

      if (zoomInBtn) {
        zoomInBtn.addEventListener('click', function () {
          zoomFactor = Math.min(2.8, zoomFactor * 1.2);
          if (prefersReduced) renderGlobeFrame(0);
        });
      }
      if (zoomOutBtn) {
        zoomOutBtn.addEventListener('click', function () {
          zoomFactor = Math.max(0.75, zoomFactor * 0.84);
          if (prefersReduced) renderGlobeFrame(0);
        });
      }
      if (recenterBtn) {
        recenterBtn.addEventListener('click', function () {
          focusGlobeOnRoute(activeOrigin, activeDest);
        });
      }
      window.addEventListener('resize', function () {
        if (prefersReduced) renderGlobeFrame(0);
      });
      window.addEventListener('hashchange', function () {
        setTimeout(function () { renderGlobeFrame(performance.now()); }, 40);
      });
    }

    function drawRouteOnMap(orig, dest) {
      activeOrigin = orig;
      activeDest = dest;
      if (!hasD3Globe) return;

      routeGeoInterp = window.d3.geoInterpolate([orig.lon, orig.lat], [dest.lon, dest.lat]);
      activeRouteArc = {
        type: 'LineString',
        coordinates: [[orig.lon, orig.lat], [dest.lon, dest.lat]]
      };

      activeSpokeArcs = [];
      activeSpokePeers = [];
      var chosen = {};
      chosen[orig.code] = true;
      chosen[dest.code] = true;

      // Connect 4 same-country / regional peers + 6 global gateways (including India hubs)
      var i;
      for (i = 0; i < coreRows.length && activeSpokePeers.length < 4; i++) {
        var rPeer = airportsByCode[coreRows[i][0]];
        if (!rPeer || chosen[rPeer.code] || rPeer.country !== orig.country) continue;
        chosen[rPeer.code] = true;
        activeSpokePeers.push(rPeer);
      }

      var globalGateways = ['DEL', 'BOM', 'BLR', 'LHR', 'DXB', 'SIN', 'JFK', 'LAX', 'HND', 'SYD', 'FRA', 'GRU', 'JNB'];
      for (i = 0; i < globalGateways.length && activeSpokePeers.length < 10; i++) {
        var gPeer = airportsByCode[globalGateways[i]];
        if (!gPeer || chosen[gPeer.code]) continue;
        chosen[gPeer.code] = true;
        activeSpokePeers.push(gPeer);
      }

      for (i = 0; i < activeSpokePeers.length; i++) {
        activeSpokeArcs.push({
          type: 'LineString',
          coordinates: [[orig.lon, orig.lat], [activeSpokePeers[i].lon, activeSpokePeers[i].lat]]
        });
      }

      focusGlobeOnRoute(orig, dest);
      startGlobeLoop();
    }

    function updateWeatherUI(orig, dest, origWx, destWx, live) {
      if (origWx) {
        activeWeather.origin = origWx;
        originWxEl.textContent = orig.code + ' · ' + Math.round(origWx.temp) + '°F · ' + Math.round(origWx.wind) + ' kt · ' + describeWmo(origWx.code);
      } else {
        originWxEl.textContent = orig.code + ' · Weather unavailable';
      }

      if (destWx) {
        activeWeather.dest = destWx;
        destWxEl.textContent = dest.code + ' · ' + Math.round(destWx.temp) + '°F · ' + Math.round(destWx.wind) + ' kt · ' + describeWmo(destWx.code);
      } else {
        destWxEl.textContent = dest.code + ' · Weather unavailable';
      }

      if (live && origWx && destWx) {
        var risk = computeRisk(origWx, destWx);
        statusBadge.className = risk.badge;
        statusDot.className = risk.dot;
        statusText.textContent = risk.label;
        if (apiLabel) apiLabel.textContent = 'Live Weather · Route Connected';
        if (apiDot) apiDot.className = 'w-1.5 h-1.5 rounded-full bg-on-time';
      } else {
        statusBadge.className = 'inline-flex items-center gap-1.5 px-2.5 py-1 rounded-sm bg-on-time/15 border border-on-time/40 text-on-time font-label text-label-md';
        statusDot.className = 'w-1.5 h-1.5 rounded-full bg-on-time';
        statusText.textContent = 'Route Ready';
        if (apiLabel) apiLabel.textContent = 'Offline Route Geometry';
        if (apiDot) apiDot.className = 'w-1.5 h-1.5 rounded-full bg-secondary';
      }
    }

    function fetchPointWeather(ap) {
      var key = ap.lat.toFixed(3) + ',' + ap.lon.toFixed(3);
      if (weatherCache[key]) return Promise.resolve(weatherCache[key]);

      var url = 'https://api.open-meteo.com/v1/forecast?latitude=' + ap.lat +
        '&longitude=' + ap.lon +
        '&current=temperature_2m,wind_speed_10m,weather_code&temperature_unit=fahrenheit&wind_speed_unit=kn';

      return fetch(url)
        .then(function (r) {
          if (!r.ok) throw new Error('WX status ' + r.status);
          return r.json();
        })
        .then(function (d) {
          var c = d && d.current;
          if (!c) return null;
          var parsed = {
            temp: Number(c.temperature_2m),
            wind: Number(c.wind_speed_10m),
            code: Number(c.weather_code)
          };
          weatherCache[key] = parsed;
          return parsed;
        })
        .catch(function () { return null; });
    }

    var activeRequestId = 0;

    function updateRoute(orig, dest) {
      if (!orig || !dest) return;
      originAirport = orig;
      destAirport = dest;

      fromInput.value = formatInputLabel(orig);
      toInput.value = formatInputLabel(dest);

      var distKm = haversineKm(orig.lat, orig.lon, dest.lat, dest.lon);
      lastDistanceMiles = Math.max(1, Math.round(distKm * 0.621371));
      var distNm = Math.round(distKm * 0.539957);

      routeLabel.textContent = orig.code + ' → ' + dest.code;
      routeSubtitle.textContent = lastDistanceMiles.toLocaleString() + ' mi (' + distNm.toLocaleString() + ' NM) · ' + formatDuration(distKm);

      // Update preset button active highlight
      var routeKey = orig.code + '-' + dest.code;
      presetBtns.forEach(function (btn) {
        var active = btn.getAttribute('data-hero-preset') === routeKey;
        btn.className = active
          ? 'px-2 py-0.5 rounded-sm font-mono text-[11px] bg-secondary/20 text-secondary border border-secondary/40 transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-secondary'
          : 'px-2 py-0.5 rounded-sm font-mono text-[11px] text-on-surface-variant hover:text-on-surface border border-outline/40 transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-secondary';
      });

      var points = computeGreatCirclePoints(orig, dest, 64);
      drawRouteOnMap(orig, dest, points);

      if (apiLabel) apiLabel.textContent = 'Fetching Live Route Weather…';
      if (apiDot) apiDot.className = 'w-1.5 h-1.5 rounded-full bg-secondary animate-pulse';

      var reqId = ++activeRequestId;
      Promise.all([fetchPointWeather(orig), fetchPointWeather(dest)]).then(function (wxPair) {
        if (reqId !== activeRequestId) return;
        var live = Boolean(wxPair[0] && wxPair[1]);
        updateWeatherUI(orig, dest, wxPair[0], wxPair[1], live);
      });
    }

    // Autocomplete Dropdown Setup
    function setupAutocomplete(inputEl, menuEl, isOrigin) {
      function closeMenu() {
        menuEl.classList.add('hidden');
      }

      function renderMenu(items) {
        menuEl.textContent = '';
        if (!items.length) {
          var emptyLi = document.createElement('li');
          emptyLi.className = 'px-3 py-2 font-body text-xs text-on-surface-variant';
          emptyLi.textContent = 'Press Enter to search global city…';
          menuEl.appendChild(emptyLi);
          menuEl.classList.remove('hidden');
          return;
        }

        items.forEach(function (ap) {
          var li = document.createElement('li');
          var btn = document.createElement('button');
          btn.type = 'button';
          btn.setAttribute('role', 'option');
          btn.className = 'w-full px-3 py-2 text-left hover:bg-surface-container focus:bg-surface-container focus:outline-none flex items-center justify-between gap-2 transition-colors';

          var left = document.createElement('span');
          left.className = 'flex items-center gap-2 min-w-0';

          var codeSpan = document.createElement('span');
          codeSpan.className = 'font-mono text-xs font-semibold text-secondary shrink-0';
          codeSpan.textContent = ap.code;

          var citySpan = document.createElement('span');
          citySpan.className = 'font-body text-xs text-on-surface truncate';
          citySpan.textContent = ap.city + (ap.name && ap.name !== ap.city ? ' — ' + ap.name : '');

          left.appendChild(codeSpan);
          left.appendChild(citySpan);

          var countrySpan = document.createElement('span');
          countrySpan.className = 'font-mono text-[10px] text-on-surface-variant shrink-0';
          countrySpan.textContent = ap.country;

          btn.appendChild(left);
          btn.appendChild(countrySpan);

          btn.addEventListener('mousedown', function (e) {
            e.preventDefault();
            closeMenu();
            if (isOrigin) updateRoute(ap, destAirport);
            else updateRoute(originAirport, ap);
          });

          li.appendChild(btn);
          menuEl.appendChild(li);
        });

        menuEl.classList.remove('hidden');
      }

      inputEl.addEventListener('focus', function () {
        inputEl.select();
        renderMenu(searchAirports(''));
      });

      inputEl.addEventListener('input', function () {
        renderMenu(searchAirports(inputEl.value));
      });

      inputEl.addEventListener('keydown', function (e) {
        if (e.key === 'Escape') {
          closeMenu();
          inputEl.value = formatInputLabel(isOrigin ? originAirport : destAirport);
          inputEl.blur();
        } else if (e.key === 'Enter') {
          e.preventDefault();
          closeMenu();
          resolveAirportAsync(inputEl.value).then(function (ap) {
            if (!ap) return;
            if (isOrigin) updateRoute(ap, destAirport);
            else updateRoute(originAirport, ap);
          });
        }
      });

      inputEl.addEventListener('blur', function () {
        setTimeout(closeMenu, 120);
      });
    }

    setupAutocomplete(fromInput, fromMenu, true);
    setupAutocomplete(toInput, toMenu, false);

    var flightCatalog = [
      { number: 'UA 418', carrier: 'UA', airline: 'United Airlines', origin: 'JFK', dest: 'LAX', dep: '08:40', arr: '11:52', status: 'En Route', fl: 'FL360', kts: 478 },
      { number: 'AI 101', carrier: 'AI', airline: 'Air India', origin: 'DEL', dest: 'JFK', dep: '01:45', arr: '07:15', status: 'En Route', fl: 'FL380', kts: 496 },
      { number: '6E 204', carrier: '6E', airline: 'IndiGo', origin: 'DEL', dest: 'BOM', dep: '09:10', arr: '11:25', status: 'En Route', fl: 'FL350', kts: 452 },
      { number: 'BA 142', carrier: 'BA', airline: 'British Airways', origin: 'DEL', dest: 'LHR', dep: '10:25', arr: '15:10', status: 'En Route', fl: 'FL380', kts: 492 },
      { number: 'SQ 503', carrier: 'SQ', airline: 'Singapore Airlines', origin: 'BLR', dest: 'SIN', dep: '23:15', arr: '06:10', status: 'On Time', fl: 'FL370', kts: 474 },
      { number: 'EK 501', carrier: 'EK', airline: 'Emirates', origin: 'BOM', dest: 'DXB', dep: '04:30', arr: '06:15', status: 'En Route', fl: 'FL380', kts: 468 },
      { number: '6E 512', carrier: '6E', airline: 'IndiGo', origin: 'CCU', dest: 'BBI', dep: '13:15', arr: '14:25', status: 'On Time', fl: 'FL280', kts: 412 },
      { number: 'AI 819', carrier: 'AI', airline: 'Air India', origin: 'DEL', dest: 'BLR', dep: '14:20', arr: '17:05', status: 'Boarding', fl: 'FL360', kts: 460 },
      { number: 'AA 1204', carrier: 'AA', airline: 'American Airlines', origin: 'ORD', dest: 'SFO', dep: '09:15', arr: '12:10', status: 'Delayed', fl: 'FL350', kts: 465 },
      { number: 'DL 882', carrier: 'DL', airline: 'Delta Air Lines', origin: 'ATL', dest: 'BOS', dep: '10:05', arr: '12:38', status: 'On Time', fl: 'FL340', kts: 454 },
      { number: 'B6 615', carrier: 'B6', airline: 'JetBlue Airways', origin: 'BOS', dest: 'MIA', dep: '12:30', arr: '15:54', status: 'On Time', fl: 'FL360', kts: 462 }
    ];

    try {
      var customRaw = localStorage.getItem('aeropredict_creator_flights');
      if (customRaw) {
        var parsedList = JSON.parse(customRaw);
        if (Array.isArray(parsedList) && parsedList.length) {
          flightCatalog = parsedList.map(function (fl, idx) {
            var codeMatch = String(fl.number || '').trim().split(/\s+/)[0].toUpperCase();
            return {
              number: String(fl.number || ('AP ' + (100 + idx))),
              carrier: codeMatch || 'UA',
              airline: String(fl.airline || 'AeroPredict Carrier'),
              origin: String(fl.origin || 'JFK').toUpperCase(),
              dest: String(fl.dest || 'LAX').toUpperCase(),
              dep: String(fl.dep || '08:40').slice(0, 5),
              arr: String(fl.arr || '11:52').slice(0, 5),
              status: String(fl.status || 'On Time'),
              fl: 'FL360',
              kts: 472
            };
          });
        }
      }
    } catch (e) {}

    var activeFlight = flightCatalog[0];

    function syncTrackerHeader(fl, orig, dest) {
      if (trackerBadgeEl) {
        trackerBadgeEl.textContent = fl
          ? ('TRACKING ' + fl.number + ' · ' + fl.airline + ' (' + orig.code + ' → ' + dest.code + ')')
          : ('LIVE ROUTE TRACK · ' + orig.code + ' → ' + dest.code);
      }
      if (trackerTelemetryEl) {
        trackerTelemetryEl.textContent = fl
          ? (fl.fl + ' · ' + fl.kts + ' kt · ' + fl.status)
          : 'FL360 · 476 kt · Great Circle';
      }
    }

    function statusClass(st) {
      if (st === 'Delayed') return 'bg-delayed/15 border-delayed/40 text-delayed';
      if (st === 'Cancelled') return 'bg-cancelled/20 border-cancelled/50 text-on-error-container';
      if (st === 'Boarding') return 'bg-boarding/15 border-boarding/40 text-boarding';
      if (st === 'En Route') return 'bg-secondary/15 border-secondary/40 text-secondary';
      return 'bg-on-time/15 border-on-time/40 text-on-time';
    }

    function renderFlightResults() {
      if (!flightResultsList) return;
      var q = flightSearchInput ? flightSearchInput.value.trim().toLowerCase() : '';
      var matches = flightCatalog.filter(function (fl) {
        if (!q) return true;
        var origObj = airportsByCode[fl.origin];
        var destObj = airportsByCode[fl.dest];
        var hay = [
          fl.number,
          fl.airline,
          fl.origin,
          fl.dest,
          fl.status,
          origObj ? origObj.city : '',
          destObj ? destObj.city : ''
        ].join(' ').toLowerCase();
        return hay.indexOf(q) !== -1;
      });

      flightResultsList.textContent = '';

      if (!matches.length) {
        var emptyDiv = document.createElement('div');
        emptyDiv.className = 'rounded-lg bg-surface-container-lowest/75 border border-outline/40 p-4 text-center font-body text-body-md text-on-surface-variant';
        emptyDiv.textContent = 'No matching scheduled flight ID. Use the From → To inputs above to track any airport route globally.';
        flightResultsList.appendChild(emptyDiv);
      } else {
        matches.forEach(function (fl) {
          var isSelected = activeFlight && activeFlight.number === fl.number;
          var btn = document.createElement('button');
          btn.type = 'button';
          btn.setAttribute('role', 'listitem');
          btn.className = isSelected
            ? 'w-full text-left rounded-lg bg-secondary/15 border border-secondary/60 px-3.5 py-2.5 flex items-center justify-between gap-3 transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-secondary'
            : 'w-full text-left rounded-lg bg-surface-container-lowest/75 hover:bg-surface-container-low border border-outline/40 hover:border-secondary/40 px-3.5 py-2.5 flex items-center justify-between gap-3 transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-secondary';

          var left = document.createElement('div');
          left.className = 'min-w-0 flex flex-col gap-0.5';

          var topLine = document.createElement('div');
          topLine.className = 'flex items-center gap-2';

          var numSpan = document.createElement('span');
          numSpan.className = 'font-mono text-xs font-semibold text-on-surface';
          numSpan.textContent = fl.number;

          var routeSpan = document.createElement('span');
          routeSpan.className = 'font-mono text-xs text-secondary';
          routeSpan.textContent = fl.origin + ' → ' + fl.dest;

          topLine.appendChild(numSpan);
          topLine.appendChild(routeSpan);

          var subSpan = document.createElement('span');
          subSpan.className = 'font-body text-xs text-on-surface-variant truncate';
          subSpan.textContent = fl.airline + ' · ' + fl.dep + ' – ' + fl.arr;

          left.appendChild(topLine);
          left.appendChild(subSpan);

          var right = document.createElement('div');
          right.className = 'shrink-0 flex flex-col items-end gap-1';

          var pill = document.createElement('span');
          pill.className = 'inline-flex items-center px-2 py-0.5 rounded-sm border font-label text-[11px] ' + statusClass(fl.status);
          pill.textContent = fl.status;

          var altSpan = document.createElement('span');
          altSpan.className = 'font-mono text-[10px] text-on-surface-variant tabular-nums';
          altSpan.textContent = fl.fl + ' · ' + fl.kts + ' kt';

          right.appendChild(pill);
          right.appendChild(altSpan);

          btn.appendChild(left);
          btn.appendChild(right);

          btn.addEventListener('click', function () {
            selectFlightOnGlobe(fl);
          });

          flightResultsList.appendChild(btn);
        });
      }

      if (recentFlightsCount) {
        recentFlightsCount.textContent = matches.length + (matches.length === 1 ? ' flight' : ' flights');
      }
    }

    function selectFlightOnGlobe(fl) {
      activeFlight = fl;
      var o = airportsByCode[fl.origin];
      var d = airportsByCode[fl.dest];
      if (o && d) {
        updateRoute(o, d, fl);
      }
      renderFlightResults();
    }

    var origUpdateRoute = updateRoute;
    updateRoute = function (orig, dest, matchedFlight) {
      if (!matchedFlight) {
        var matching = flightCatalog.filter(function (f) {
          return f.origin === orig.code && f.dest === dest.code;
        })[0] || null;
        activeFlight = matching;
        matchedFlight = matching;
      }
      origUpdateRoute(orig, dest);
      syncTrackerHeader(matchedFlight, orig, dest);
      renderFlightResults();
    };

    if (flightSearchInput) {
      flightSearchInput.addEventListener('input', function () {
        renderFlightResults();
      });
      flightSearchInput.addEventListener('keydown', function (e) {
        if (e.key === 'Enter') {
          e.preventDefault();
          var q = flightSearchInput.value.trim().toLowerCase();
          var hit = flightCatalog.filter(function (fl) {
            return (fl.number + ' ' + fl.airline + ' ' + fl.origin + ' ' + fl.dest).toLowerCase().indexOf(q) !== -1;
          })[0];
          if (hit) selectFlightOnGlobe(hit);
        }
      });
    }

    if (routeForm) {
      routeForm.addEventListener('submit', function (e) {
        e.preventDefault();
        Promise.all([
          resolveAirportAsync(fromInput.value),
          resolveAirportAsync(toInput.value)
        ]).then(function (pair) {
          updateRoute(pair[0] || originAirport, pair[1] || destAirport);
        });
      });
    }

    if (swapBtn) {
      swapBtn.addEventListener('click', function () {
        updateRoute(destAirport, originAirport);
      });
    }

    presetBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var parts = (btn.getAttribute('data-hero-preset') || '').split('-');
        var o = airportsByCode[parts[0]];
        var d = airportsByCode[parts[1]];
        if (o && d) updateRoute(o, d);
      });
    });

    if (predictBtn) {
      predictBtn.addEventListener('click', function () {
        var form = document.getElementById('predict-form');
        if (form) {
          var airlineSelect = form.querySelector('select[name="airline"]');
          var flNumInput = form.querySelector('input[name="flight_number"]');
          var oInput = form.querySelector('input[name="origin"]');
          var dInput = form.querySelector('input[name="destination"]');
          var depInput = form.querySelector('input[name="departure_time"]');
          var arrInput = form.querySelector('input[name="arrival_time"]');
          var distInput = form.querySelector('input[name="distance"]');
          var tempInput = form.querySelector('input[name="temperature"]');
          var windInput = form.querySelector('input[name="wind_speed"]');

          if (activeFlight) {
            if (airlineSelect && airlineSelect.querySelector('option[value="' + activeFlight.carrier + '"]')) {
              airlineSelect.value = activeFlight.carrier;
            }
            if (flNumInput) flNumInput.value = activeFlight.number;
            if (depInput && activeFlight.dep) depInput.value = activeFlight.dep;
            if (arrInput && activeFlight.arr) arrInput.value = activeFlight.arr;
          }
          if (oInput) oInput.value = originAirport.code;
          if (dInput) dInput.value = destAirport.code;
          if (distInput) distInput.value = String(lastDistanceMiles);
          if (tempInput && activeWeather.origin) tempInput.value = String(Math.round(activeWeather.origin.temp));
          if (windInput && activeWeather.origin) windInput.value = String(Math.round(activeWeather.origin.wind));
        }
        showView('predict', null, true);
      });
    }

    selectFlightOnGlobe(flightCatalog[0]);
  })();

  // ---------------------------------------------------------------------------
  // 9. Landing Hero Volumetric Clouds Background (Vanta.CLOUDS)
  // ---------------------------------------------------------------------------
  (function initVantaClouds() {
    var cloudsEl = document.getElementById('vanta-clouds-bg');
    var prefersReduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!cloudsEl || prefersReduced || !window.VANTA || !window.VANTA.CLOUDS) return;

    var vantaEffect = null;
    try {
      vantaEffect = window.VANTA.CLOUDS({
        el: cloudsEl,
        mouseControls: true,
        touchControls: true,
        gyroControls: false,
        minHeight: 200.00,
        minWidth: 200.00,
        speed: 1.80,
        backgroundColor: 0xffffff,
        skyColor: 0x68b8d7,
        cloudColor: 0xadc1de,
        cloudShadowColor: 0x183550,
        sunColor: 0xff9919,
        sunGlareColor: 0xff6633,
        sunlightColor: 0xff9933
      });
    } catch (e) {
      vantaEffect = null;
    }

    if (vantaEffect) {
      window.addEventListener('hashchange', function () {
        if (currentView === 'landing' && vantaEffect.resize) {
          setTimeout(function () { vantaEffect.resize(); }, 60);
        }
      });
      window.addEventListener('beforeunload', function () {
        if (vantaEffect && vantaEffect.destroy) vantaEffect.destroy();
      });
    }
  })();

  // ---------------------------------------------------------------------------
  // 10. Cellular Animated Backdrop for Non-Landing Pages (Vanta.CELLS)
  // ---------------------------------------------------------------------------
  var vantaCellsEffect = null;
  function syncVantaCells(viewName) {
    var wrapperEl = document.getElementById('vanta-cells-bg');
    var canvasEl = document.getElementById('vanta-cells-canvas');
    if (!wrapperEl || !canvasEl) return;

    var showCells = viewName !== 'landing';
    wrapperEl.classList.toggle('hidden', !showCells);
    if (!showCells) return;

    var prefersReduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced || !window.VANTA || !window.VANTA.CELLS) return;

    if (!vantaCellsEffect) {
      try {
        vantaCellsEffect = window.VANTA.CELLS({
          el: canvasEl,
          mouseControls: true,
          touchControls: true,
          gyroControls: false,
          minHeight: 200.00,
          minWidth: 200.00,
          scale: 1.00,
          color1: 0x6f49c,
          color2: 0xf7f7f7,
          size: 5.00,
          speed: 2.50
        });
      } catch (e) {
        vantaCellsEffect = null;
      }
    } else if (vantaCellsEffect.resize) {
      setTimeout(function () { vantaCellsEffect.resize(); }, 50);
    }
  }

  window.addEventListener('beforeunload', function () {
    if (vantaCellsEffect && vantaCellsEffect.destroy) vantaCellsEffect.destroy();
  });

  // Initial route sync
  syncFromHash();
})();
