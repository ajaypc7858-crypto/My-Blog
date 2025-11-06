// Admin Password
const ADMIN_PASSWORD = 'admin123'; // Change this password

// State
let posts = [];
let currentCategory = 'all';
let currentImages = [];
let isAuthenticated = false;

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    loadTheme();
    loadPosts();
    displayPosts();
});

// Load Theme
function loadTheme() {
    const theme = localStorage.getItem('blogTheme') || 'pastel';
    document.body.className = `theme-${theme}`;
}

// Load Posts from localStorage
function loadPosts() {
    const savedPosts = localStorage.getItem('blogPosts');
    if (savedPosts) {
        posts = JSON.parse(savedPosts);
    }
}

// Save Posts to localStorage
function savePosts() {
    localStorage.setItem('blogPosts', JSON.stringify(posts));
}

// Display Posts
function displayPosts() {
    const postsGrid = document.getElementById('postsGrid');
    const emptyState = document.getElementById('emptyState');
    
    // Filter posts
    let filteredPosts = posts;
    if (currentCategory !== 'all') {
        filteredPosts = posts.filter(post => post.category === currentCategory);
    }
    
    // Search filter
    const searchQuery = document.getElementById('searchInput').value.toLowerCase();
    if (searchQuery) {
        filteredPosts = filteredPosts.filter(post => 
            post.title.toLowerCase().includes(searchQuery) ||
            post.excerpt.toLowerCase().includes(searchQuery)
        );
    }
    
    // Show empty state or posts
    if (filteredPosts.length === 0) {
        postsGrid.style.display = 'none';
        emptyState.classList.add('show');
    } else {
        postsGrid.style.display = 'grid';
        emptyState.classList.remove('show');
        
        postsGrid.innerHTML = filteredPosts.map(post => {
            const categoryColor = getCategoryClass(post.category);
            const firstImage = post.images && post.images.length > 0 ? post.images[0] : null;
            
            return `
                <div class="post-card" onclick="openArticle(${post.id})">
                    <div class="post-image">
                        ${firstImage ? `<img src="img/${firstImage}" alt="${post.title}">` : '📰'}
                        <span class="category-badge ${categoryColor}">${post.category}</span>
                        <button class="delete-btn" onclick="deletePost(event, ${post.id})" title="Delete Post">🗑️</button>
                    </div>
                    <div class="post-content">
                        <h3>${post.title}</h3>
                        <p>${post.excerpt}</p>
                        <div class="post-meta">
                            <div class="post-meta-left">
                                <span>👤 ${post.author}</span>
                                <span>📅 ${post.date}</span>
                            </div>
                            <span>👁️</span>
                        </div>
                    </div>
                </div>
            `;
        }).join('');
    }
}

// Get Category Class
function getCategoryClass(category) {
    return `category-${category}`;
}

// Filter by Category
function filterCategory(category) {
    currentCategory = category;
    
    // Update active button
    const buttons = document.querySelectorAll('.category-btn');
    buttons.forEach(btn => {
        btn.classList.remove('active');
        if (btn.textContent.toLowerCase().includes(category) || category === 'all' && btn.textContent.includes('All')) {
            btn.classList.add('active');
        }
    });
    
    displayPosts();
}

// Search Blogs
function searchBlogs() {
    displayPosts();
}

// Show Password Modal
function showPasswordModal() {
    document.getElementById('passwordModal').classList.add('show');
    document.getElementById('passwordInput').value = '';
    document.getElementById('passwordInput').focus();
}

// Close Password Modal
function closePasswordModal() {
    document.getElementById('passwordModal').classList.remove('show');
    document.getElementById('passwordInput').value = '';
}

// Check Password
function checkPassword() {
    const password = document.getElementById('passwordInput').value;
    
    if (password === ADMIN_PASSWORD) {
        isAuthenticated = true;
        closePasswordModal();
        showAddPostModal();
    } else {
        alert('Wrong password! Access denied.');
        document.getElementById('passwordInput').value = '';
    }
}

// Show Add Post Modal
function showAddPostModal() {
    if (!isAuthenticated) {
        showPasswordModal();
        return;
    }
    
    document.getElementById('addPostModal').classList.add('show');
    currentImages = [];
    document.getElementById('imagesList').innerHTML = '';
}

