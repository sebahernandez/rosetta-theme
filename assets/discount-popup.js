(() => {
  const STORAGE_KEY = 'rosetta:discount-popup';
  const SHOW_DELAY_MS = 3000;
  const DISMISS_DAYS = 7;
  const DAY_MS = 24 * 60 * 60 * 1000;
  const REQUEST_TIMEOUT_MS = 15000;
  const MAX_SERVER_MESSAGE_LENGTH = 160;

  // Technical details go to the console; the user only sees MESSAGES.
  // Never log the submitted payload: it contains personal data.
  const LOG_PREFIX = '[DiscountPopup]';
  const log = {
    error: (message, details) => console.error(`${LOG_PREFIX} ${message}`, details ?? ''),
    warn: (message, details) => console.warn(`${LOG_PREFIX} ${message}`, details ?? ''),
  };

  const MESSAGES = {
    offline: 'Parece que no tienes conexión a internet. Revísala e intenta de nuevo.',
    network: 'No pudimos conectar con el servidor. Intenta de nuevo en unos minutos.',
    timeout: 'El servidor está tardando demasiado en responder. Intenta de nuevo.',
    badRequest: 'Revisa que tus datos estén correctos e intenta de nuevo.',
    forbidden: 'No pudimos procesar tu registro en este momento. Intenta más tarde.',
    notFound: 'Esta promoción no está disponible en este momento.',
    conflict: 'Este correo ya está registrado y ya recibió su cupón de bienvenida. El cupón es válido una sola vez por correo.',
    rateLimit: 'Hiciste demasiados intentos. Espera unos minutos e intenta de nuevo.',
    server: 'Tuvimos un problema de nuestro lado. Intenta de nuevo en unos minutos.',
    unknown: 'Ocurrió un error inesperado. Intenta de nuevo.',
    missingCode: 'Tu registro se completó, pero no pudimos mostrar tu código. Revisa tu correo o contáctanos.',
    copyFailed: 'No se pudo copiar. Selecciona el código y cópialo manualmente.',
  };

  class SubmitError extends Error {
    constructor(userMessage, technicalMessage, details) {
      super(technicalMessage);
      this.name = 'SubmitError';
      this.userMessage = userMessage;
      this.details = details;
    }
  }

  // ---------- Storage ----------

  const readState = () => {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY)) || {};
    } catch (error) {
      log.warn('Could not read localStorage; popup state is ignored.', error);
      return {};
    }
  };

  const writeState = (state) => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (error) {
      log.warn('Could not write localStorage; popup may show again on next visit.', error);
    }
  };

  const shouldShow = () => {
    const state = readState();
    if (state.subscribed) return false;
    if (state.dismissedAt && Date.now() - state.dismissedAt < DISMISS_DAYS * DAY_MS) return false;
    return true;
  };

  // ---------- Response helpers ----------

  // The coupon only ever comes in `couponCode`. Other keys such as `code`
  // carry API error identifiers (e.g. "already_registered"), never coupons.
  const getCouponCode = (body) => {
    const coupon = body && body.couponCode;
    return typeof coupon === 'string' && coupon.trim() ? coupon.trim() : null;
  };

  const readBody = async (response) => {
    const text = await response.text().catch((error) => {
      log.warn('Could not read response body.', error);
      return '';
    });
    if (!text) return {};
    try {
      return JSON.parse(text);
    } catch (error) {
      log.warn('Response is not valid JSON.', { status: response.status, body: text.slice(0, 300) });
      return {};
    }
  };

  const serverMessage = (body) => {
    const message = body && (body.error || body.message);
    return typeof message === 'string' ? message.trim() : '';
  };

  // Maps an HTTP error status to the message the user sees.
  const userMessageForStatus = (status, body) => {
    if (status === 400 || status === 422) {
      // Validation messages from the API are usually user-facing; long or
      // missing ones fall back to a generic text.
      const message = serverMessage(body);
      return message && message.length <= MAX_SERVER_MESSAGE_LENGTH ? message : MESSAGES.badRequest;
    }
    if (status === 401 || status === 403) return MESSAGES.forbidden;
    if (status === 404) return MESSAGES.notFound;
    if (status === 429) return MESSAGES.rateLimit;
    if (status >= 500) return MESSAGES.server;
    return MESSAGES.unknown;
  };

  // ---------- Form helpers ----------

  const normalizePhone = (phone) => phone.replace(/[\s\-().]/g, '');

  const getValue = (data, name) => String(data.get(name) || '').trim();

  // Returns { field, message } for the first invalid field, or null.
  const validate = (form) => {
    const data = new FormData(form);
    const get = (name) => getValue(data, name);

    if (!get('firstName')) return { field: 'firstName', message: 'Ingresa tu nombre.' };
    if (!get('lastName')) return { field: 'lastName', message: 'Ingresa tu apellido.' };
    if (!get('localOTurista')) return { field: 'localOTurista', message: 'Indica si eres local o turista.' };

    const birthday = get('birthday');
    if (!birthday) return { field: 'birthday', message: 'Ingresa tu fecha de cumpleaños.' };
    if (!/^\d{4}-\d{2}-\d{2}$/.test(birthday) || Number.isNaN(Date.parse(birthday)) || new Date(birthday) > new Date()) {
      return { field: 'birthday', message: 'Ingresa una fecha de cumpleaños válida.' };
    }

    const phone = get('phone');
    if (!phone) return { field: 'phone', message: 'Ingresa tu teléfono.' };
    if (!/^\+?\d{7,15}$/.test(normalizePhone(phone))) {
      return { field: 'phone', message: 'Ingresa un teléfono válido, por ejemplo +584141234567.' };
    }

    const email = get('email');
    if (!email) return { field: 'email', message: 'Ingresa tu correo electrónico.' };
    if (!form.elements.email.checkValidity()) {
      return { field: 'email', message: 'Ingresa un correo electrónico válido, por ejemplo nombre@correo.com.' };
    }
    return null;
  };

  const buildPayload = (form) => {
    const data = new FormData(form);
    const get = (name) => getValue(data, name);
    return {
      email: get('email').toLowerCase(),
      firstName: get('firstName'),
      lastName: get('lastName'),
      phone: normalizePhone(get('phone')),
      birthday: get('birthday'),
      fields: { local_o_turista: get('localOTurista') },
      emailConsent: data.has('emailConsent'),
      smsConsent: data.has('smsConsent'),
    };
  };

  // ---------- Network ----------

  const submitSubscription = async (endpoint, payload) => {
    if (!navigator.onLine) {
      throw new SubmitError(MESSAGES.offline, 'Browser reports offline (navigator.onLine === false).');
    }

    const controller = new AbortController();
    const timeoutId = window.setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

    let response;
    try {
      response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
        signal: controller.signal,
      });
    } catch (error) {
      if (error.name === 'AbortError') {
        throw new SubmitError(MESSAGES.timeout, `Request timed out after ${REQUEST_TIMEOUT_MS} ms.`, { endpoint });
      }
      // fetch only rejects on network-level failures: DNS, connection refused,
      // or a CORS preflight the server did not accept.
      throw new SubmitError(
        MESSAGES.network,
        'Network request failed. Possible causes: CORS preflight rejected by the API, DNS/connection error, or ad blocker.',
        { endpoint, cause: error }
      );
    } finally {
      window.clearTimeout(timeoutId);
    }

    const body = await readBody(response);

    if (response.ok) return { code: getCouponCode(body), body };

    // The email already got its coupon: never show a coupon again.
    if (response.status === 409) {
      const error = new SubmitError(
        MESSAGES.conflict,
        'Email already registered in this form (409).',
        { endpoint, status: 409, apiCode: body.code, serverMessage: serverMessage(body) }
      );
      error.alreadyRegistered = true;
      throw error;
    }

    throw new SubmitError(
      userMessageForStatus(response.status, body),
      `API responded ${response.status} ${response.statusText}.`,
      { endpoint, status: response.status, serverMessage: serverMessage(body), body }
    );
  };

  // ---------- Clipboard ----------

  const copyText = async (text) => {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return;
    }
    const field = document.createElement('textarea');
    field.value = text;
    field.setAttribute('readonly', '');
    field.style.position = 'fixed';
    field.style.opacity = '0';
    document.body.appendChild(field);
    field.select();
    const ok = document.execCommand('copy');
    field.remove();
    if (!ok) throw new Error('document.execCommand("copy") returned false.');
  };

  // ---------- Init ----------

  const init = () => {
    const dialog = document.querySelector('[data-discount-popup]');
    if (!dialog) return;

    if (typeof dialog.showModal !== 'function') {
      log.warn('HTMLDialogElement.showModal is not supported in this browser; popup disabled.');
      return;
    }

    const endpoint = dialog.dataset.endpoint;
    const form = dialog.querySelector('[data-discount-popup-form]');
    const errorEl = dialog.querySelector('[data-discount-popup-error]');
    const submitBtn = dialog.querySelector('[data-discount-popup-submit]');
    const closeBtn = dialog.querySelector('[data-discount-popup-close]');
    const formStep = dialog.querySelector('[data-discount-popup-step="form"]');
    const successStep = dialog.querySelector('[data-discount-popup-step="success"]');
    const codeEl = dialog.querySelector('[data-discount-popup-code]');
    const copyBtn = dialog.querySelector('[data-discount-popup-copy]');
    const copyStatus = dialog.querySelector('[data-discount-popup-copy-status]');

    const required = { endpoint, form, errorEl, submitBtn, closeBtn, formStep, successStep, codeEl, copyBtn, copyStatus };
    const missing = Object.keys(required).filter((key) => !required[key]);
    if (missing.length) {
      log.error('Popup markup is incomplete; popup disabled.', { missing });
      return;
    }

    const submitLabel = submitBtn.textContent.trim();

    const clearFieldErrors = () => {
      form.querySelectorAll('[aria-invalid="true"]').forEach((el) => el.removeAttribute('aria-invalid'));
    };

    const showError = (message, field) => {
      errorEl.textContent = message;
      if (!field) return;
      const inputs = form.querySelectorAll(`[name="${field}"]`);
      inputs.forEach((input) => input.setAttribute('aria-invalid', 'true'));
      if (inputs[0]) inputs[0].focus();
    };

    const resetError = () => {
      errorEl.textContent = '';
      clearFieldErrors();
    };

    const close = () => dialog.close();

    dialog.addEventListener('close', () => {
      document.documentElement.style.overflow = '';
      if (!readState().subscribed) writeState({ dismissedAt: Date.now() });
    });

    closeBtn.addEventListener('click', close);

    // Click on the backdrop closes the dialog.
    dialog.addEventListener('click', (event) => {
      if (event.target !== dialog) return;
      const rect = dialog.getBoundingClientRect();
      const inside =
        event.clientX >= rect.left && event.clientX <= rect.right &&
        event.clientY >= rect.top && event.clientY <= rect.bottom;
      if (!inside) close();
    });

    // Clear the message as soon as the user corrects something.
    form.addEventListener('input', () => {
      if (errorEl.textContent) resetError();
    });

    form.addEventListener('submit', async (event) => {
      event.preventDefault();
      if (submitBtn.disabled) return;
      resetError();

      const invalid = validate(form);
      if (invalid) {
        showError(invalid.message, invalid.field);
        return;
      }

      submitBtn.disabled = true;
      submitBtn.textContent = 'Enviando...';

      try {
        const { code, body } = await submitSubscription(endpoint, buildPayload(form));

        if (!code) {
          // Subscription succeeded but there is nothing to show: avoid asking
          // the same person to register again.
          writeState({ subscribed: true });
          log.error('API responded OK but no discount code was found in the body.', { body });
          showError(MESSAGES.missingCode);
          return;
        }

        writeState({ subscribed: true, code });
        codeEl.textContent = code;
        formStep.hidden = true;
        successStep.hidden = false;
        copyBtn.focus();
      } catch (error) {
        if (error instanceof SubmitError && error.alreadyRegistered) {
          // Expected business case, not a failure: stop offering the popup.
          writeState({ subscribed: true });
          log.warn(error.message, error.details);
          showError(error.userMessage, 'email');
        } else if (error instanceof SubmitError) {
          log.error(error.message, error.details);
          showError(error.userMessage);
        } else {
          log.error('Unexpected error while submitting the form.', error);
          showError(MESSAGES.unknown);
        }
      } finally {
        submitBtn.disabled = false;
        submitBtn.textContent = submitLabel;
      }
    });

    copyBtn.addEventListener('click', async () => {
      try {
        await copyText(codeEl.textContent);
        copyBtn.textContent = '¡Copiado!';
        copyBtn.classList.add('is-copied');
        copyStatus.textContent = 'Código copiado al portapapeles.';
      } catch (error) {
        log.error('Could not copy the discount code to the clipboard.', error);
        copyStatus.textContent = MESSAGES.copyFailed;
      }
    });

    if (!shouldShow()) return;

    window.setTimeout(() => {
      if (dialog.open) return;
      try {
        dialog.showModal();
        document.documentElement.style.overflow = 'hidden';
      } catch (error) {
        log.error('Could not open the popup dialog.', error);
      }
    }, SHOW_DELAY_MS);
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
