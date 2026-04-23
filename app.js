document.addEventListener('DOMContentLoaded', () => {
    const postForm = document.getElementById('postForm');
    const postsContainer = document.getElementById('postsContainer');
    const editModal = document.getElementById('editModal');
    const editContent = document.getElementById('editContent');
    const saveEditBtn = document.getElementById('saveEdit');
    const cancelEditBtn = document.getElementById('cancelEdit');

    let posts = JSON.parse(localStorage.getItem('bbs_posts')) || [];
    let currentEditingId = null;

    // 初期表示
    renderPosts();

    // 投稿機能
    postForm.addEventListener('submit', (e) => {
        e.preventDefault();
        
        const name = document.getElementById('userName').value.trim() || '名無しさん';
        const content = document.getElementById('postContent').value.trim();

        if (!content) return;

        const newPost = {
            id: Date.now(),
            name: name,
            content: content,
            date: new Date().toLocaleString('ja-JP', {
                year: 'numeric',
                month: '2-digit',
                day: '2-digit',
                hour: '2-digit',
                minute: '2-digit'
            })
        };

        posts.unshift(newPost);
        saveAndRender();
        postForm.reset();
    });

    // 削除・編集イベント委譲
    postsContainer.addEventListener('click', (e) => {
        const target = e.target.closest('button');
        if (!target) return;

        const postId = parseInt(target.dataset.id);

        if (target.classList.contains('btn-delete')) {
            if (confirm('この投稿を削除してもよろしいですか？')) {
                posts = posts.filter(p => p.id !== postId);
                saveAndRender();
            }
        } else if (target.classList.contains('btn-edit')) {
            openEditModal(postId);
        }
    });

    // モーダル操作
    function openEditModal(id) {
        const post = posts.find(p => p.id === id);
        if (!post) return;

        currentEditingId = id;
        editContent.value = post.content;
        editModal.style.display = 'flex';
        editContent.focus();
    }

    saveEditBtn.addEventListener('click', () => {
        const post = posts.find(p => p.id === currentEditingId);
        if (post) {
            post.content = editContent.value;
            post.date += ' (編集済)';
            saveAndRender();
        }
        closeModal();
    });

    cancelEditBtn.addEventListener('click', closeModal);
    
    // 背景クリックで閉じる
    editModal.addEventListener('click', (e) => {
        if (e.target === editModal) closeModal();
    });

    function closeModal() {
        editModal.style.display = 'none';
        currentEditingId = null;
    }

    // 保存と再描画
    function saveAndRender() {
        localStorage.setItem('bbs_posts', JSON.stringify(posts));
        renderPosts();
    }

    function renderPosts() {
        if (posts.length === 0) {
            postsContainer.innerHTML = '<div style="text-align: center; color: var(--text-secondary); padding: 2rem;">投稿はまだありません。</div>';
            return;
        }

        postsContainer.innerHTML = posts.map(post => `
            <article class="post-card" data-id="${post.id}">
                <div class="post-header">
                    <div class="post-info">
                        <span class="post-author">${escapeHtml(post.name)}</span>
                        <div class="post-date">${post.date}</div>
                    </div>
                </div>
                <div class="post-content">${escapeHtml(post.content)}</div>
                <div class="post-actions">
                    <button class="btn btn-icon btn-edit" data-id="${post.id}">
                        <span>編集</span>
                    </button>
                    <button class="btn btn-icon btn-delete" data-id="${post.id}">
                        <span>削除</span>
                    </button>
                </div>
            </article>
        `).join('');
    }

    function escapeHtml(str) {
        const div = document.createElement('div');
        div.textContent = str;
        return div.innerHTML;
    }
});
