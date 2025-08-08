// Save session
document.getElementById('save-session').addEventListener('click', async () => {
  const tabs = await chrome.tabs.query({ currentWindow: true });
  const session = tabs.map(tab => ({ title: tab.title, url: tab.url }));
  const timestamp = new Date().toISOString();

  chrome.storage.local.get(['sessions'], result => {
    const sessions = result.sessions || [];
    sessions.push({
      name: `Session ${sessions.length + 1}`,
      tabs: session,
      timestamp
    });
    chrome.storage.local.set({ sessions }, renderSessions);
  });
});

// Render all sessions
function renderSessions() {
  chrome.storage.local.get(['sessions'], result => {
    const sessionList = document.getElementById('session-list');
    sessionList.innerHTML = '';

    const sessions = result.sessions || [];

    sessions.forEach((session, index) => {
      const sessionDiv = document.createElement('div');
      sessionDiv.className = 'session-card';

      const headerDiv = document.createElement('div');
      headerDiv.className = 'session-header';

      const nameSpan = document.createElement('span');
      nameSpan.textContent = session.name;
      nameSpan.className = 'session-name';

      const actionsDiv = document.createElement('div');
      actionsDiv.className = 'session-actions';
      actionsDiv.innerHTML = `
        <button data-restore="${index}" title="Restore Session">
          <i class="fa-regular fa-window-restore" style="color: green;"></i>
        </button>
        <button data-rename="${index}" title="Rename Session">
          <i class="fa-solid fa-pencil"></i>
        </button>
        <button data-delete="${index}" title="Delete Session">
          <i class="fa-solid fa-trash" style="color: red;"></i>
        </button>
      `;

      headerDiv.appendChild(nameSpan);
      headerDiv.appendChild(actionsDiv);
      sessionDiv.appendChild(headerDiv);
      sessionList.appendChild(sessionDiv);
    });

    // Restore session
    document.querySelectorAll('button[data-restore]').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const button = e.target.closest('button[data-restore]');
        const index = parseInt(button.getAttribute('data-restore'));
        const tabs = sessions[index].tabs;
        tabs.forEach(tab => chrome.tabs.create({ url: tab.url }));
      });
    });

    // Delete session
    document.querySelectorAll('button[data-delete]').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const button = e.target.closest('button[data-delete]');
        const index = parseInt(button.getAttribute('data-delete'));
        sessions.splice(index, 1);
        chrome.storage.local.set({ sessions }, renderSessions);
      });
    });

    // Rename session
    document.querySelectorAll('button[data-rename]').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const button = e.target.closest('button[data-rename]');
        const index = parseInt(button.getAttribute('data-rename'));
        const sessionCard = button.closest('.session-card');
        const header = sessionCard.querySelector('.session-header');

        const input = document.createElement('input');
        input.type = 'text';
        input.value = sessions[index].name;
        input.style.flex = '1';
        input.className = 'rename-input';

        const saveBtn = document.createElement('button');
        saveBtn.innerHTML = `<i class="fa-solid fa-floppy-disk"></i>`;
        saveBtn.title = "Save new name";
        saveBtn.style.marginLeft = '5px';


        header.innerHTML = '';
        header.appendChild(input);
        header.appendChild(saveBtn);

        saveBtn.addEventListener('click', () => {
          const newName = input.value.trim();
          if (newName) {
            sessions[index].name = newName;
            chrome.storage.local.set({ sessions }, renderSessions);
          }
        });
      });
    });
  });
}

// Initial render
renderSessions();
