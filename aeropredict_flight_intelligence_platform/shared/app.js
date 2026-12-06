(function () {
  'use strict';

  window.AEROPREDICT_API_BASE = window.AEROPREDICT_API_BASE || 'http://127.0.0.1:8000';

  if (window.lucide && typeof window.lucide.createIcons === 'function') {
    window.lucide.createIcons();
  }

  // Mobile sidebar drawer toggle (dashboard & predict pages)
  (function initSidebar() {
    var sidebar = document.getElementById('app-sidebar');
    var backdrop = document.getElementById('sidebar-backdrop');
    var openBtn = document.getElementById('open-sidebar-btn');
    var closeBtn = document.getElementById('close-sidebar-btn');
    if (!sidebar || !backdrop) return;

    function openSidebar() {
      sidebar.classList.remove('-translate-x-full');
      backdrop.classList.remove('hidden');
    }
    function closeSidebar() {
      sidebar.classList.add('-translate-x-full');
      backdrop.classList.add('hidden');
    }
    if (openBtn) openBtn.addEventListener('click', openSidebar);
    if (closeBtn) closeBtn.addEventListener('click', closeSidebar);
    backdrop.addEventListener('click', closeSidebar);
  })();

  // Tinted page transition & server connection loading overlay
  (function initLoader() {
    var loader = document.getElementById('page-transition-loader');
    var statusEl = document.getElementById('page-transition-status');
    var activeRequests = 0;

    function showLoader(msg) {
      if (!loader) return;
      if (statusEl && msg) statusEl.textContent = msg;
      loader.classList.remove('hidden', 'pointer-events-none');
      requestAnimationFrame(function () {
        loader.classList.remove('opacity-0');
        loader.classList.add('opacity-100');
      });
    }

    function hideLoader() {
      if (!loader) return;
      loader.classList.add('hidden', 'opacity-0', 'pointer-events-none');
      loader.classList.remove('opacity-100');
    }

    window.aeroLoader = { show: showLoader, hide: hideLoader };
    window.aeroNavigate = function (url) {
      showLoader('Loading flight deck...');
      setTimeout(function () { window.location.href = url; }, 220);
    };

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

    window.addEventListener('pageshow', function () {
      activeRequests = 0;
      hideLoader();
    });

    document.addEventListener('click', function (e) {
      var link = e.target.closest('a[href]');
      if (!link) return;
      var href = link.getAttribute('href');
      if (!href || href.startsWith('#') || link.target === '_blank' || link.hasAttribute('download')) return;
      if (href.indexOf('.html') !== -1) {
        e.preventDefault();
        window.aeroNavigate(href);
      }
    });
  })();

  // Private Creator Login modal (present on landing, dashboard, and predict pages)
  (function initCreatorModal() {
    var trigger = document.getElementById('creator-login-trigger');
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

    if (trigger) trigger.addEventListener('click', openModal);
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
            window.aeroNavigate('../03_dashboard/index.html');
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
})();
