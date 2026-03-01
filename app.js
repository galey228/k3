// ==================== БАЗА ДАННЫХ AMIR WEB ====================
let users = [
    {
        id: 1,
        name: "Амир",
        email: "amir@example.com",
        password: "password123",
        avatar: null,
        bio: "Создатель Amir Web",
        followers: [],
        following: []
    },
    {
        id: 2,
        name: "Мария",
        email: "maria@example.com",
        password: "password123",
        avatar: null,
        bio: "Люблю писать о технологиях",
        followers: [],
        following: []
    }
];

let posts = [
    {
        id: 1,
        userId: 1,
        title: "Добро пожаловать в Amir Web!",
        content: "Это первый пост в нашем блоге. Здесь вы можете делиться своими мыслями, идеями и находить единомышленников.",
        tags: ["welcome", "blog", "announcement"],
        private: false,
        createdAt: new Date().toISOString(),
        comments: [
            {
                id: 1,
                userId: 2,
                content: "Отличная платформа!",
                createdAt: new Date().toISOString()
            }
        ],
        likes: []
    },
    {
        id: 2,
        userId: 2,
        title: "Как начать программировать",
        content: "Программирование - это увлекательный путь. В этой статье я расскажу с чего начать...",
        tags: ["programming", "education", "tech"],
        private: false,
        createdAt: new Date().toISOString(),
        comments: [],
        likes: []
    }
];

let subscriptions = [];
let currentUser = null;
let activeTag = null;

// ==================== ИНИЦИАЛИЗАЦИЯ ====================
document.addEventListener('DOMContentLoaded', () => {
    loadFromStorage();
    setupEventListeners();
    checkAuthState();
});

function loadFromStorage() {
    const savedUsers = localStorage.getItem('amirWeb_users');
    const savedPosts = localStorage.getItem('amirWeb_posts');
    const savedSubs = localStorage.getItem('amirWeb_subscriptions');
    const savedUser = localStorage.getItem('amirWeb_currentUser');
    
    if (savedUsers) users = JSON.parse(savedUsers);
    if (savedPosts) posts = JSON.parse(savedPosts);
    if (savedSubs) subscriptions = JSON.parse(savedSubs);
    if (savedUser) currentUser = JSON.parse(savedUser);
}

function saveToStorage() {
    localStorage.setItem('amirWeb_users', JSON.stringify(users));
    localStorage.setItem('amirWeb_posts', JSON.stringify(posts));
    localStorage.setItem('amirWeb_subscriptions', JSON.stringify(subscriptions));
    localStorage.setItem('amirWeb_currentUser', JSON.stringify(currentUser));
}

function setupEventListeners() {
    // Добавляем обработчики для навигации
    updateNavigation();
}

function checkAuthState() {
    if (currentUser) {
        document.getElementById('authForms').classList.add('hidden');
        document.getElementById('mainFeed').classList.remove('hidden');
        updateNavigation();
        loadFeed();
        loadTags();
    } else {
        document.getElementById('authForms').classList.remove('hidden');
        document.getElementById('mainFeed').classList.add('hidden');
        document.getElementById('userProfile').classList.add('hidden');
        showLogin();
    }
}

// ==================== НАВИГАЦИЯ ====================
function updateNavigation() {
    const navMenu = document.getElementById('navMenu');
    const navAuth = document.getElementById('navAuth');
    
    if (currentUser) {
        navMenu.innerHTML = `
            <div class="nav-item active" onclick="showFeed()">Лента</div>
            <div class="nav-item" onclick="showProfile(${currentUser.id})">Мой профиль</div>
            <div class="nav-item" onclick="showUsers()">Пользователи</div>
        `;
        
        navAuth.innerHTML = `
            <span class="nav-user">👤 ${currentUser.name}</span>
            <button class="btn-secondary" onclick="logout()">Выйти</button>
        `;
    } else {
        navMenu.innerHTML = '';
        navAuth.innerHTML = '';
    }
}

// ==================== АУТЕНТИФИКАЦИЯ ====================
function showLogin() {
    document.getElementById('loginForm').classList.remove('hidden');
    document.getElementById('registerForm').classList.add('hidden');
}

function showRegister() {
    document.getElementById('loginForm').classList.add('hidden');
    document.getElementById('registerForm').classList.remove('hidden');
}

