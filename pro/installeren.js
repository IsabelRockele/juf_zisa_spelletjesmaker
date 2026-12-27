(() => {
  const account = document.querySelector('.boven-account .boven-lijst');
  if (!account || navigator.standalone || matchMedia('(display-mode: standalone)').matches) return;

  const button = document.createElement('button');
  button.type = 'button';
  button.id = 'pro-installeren';
  const logo = document.createElement('img');
  logo.src = document.querySelector('link[rel="apple-touch-icon"]').href;
  logo.alt = '';
  button.append(logo, 'Zisa Tools PRO installeren');
  account.insertBefore(button, account.querySelector('#logout'));

  let request;
  window.addEventListener('beforeinstallprompt', event => {
    event.preventDefault();
    request = event;
  });
  window.addEventListener('appinstalled', () => {
    request = null;
    button.hidden = true;
  });

  function showHelp() {
    const dialog = document.createElement('dialog');
    dialog.id = 'pro-uitleg';
    dialog.setAttribute('aria-labelledby','installatietitel');
    dialog.innerHTML = `
      <h2 id="installatietitel">Zisa Tools PRO installeren</h2>
      <p><strong>Chrome op de computer</strong><br>Ga via ⋮ naar ‘Casten, opslaan en delen’ en kies ‘Pagina installeren als app’.</p>
      <p><strong>Microsoft Edge</strong><br>Open ⋯, ga naar ‘Apps’ en kies ‘Deze site installeren als een app’.</p>
      <p><strong>iPhone of iPad</strong><br>Open PRO in Safari en kies ‘Deel’ en ‘Zet op beginscherm’.</p>
      <p><strong>Android</strong><br>Open in Chrome het menu ⋮ en kies ‘Toevoegen aan startscherm’.</p>
      <p>Zie je geen installatieoptie? Kijk of Zisa Tools PRO al bij je apps staat. Je kunt PRO ook in je browser blijven gebruiken.</p>
      <form method="dialog"><button>Sluiten</button></form>`;
    document.body.append(dialog);
    dialog.addEventListener('close', () => {
      dialog.remove();
      account.parentElement.querySelector('summary').focus();
    }, {once:true});
    dialog.showModal();
  }

  button.addEventListener('click', async () => {
    if (!request) return showHelp();
    const prompt = request;
    request = null;
    try {
      await prompt.prompt();
    } catch {
      showHelp();
    }
  });
})();