// Close Add Post Modal
function closeAddPostModal() {
    document.getElementById('addPostModal').classList.remove('show');
    document.getElementById('addPostForm').reset();
    currentImages = [];
    isAuthenticated = false;
}

// Add Image
function addImage() {
    const imageInput = document.getElementById('imageInput');
    const imageName = imageInput.value.trim();
    
    if (!imageName) {
        alert('Please enter image filename');
        return;
    }
    
    currentImages.push(imageName);
    imageInput.value = '';
    
    displayImages();
}

// Display Images
function displayImages() {
    const imagesList = document.getElementById('imagesList');
    
    imagesList.innerHTML = currentImages.map((img, index) => `
        <div class="image-item">
            <img src="img/${img}" alt="Preview" onerror="this.src='data:image/svg+xml,<svg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 100 100%22><text y=%22.9em%22 font-size=%2290%22>🖼️</text></svg>'">
            <span>${img}</span>
            <button onclick="removeImage(${index})">✕</button>
        </div>
    `).join('');
}

// Remove Image
function removeImage(index) {
    currentImages.splice(index, 1);
    displayImages();
}

// Add Post
function addPost(event) {
    event.preventDefault();
    
    const title = document.getElementById('postTitle').value;
    const excerpt = document.getElementById('postExcerpt').value;
    const category = document.getElementById('postCategory').value;
    const author = document.getElementById('postAuthor').value;
    const content = document.getElementById('postContent').value;
    
    const newPost = {
        id: Date.now(),
        title,
        excerpt,
        category,
        author,
        content,
        images: [...currentImages],
        date: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
    };
    
    posts.unshift(newPost);
    savePosts();
    displayPosts();
    closeAddPostModal();
    
    alert('Post published successfully! 🎉');
}

// Delete Post
function deletePost(event, postId) {
    event.stopPropagation();
    
    if (confirm('Are you sure you want to delete this post?')) {
        posts = posts.filter(post => post.id !== postId);
        savePosts();
        displayPosts();
    }
}

// Open Article
function openArticle(postId) {
    const post = posts.find(p => p.id === postId);
    if (!post) return;
    
    const categoryColor = getCategoryClass(post.category);
    
    const imagesHTML = post.images && post.images.length > 0 
        ? `<div class="article-images">
            ${post.images.map(img => `<img src="img/${img}" alt="${post.title}">`).join('')}
           </div>`
        : '';
    
    const articleContent = `
        <div class="article-header">
            <span class="article-category ${categoryColor}">${post.category}</span>
            <h1 class="article-title">${post.title}</h1>
            <div class="article-meta">
                <span>👤 ${post.author}</span>
                <span>📅 ${post.date}</span>
            </div>
        </div>
        
        ${imagesHTML}
        
        <div class="article-body">
            <div class="article-body-content">${post.content}</div>
        </div>
        
        <div class="article-actions">
            <button class="btn-primary" onclick="closeArticle()">← Back to Blog</button>
        </div>
    `;
    
    document.getElementById('articleContent').innerHTML = articleContent;
    document.getElementById('articleModal').classList.add('show');
    document.body.style.overflow = 'hidden';
}

// Close Article
function closeArticle() {
    document.getElementById('articleModal').classList.remove('show');
    document.body.style.overflow = 'auto';
}

// Show Theme Modal
function showThemeModal() {
    document.getElementById('themeModal').classList.add('show');
}

// Close Theme Modal
function closeThemeModal() {
    document.getElementById('themeModal').classList.remove('show');
}

// Change Theme
function changeTheme(theme) {
    document.body.className = `theme-${theme}`;
    localStorage.setItem('blogTheme', theme);
    closeThemeModal();
}

// Toggle Menu (Mobile)
function toggleMenu() {
    alert('Mobile menu functionality - You can add your custom menu here!');
}

// Close modals on outside click
document.addEventListener('click', (e) => {
    if (e.target.classList.contains('modal')) {
        e.target.classList.remove('show');
        document.body.style.overflow = 'auto';
    }
});