/**
 * app.js — Regex Replace Tool
 *
 * Struktur:
 *   1. DOM-Referenzen
 *   2. Event Listeners
 *   3. Kernfunktionen (runReplace, copyOutput)
 *   4. Hilfsfunktionen (showError, showSuccess, clearStatus)
 */

/* ============================================================
   1. DOM-Referenzen
   Alle Elemente werden einmalig beim Laden referenziert.
   ============================================================ */
const inputTextEl      = document.getElementById('inputText');
const regexPatternEl   = document.getElementById('regexPattern');
const replacementCodeEl= document.getElementById('replacementCode');
const outputTextEl     = document.getElementById('outputText');
const generateBtn      = document.getElementById('generateBtn');
const copyBtn          = document.getElementById('copyBtn');
const statusMsg        = document.getElementById('statusMsg');
const patternHint      = document.getElementById('patternHint');


/* ============================================================
   2. Event Listeners
   ============================================================ */

// "Generate"-Button → Ersetzung ausführen
generateBtn.addEventListener('click', runReplace);

// "Copy Output"-Button → Ergebnis kopieren
copyBtn.addEventListener('click', copyOutput);

// Enter-Taste in Eingabefeldern löst Generate aus
regexPatternEl.addEventListener('keydown', triggerOnEnter);
replacementCodeEl.addEventListener('keydown', triggerOnEnter);

// Live-Validierung des RegEx-Musters während der Eingabe
regexPatternEl.addEventListener('input', validatePatternLive);


/* ============================================================
   3. Kernfunktionen
   ============================================================ */

/**
 * runReplace()
 * Liest Input-Text, Regex-Pattern und Replacement-Funktion,
 * führt String.replace() aus und schreibt das Ergebnis in das Output-Feld.
 */
function runReplace() {
  const inputText      = inputTextEl.value;
  const patternRaw     = regexPatternEl.value.trim();
  const replacementRaw = replacementCodeEl.value.trim();

  // Fehlerstatus zurücksetzen
  clearStatus();

  // --- Schritt 1: Regex kompilieren ---
  let regex;
  try {
    // 'g'-Flag (global) wird immer automatisch hinzugefügt
    regex = new RegExp(patternRaw, 'g');
  } catch (err) {
    showError('Ungültiges RegEx-Muster: ' + err.message);
    return;
  }

  // --- Schritt 2: Replacement-Funktion auswerten ---
  let replaceFn;
  try {
    // Der Nutzer-Code wird als Arrow-Function-Expression evaluiert.
    // Klammern sind nötig, damit eval() den Ausdruck — keine Deklaration — parst.
    // eslint-disable-next-line no-eval
    replaceFn = eval('(' + replacementRaw + ')');

    if (typeof replaceFn !== 'function') {
      throw new TypeError('Der Ausdruck ist keine Funktion.');
    }
  } catch (err) {
    showError('Fehler in der Replacement-Funktion: ' + err.message);
    return;
  }

  // --- Schritt 3: Ersetzung durchführen ---
  let result;
  try {
    result = inputText.replace(regex, replaceFn);
  } catch (err) {
    showError('Laufzeitfehler bei der Ersetzung: ' + err.message);
    return;
  }

  // --- Schritt 4: Ergebnis anzeigen ---
  outputTextEl.value = result;
  showSuccess('✓ Ersetzung erfolgreich');
}


/**
 * copyOutput()
 * Kopiert den Inhalt des Output-Feldes in die Zwischenablage.
 * Nutzt die moderne Clipboard API mit Fallback auf execCommand.
 */
async function copyOutput() {
  const outputText = outputTextEl.value;

  if (!outputText) {
    showError('Kein Output-Text vorhanden zum Kopieren.');
    return;
  }

  try {
    // Moderne Clipboard API
    await navigator.clipboard.writeText(outputText);
    showCopiedFeedback();
  } catch (_err) {
    // Fallback für ältere Browser oder eingeschränkte Umgebungen
    outputTextEl.select();
    document.execCommand('copy');
    showSuccess('✓ In Zwischenablage kopiert (Fallback)');
  }
}


/* ============================================================
   4. Hilfsfunktionen
   ============================================================ */

/**
 * showError(msg)
 * Zeigt eine rote Fehlermeldung unterhalb der Buttons an.
 */
function showError(msg) {
  statusMsg.className  = 'error';
  statusMsg.textContent = '⚠ ' + msg;
}

/**
 * showSuccess(msg)
 * Zeigt eine grüne Erfolgsmeldung an und blendet sie nach 3 s aus.
 */
function showSuccess(msg) {
  statusMsg.className  = 'success';
  statusMsg.textContent = msg;
  setTimeout(clearStatus, 3000);
}

/**
 * clearStatus()
 * Versteckt die Statusmeldung und entfernt alle Klassen.
 */
function clearStatus() {
  statusMsg.className   = '';
  statusMsg.style.display = 'none';
  statusMsg.textContent  = '';
}

/**
 * showCopiedFeedback()
 * Färbt den Copy-Button kurz grün und stellt ihn danach wieder her.
 */
function showCopiedFeedback() {
  const originalHTML = copyBtn.innerHTML;

  copyBtn.classList.add('copied');
  copyBtn.innerHTML = `
    <svg width="13" height="13" viewBox="0 0 16 16" fill="none" class="me-1" aria-hidden="true">
      <path d="M2.5 8.5l3.5 3.5 7-7"
        stroke="currentColor" stroke-width="1.6"
        stroke-linecap="round" stroke-linejoin="round"/>
    </svg>
    Copied!
  `;

  setTimeout(() => {
    copyBtn.innerHTML = originalHTML;
    copyBtn.classList.remove('copied');
  }, 1800);
}

/**
 * validatePatternLive()
 * Wird bei jeder Eingabe im Pattern-Feld aufgerufen.
 * Zeigt einen Fehlerhinweis an, wenn das Muster syntaktisch ungültig ist.
 */
function validatePatternLive() {
  try {
    new RegExp(this.value, 'g');
    patternHint.textContent = 'Flags: g (global) werden automatisch gesetzt';
    patternHint.classList.remove('is-invalid');
  } catch (err) {
    patternHint.textContent = '⚠ ' + err.message;
    patternHint.classList.add('is-invalid');
  }
}

/**
 * triggerOnEnter(event)
 * Führt runReplace() aus, wenn Enter gedrückt wird.
 * Verhindert dabei einen Zeilenumbruch in Eingabefeldern.
 */
function triggerOnEnter(event) {
  if (event.key === 'Enter') {
    event.preventDefault();
    runReplace();
  }
}
