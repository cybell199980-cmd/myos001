// Supabase 연동 설정 (로컬 환경 호환성 최적화)
const supabaseUrl = 'https://ouweyeuoeolfwgempeqw.supabase.co';
const supabaseAnonKey = 'sb_publishable_LTNeTYVUooRd6VwwuZQRng_Wu6oABc2';
const { createClient } = window.supabase;
const supabase = createClient(supabaseUrl, supabaseAnonKey);
const supabase = createClient(supabaseUrl, supabaseAnonKey);

const app = document.querySelector('#app');

// State
let currentUser = null;

// UI Rendering
function render() {
  if (currentUser) {
    renderProfile();
  } else {
    renderLogin();
  }
}

function renderLogin() {
  app.innerHTML = `
    <div class="glass-container">
      <h1>별빛 로그인</h1>
      <form id="login-form">
        <div class="input-group">
          <label for="login_id">아이디</label>
          <input type="text" id="login_id" required>
        </div>
        <div class="input-group">
          <label for="password">비밀번호</label>
          <input type="password" id="password" required>
        </div>
        <button type="submit" class="btn-primary">로그인</button>
      </form>
      <p>계정이 없으신가요? <a href="#" id="go-signup">회원가입</a></p>
    </div>
  `;

  document.querySelector('#login-form').addEventListener('submit', handleLogin);
  document.querySelector('#go-signup').addEventListener('click', (e) => {
    e.preventDefault();
    renderSignup();
  });
}

function renderSignup() {
  app.innerHTML = `
    <div class="glass-container">
      <h1>별빛 회원가입</h1>
      <form id="signup-form">
        <div class="input-group">
          <label for="login_id">아이디</label>
          <input type="text" id="login_id" required>
        </div>
        <div class="input-group">
          <label for="password">비밀번호</label>
          <input type="password" id="password" required>
        </div>
        <div class="input-group">
          <label for="email">이메일</label>
          <input type="email" id="email" required>
        </div>
        <div class="input-group">
          <label for="phone_number">연락처</label>
          <input type="text" id="phone_number" placeholder="010-0000-0000">
        </div>
        <button type="submit" class="btn-primary">가입하기</button>
      </form>
      <p>이미 계정이 있나요? <a href="#" id="go-login">로그인</a></p>
    </div>
  `;

  document.querySelector('#signup-form').addEventListener('submit', handleSignup);
  document.querySelector('#go-login').addEventListener('click', (e) => {
    e.preventDefault();
    renderLogin();
  });
}

function renderProfile() {
  app.innerHTML = `
    <div class="glass-container profile-card">
      <h1>은하수 프로필</h1>
      <div class="profile-info">
        <div class="info-item">
          <span class="label">아이디:</span>
          <span class="value">\${currentUser.login_id}</span>
        </div>
        <div class="info-item">
          <span class="label">이메일:</span>
          <span class="value">\${currentUser.email}</span>
        </div>
        <div class="info-item">
          <span class="label">연락처:</span>
          <span class="value">\${currentUser.phone_number || '미등록'}</span>
        </div>
      </div>
      <button id="logout-btn" class="btn-secondary">로그아웃</button>
    </div>
  `;

  document.querySelector('#logout-btn').addEventListener('click', () => {
    currentUser = null;
    render();
  });
}

// Handlers
async function handleLogin(e) {
  e.preventDefault();
  const login_id = e.target.login_id.value;
  const password = e.target.password.value;

  try {
    const { data, error } = await supabase
      .from('members')
      .select('*')
      .eq('login_id', login_id)
      .eq('password', password)
      .single();

    if (error || !data) {
      alert('아이디 또는 비밀번호가 올바르지 않습니다.');
      return;
    }

    currentUser = data;
    render();
  } catch (err) {
    console.error(err);
    alert('로그인 처리 중 오류가 발생했습니다.');
  }
}

async function handleSignup(e) {
  e.preventDefault();
  const login_id = e.target.login_id.value;
  const password = e.target.password.value;
  const email = e.target.email.value;
  const phone_number = e.target.phone_number.value;

  try {
    const { error } = await supabase
      .from('members')
      .insert([{ login_id, password, email, phone_number }]);

    if (error) {
      if (error.code === '23505') {
        alert('이미 존재하는 아이디 또는 이메일입니다.');
      } else {
        alert('회원가입 실패: ' + error.message);
      }
      return;
    }

    alert('회원가입이 완료되었습니다! 로그인해 주세요.');
    renderLogin();
  } catch (err) {
    console.error(err);
    alert('회원가입 처리 중 오류가 발생했습니다.');
  }
}

// Initial Run
render();