function register() {
    const name = document.getElementById('regName').value;
    const email = document.getElementById('regEmail').value;
    const password = document.getElementById('regPassword').value;
    
    if (!name || !email || !password) {
        showToast('❌ Заполните все поля');
        return;
    }
    
    if (users.find(u => u.email === email)) {
        showToast('❌ Пользователь с таким email уже существует');
        return;
    }
    
    const newUser = {
        id: Date.now(),
        name: name,
        email: email,
        password: password,
        avatar: null,
        bio: '',
        followers: [],
        following: []
    };
    
    users.push(newUser);
    currentUser = newUser;
    saveToStorage();
    
    showToast('✅ Регистрация успешна!');
    checkAuthState();
}

function login() {
    const email = document.getElementById('loginEmail').value;
    const password = document.getElementById('loginPassword').value;
    
    const user = users.find(u => u.email === email && u.password === password);
    
    if (user) {
        currentUser = user;
        saveToStorage();
        showToast(`👋 Добро пожаловать, ${user.name}!`);
        checkAuthState();
    } else {
        showToast('❌ Неверный email или пароль');
    }
}

function logout() {
    currentUser = null;
    localStorage.removeItem('amirWeb_currentUser');
    showToast('👋 До свидания!');
    checkAuthState();
}

// ==================== ПОСТЫ ====================
function showCreatePost() {
    document.getElementById('modalTitle').textContent = 'Создать новый пост';
    document.getElementById('postId').value = '';
    document.getElementById('postTitle').value = '';
    document.getElementById('postContent').value = '';
    document.getElementById('postTags').value = '';
    document.getElementById('postPrivate').checked = false;
    document.getElementById('postModal').classList.remove('hidden');
}

function editPost(postId) {
    const post = posts.find(p => p.id === postId);
    if (!post || post.userId !== currentUser.id) return;
    
    document.getElementById('modalTitle').textContent = 'Редактировать пост';
    document.getElementById('postId').value = post.id;
    document.getElementById('postTitle').value = post.title;
    document.getElementById('postContent').value = post.content;
    document.getElementById('postTags').value = post.tags.join(', ');
    document.getElementById('postPrivate').checked = post.private;
    document.getElementById('postModal').classList.remove('hidden');
}

function savePost() {
    const id = document.getElementById('postId').value;
    const title = document.getElementById('postTitle').value;
    const content = document.getElementById('postContent').value;
    const tags = document.getElementById('postTags').value.split(',').map(t => t.trim()).filter(t => t);
    const isPrivate = document.getElementById('postPrivate').checked;
    
    if (!title || !content) {
        showToast('❌ Заполните заголовок и содержание');
        return;
    }
    
    if (id) {
        // Редактирование
        const post = posts.find(p => p.id === parseInt(id));
        if (post) {
            post.title = title;
            post.content = content;
            post.tags = tags;
            post.private = isPrivate;
            showToast('✅ Пост обновлен');
        }
    } else {
        // Новый пост
        const newPost = {
            id: Date.now(),
            userId: currentUser.id,
            title: title,
            content: content,
            tags: tags,
            private: isPrivate,
            createdAt: new Date().toISOString(),
            comments: [],
            likes: []
        };
        posts.push(newPost);
        showToast('✅ Пост опубликован');
    }
    
    saveToStorage();
    closeModal();
    loadFeed();
    loadTags();
}

function deletePost(postId) {
    if (!confirm('Удалить этот пост?')) return;
    
    posts = posts.filter(p => p.id !== postId);
    saveToStorage();
    showToast('🗑️ Пост удален');
    loadFeed();
}

