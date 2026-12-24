//#region Errors
window.onerror = function (message, source, line, column, error) {
  let msg = message;

  if (error && error.stack) {
    msg += `\n${error.stack}`;
  } else {
    msg += `\n@${source}:${line}:${column}`;
  }

  if (typeof logger !== 'undefined') logger.error(msg);
  else console.error(msg);
  return true;
};

window.onunhandledrejection = function (event) {
  const err = event.reason;

  let msg = err && err.message ? err.message : String(err);

  if (err && err.stack) {
    msg += `\n${err.stack}`;
  }

  if (typeof logger !== 'undefined') logger.error(msg);
  else console.error(msg);
};
//#endregion

//#region Loader
const LOAD_TIMEOUT_MS = 15000;
const CACHE_TAG = String(Date.now());

// Base URL for the rest of the src/ chain. Derived from where main.js itself
// was loaded from, so if index.html fell back to the GitHub Pages copy of
// main.js, its dependencies are pulled from the same origin rather than from
// the (possibly broken) host the page is served on.
const CHAIN_BASE = (function () {
  const self = document.currentScript && document.currentScript.src;
  // Strip the trailing "src/main.js" (and any query string) to get the root
  // that contains the src/ directory.
  const m = self && self.match(/^(.*\/)src\/main\.js(?:\?.*)?$/);
  return m ? m[1] : '';
})();

function load_script(src) {
  if (CHAIN_BASE && src.indexOf('://') === -1) {
    src = CHAIN_BASE + src;
  }
  return new Promise((resolve, reject) => {
    const script = document.createElement('script');
    const timer = setTimeout(() => {
      cleanup();
      reject(new Error(`Timeout loading script: ${src}`));
    }, LOAD_TIMEOUT_MS);

    function cleanup() {
      clearTimeout(timer);
      script.onload = null;
      script.onerror = null;
      script.remove();
    }

    script.src = src.includes('?') ? src : `${src}?v=${CACHE_TAG}`;
    script.onload = () => {
      cleanup();
      resolve();
    };
    script.onerror = () => {
      cleanup();
      reject(new Error(`Failed to load script: ${src}`));
    };

    document.head.appendChild(script);
  });
}
//#endregion

//#region Bootstrap
async function main() {
  await load_script('src/core.js');
  logger.init();

  version.init();

  await load_script('src/firmware/supported.js');

  if (version.console !== 5) throw new Error(`Unsupported console ${version.console}`);

  // Autodetect firmware, show it under the brand, and gate on the supported list.
  const fw_supported =
    typeof SUPPORTED_FIRMWARES !== 'undefined' && SUPPORTED_FIRMWARES.indexOf(FW_VERSION) !== -1;
  show_firmware(FW_VERSION, fw_supported);

  if (!fw_supported) {
    const list =
      typeof SUPPORTED_FIRMWARES !== 'undefined' ? SUPPORTED_FIRMWARES.join(', ') : '(none)';
    logger.info(`Firmware ${FW_VERSION} is not supported by Mamsron.`);
    logger.info(`Supported firmwares: ${list}.`);
    set_status('FIRMWARE NON VALIDÉ');
    if (launchButton) {
      launchButton.disabled = true;
      launchButton.textContent = 'FIRMWARE NON VALIDÉ';
    }
    return { ok: false, verdict: 'unsupported firmware' };
  }

  logger.info(`Detected PS5 firmware ${FW_VERSION} — supported.`);

  await load_script(`src/firmware/offsets/${FW_VERSION}.js`);
  if (typeof OFFSETS === 'undefined' || OFFSETS.firmware !== FW_VERSION) {
    throw new Error(`Offsets do not match firmware ${FW_VERSION}`);
  }
  if (OFFSETS.calibrated !== true) {
    logger.error(`Firmware ${FW_VERSION}: offsets non calibrés — exécution bloquée.`);
    set_status('OFFSETS NON VALIDÉS');
    if (launchButton) {
      launchButton.disabled = true;
      launchButton.textContent = 'FIRMWARE NON VALIDÉ';
    }
    return { ok: false, verdict: 'offsets not calibrated' };
  }
  await load_script(`src/firmware/calibration/${FW_VERSION}.js`);
  if (typeof GEOMETRY === 'undefined' || GEOMETRY.firmware !== FW_VERSION) {
    throw new Error(`Calibration does not match firmware ${FW_VERSION}`);
  }
  if (!GEOMETRY.calibrated) {
    logger.error(`Firmware ${FW_VERSION}: calibration géométrique non validée — exécution bloquée.`);
    set_status('CALIBRATION NON VALIDÉE');
    if (launchButton) {
      launchButton.disabled = true;
      launchButton.textContent = 'FIRMWARE NON VALIDÉ';
    }
    return { ok: false, verdict: 'geometry not calibrated' };
  }
  await load_script('src/firmware/impl.js');
  await load_script('src/webkit/arw.js');
  const bootScript = /(?:\?|&)(?:full|debug|slow)=1\b/.test(window.location.search)
 ? 'src/native/boot.original.js'
 : 'src/native/boot.fast.js';
 await load_script(bootScript);
  await load_script('src/native/rop.js');
  await load_script('src/native/call.js');
  await load_script('src/native/arena.js');
  await load_script('src/userland.js');
  await load_script('src/webkit/fontranges-entry.js');

  const result = await fontranges_main();

  if (!result.ok) {
    logger.error(`verdict: ${result.verdict}`);
    set_status('ÉCHEC');
    if (launchButton) {
      launchButton.disabled = false;
      launchButton.textContent = 'RÉESSAYER';
    }
    return;
  }

  show_success();
  logger.info(`pid = ${result.verdict}`);
}
//#endregion

