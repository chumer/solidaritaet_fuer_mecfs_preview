// Beitrittserklärung: prüft die Angaben und öffnet eine fertig ausgefüllte E-Mail an den Verein
(function () {
  var form = document.getElementById('beitritt-form');
  if (!form) return;

  var next = document.getElementById('beitritt-weiter');
  var copy = document.getElementById('beitritt-text');

  // Eigene Prüfung statt der Browser-Meldungen: immer auf Deutsch, fehlende Felder rot markiert
  form.noValidate = true;

  function problem(field) {
    if (field.validity.valueMissing) {
      return field.type === 'checkbox' ? 'Bitte ankreuzen.' : field.type === 'radio' ? 'Bitte auswählen.' : 'Bitte ausfüllen.';
    }
    if (!field.validity.valid) return 'Bitte eine gültige E-Mail-Adresse angeben.';
    return '';
  }

  function check(field) {
    var text = problem(field);
    var id = field.id + '-fehler';
    var note = document.getElementById(id);
    if (!note) {
      note = document.createElement('p');
      note.id = id;
      note.className = 'field__error';
      var choices = field.closest('.choices');
      if (choices) choices.appendChild(note);
      else (field.closest('.check') || field).insertAdjacentElement('afterend', note);
      field.setAttribute('aria-describedby', id);
    }
    note.textContent = text;
    note.hidden = !text;
    field.setAttribute('aria-invalid', String(!!text));
    return !text;
  }

  // Markierung verschwindet, sobald die Angabe korrigiert ist
  form.addEventListener('input', function () {
    Array.prototype.forEach.call(form.querySelectorAll('[aria-invalid="true"]'), check);
  });

  function value(name) { return form.elements[name].value.trim(); }
  function text(id) { return document.getElementById(id).textContent.replace(/\s+/g, ' ').trim(); }

  // Text der E-Mail: die Erklärung im Wortlaut der Seite, ergänzt um die Angaben
  function letter() {
    return [
      'Beitrittserklärung – Solidarität für ME/CFS',
      '',
      text('beitritt-antrag'),
      '',
      'Name: ' + value('Name'),
      'Adresse: ' + value('Strasse') + ', ' + value('PLZ') + ' ' + value('Ort'),
      'E-Mail: ' + value('E-Mail'),
      'Telefon: ' + (value('Telefon') || '–'),
      '',
      'Mitgliedschaft: ' + value('Mitgliedschaft'),
      text('beitritt-beitrag'),
      text('beitritt-zahlung'),
      'Empfänger: ' + text('beitritt-empfaenger'),
      'IBAN: ' + text('beitritt-iban'),
      'Verwendungszweck: Mitgliedsbeitrag ' + value('Name'),
      '',
      text('beitritt-pflichten'),
      '',
      text('beitritt-daten'),
      '',
      'Datum: ' + new Date().toLocaleDateString('de-AT')
    ].join('\r\n');
  }

  form.addEventListener('submit', function (event) {
    event.preventDefault();
    // Bei den beiden Auswahlknöpfen genügt eine Meldung für die Gruppe
    var required = Array.prototype.filter.call(form.querySelectorAll('[required]'), function (field) {
      return field.type !== 'radio' || field.id;
    });
    var invalid = required.filter(function (field) { return !check(field); });
    if (invalid.length) {
      invalid[0].focus();
      return;
    }
    copy.value = letter();
    next.hidden = false;
    window.location.href = 'mailto:solidaritaetfuermecfs@gmail.com?subject=' +
      encodeURIComponent('Beitrittserklärung – ' + value('Name')) + '&body=' + encodeURIComponent(copy.value);
  });

  copy.addEventListener('focus', function () { copy.select(); });
})();
