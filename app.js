// DOM Element ko get karna

var homePage = document.getElementById("home-page");
var dashboardPage = document.getElementById("dashboard-page");
var homeLink = document.getElementById("home-link");
var dashboardLink = document.getElementById("dashboard-link");
var authBtn = document.querySelector(".auth-btn");
var authModal = document.getElementById("auth-modal");
var closeModal = document.querySelector(".close");
var loginTab = document.getElementById("login-tab");
var signupTab = document.getElementById("signup-tab");
var loginForm = document.getElementById("login-form");
var signupForm = document.getElementById("signup-form");
var loginFormContent = document.getElementById("login-form-content");
var signupFormContent = document.getElementById("signup-form-content");

var postsContainer = document.getElementById("posts-container");
var userPostsContainer = document.getElementById("user-posts-container");
var postForm = document.getElementById("post-form");
var postIdInput = document.getElementById("post-id");
var postTitleInput = document.getElementById("post-title");
var postDescriptionInput = document.getElementById("post-description");
var postImageInput = document.getElementById("post-image");
var submitPostBtn = document.getElementById("submit-post");
var cancelEditBtn = document.getElementById("cancel-edit");

// New elements for search and sort
var searchInput = document.getElementById("search-input");
var searchBtn = document.getElementById("search-btn");
var sortSelect = document.getElementById("sort-select");

var currentUser = null;

function initApp() {

  var storedUser = localStorage.getItem("currentUser");

  if (storedUser) {
    currentUser = JSON.parse(storedUser);
    updateAuthUI();
  }

  loadAllPosts();

  setupEventListeners();
}

function setupEventListeners() {

  // navigation 

  homeLink.addEventListener('click', showHomePage);
  dashboardLink.addEventListener('click', showDashboardPage);
  authBtn.addEventListener("click", toggleAuthModal);

  // modal 

  closeModal.addEventListener("click", closeAuthModal);
  window.addEventListener('click', function (event) {
    if (event.target === authModal) {
      closeAuthModal()
    }
  });

  // Auth Tabs

  loginTab.addEventListener('click', function () {
    setActiveTab(loginTab, signupTab);
    setActiveForm(loginForm, signupForm);
  });

  signupTab.addEventListener('click', function () {
    setActiveTab(signupTab, loginTab);
    setActiveForm(signupForm, loginForm);
  });

  // Auth Forms

  loginFormContent.addEventListener('submit', handleLogin);
  signupFormContent.addEventListener('submit', handleSignup);

  // Post form

  postForm.addEventListener('submit', handlePostSubmit);
  cancelEditBtn.addEventListener('click', cancelEdit);

  // Search and Sort
  searchBtn.addEventListener('click', handleSearch);
  searchInput.addEventListener('keyup', function(e) {
    if (e.key === 'Enter') {
      handleSearch();
    }
  });
  sortSelect.addEventListener('change', handleSort);
};

function showHomePage() {
  homePage.classList.add("active");
  dashboardPage.classList.remove("active");
}

function showDashboardPage() {
  if (!currentUser) {
    openAuthModal();
    return
  }

  homePage.classList.remove("active");
  dashboardPage.classList.add("active");
  loadUserPost(); // YEH FUNCTION CALL HO RAHA HAI
}

function openAuthModal() {
  authModal.classList.add("active");
}

function closeAuthModal() {
  authModal.classList.remove("active");
}

function toggleAuthModal() {
  if (currentUser) {
    handleLogout()
  } else {
    openAuthModal()
  }
};

function setActiveTab(activeTab, inactiveTab) {
  activeTab.classList.add("active");
  inactiveTab.classList.remove("active");
};

function setActiveForm(activeForm, inactiveForm) {
  activeForm.classList.add("active");
  inactiveForm.classList.remove("active")
};