function viewPost(postId) {
    const post = posts.find(p => p.id === postId);
    if (!post) return;
    
    const author = users.find(u => u.id === post.userId);
    const viewModal = document.getElementById('viewPostModal');
    const postView = document.getElementById('postView');
    
    const canView = !post.private || post.userId === currentUser?.id || 
                    currentUser?.id === 1; // Админ может всё
    
    if (post.private && !canView) {
        const requestAccess = confirm('Это приватный пост. Отправить запрос автору?');
        if (requestAccess) {
            showToast('📨 Запрос отправлен');
        }
        return;
    }
    
    postView.innerHTML = `
        <div class="post-card">
            <div class="post-header">
                <div class="post-author">
                    <i class="fas fa-user-circle fa-2x"></i>
                    <div class="post-author-info">
                        <div class="post-author-name" onclick="showProfile(${author.id})">${author.name}</div>
                        <div class="post-date">${new Date(post.createdAt).toLocaleString()}</div>
                    </div>
                </div>
            </div>
            
            <h2 class="post-title">${post.title}</h2>
            <div class="post-content">${post.content.replace(/\n/g, '<br>')}</div>
            
            <div class="post-tags">
                ${post.tags.map(tag => `<span class="post-tag">#${tag}</span>`).join('')}
            </div>
            
            <div class="comments-section">
                <h4>Комментарии (${post.comments.length})</h4>
                ${post.comments.map(comment => {
                    const commentAuthor = users.find(u => u.id === comment.userId);
                    return `
                        <div class="comment">
                            <div class="comment-header">
                                <span class="comment-author" onclick="showProfile(${commentAuthor.id})">${commentAuthor.name}</span>
                                <span class="comment-date">${new Date(comment.createdAt).toLocaleString()}</span>
                            </div>
                            <div class="comment-content">${comment.content}</div>
                        </div>
                    `;
                }).join('')}
                
                <div class="add-comment">
                    <input type="text" id="newComment" placeholder="Напишите комментарий...">
                    <button onclick="addComment(${post.id})">Отправить</button>
                </div>
            </div>
        </div>
    `;
    
    viewModal.classList.remove('hidden');
}

function addComment(postId) {
    const content = document.getElementById('newComment').value;
    if (!content) return;
    
    const post = posts.find(p => p.id === postId);
    if (post) {
        post.comments.push({
            id: Date.now(),
            userId: currentUser.id,
            content: content,
            createdAt: new Date().toISOString()
        });
        
        saveToStorage();
        showToast('💬 Комментарий добавлен');
        document.getElementById('newComment').value = '';
        viewPost(postId); // Обновить просмотр
    }
}

// ==================== ЛЕНТА ====================
function showFeed() {
    document.getElementById('mainFeed').classList.remove('hidden');
    document.getElementById('userProfile').classList.add('hidden');
    loadFeed();
}

function loadFeed() {
    if (!currentUser) return;
    
    // Получаем посты от пользователей, на которых подписан
    const followingIds = currentUser.following || [];
    let feedPosts = posts.filter(post => 
        !post.private && (followingIds.includes(post.userId) || post.userId === currentUser.id)
    );
    
    // Фильтр по тегу
    if (activeTag) {
        feedPosts = feedPosts.filter(post => post.tags.includes(activeTag));
    }
    
    // Сортировка по дате (сначала новые)
    feedPosts.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    
    displayPosts(feedPosts, 'postsFeed');
}

function displayPosts(postsToShow, containerId) {
    const container = document.getElementById(containerId);
    
    if (postsToShow.length === 0) {
        container.innerHTML = '<div class="no-posts">📭 Нет постов для отображения</div>';
        return;
    }
    
    container.innerHTML = postsToShow.map(post => {
        const author = users.find(u => u.id === post.userId);
        const isAuthor = currentUser?.id === post.userId;
        
        return `
            <div class="post-card">
                <div class="post-header">
                    <div class="post-author">
                        <i class="fas fa-user-circle fa-2x"></i>
                        <div class="post-author-info">
                            <div class="post-author-name" onclick="showProfile(${author.id})">${author.name}</div>
                            <div class="post-date">${new Date(post.createdAt).toLocaleString()}</div>
                        </div>
                    </div>
                    ${isAuthor ? `
                        <div class="post-actions">
                            <button class="post-action-btn" onclick="editPost(${post.id})">
                                <i class="fas fa-edit"></i>
                            </button>
                            <button class="post-action-btn" onclick="deletePost(${post.id})">
                                <i class="fas fa-trash"></i>
                            </button>
                        </div>
                    ` : ''}
                </div>
                
                <h3 class="post-title" onclick="viewPost(${post.id})" style="cursor: pointer;">${post.title}</h3>
                <div class="post-content">${post.content.substring(0, 200)}${post.content.length > 200 ? '...' : ''}</div>
                
                <div class="post-tags">
                    ${post.tags.map(tag => `<span class="post-tag" onclick="filterByTag('${tag}')">#${tag}</span>`).join('')}
                </div>
                
                <div class="post-footer">
                    <div class="post-stats">
                        <span><i class="far fa-heart"></i> ${post.likes?.length || 0}</span>
                        <span><i class="far fa-comment"></i> ${post.comments.length}</span>
                    </div>
                </div>
            </div>
        `;
    }).join('');
}

// ==================== ТЕГИ ====================
function loadTags() {
    const tagCounts = {};
    posts.forEach(post => {
        if (!post.private) {
            post.tags.forEach(tag => {
                tagCounts[tag] = (tagCounts[tag] || 0) + 1;
            });
        }
    });
    
    const sortedTags = Object.entries(tagCounts)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 15);
    
    const tagsList = document.getElementById('tagsList');
    tagsList.innerHTML = `
        <span class="tag ${!activeTag ? 'active' : ''}" onclick="filterByTag(null)">Все</span>
        ${sortedTags.map(([tag, count]) => `
            <span class="tag ${activeTag === tag ? 'active' : ''}" onclick="filterByTag('${tag}')">
                #${tag} (${count})
            </span>
        `).join('')}
    `;
}

function filterByTag(tag) {
    activeTag = tag;
    loadTags();
    loadFeed();
}

// ==================== ПРОФИЛЬ ====================
function showProfile(userId) {
    const user = users.find(u => u.id === userId);
    if (!user) return;
    
    document.getElementById('mainFeed').classList.add('hidden');
    document.getElementById('userProfile').classList.remove('hidden');
    
    document.getElementById('profileName').textContent = user.name;
    document.getElementById('profileEmail').textContent = user.email;
    document.getElementById('profilePostsCount').textContent = posts.filter(p => p.userId === userId).length;
    document.getElementById('profileFollowersCount').textContent = user.followers?.length || 0;
    document.getElementById('profileFollowingCount').textContent = user.following?.length || 0;
    
    const actionBtn = document.getElementById('profileActionBtn');
    
    if (currentUser.id === userId) {
        actionBtn.textContent = 'Редактировать профиль';
        actionBtn.onclick = () => editProfile();
    } else {
        const isFollowing = currentUser.following?.includes(userId);
        actionBtn.textContent = isFollowing ? 'Отписаться' : 'Подписаться';
        actionBtn.onclick = () => toggleSubscribe(userId);
    }
    
    // Показать посты пользователя
    const userPosts = posts.filter(p => p.userId === userId && (!p.private || currentUser.id === userId));
    displayPosts(userPosts, 'userPosts');
}

function toggleSubscribe(userId) {
    if (!currentUser) return;
    
    const isFollowing = currentUser.following?.includes(userId);
    
    if (isFollowing) {
        currentUser.following = currentUser.following.filter(id => id !== userId);
        const targetUser = users.find(u => u.id === userId);
        if (targetUser) {
            targetUser.followers = targetUser.followers.filter(id => id !== currentUser.id);
        }
        showToast(`✅ Отписались от пользователя`);
    } else {
        if (!currentUser.following) currentUser.following = [];
        currentUser.following.push(userId);
        
        const targetUser = users.find(u => u.id === userId);
        if (targetUser) {
            if (!targetUser.followers) targetUser.followers = [];
            targetUser.followers.push(currentUser.id);
        }
        showToast(`✅ Подписались на пользователя`);
    }
    
    saveToStorage();
    showProfile(userId);
}

// ==================== ПОЛЬЗОВАТЕЛИ ====================
function showUsers() {
    document.getElementById('mainFeed').classList.add('hidden');
    document.getElementById('userProfile').classList.add('hidden');
    
    const usersList = document.createElement('div');
    usersList.className = 'users-list';
    usersList.innerHTML = `
        <h2>Все пользователи</h2>
        ${users.filter(u => u.id !== currentUser.id).map(user => `
            <div class="user-card" onclick="showProfile(${user.id})">
                <i class="fas fa-user-circle fa-3x"></i>
                <div class="user-info">
                    <h3>${user.name}</h3>
                    <p>Постов: ${posts.filter(p => p.userId === user.id).length}</p>
                </div>
                <button class="btn-secondary" onclick="event.stopPropagation(); toggleSubscribe(${user.id})">
                    ${currentUser.following?.includes(user.id) ? 'Отписаться' : 'Подписаться'}
                </button>
            </div>
        `).join('')}
    `;
    
    const mainFeed = document.getElementById('mainFeed');
    mainFeed.innerHTML = '';
    mainFeed.appendChild(usersList);
    mainFeed.classList.remove('hidden');
}

// ==================== МОДАЛЬНЫЕ ОКНА ====================
function closeModal() {
    document.getElementById('postModal').classList.add('hidden');
}

function closeViewModal() {
    document.getElementById('viewPostModal').classList.add('hidden');
}

// ==================== УВЕДОМЛЕНИЯ ====================
function showToast(message) {
    const toast = document.getElementById('toast');
    toast.textContent = message;
    toast.classList.remove('hidden');
    
    setTimeout(() => {
        toast.classList.add('hidden');
    }, 3000);
}

// ==================== ЭКСПОРТ ФУНКЦИЙ ====================
window.showLogin = showLogin;
window.showRegister = showRegister;
window.register = register;
window.login = login;
window.logout = logout;
window.showCreatePost = showCreatePost;
window.editPost = editPost;
window.savePost = savePost;
window.deletePost = deletePost;
window.viewPost = viewPost;
window.addComment = addComment;
window.showFeed = showFeed;
window.showProfile = showProfile;
window.toggleSubscribe = toggleSubscribe;
window.showUsers = showUsers;
window.filterByTag = filterByTag;
window.closeModal = closeModal;
window.closeViewModal = closeViewModal;