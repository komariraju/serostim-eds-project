/**
 * Tabs Block
 *
 * First row children become tab labels.
 * Subsequent rows become tab panels (one panel per tab).
 * Full ARIA: role="tablist", role="tab", role="tabpanel".
 * Arrow-key navigation between tabs.
 */
export default async function decorate(block) {
  const rows = [...block.children];
  if (rows.length < 2) return;

  const tabsId = `tabs-${Math.random().toString(36).substring(2, 9)}`;

  // --- Parse first row as tab labels ---
  const labelRow = rows[0];
  const labels = [...labelRow.children].map((col) => col.textContent.trim());
  labelRow.remove();

  // --- Remaining rows are panels ---
  const panelRows = rows.slice(1);

  // --- Build tablist ---
  const tablist = document.createElement('div');
  tablist.classList.add('tabs-tablist');
  tablist.setAttribute('role', 'tablist');

  const tabs = [];
  const panels = [];

  labels.forEach((label, index) => {
    const tabId = `${tabsId}-tab-${index}`;
    const panelId = `${tabsId}-panel-${index}`;
    const isActive = index === 0;

    // Tab button
    const tab = document.createElement('button');
    tab.classList.add('tabs-tab');
    tab.setAttribute('type', 'button');
    tab.setAttribute('role', 'tab');
    tab.setAttribute('id', tabId);
    tab.setAttribute('aria-selected', isActive ? 'true' : 'false');
    tab.setAttribute('aria-controls', panelId);
    tab.setAttribute('tabindex', isActive ? '0' : '-1');
    tab.textContent = label;

    if (isActive) tab.classList.add('tabs-tab-active');

    tab.addEventListener('click', () => activateTab(index, tabs, panels));

    tablist.appendChild(tab);
    tabs.push(tab);

    // Panel
    const panel = document.createElement('div');
    panel.classList.add('tabs-panel');
    panel.setAttribute('role', 'tabpanel');
    panel.setAttribute('id', panelId);
    panel.setAttribute('aria-labelledby', tabId);
    panel.setAttribute('tabindex', '0');

    if (!isActive) {
      panel.hidden = true;
    }

    // Fill panel with the corresponding row's content
    const row = panelRows[index];
    if (row) {
      [...row.children].forEach((col) => {
        const wrapper = document.createElement('div');
        wrapper.classList.add('tabs-panel-content');
        while (col.firstChild) {
          wrapper.appendChild(col.firstChild);
        }
        panel.appendChild(wrapper);
      });
      row.remove();
    }

    panels.push(panel);
  });

  // Remove any leftover rows
  panelRows.forEach((row) => {
    if (row.parentNode === block) row.remove();
  });

  // Arrow-key navigation
  tablist.addEventListener('keydown', (e) => {
    const currentIndex = tabs.findIndex((t) => t === document.activeElement);
    let newIndex;

    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
      e.preventDefault();
      newIndex = (currentIndex + 1) % tabs.length;
    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
      e.preventDefault();
      newIndex = (currentIndex - 1 + tabs.length) % tabs.length;
    } else if (e.key === 'Home') {
      e.preventDefault();
      newIndex = 0;
    } else if (e.key === 'End') {
      e.preventDefault();
      newIndex = tabs.length - 1;
    }

    if (newIndex !== undefined) {
      activateTab(newIndex, tabs, panels);
      tabs[newIndex].focus();
    }
  });

  // --- Build panels container ---
  const panelsContainer = document.createElement('div');
  panelsContainer.classList.add('tabs-panels');
  panels.forEach((p) => panelsContainer.appendChild(p));

  // Replace block content
  block.textContent = '';
  block.appendChild(tablist);
  block.appendChild(panelsContainer);
}

/**
 * Activate a tab by index, deactivating all others.
 */
function activateTab(index, tabs, panels) {
  tabs.forEach((tab, i) => {
    const isActive = i === index;
    tab.setAttribute('aria-selected', isActive ? 'true' : 'false');
    tab.setAttribute('tabindex', isActive ? '0' : '-1');
    tab.classList.toggle('tabs-tab-active', isActive);
  });

  panels.forEach((panel, i) => {
    panel.hidden = i !== index;
  });
}