function updateAuthUI() {
  if (currentUser) {
    authBtn.textContent = "Logout (" + currentUser.username + ")";
    dashboardLink.style.display = "block";
  } else {
    authBtn.textContent = "Login";
    dashboardLink.style.display = "none";
  }
}

// Authentication 

function handleLogin(e) {
  e.preventDefault()

  var email = document.getElementById("login-email").value;
  var password = document.getElementById("login-password").value;

  var users = JSON.parse(localStorage.getItem("users")) || [];

  var user = null;
  for (var i = 0; i < users.length; i++) {
    if (users[i].email === email && users[i].password === password) {
      user = users[i]
      break;
    }
  }

  if (user) {
    currentUser = user;
    localStorage.setItem("currentUser", JSON.stringify(currentUser));
    updateAuthUI();
    closeAuthModal();

    loginFormContent.reset();

    if (homePage.classList.contains("active")) {
      showDashboardPage();
    }

  } else {
    alert("Invalid email or password")
  }
}

function handleSignup(e) {
  e.preventDefault();

  var username = document.getElementById("signup-username").value;
  var email = document.getElementById("signup-email").value;
  var password = document.getElementById("signup-password").value;

  var users = JSON.parse(localStorage.getItem("users")) || [];

  if(!Array.isArray(users)){
    users = []
  };

  var userExists = false;
  for(var i = 0; i < users.length; i++){
    if(users[i].email === email){
      userExists = true;
      break;
    }
  }

  if(userExists){
    alert("Email already exists!");
    return;
  };

  // Create new user
  var newUser = {
    id: Date.now().toString(),
    username: username,
    email: email,
    password: password
  };

  users.push(newUser);

  localStorage.setItem("users", JSON.stringify(users));

  currentUser = newUser;
  localStorage.setItem("currentUser", JSON.stringify(currentUser));

  updateAuthUI();
  closeAuthModal();

  signupFormContent.reset();

  showDashboardPage();
};

function handleLogout(){
  currentUser = null;
  localStorage.removeItem("currentUser");
  updateAuthUI();
  showHomePage();
}

function handlePostSubmit(e){
  e.preventDefault()

  if(!currentUser){
    openAuthModal();
    return;
  }

  var postId = postIdInput.value;
  var title = postTitleInput.value;
  var description = postDescriptionInput.value;
  var imageUrl = postImageInput.value;

  if(!title || !description || !imageUrl){
    alert("Please fill in all fields");
    return;
  }

  var posts = JSON.parse(localStorage.getItem("posts")) || [];

  if(postId){
    for(var i = 0; i < posts.length; i++){
      if(posts[i].id === postId && posts[i].authorId === currentUser.id){
        posts[i].title = title;
        posts[i].description = description;
        posts[i].imageUrl = imageUrl;
        break;
      }
    }
    resetPostForm();
  } else {
    var newPost = {
      id: Date.now().toString(),
      title: title,
      description: description,
      imageUrl: imageUrl,
      authorId: currentUser.id,
      authorUsername: currentUser.username,
      authorEmail: currentUser.email,
      likes: [],
      likesCount: 0,
      createdAt: new Date().toISOString()
    };

    posts.push(newPost);
  }

  localStorage.setItem("posts", JSON.stringify(posts));

  loadAllPosts();
  loadUserPost(); // YEH BHI ADD KARNA HAI

  postForm.reset();
}

function editPost(postId){
  if(!currentUser) return;

  var posts = JSON.parse(localStorage.getItem("posts")) || [];

  for(var i = 0; i < posts.length; i++){
    if(posts[i].id === postId && posts[i].authorId === currentUser.id){
      postIdInput.value = posts[i].id;
      postTitleInput.value = posts[i].title;
      postDescriptionInput.value = posts[i].description;
      postImageInput.value = posts[i].imageUrl;

      cancelEditBtn.style.display = "inline-block";

      document.querySelector(".post-form-container").scrollIntoView({behavior:"smooth"});

      break;
    }
  }
}