//#region Firmware UI
// Shows the autodetected firmware under the brand line and colours it by support.
function show_firmware(fw, supported) {
  try {
    const el = document.getElementById('fw-detect');
    if (!el) return;
    el.textContent = supported
      ? `FIRMWARE ${fw} · FICHIERS PRÉSENTS, VALIDATION REQUISE`
      : `FIRMWARE ${fw} · NON PRIS EN CHARGE`;
    el.classList.remove('fw-ok', 'fw-bad');
    el.classList.add('fw-bad');
    el.hidden = false;
  } catch (ignore) {}
}

// Updates the console status pill (e.g. "Ready" -> "Unsupported firmware").
function set_status(text) {
  try {
    const t = document.getElementById('status-text');
    if (t) t.textContent = text;
  } catch (ignore) {}
}

// Shown once when the chain succeeds: a success banner at the bottom (the green
// twin of the red restart banner) telling the user the jailbreak is done.
function show_success() {
  try {
    const el = document.getElementById('success-banner');
    if (el) {
      el.innerHTML =
        '\uD83C\uDFC4 <strong>Jailbreak complete!</strong> Mamsron rode the wave all the way in &mdash; your PS5 is yours now. Go have some fun. \uD83E\uDD19';
      el.hidden = false;
    }
    set_status('Jailbroken');
  } catch (ignore) {}
}
//#endregion

// Détection du firmware dès l'ouverture, sans lancer l'exploit.
(function detect_firmware_on_load() {
  const el = document.getElementById('fw-detect');
  if (!el) return;
  const match = /PlayStation\s+(\d+)[/ ](\d+)\.(\d+)/.exec(navigator.userAgent);
  if (!match || Number.parseInt(match[1], 10) !== 5) return;
  const major = Number.parseInt(match[2], 10);
  const minor = Number.parseInt(match[3], 16);
  const fw = `${major}.${minor.toString(16).padStart(2, '0')}`;
  const supported = ['14.00', '14.10', '14.20', '14.22', '14.23'].includes(fw);
  el.textContent = `${fw} ${supported ? 'SUPPORTÉ' : 'NON SUPPORTÉ'}`;
  el.classList.remove('fw-ok', 'fw-bad');
  el.classList.add(supported ? 'fw-ok' : 'fw-bad');
  el.hidden = false;
})();

const launchButton = document.getElementById('launch-button');
if (launchButton) {
  launchButton.addEventListener('click', async () => {
    launchButton.disabled = true;
    launchButton.textContent = 'JAILBREAK EN COURS…';
    set_status('INITIALISATION');
    try {
      await main();
    } catch (error) {
      const message = (error && error.stack) || String(error);
      if (typeof logger !== 'undefined') logger.error(message);
      else console.error(message);
      set_status('ÉCHEC');
      launchButton.disabled = false;
      launchButton.textContent = 'RÉESSAYER';
    }
  });
} else {
  main().catch((error) => {
    const message = (error && error.stack) || String(error);
    if (typeof logger !== 'undefined') logger.error(message);
    else console.error(message);
    set_status('ÉCHEC');
  });
}
