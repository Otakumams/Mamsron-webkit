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
let jailbreakSucceeded = false;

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

  logger.info(`Firmware ${FW_VERSION}: fichiers présents ; vérification de la calibration.`);

  await load_script(`src/firmware/offsets/${FW_VERSION}.js`);
  if (typeof OFFSETS === 'undefined' || OFFSETS.firmware !== FW_VERSION) {
    throw new Error(`Offsets do not match firmware ${FW_VERSION}`);
  }
  if (OFFSETS.calibrated !== true) {
    logger.info(`Firmware ${FW_VERSION}: offsets non calibrés — exécution bloquée.`);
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
    logger.info(`Firmware ${FW_VERSION}: calibration géométrique non validée — exécution bloquée.`);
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

  jailbreakSucceeded = true;
  show_success();
  logger.info(`pid = ${result.verdict}`);
  return result;
}
//#endregion

//#region Firmware UI
// Shows the autodetected firmware under the brand line and colours it by support.
function show_firmware(fw, supported) {
  try {
    const el = document.getElementById('fw-detect');
    if (!el) return;
    el.textContent = supported
      ? `FIRMWARE ${fw} · FICHIERS PRÉSENTS, VÉRIFICATION EN COURS`
      : `FIRMWARE ${fw} · NON PRIS EN CHARGE`;
    el.classList.remove('fw-ok', 'fw-bad');
    el.classList.add(supported ? 'fw-ok' : 'fw-bad');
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
    const payloadButtons = document.querySelectorAll('.payload-item');
    payloadButtons.forEach((button) => { button.disabled = true; });
    const payloadStatus = document.getElementById('payload-loader-status');
    if (payloadStatus) payloadStatus.textContent = 'Jailbreak réussi. Les payloads attendent encore le chargeur ELF et les fichiers sur cet hébergement.';
    set_status('Jailbreak confirmé');
  } catch (ignore) {}
}
//#endregion

// Payload dropdown: visible before jailbreak, but never executable until the
// native ELF loader and the matching payload assets are integrated.
const payloadToggle = document.getElementById('payload-toggle');
const payloadMenu = document.getElementById('payload-menu');
if (payloadToggle && payloadMenu) {
  payloadToggle.addEventListener('click', () => {
    const opening = payloadMenu.hidden;
    payloadMenu.hidden = !opening;
    payloadToggle.setAttribute('aria-expanded', String(opening));
  });
}

// Firmware detection is performed once by main() using the parsed console version.

const launchButton = document.getElementById('launch-button');
if (launchButton) {
  launchButton.addEventListener('click', async () => {
    if (jailbreakSucceeded) {
      set_status('JAILBREAK EN COURS');
      launchButton.textContent = 'JAILBREAK EN COURS';
      launchButton.disabled = true;
      return;
    }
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