function cancelEdit(){
  resetPostForm();
}

function resetPostForm(){
  postForm.reset();
  postIdInput.value = "";
  cancelEditBtn.style.display = "none";
}

function deletePost(postId){
  if(!currentUser) return;

  if(!confirm("Are you sure you want to delete this post?")){
    return;
  }

  var posts = JSON.parse(localStorage.getItem("posts")) || [];

  var newPosts = [];

  for(var i = 0; i < posts.length; i++){
    if(!(posts[i].id === postId && posts[i].authorId === currentUser.id)){
      newPosts.push(posts[i]);
    }
  }

  localStorage.setItem("posts", JSON.stringify(newPosts));

  loadAllPosts();
  loadUserPost(); // YEH BHI ADD KARNA HAI
}

function toggleLike(postId) {
  if (!currentUser) {
    openAuthModal();
    return;
  }

  var posts = JSON.parse(localStorage.getItem("posts")) || [];

  for (var i = 0; i < posts.length; i++) {
    if (posts[i].id === postId) {
      var likeIndex = posts[i].likes.indexOf(currentUser.id);
      
      if (likeIndex === -1) {
        // User hasn't liked yet, add like
        posts[i].likes.push(currentUser.id);
        posts[i].likesCount = posts[i].likes.length;
      } else {
        // User already liked, remove like
        posts[i].likes.splice(likeIndex, 1);
        posts[i].likesCount = posts[i].likes.length;
      }
      break;
    }
  }

  localStorage.setItem("posts", JSON.stringify(posts));
  loadAllPosts();
  if (dashboardPage.classList.contains("active")) {
    loadUserPost(); // YEH BHI ADD KARNA HAI
  }
}

function handleSearch() {
  var searchTerm = searchInput.value.toLowerCase().trim();
  loadAllPosts(searchTerm);
}

function handleSort() {
  loadAllPosts(searchInput.value.toLowerCase().trim());
}

function loadAllPosts(searchTerm = "") {
  console.log("loadAllPosts called with search term:", searchTerm);
  
  var posts = JSON.parse(localStorage.getItem("posts")) || [];
  console.log("Total posts found:", posts.length);
  
  // Apply search filter
  if (searchTerm) {
    var filteredPosts = [];
    for (var i = 0; i < posts.length; i++) {
      var post = posts[i];
      
      // Safely check if properties exist before using toLowerCase()
      var titleMatch = post.title && post.title.toLowerCase().includes(searchTerm);
      var descMatch = post.description && post.description.toLowerCase().includes(searchTerm);
      var authorMatch = post.authorUsername && post.authorUsername.toLowerCase().includes(searchTerm);
      
      if (titleMatch || descMatch || authorMatch) {
        filteredPosts.push(post);
      }
    }
    posts = filteredPosts;
    console.log("Posts after search filter:", posts.length);
  }
  
  // Apply sorting
  var sortValue = sortSelect.value;
  posts.sort(function(a, b) {
    switch(sortValue) {
      case "oldest":
        return new Date(a.createdAt) - new Date(b.createdAt);
      case "most-liked":
        return (b.likesCount || 0) - (a.likesCount || 0);
      case "newest":
      default:
        return new Date(b.createdAt) - new Date(a.createdAt);
    }
  });

  postsContainer.innerHTML = "";

  if (posts.length === 0) {
    var message = searchTerm ? 
      'No posts found for "' + searchTerm + '". Try a different search!' : 
      'No posts yet. Be the first to create one!';
    postsContainer.innerHTML = '<p>' + message + '</p>';
    return;
  }

  for (var i = 0; i < posts.length; i++) {
    var post = posts[i];
    var postElement = createPostElement(post, false);
    postsContainer.appendChild(postElement);
  }
}

