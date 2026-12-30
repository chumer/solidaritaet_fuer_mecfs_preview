// Beitrittserklärung: sendet das Formular ohne Seitenwechsel an den Formular-Dienst
(function () {
  var form = document.getElementById('beitritt-form');
  if (!form) return;

  var endpoint = form.getAttribute('action'); // fehlt, solange der Formular-Dienst nicht eingerichtet ist
  var button = form.querySelector('[type="submit"]');
  var done = document.getElementById('beitritt-danke');
  var failed = document.getElementById('beitritt-fehler');
  var inactive = document.getElementById('beitritt-inaktiv');

  // Ausweichweg: E-Mail mit den bereits eingegebenen Angaben
  function mailLink(data) {
    var lines = [];
    data.forEach(function (value, name) {
      if (value && name.charAt(0) !== '_') lines.push(name + ': ' + value);
    });
    return 'mailto:solidaritaetfuermecfs@gmail.com?subject=' + encodeURIComponent('Beitrittserklärung') +
      '&body=' + encodeURIComponent(lines.join('\n'));
  }

  function showProblem(box, data) {
    failed.hidden = box !== failed;
    inactive.hidden = box !== inactive;
    box.querySelector('[data-mail]').href = mailLink(data);
  }

  form.addEventListener('submit', function (event) {
    event.preventDefault();
    var data = new FormData(form);
    if (!endpoint) {
      showProblem(inactive, data);
      return;
    }
    button.disabled = true;
    fetch(endpoint, { method: 'POST', headers: { Accept: 'application/json' }, body: data })
      .then(function (response) {
        return response.json().then(function (result) { return response.ok && result.success === true; });
      })
      .catch(function () { return false; })
      .then(function (sent) {
        if (sent) {
          form.hidden = true;
          done.hidden = false;
          done.focus();
        } else {
          button.disabled = false;
          showProblem(failed, data);
        }
      });
  });
})();
