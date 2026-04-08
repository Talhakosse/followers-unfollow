const usernameInput = document.getElementById('usernameInput');
const analyzeBtn = document.getElementById('analyzeBtn');

document.querySelectorAll('.accordion-header[data-accordion]').forEach(header => {
  header.addEventListener('click', () => toggleAccordion(header.dataset.accordion));
});
const statusSection = document.getElementById('statusSection');
const statusText = document.getElementById('statusText');
const errorSection = document.getElementById('errorSection');
const errorText = document.getElementById('errorText');
const resultsSection = document.getElementById('resultsSection');

analyzeBtn.addEventListener('click', () => {
  const username = usernameInput.value.trim().replace(/^@/, '');
  if (!username) {
    showError('Lütfen bir kullanıcı adı girin.');
    return;
  }
  runAnalysis(username);
});

usernameInput.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') analyzeBtn.click();
});

function setStatus(msg) {
  statusText.textContent = msg;
  statusSection.classList.remove('hidden');
  errorSection.classList.add('hidden');
}

function showError(msg) {
  errorText.textContent = msg;
  errorSection.classList.remove('hidden');
  statusSection.classList.add('hidden');
}

function hideAll() {
  statusSection.classList.add('hidden');
  errorSection.classList.add('hidden');
  resultsSection.classList.add('hidden');
}

async function runAnalysis(username) {
  hideAll();
  analyzeBtn.disabled = true;
  setStatus('Kullanıcı aranıyor...');

  try {
    // Step 1: Get user ID
    const searchRes = await fetch(
      `https://www.instagram.com/web/search/topsearch/?query=${encodeURIComponent(username)}`
    );

    if (!searchRes.ok) throw new Error(`Instagram\'a bağlanılamadı (${searchRes.status}). Instagram\'a giriş yapın.`);

    const searchJson = await searchRes.json();

    const userMatch = (searchJson.users || [])
      .map(u => u.user)
      .filter(u => u.username === username);

    if (userMatch.length === 0) {
      throw new Error(`"${username}" kullanıcısı bulunamadı veya gizli hesap.`);
    }

    const userId = userMatch[0].pk;

    // Step 2: Fetch followers
    let followers = [];
    let after = null;
    let has_next = true;

    while (has_next) {
      setStatus(`Takipçiler getiriliyor... (${followers.length})`);
      const res = await fetch(
        `https://www.instagram.com/graphql/query/?query_hash=c76146de99bb02f6415203be841dd25a&variables=` +
          encodeURIComponent(JSON.stringify({
            id: userId,
            include_reel: true,
            fetch_mutual: true,
            first: 50,
            after: after,
          }))
      );

      if (!res.ok) throw new Error(`Takipçiler alınırken hata oluştu (${res.status}).`);
      const data = await res.json();

      if (!data.data || !data.data.user) {
        throw new Error('Instagram API yanıt vermedi. Hesap gizli olabilir.');
      }

      const edgeData = data.data.user.edge_followed_by;
      has_next = edgeData.page_info.has_next_page;
      after = edgeData.page_info.end_cursor;
      followers = followers.concat(
        edgeData.edges.map(({ node }) => ({ username: node.username, full_name: node.full_name }))
      );
    }

    // Step 3: Fetch followings
    let followings = [];
    after = null;
    has_next = true;

    while (has_next) {
      setStatus(`Takip edilenler getiriliyor... (${followings.length})`);
      const res = await fetch(
        `https://www.instagram.com/graphql/query/?query_hash=d04b0a864b4b54837c0d870b0e77e076&variables=` +
          encodeURIComponent(JSON.stringify({
            id: userId,
            include_reel: true,
            fetch_mutual: true,
            first: 50,
            after: after,
          }))
      );

      if (!res.ok) throw new Error(`Takip edilenler alınırken hata oluştu (${res.status}).`);
      const data = await res.json();

      if (!data.data || !data.data.user) {
        throw new Error('Instagram API yanıt vermedi.');
      }

      const edgeData = data.data.user.edge_follow;
      has_next = edgeData.page_info.has_next_page;
      after = edgeData.page_info.end_cursor;
      followings = followings.concat(
        edgeData.edges.map(({ node }) => ({ username: node.username, full_name: node.full_name }))
      );
    }

    // Step 4: Compute
    setStatus('Hesaplanıyor...');

    const dontFollowMeBack = followings.filter(
      following => !followers.find(f => f.username === following.username)
    );

    const iDontFollowBack = followers.filter(
      follower => !followings.find(f => f.username === follower.username)
    );

    // Step 5: Render
    renderList('dontFollowBack', dontFollowMeBack);
    renderList('iDontFollow', iDontFollowBack);
    renderList('followers', followers);
    renderList('following', followings);

    document.getElementById('dontFollowBackCount').textContent = dontFollowMeBack.length;
    document.getElementById('iDontFollowCount').textContent = iDontFollowBack.length;
    document.getElementById('followersCount').textContent = followers.length;
    document.getElementById('followingCount').textContent = followings.length;

    statusSection.classList.add('hidden');
    resultsSection.classList.remove('hidden');

    // Auto-open first accordion if has results
    if (dontFollowMeBack.length > 0) {
      toggleAccordion('dontFollowBack');
    }

  } catch (err) {
    showError(err.message || 'Bilinmeyen bir hata oluştu.');
  } finally {
    analyzeBtn.disabled = false;
  }
}

function renderList(id, users) {
  const container = document.getElementById(`list-${id}`);
  container.innerHTML = '';

  if (users.length === 0) {
    container.innerHTML = '<div class="empty-state">Kullanıcı bulunamadı</div>';
    return;
  }

  const fragment = document.createDocumentFragment();
  users.forEach(user => {
    const item = document.createElement('div');
    item.className = 'user-item';

    const initial = (user.username || '?')[0].toUpperCase();

    item.innerHTML = `
      <div class="user-avatar">${initial}</div>
      <div class="user-info">
        <div class="user-username">@${escapeHtml(user.username)}</div>
        ${user.full_name ? `<div class="user-fullname">${escapeHtml(user.full_name)}</div>` : ''}
      </div>
      <a class="user-link" href="https://www.instagram.com/${encodeURIComponent(user.username)}/" target="_blank" title="Profile git">
        <svg viewBox="0 0 24 24" fill="currentColor" width="14" height="14">
          <path d="M19 19H5V5h7V3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7h-2v7zM14 3v2h3.59l-9.83 9.83 1.41 1.41L19 6.41V10h2V3h-7z"/>
        </svg>
      </a>
    `;
    fragment.appendChild(item);
  });
  container.appendChild(fragment);
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function toggleAccordion(id) {
  const body = document.getElementById(`body-${id}`);
  const chevron = document.getElementById(`chevron-${id}`);
  const isOpen = body.classList.contains('open');

  body.classList.toggle('open', !isOpen);
  chevron.classList.toggle('open', !isOpen);
}