// YEH MISSING FUNCTION ADD KAREN
function loadUserPost(){
  console.log("loadUserPost called for user:", currentUser ? currentUser.username : "None");
  
  if(!currentUser){
    userPostsContainer.innerHTML = "<p>Please log in to view your posts.</p>";
    return;
  }

  var posts = JSON.parse(localStorage.getItem("posts")) || [];
  console.log("Total posts:", posts.length);

  var userPosts = [];
  for(var i = 0; i < posts.length; i++){
    if(posts[i].authorId === currentUser.id){
      userPosts.push(posts[i]);
    }
  }

  console.log("User posts found:", userPosts.length);

  userPosts.sort(function(a, b){
    return new Date(b.createdAt) - new Date(a.createdAt);
  });

  userPostsContainer.innerHTML = "";

  if(userPosts.length === 0){
    userPostsContainer.innerHTML = "<p>You haven't created any posts yet.</p>";
    return;
  }

  for(var i = 0; i < userPosts.length; i++){
    var post = userPosts[i];
    var postElement = createPostElement(post, true); // YEHAN 'true' PASS KARNA HAI
    userPostsContainer.appendChild(postElement);
  }
}

function createPostElement(post, isEditable){
  console.log("Creating post element, isEditable:", isEditable);
  
  var postDiv = document.createElement("div");
  postDiv.className = "post-card";

  var imageElement = document.createElement("img");
  imageElement.className = "post-image";
  imageElement.src = post.imageUrl || "https://via.placeholder.com/300x200?text=No+Image";
  imageElement.alt = post.title || "Post Image";
  imageElement.onerror = function() {
    this.src = "https://via.placeholder.com/300x200?text=Image+Not+Found";
  };

  var contentDiv = document.createElement("div");
  contentDiv.className = "post-content";

  var titleElement = document.createElement("h3");
  titleElement.className = "post-title";
  titleElement.textContent = post.title || "Untitled Post";

  var descriptionElement = document.createElement("p");
  descriptionElement.className = "post-description";
  descriptionElement.textContent = post.description || "No description available";

  var authorElement = document.createElement("div");
  authorElement.className = "post-author";
  authorElement.textContent = "By " + (post.authorUsername || "Unknown");

  var likesElement = document.createElement("div");
  likesElement.className = "post-likes";
  
  // Safely check if user has liked this post
  var isLiked = false;
  if (currentUser && post.likes && Array.isArray(post.likes)) {
    isLiked = post.likes.includes(currentUser.id);
  }
  
  var likesCount = post.likesCount || 0;
  
  var likeBtn = document.createElement("button");
  likeBtn.className = "btn-like " + (isLiked ? "liked" : "");
  likeBtn.innerHTML = (isLiked ? "❤️ " : "🤍 ") + likesCount;
  likeBtn.onclick = function() {
    toggleLike(post.id);
  };
  
  likesElement.appendChild(likeBtn);

  contentDiv.appendChild(titleElement);
  contentDiv.appendChild(descriptionElement);
  contentDiv.appendChild(authorElement);
  contentDiv.appendChild(likesElement);

  // EDIT AND DELETE BUTTONS
  if(isEditable){
    console.log("Adding edit/delete buttons");
    
    var actionsDiv = document.createElement("div");
    actionsDiv.className = "post-actions";

    var editButton = document.createElement("button");
    editButton.className = "btn btn-edit";
    editButton.textContent = "Edit";
    editButton.onclick = function(){
      editPost(post.id);
    };

    var deleteButton = document.createElement("button");
    deleteButton.className = "btn btn-delete";
    deleteButton.textContent = "Delete";
    deleteButton.onclick = function(){
      deletePost(post.id);
    };

    actionsDiv.appendChild(editButton);
    actionsDiv.appendChild(deleteButton);
    contentDiv.appendChild(actionsDiv);
  }

  postDiv.appendChild(imageElement);
  postDiv.appendChild(contentDiv);

  return postDiv;
}

document.addEventListener("DOMContentLoaded", initApp);