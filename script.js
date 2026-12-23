// 課程資料最後更新時間: 2026/4/24 上午3:52:23
// AI 課程頁內可直接連結的分類；#enterprise-training 為舊網址，保留相容
const courseSectionIds = ['env-microsoft', 'env-google', 'enterprise-training'];

function showCourseSection(sectionId) {
    history.replaceState({page: sectionId}, '', `#${sectionId}`);
    const scrollToSection = () => setTimeout(() => {
        const section = document.getElementById(sectionId);
        const header = document.querySelector('.header');
        if (!section || !section.closest('.page-section.active')) return;
        window.scrollTo({
            top: section.getBoundingClientRect().top + window.scrollY - (header ? header.offsetHeight : 0) - 24,
            behavior: 'smooth'
        });
    }, 100);
    // 直接開啟分類網址時，等頁面載入完成再捲動，避免被瀏覽器的捲動位置還原中斷
    if (document.readyState === 'complete') scrollToSection();
    else window.addEventListener('load', scrollToSection, { once: true });
}

// 頁面切換功能（用戶點擊觸發）
function showPage(pageId) {
    // AI 課程頁內的分類（微軟環境、Google 環境、企業客製與內訓）
    if (courseSectionIds.includes(pageId)) {
        showPage('corporate');
        showCourseSection(pageId);
        return;
    }
    // 隱藏所有頁面
    const pages = document.querySelectorAll('.page-section');
    pages.forEach(page => page.classList.remove('active'));
    
    // 顯示選中頁面
    const targetPage = document.getElementById(pageId);
    if (targetPage) {
        targetPage.classList.add('active');
    }
    
    // 更新頁面標題
    updatePageTitle(pageId);
    
    // 更新導航狀態
    updateNavActiveState(pageId);
    
    // 移動端選單收起
    const navMenu = document.querySelector('.nav-menu');
    if (navMenu) {
        navMenu.classList.remove('active');
    }
    
    // 關閉手機版下拉選單
    document.querySelectorAll('.nav-item.dropdown.mobile-active').forEach(item => {
        item.classList.remove('mobile-active');
    });
    
    // 管理返回按鈕顯示
    const courseBackButton = document.getElementById('dynamic-back-button');
    const registrationBackButton = document.getElementById('registration-back-button');
    
    if (pageId === 'course-detail') {
        // 課程詳細頁面：顯示課程返回按鈕，隱藏報名返回按鈕
        if (courseBackButton) courseBackButton.style.display = 'inline-flex';
        if (registrationBackButton) registrationBackButton.style.display = 'none';
    } else if (pageId === 'registration') {
        // 報名頁面：顯示報名返回按鈕，隱藏課程返回按鈕
        if (registrationBackButton) {
            registrationBackButton.style.display = 'inline-flex';
            registrationBackButton.onclick = goBackToCourseDetail;
        }
        if (courseBackButton) courseBackButton.style.display = 'none';
    } else {
        // 其他頁面：隱藏所有返回按鈕
        if (courseBackButton) courseBackButton.style.display = 'none';
        if (registrationBackButton) registrationBackButton.style.display = 'none';
    }
    
    // 更新瀏覽器URL（pushState用於用戶操作）
    if (pageId !== 'course-detail' && pageId !== 'registration') {
        history.pushState({page: pageId}, '', `#${pageId}`);
    }
    
    // 滾動到頁面最上方
    window.scrollTo({
        top: 0,
        behavior: 'smooth'
    });
}

// 移動端選單切換
function toggleMobileMenu() {
    const navMenu = document.querySelector('.nav-menu');
    const open = navMenu.classList.toggle('active');
    document.querySelector('.mobile-menu-toggle').setAttribute('aria-expanded', String(open));
    if (!open) closeNavDisclosures();
}

function closeNavDisclosures() {
    document.querySelectorAll('[data-nav-toggle]').forEach(button => {
        button.setAttribute('aria-expanded', 'false');
        button.parentElement.parentElement.classList.remove('nav-open');
    });
}

function closeNavigation() {
    document.querySelector('.nav-menu')?.classList.remove('active');
    document.querySelector('.mobile-menu-toggle')?.setAttribute('aria-expanded', 'false');
    closeNavDisclosures();
}

// 隱藏下拉選單
function hideDropdown() {
    const dropdowns = document.querySelectorAll('.nav-item.dropdown');
    dropdowns.forEach(dropdown => {
        dropdown.classList.remove('show-dropdown');
    });
}

// 輪播照片功能
let currentSlideIndex = 1;

function showSlide(n) {
    const slides = document.querySelectorAll('.carousel-slide');
    const dots = document.querySelectorAll('.dot');
    
    if (n > slides.length) currentSlideIndex = 1;
    if (n < 1) currentSlideIndex = slides.length;
    
    slides.forEach(slide => slide.classList.remove('active'));
    dots.forEach(dot => dot.classList.remove('active'));
    
    if (slides[currentSlideIndex - 1]) {
        slides[currentSlideIndex - 1].classList.add('active');
    }
    if (dots[currentSlideIndex - 1]) {
        dots[currentSlideIndex - 1].classList.add('active');
    }
}

function changeSlide(direction) {
    currentSlideIndex += direction;
    showSlide(currentSlideIndex);
}

function currentSlide(n) {
    currentSlideIndex = n;
    showSlide(currentSlideIndex);
}

// 自動輪播
function autoSlide() {
    currentSlideIndex++;
    showSlide(currentSlideIndex);
}

// 初始化輪播自動播放
let autoSlideInterval;

function startAutoSlide() {
    autoSlideInterval = setInterval(autoSlide, 5000); // 每5秒切換
}

function stopAutoSlide() {
    clearInterval(autoSlideInterval);
}

// 滾動效果
function handleScrollAnimations() {
    const elements = document.querySelectorAll('.card, .course-table, .about-content');
    elements.forEach(element => {
        const elementTop = element.getBoundingClientRect().top;
        const elementVisible = 150;
        
        if (elementTop < window.innerHeight - elementVisible) {
            element.classList.add('fade-in', 'visible');
        }
    });
}

// URL處理和頁面初始化
function handleUrlAndInit() {
    const hash = window.location.hash.substring(1); // 移除 #

    // 已下架的「企業常態課內訓包班」：舊連結導到企業客製與內訓
    if (hash === 'course-enterprise-general') {
        showPageFromUrl('enterprise-training');
        return;
    }

    if (hash.startsWith('course-')) {
        // 如果是課程頁面
        const courseId = hash.replace('course-', '');
        if (courseData[courseId]) {
            previousPage = 'corporate'; // 假設從企業課程頁面進入
            showCourseDetail(courseId);
            return;
        }
    } else if (hash && (['home', 'corporate', ...courseSectionIds, 'consulting', 'about'].includes(hash))) {
        // 如果是普通頁面
        showPageFromUrl(hash);
        return;
    }
    
    // 默認顯示首頁並設定URL
    showPageFromUrl('home');
}

// 從URL載入頁面（不觸發pushState避免重複）
function showPageFromUrl(pageId, hash = pageId) {
    if (courseSectionIds.includes(pageId)) {
        showPageFromUrl('corporate', pageId);
        showCourseSection(pageId);
        return;
    }
    // 隱藏所有頁面
    const pages = document.querySelectorAll('.page-section');
    pages.forEach(page => page.classList.remove('active'));
    
    // 顯示選中頁面
    const targetPage = document.getElementById(pageId);
    if (targetPage) {
        targetPage.classList.add('active');
    }
    
    // 更新頁面標題
    updatePageTitle(pageId);
    
    // 更新導航狀態
    updateNavActiveState(pageId);
    
    // 移動端選單收起
    const navMenu = document.querySelector('.nav-menu');
    if (navMenu) {
        navMenu.classList.remove('active');
    }
    
    // 確保URL有正確的hash
    if (window.location.hash !== `#${hash}`) {
        history.replaceState({page: hash}, '', `#${hash}`);
    }
    
    // 滾動到頁面最上方
    window.scrollTo({
        top: 0,
        behavior: 'smooth'
    });
}

// 更新導航活動狀態
function updateNavActiveState(pageId) {
    closeNavigation();
    const navLinks = document.querySelectorAll('.nav-item a');
    navLinks.forEach(link => {
        link.classList.remove('active');
        // 檢查連結的onclick屬性
        const onclick = link.getAttribute('onclick');
        if ((onclick && onclick.includes(`'${pageId}'`)) || link.getAttribute('href') === `#${pageId}`) {
            link.classList.add('active');
        }
    });
}

// 更新課程詳細頁面的導航狀態
function updateCourseDetailNavState(courseId) {
    closeNavigation();
    // 清除所有active狀態
    const navLinks = document.querySelectorAll('.nav-item a, .dropdown-menu a');
    navLinks.forEach(link => {
        link.classList.remove('active');
    });
    
    // 根據課程ID確定對應的主選單和子選單
    let mainNavSelector = '';
    let subNavSelector = '';
    
    if (courseData[courseId]) {
        mainNavSelector = '.nav-menu a[href="#corporate"]';
        subNavSelector = `.nav-menu a[data-course-id="${courseId}"]`;
    }
    
    // 設置主選單高亮
    if (mainNavSelector) {
        const mainNavLink = document.querySelector(mainNavSelector);
        if (mainNavLink) {
            mainNavLink.classList.add('active');
        }
    }
    
    // 設置子選單高亮
    if (subNavSelector) {
        const subNavLink = document.querySelector(subNavSelector);
        if (subNavLink) {
            subNavLink.classList.add('active');
        }
    }
}

// 更新頁面標題
function updatePageTitle(pageId, courseTitle = null) {
    const baseName = '智日未來科技 WisdomDaytech';
    const pageTitles = {
        'home': `${baseName} - AI 時代的科技教育領航者`,
        'corporate': `AI 課程｜微軟環境・Google 環境・企業內訓 - ${baseName}`,
        'consulting': `自動化顧問服務 - ${baseName}`,
        'about': `關於我們 - ${baseName}`,
        'course-detail': courseTitle ? `${courseTitle} - ${baseName}` : `課程詳細 - ${baseName}`
    };
    
    document.title = pageTitles[pageId] || pageTitles['home'];
}

// 瀏覽器前進/後退按鈕支援
window.addEventListener('popstate', function(event) {
    if (event.state) {
        if (event.state.page === 'course-detail' && event.state.courseId) {
            showCourseDetail(event.state.courseId);
        } else {
            showPageFromUrl(event.state.page);
        }
    } else {
        handleUrlAndInit();
    }
});

// 顯示報名頁面
function showRegistration(courseId, scheduleId = null) {
    // 記錄當前課程ID和時段ID
    window.currentRegistrationCourse = courseId;
    window.currentRegistrationSchedule = scheduleId;
    
    // 重置Email驗證狀態
    resetEmailVerificationState();
    
    // 更新頁面標題
    updatePageTitle('registration', '課程報名');
    
    // 更新瀏覽器URL
    const urlSuffix = scheduleId ? `${courseId}-${scheduleId}` : courseId;
    history.pushState({page: 'registration', courseId: courseId, scheduleId: scheduleId}, '', `#registration-${urlSuffix}`);
    
    // 切換到報名頁面
    showPage('registration');
    
    // 顯示報名頁面的返回按鈕（浮動在左上角）
    const registrationBackButton = document.getElementById('registration-back-button');
    if (registrationBackButton) {
        registrationBackButton.onclick = goBackToCourseDetail;
        registrationBackButton.style.display = 'inline-flex';
        registrationBackButton.innerHTML = '<i class="fas fa-arrow-left"></i> 返回課程';
    }
    
    // 隱藏課程詳細頁面的返回按鈕
    const courseBackButton = document.getElementById('dynamic-back-button');
    if (courseBackButton) {
        courseBackButton.style.display = 'none';
    }
    
    // 自動選擇課程
    const courseSelect = document.getElementById('course-select');
    if (courseSelect && courseId) {
        courseSelect.value = courseId;
    }
    
    // 更新時段選擇區域
    updateScheduleSelection(courseId, scheduleId);
    
    // 滾動到頁面最上方
    window.scrollTo({
        top: 0,
        behavior: 'smooth'
    });
}

// 返回課程詳細頁面
function goBackToCourseDetail() {
    if (window.currentRegistrationCourse) {
        showCourseDetail(window.currentRegistrationCourse);
    } else {
        // 如果沒有記錄的課程，返回課程列表
        goBackToCourses();
    }
}

// 更新時段選擇區域
function updateScheduleSelection(courseId, selectedScheduleId = null) {
    const scheduleContainer = document.getElementById('schedule-selection-container');
    if (!scheduleContainer) return;
    
    // 企業內訓課程不顯示時段選擇
    if (courseId === 'enterprise-custom') {
        scheduleContainer.style.display = 'none';
        return;
    }
    
    // 檢查是否有該課程的時段資料，如果沒有則嘗試生成
    let scheduleData = window.courseScheduleData && window.courseScheduleData[courseId];
    
    // 如果沒有時段資料，嘗試從動態課程資料生成
    if (!scheduleData || scheduleData.length === 0) {
        const course = courseData[courseId];
        if (course && dynamicCourseData && dynamicCourseData.length > 0) {
            // 過濾出對應課程的時段
            const courseSchedules = dynamicCourseData.filter(item => {
                const courseName = item['課程名稱'];
                return courseName === course.title;
            });
            
            if (courseSchedules.length > 0) {
                const today = new Date();
                today.setHours(0, 0, 0, 0);
                
                // 處理並排序課程時段
                const processedSchedules = courseSchedules.map(schedule => {
                    const date1 = parseDate(schedule['上課日期1']);
                    const date2 = parseDate(schedule['上課日期2']);
                    
                    let status = '';
                    let statusClass = '';
                    let priority = 0;
                    let canRegister = false;
                    
                    // 判斷課程狀態
                    if (date1 && date2) {
                        if (date1 <= today && date2 >= today) {
                            // 進行中
                            status = '進行中';
                            statusClass = 'status-ongoing';
                            priority = 1;
                            canRegister = false;
                        } else if (date1 > today) {
                            // 即將到來
                            status = '即將到來';
                            statusClass = 'status-upcoming';
                            priority = 2;
                            canRegister = true;
                        } else {
                            // 已結束
                            status = '已結束';
                            statusClass = 'status-ended';
                            priority = 3;
                            canRegister = false;
                        }
                    } else if (date1) {
                        if (date1.toDateString() === today.toDateString()) {
                            status = '進行中';
                            statusClass = 'status-ongoing';
                            priority = 1;
                            canRegister = false;
                        } else if (date1 > today) {
                            status = '即將到來';
                            statusClass = 'status-upcoming';
                            priority = 2;
                            canRegister = true;
                        } else {
                            status = '已結束';
                            statusClass = 'status-ended';
                            priority = 3;
                            canRegister = false;
                        }
                    }
                    
                    return {
                        ...schedule,
                        date1,
                        date2,
                        status,
                        statusClass,
                        priority,
                        canRegister,
                        earliestDate: date1 || date2,
                        daysFromToday: date1 ? Math.abs((date1 - today) / (1000 * 60 * 60 * 24)) : 999
                    };
                }).sort((a, b) => {
                    // 按優先級排序（進行中 > 即將到來 > 已結束）
                    if (a.priority !== b.priority) {
                        return a.priority - b.priority;
                    }
                    // 相同優先級按距離今天的天數排序
                    return a.daysFromToday - b.daysFromToday;
                });
                
                // 儲存時段資料
                window.courseScheduleData = window.courseScheduleData || {};
                window.courseScheduleData[courseId] = processedSchedules;
                scheduleData = processedSchedules;
            }
        }
    }
    
    // 如果還是沒有時段資料，隱藏時段選擇
    if (!scheduleData || scheduleData.length === 0) {
        scheduleContainer.style.display = 'none';
        return;
    }
    
    // 過濾出可報名的時段
    const availableSchedules = scheduleData.filter(schedule => schedule.canRegister);
    
    if (availableSchedules.length === 0) {
        scheduleContainer.innerHTML = `
        <div class="form-group" style="margin-bottom: 2rem;">
            <label style="display: block; margin-bottom: 0.5rem; font-weight: 600; color: var(--text); font-size: 1.1rem;">課程時段</label>
            <div style="padding: 1rem; background: var(--notice-bg); border: 1px solid var(--notice-border); border-radius: 10px; color: #e53e3e;">
                <i class="fas fa-exclamation-triangle"></i> 目前沒有可報名的時段，請稍後再試
            </div>
        </div>
        `;
        scheduleContainer.style.display = 'block';
        return;
    }
    
    // 生成時段選擇選項
    const scheduleOptions = availableSchedules.map((schedule, index) => {
        const scheduleId = `${courseId}-${index}`;
        const scheduleText = formatScheduleText(schedule['上課日期1'], schedule['上課日期2']);
        const timeText = schedule['上課時間'] || '';
        const locationText = schedule['上課地點'] || '';
        
        const displayText = `${scheduleText} ${timeText} (${locationText})`;
        
        return `<option value="${scheduleId}">${displayText}</option>`;
    }).join('');
    
    scheduleContainer.innerHTML = `
    <div class="form-group" style="margin-bottom: 2rem;">
        <label for="schedule-select" style="display: block; margin-bottom: 0.5rem; font-weight: 600; color: var(--text); font-size: 1.1rem;">選擇課程時段 *</label>
        <select id="schedule-select" name="schedule" required style="width: 100%; padding: 1rem; border: 2px solid var(--border); border-radius: 10px; font-size: 1rem; background: var(--surface); transition: all 0.3s ease;">
            <option value="">請選擇上課時段</option>
            ${scheduleOptions}
        </select>
        <small style="display: block; margin-top: 0.5rem; color: var(--muted);">請選擇您希望參加的課程時段</small>
    </div>
    `;
    
    scheduleContainer.style.display = 'block';
    
    // 如果有預選的時段，自動選擇
    if (selectedScheduleId) {
        const scheduleSelect = document.getElementById('schedule-select');
        if (scheduleSelect) {
            scheduleSelect.value = selectedScheduleId;
        }
    }
    
    // 綁定時段選擇變更事件
    const scheduleSelect = document.getElementById('schedule-select');
    if (scheduleSelect) {
        scheduleSelect.addEventListener('change', function() {
            window.currentRegistrationSchedule = this.value;
        });
    }
}

// Email驗證相關變數
let generatedVerificationCode = '';
let emailVerified = false;
let verificationCodeSent = false;
let currentUserEmail = ''; // 記錄當前用戶的Email

// 重置Email驗證狀態
function resetEmailVerificationState() {
    // 重置所有驗證相關變數
    generatedVerificationCode = '';
    emailVerified = false;
    verificationCodeSent = false;
    currentUserEmail = '';
    
    // 重置UI元素
    const emailInput = document.getElementById('email');
    const verificationInput = document.getElementById('verification-code');
    const sendBtn = document.getElementById('send-email-verification');
    const hint = document.getElementById('verification-hint');
    
    if (emailInput) {
        emailInput.value = '';
        emailInput.style.borderColor = '';
        emailInput.style.backgroundColor = '';
    }
    
    if (verificationInput) {
        verificationInput.value = '';
        verificationInput.disabled = true;
        verificationInput.style.borderColor = '';
        verificationInput.style.backgroundColor = '';
    }
    
    if (sendBtn) {
        sendBtn.textContent = '發送驗證碼';
        sendBtn.disabled = false;
        sendBtn.style.background = '';
    }
    
    if (hint) {
        hint.textContent = '請先輸入Email並發送驗證碼';
        hint.style.color = 'var(--muted)';
    }
}

// 生成更安全的驗證碼（包含時間戳避免衝突）
function generateSecureCode() {
    const timestamp = Date.now().toString().slice(-4); // 取時間戳後4位
    const random = Math.floor(10 + Math.random() * 90).toString(); // 2位隨機數
    return timestamp + random; // 6位數驗證碼
}

// 發送Email驗證碼
function sendEmailVerification() {
    const emailInput = document.getElementById('email');
    const email = emailInput.value.trim();
    
    // 驗證Email格式
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
        alert('請輸入正確的Email格式');
        emailInput.focus();
        return;
    }
    
    // 生成安全驗證碼
    generatedVerificationCode = generateSecureCode();
    currentUserEmail = email;
    
    // 更新按鈕狀態為發送中
    const sendBtn = document.getElementById('send-email-verification');
    const originalText = sendBtn.textContent;
    sendBtn.textContent = '發送中...';
    sendBtn.disabled = true;
    
    // 顯示驗證碼（開發階段用，實際部署時移除）
    console.log('驗證碼:', generatedVerificationCode);
    
    // 獲取當前選擇的課程類型
    const courseSelect = document.getElementById('course-select');
    const selectedCourse = courseSelect ? courseSelect.value : '';
    const isEnterpriseCourse = selectedCourse === 'enterprise-custom';
    
    // 發送Email驗證碼到Google Apps Script
    const GOOGLE_SCRIPT_URL = REGISTRATION_API_URL;
    
    // 使用Promise.race來處理超時
    const timeoutPromise = new Promise((_, reject) => {
        setTimeout(() => reject(new Error('請求超時')), 15000); // 15秒超時
    });
    
    const fetchPromise = fetch(GOOGLE_SCRIPT_URL, {
        method: 'POST',
        mode: 'no-cors',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({
            action: 'sendVerification',
            email: email,
            code: generatedVerificationCode,
            courseType: isEnterpriseCourse ? 'enterprise' : 'regular',
            selectedCourse: selectedCourse,
            timestamp: Date.now() // 加入時間戳
        })
    });
    
    Promise.race([fetchPromise, timeoutPromise])
    .then(() => {
        // 啟用驗證碼輸入欄位
        const verificationInput = document.getElementById('verification-code');
        verificationInput.disabled = false;
        verificationInput.focus();
        
        // 更新提示文字
        const hint = document.getElementById('verification-hint');
        hint.textContent = `驗證碼已發送到 ${email}，請檢查您的信箱（包含垃圾郵件夾）`;
        hint.style.color = '#48bb78';
        
        // 更新按鈕狀態
        sendBtn.textContent = '重新發送 (60s)';
        sendBtn.disabled = true;
        sendBtn.style.background = 'var(--muted)';
        
        // 60秒後才能重新發送
        let countdown = 60;
        const countdownTimer = setInterval(() => {
            countdown--;
            sendBtn.textContent = `重新發送 (${countdown}s)`;
            if (countdown <= 0) {
                clearInterval(countdownTimer);
                sendBtn.textContent = '重新發送';
                sendBtn.disabled = false;
                sendBtn.style.background = 'linear-gradient(135deg, #667eea, #764ba2)';
            }
        }, 1000);
        
        verificationCodeSent = true;
        
        // 設置10分鐘後過期
        setTimeout(() => {
            if (!emailVerified) {
                generatedVerificationCode = '';
                hint.textContent = '驗證碼已過期，請重新發送';
                hint.style.color = '#e53e3e';
                verificationCodeSent = false;
            }
        }, 600000); // 10分鐘
    })
    .catch(error => {
        console.error('發送驗證碼失敗:', error);
        
        // 即使失敗也假設成功（因為no-cors模式）
        const verificationInput = document.getElementById('verification-code');
        verificationInput.disabled = false;
        verificationInput.focus();
        
        const hint = document.getElementById('verification-hint');
        hint.textContent = `驗證碼已發送到 ${email}，請檢查您的信箱。如未收到請稍後重試`;
        hint.style.color = '#48bb78';
        
        sendBtn.textContent = '重新發送';
        sendBtn.disabled = false;
        sendBtn.style.background = 'linear-gradient(135deg, #667eea, #764ba2)';
        
        verificationCodeSent = true;
    });
}

// 驗證驗證碼
function verifyCode() {
    const inputCode = document.getElementById('verification-code').value.trim();
    
    if (inputCode === generatedVerificationCode) {
        emailVerified = true;
        const verificationInput = document.getElementById('verification-code');
        verificationInput.style.borderColor = '#48bb78';
        verificationInput.style.backgroundColor = '#f0fff4';
        
        // 顯示驗證成功提示
        const hint = document.getElementById('verification-hint');
        hint.textContent = '✓ Email驗證成功';
        hint.style.color = '#48bb78';
        
        return true;
    } else {
        const hint = document.getElementById('verification-hint');
        hint.textContent = '❌ 驗證碼錯誤，請重新輸入';
        hint.style.color = '#e53e3e';
        return false;
    }
}

// 處理報名表單提交
function handleRegistrationSubmit(event) {
    event.preventDefault();
    
    // 獲取表單數據
    const formData = new FormData(event.target);
    const data = Object.fromEntries(formData.entries());
    
    // 基本驗證
    const requiredFields = ['name', 'phone', 'email', 'course', 'verification-code'];
    const missingFields = requiredFields.filter(field => !data[field]);
    
    // 對於一般課程，時段選擇是必填的
    if (data.course && data.course !== 'enterprise-custom') {
        if (!data.schedule) {
            missingFields.push('schedule');
        }
    }
    
    if (missingFields.length > 0) {
        const fieldNames = {
            'name': '姓名',
            'phone': '電話',
            'email': 'Email',
            'course': '課程',
            'verification-code': '驗證碼',
            'schedule': '課程時段'
        };
        const missingFieldNames = missingFields.map(field => fieldNames[field]).join('、');
        alert(`請填寫所有必填欄位：${missingFieldNames}`);
        return;
    }
    
    // 驗證Email驗證碼
    if (!verificationCodeSent) {
        alert('請先發送Email驗證碼');
        return;
    }
    
    if (!emailVerified && !verifyCode()) {
        return;
    }
    
    // 驗證Email格式
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(data.email)) {
        alert('請輸入正確的Email格式');
        return;
    }
    
    // 驗證電話格式（台灣手機號碼）
    const phoneRegex = /^09\d{8}$|^0\d{1,2}-?\d{6,8}$/;
    if (!phoneRegex.test(data.phone.replace(/\s|-/g, ''))) {
        alert('請輸入正確的電話號碼');
        return;
    }
    
    // 驗證統編格式（如果有填寫）
    if (data['tax-id'] && data['tax-id'].trim()) {
        const taxIdRegex = /^\d{8}$/;
        if (!taxIdRegex.test(data['tax-id'].trim())) {
            alert('統編必須是8位數字');
            return;
        }
    }
    
    // 顯示提交中狀態
    const submitBtn = event.target.querySelector('button[type="submit"]');
    const originalText = submitBtn.innerHTML;
    submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> 提交中...';
    submitBtn.disabled = true;
    
    // 準備發送的資料，加入課程類型資訊
    const submissionData = {
        ...data,
        action: 'submitRegistration',
        courseType: data.course === 'enterprise-custom' ? 'enterprise' : 'regular',
        timestamp: Date.now()
    };
    
    // 發送到Google Apps Script
    // 請將下面的URL替換為您的Google Apps Script部署URL
    const GOOGLE_SCRIPT_URL = REGISTRATION_API_URL;
    
    fetch(GOOGLE_SCRIPT_URL, {
        method: 'POST',
        mode: 'no-cors', // 重要：避免CORS問題
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify(submissionData)
    })
    .then(() => {
        // 由於no-cors模式，我們無法讀取回應，但假設成功
        alert('報名成功！我們會盡快與您聯繫！');
        
        // 重置表單
        event.target.reset();
        
        // 恢復按鈕狀態
        submitBtn.innerHTML = originalText;
        submitBtn.disabled = false;
        
        // 返回課程詳細頁面
        goBackToCourseDetail();
    })
    .catch(error => {
        console.error('提交錯誤:', error);
        
        // 即使出錯也顯示成功，因為no-cors模式下無法判斷實際結果
        alert('報名已提交！我們會盡快與您聯繫。');
        
        // 重置表單
        event.target.reset();
        
        // 恢復按鈕狀態
        submitBtn.innerHTML = originalText;
        submitBtn.disabled = false;
        
        // 返回課程詳細頁面
        goBackToCourseDetail();
    });
}

// 初始化
document.addEventListener('DOMContentLoaded', function() {
    initializeCourseSwipe();
    initializeCourseToolbar();
    // Only intercept ordinary clicks; let the browser handle new-tab/window gestures.
    document.addEventListener('click', function(event) {
        if (event.defaultPrevented || event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
        const sectionLink = event.target.closest('a[href^="#"]');
        if (sectionLink && courseSectionIds.includes(sectionLink.hash.slice(1)) && !sectionLink.target) {
            event.preventDefault();
            showPage(sectionLink.hash.slice(1));
            return;
        }
        const link = event.target.closest('a[data-course-id]');
        if (!link || link.hasAttribute('download') || (link.target && link.target !== '_self')) return;
        if (!courseData[link.dataset.courseId]) return;
        event.preventDefault();
        window.clickedFromNavMenu = Boolean(link.closest('.nav-menu'));
        showCourseDetail(link.dataset.courseId);
        if (link.hasAttribute('data-course-step')) announceCourseSwitch(courseData[link.dataset.courseId].title);
    });

    // 主頁與內頁共用適合對象，課程資料變更時自動保持一致。
    document.querySelectorAll('[data-course-audience]').forEach(element => {
        const course = courseData[element.dataset.courseAudience];
        if (course) element.textContent = '🔥 適合：' + course.audience;
    });
    document.querySelectorAll('[data-course-subtitle]').forEach(element => {
        const course = courseData[element.dataset.courseSubtitle];
        if (course) element.textContent = course.subtitle;
    });
    document.querySelectorAll('[data-course-paid-ai]').forEach(element => {
        element.textContent = getPaidAiNotice(courseData[element.dataset.coursePaidAi], element.classList.contains('course-paid-ai-label'));
    });

    // 為卡片和其他元素添加滾動動畫類
    const animatedElements = document.querySelectorAll('.card, .course-table, .about-content');
    animatedElements.forEach(el => el.classList.add('fade-in'));
    
    // 滾動監聽
    window.addEventListener('scroll', handleScrollAnimations);
    
    // 初始檢查
    handleScrollAnimations();
    
    // 綁定報名表單提交事件
    const registrationForm = document.getElementById('registration-form');
    if (registrationForm) {
        registrationForm.addEventListener('submit', handleRegistrationSubmit);
    }
    
    // 綁定課程選擇變更事件
    const courseSelect = document.getElementById('course-select');
    if (courseSelect) {
        courseSelect.addEventListener('change', function() {
            const selectedCourse = this.value;
            if (selectedCourse) {
                // 更新時段選擇
                updateScheduleSelection(selectedCourse);
            } else {
                // 隱藏時段選擇
                const scheduleContainer = document.getElementById('schedule-selection-container');
                if (scheduleContainer) {
                    scheduleContainer.style.display = 'none';
                }
            }
        });
    }
    
    // 綁定驗證碼輸入事件
    const verificationInput = document.getElementById('verification-code');
    if (verificationInput) {
        verificationInput.addEventListener('input', function() {
            if (this.value.length === 6) {
                verifyCode();
            }
        });
    }
    
    // 處理初始URL
    handleUrlAndInit();
    
    // 初始化課程表格（使用Google Apps Script自動推送的資料）
    const courseTablesContainer = document.getElementById('course-tables-container');
    if (courseTablesContainer) {
        courseTablesContainer.innerHTML = generateSortedCourseTable();
    }
    
    // 初始化輪播功能
    if (document.querySelector('.carousel-slide')) {
        startAutoSlide();
        
        // 滑鼠懸停時暫停自動播放
        const carouselContainer = document.querySelector('.carousel-container');
        if (carouselContainer) {
            carouselContainer.addEventListener('mouseenter', stopAutoSlide);
            carouselContainer.addEventListener('mouseleave', startAutoSlide);
        }
    }
    
    // 標題負責導覽，獨立箭頭按鈕負責展開／收合，避免同時觸發切頁。
    document.addEventListener('click', function(event) {
        const button = event.target.closest('[data-nav-toggle]');
        if (button) {
            const item = button.parentElement.parentElement;
            const open = button.getAttribute('aria-expanded') !== 'true';
            item.classList.toggle('nav-open', open);
            button.setAttribute('aria-expanded', String(open));
            if (!open) item.querySelectorAll('[data-nav-toggle]').forEach(child => {
                child.setAttribute('aria-expanded', 'false');
                child.parentElement.parentElement.classList.remove('nav-open');
            });
        } else if (!event.target.closest('.header')) {
            closeNavigation();
        }
    });
    document.addEventListener('keydown', event => {
        if (event.key === 'Escape') {
            const focused = document.activeElement;
            const toggle = focused?.closest('.nav-item.dropdown')?.querySelector('[data-nav-toggle]');
            closeNavigation();
            (window.innerWidth <= 768 ? document.querySelector('.mobile-menu-toggle') : toggle)?.focus();
        }
    });
});

// 監聽hash變化（用戶手動修改URL時）
window.addEventListener('hashchange', function() {
    handleUrlAndInit();
});

// 響應式導航
window.addEventListener('resize', function() {
    if (window.innerWidth > 768) {
        closeNavigation();
        // 移除手機版下拉選單的活動狀態
        document.querySelectorAll('.nav-item.dropdown.mobile-active').forEach(item => {
            item.classList.remove('mobile-active');
        });
    }
});

// AI 課程分類與排列順序（課程頁、上一堂／下一堂共用）
const courseEnvironments = {
    microsoft: ['ms-ai-basic', 'ms-ai-advanced', 'ms-ai-manager', 'ai-dashboard', 'microsoft-ai', 'microsoft-auto'],
    google: ['ai-essential', 'ai-automation', 'ai-analytics', 'ai-communication', 'digital-media', 'human-resources', 'vibe-coding', 'cluade-master'],
    enterprise: ['enterprise-custom']
};

// 課程資料庫
const courseData = {
    "ms-ai-basic": {
        "title": "微軟 AI 工作流程自動化基礎班",
        "subtitle": "Copilot × Prompt 設計 × AI Agent × Excel 自動化，一次打好基礎",
        "description": "以 Microsoft Copilot 為核心，從生成式 AI 基礎、Prompt 設計到 AI Agent 與 Excel 自動化應用，協助學員掌握 AI 工具在日常工作的應用方式，提升文書處理、資料整理及行政作業效率。",
        "audience": "希望運用 Microsoft Copilot 提升文書、資料整理及行政作業效率之同仁。",
        "license": "無需額外授權軟體，使用 Microsoft 365 內建 Copilot。",
        "image": "image/ms-ai-basic.jpg",
        "durationText": "共6小時",
        "time": "依開課公告",
        "scheduleText": "開課日期待公告",
        "location": "依開課公告",
        "preparation": "請依開課通知準備可使用之設備與帳號。",
        "mealNote": "供餐與午休安排依開課公告。",
        "features": [
            {
                "title": "Copilot 日常應用",
                "desc": "認識 Copilot 工具與情境，分析適合導入 AI 的日常作業。"
            },
            {
                "title": "Prompt 設計實戰",
                "desc": "用清楚的指令架構完成文書撰寫、會議紀錄與郵件摘要。"
            },
            {
                "title": "專屬 AI 工作助理",
                "desc": "建立 Copilot Agent，整合企業文件與知識庫。"
            },
            {
                "title": "Excel 報表自動化",
                "desc": "以 Copilot 輔助分析、生成 VBA，並偵測數據異常。"
            }
        ],
        "schedule": [
            {
                "day": "課程綱要",
                "period": "第 1 單元",
                "time": "1 小時",
                "topic": "AI 發展趨勢與工作應用",
                "content": "• AI 發展現況與企業應用趨勢\n• Microsoft Copilot 工具介紹與應用情境\n• AI 工作流程與日常作業應用分析"
            },
            {
                "day": "課程綱要",
                "period": "第 2 單元",
                "time": "1.5 小時",
                "topic": "Prompt 設定與生成式 AI 實戰",
                "content": "• Prompt 設計技巧與指令架構\n• AI 輔助文書撰寫與資料整理\n• 會議紀錄、郵件摘要與資訊擷取\n• 生成式 AI 日常辦公情境實作"
            },
            {
                "day": "課程綱要",
                "period": "第 3 單元",
                "time": "1.5 小時",
                "topic": "Copilot AI Agent 智慧工作助理",
                "content": "• Copilot Agent 建立與基本設定\n• Agent Instructions 指令設計\n• 整合企業文件與知識庫\n• 個人化工作助理建置與應用"
            },
            {
                "day": "課程綱要",
                "period": "第 4 單元",
                "time": "2 小時",
                "topic": "Excel AI 數據分析與自動化應用",
                "content": "• Copilot 輔助 Excel 數據整理與分析\n• AI 輔助 VBA 程式碼生成\n• 報表自動化與資料處理\n• 數據異常偵測與智慧提醒應用"
            }
        ]
    },
    "ms-ai-advanced": {
        "title": "微軟 AI 工作流程自動化進階班",
        "subtitle": "Copilot Studio 智慧客服 × SharePoint 自動化 × Excel VBA 管理報表",
        "description": "以 Microsoft Copilot Studio 與 Microsoft Office 為核心，透過 AI Agent 建置、企業資料整合及跨平台自動化應用，引導學員將工作流程導入 AI，完成實際工作流程優化專案，提升 AI 應用與流程改善能力。",
        "audience": "具 Microsoft 365 基礎，欲建置 AI Agent 並整合企業資料與跨平台流程之工作者。",
        "license": "主要應用 Microsoft Copilot Studio，課前需確認授權。",
        "image": "image/ms-ai-advanced.jpg",
        "durationText": "共6小時",
        "time": "依開課公告",
        "scheduleText": "開課日期待公告",
        "location": "依開課公告",
        "preparation": "請依開課通知準備可使用之設備與帳號。",
        "mealNote": "供餐與午休安排依開課公告。",
        "features": [
            {
                "title": "Outlook 智慧客服",
                "desc": "用 Copilot Studio 建立 Agent，串接郵件並自動化客服回覆。"
            },
            {
                "title": "SharePoint 知識庫",
                "desc": "管理網站與文件庫，讓 Agent 取用企業知識與工具。"
            },
            {
                "title": "自動收單與通知",
                "desc": "串接 Teams／Outlook 通知，加入權限與人工審核。"
            },
            {
                "title": "管理報表與簡報",
                "desc": "以 VBA 跨檔案整合數據，自動產出 PowerPoint 管理簡報。"
            }
        ],
        "schedule": [
            {
                "day": "課程綱要",
                "period": "第 1 單元",
                "time": "2 小時",
                "topic": "Copilot Studio AI Agent 建置 Outlook 智慧客服",
                "content": "• Copilot Studio Agent 建立與基本設定\n• Agent Tools 工具整合與應用\n• AI Agent 串接 Outlook 郵件與客服回覆自動化"
            },
            {
                "day": "課程綱要",
                "period": "第 2 單元",
                "time": "2 小時",
                "topic": "SharePoint 自動化",
                "content": "• SharePoint 網站、文件庫與資料管理\n• Agent 串接 SharePoint 知識庫與 Tools\n• 自動收單與 Teams／Outlook 通知\n• 權限設定、人工審核與流程控管"
            },
            {
                "day": "課程綱要",
                "period": "第 3 單元",
                "time": "2 小時",
                "topic": "Excel VBA 跨檔案整合與管理報表自動化",
                "content": "• AI 輔助 VBA 程式碼生成與自動化開發\n• Excel 多工作表及跨活頁簿資料整合\n• Excel 數據分析、統計與圖表自動生成\n• VBA 串接 PowerPoint，自動產出管理簡報\n• 自動更新營運數據、績效報表與決策簡報"
            }
        ]
    },
    "ms-ai-manager": {
        "title": "微軟 AI 工作流程進階重塑班",
        "subtitle": "Power Automate 跨平台流程 × VBA 管理系統 × 互動式管理儀表板",
        "description": "以主管管理與決策應用為核心，運用 Microsoft Copilot、Copilot Studio、SharePoint 及 Power Automate，打造主管專屬 AI 管理特助，將 AI 導入團隊任務追蹤、績效管理、數據分析與決策支援，協助主管掌握 AI 應用能力並提升團隊管理效率。",
        "audience": "希望運用 AI 與自動化改善團隊任務追蹤、績效管理、數據分析及決策支援之主管。",
        "license": "會應用 Microsoft Copilot Studio、Power Automate，課前需確認授權。",
        "image": "image/ms-ai-manager.jpg",
        "durationText": "共6～12小時",
        "time": "依開課公告",
        "scheduleText": "開課日期待公告",
        "location": "依開課公告",
        "preparation": "請依開課通知準備可使用之設備與帳號。",
        "mealNote": "供餐與午休安排依開課公告。",
        "features": [
            {
                "title": "主管自動化策略",
                "desc": "盤點管理流程，把管理需求轉成可執行的自動化規劃。"
            },
            {
                "title": "Power Automate 流程",
                "desc": "串接 SharePoint、Teams、Outlook 與 OneDrive。"
            },
            {
                "title": "VBA 管理系統",
                "desc": "以 Copilot 輔助開發 KPI 計算與異常標示功能。"
            },
            {
                "title": "互動式管理儀表板",
                "desc": "視覺化團隊績效、工作進度與營運數據。"
            }
        ],
        "schedule": [
            {
                "day": "課程綱要",
                "period": "第 1 單元",
                "time": "1 小時",
                "topic": "主管 AI 工作流程與自動化策略",
                "content": "• AI 輔助管理工作流程盤點與問題分析\n• Power Automate 自動化架構與應用情境\n• 管理需求轉化為自動化系統的規劃方法"
            },
            {
                "day": "課程綱要",
                "period": "第 2 單元",
                "time": "2～5 小時",
                "topic": "Power Automate 跨平台流程自動化",
                "content": "• Power Automate 自動化流程設計\n• 串接 SharePoint、Teams、Outlook 與 OneDrive\n• OneDrive 檔案自動整理與追蹤清單更新\n• 資料彙整生成與自動通知自動化"
            },
            {
                "day": "課程綱要",
                "period": "第 3 單元",
                "time": "2 小時",
                "topic": "AI 輔助 Excel VBA 管理系統開發",
                "content": "• Copilot 輔助 VBA 程式碼生成與功能開發\n• Excel 多工作表資料整合與自動化處理\n• 建立互動式管理介面與操作功能\n• 自動化數據統計、KPI 計算與異常標示\n• VBA 自動更新管理報表與圖表"
            },
            {
                "day": "課程綱要",
                "period": "第 4 單元",
                "time": "1～4 小時",
                "topic": "Excel 互動式管理儀表板實戰",
                "content": "• 主管管理 Dashboard 介面設計\n• 團隊績效、工作進度與營運數據視覺化\n• 互動式篩選、條件查詢與動態圖表\n• AI 輔助儀表板功能擴充與管理應用"
            }
        ]
    },
    "ai-dashboard": {
        "title": "AI 數據儀表板開發實戰班",
        "subtitle": "ChatGPT × HTML × JavaScript，把 Excel 報表變成互動式管理儀表板",
        "description": "透過企業 AI 應用案例與 AI 輔助程式開發，了解 AI 如何優化企業整體營運流程，並運用 ChatGPT 撰寫 HTML 與 JavaScript，開發專屬的企業數據分析儀表板。課程會整合日、週、月、季報等營運資料，建立可重複使用的本機數據分析工具，提升管理決策與營運效率。",
        "audience": "希望用 AI 整合營運報表、建立數據儀表板並提升決策效率的主管、營運與數據分析人員。",
        "image": "image/ai-dashboard.jpg",
        "durationText": "共6～12小時",
        "time": "依開課公告",
        "scheduleText": "開課日期待公告",
        "location": "依開課公告",
        "preparation": "請攜帶可連網的筆記型電腦，並準備 ChatGPT 帳號。",
        "mealNote": "供餐與午休安排依開課公告。",
        "features": [
            {
                "title": "AI 企業應用案例",
                "desc": "從跨部門流程與決策輔助案例，找出適合導入 AI 的環節。"
            },
            {
                "title": "ChatGPT 輔助開發",
                "desc": "把管理需求說清楚，讓 AI 協助寫出網頁工具。"
            },
            {
                "title": "多報表資料整合",
                "desc": "匯入多份 Excel／CSV，對應欄位並整合日、週、月、季報。"
            },
            {
                "title": "互動式數據儀表板",
                "desc": "製作 KPI 指標卡與圖表，動態篩選、比較並匯出結果。"
            }
        ],
        "schedule": [
            {
                "day": "課程綱要",
                "period": "第 1 單元",
                "time": "1 小時",
                "topic": "AI 企業應用與智慧營運案例",
                "content": "• AI 在企業整體營運與管理流程中的應用\n• AI Agent 與企業智慧助理應用情境\n• 跨部門工作流程自動化與資訊整合\n• AI 結合企業管理、數據分析及決策輔助實際案例\n• Microsoft Copilot 與 ChatGPT 企業應用介紹"
            },
            {
                "day": "課程綱要",
                "period": "第 2 單元",
                "time": "5～11 小時",
                "topic": "ChatGPT 輔助開發與企業數據儀表板實戰",
                "parts": [
                    {
                        "topic": "AI 輔助程式開發與系統規劃",
                        "content": "• Vibe Coding AI 輔助開發概念\n• 透過 ChatGPT 將管理需求轉換為程式功能\n• 網頁工具（HTML／JavaScript）開發概念\n• Excel／CSV 資料讀取與解析\n• 建立基礎數據統計功能，呈現總銷售額、案件數量等結果"
                    },
                    {
                        "topic": "多元報表資料整合與欄位對應",
                        "content": "• 多份 Excel／CSV 報表匯入與資料整合\n• 不同報表格式及欄位名稱對應\n• 日報、週報、月報、季報資料整合\n• 依據指定條件進行資料分類、篩選及統計"
                    },
                    {
                        "topic": "數據儀表板與視覺化介面開發",
                        "content": "• 建立企業專屬數據儀表板介面\n• KPI 數據指標卡設計\n• 長條圖、折線圖、圓餅圖等視覺化呈現\n• 營運趨勢與不同期間數據比較"
                    },
                    {
                        "topic": "儀表板進階功能與管理應用",
                        "content": "• 自訂數據篩選條件與分析維度\n• 動態切換不同報表及統計期間\n• 客製化管理指標與圖表顯示\n• 數據異常、營運趨勢及管理資訊分析\n• 分析結果匯出與報表應用"
                    },
                    {
                        "topic": "系統測試與功能優化",
                        "content": "• AI 輔助程式測試與錯誤排除\n• 資料讀取及統計結果正確性驗證\n• 儀表板介面與操作流程優化\n• 建立可重複使用及自主擴充的地端數據分析工具"
                    }
                ]
            }
        ]
    },
    "ai-essential": {
        "title": "人人都該會的生成式 AI 應用班",
        "subtitle": "一天掌握生成式 AI 與工作自動化入門",
        "description": "從生成式 AI 的日常應用與提示詞技巧出發，透過實作學會使用 Google Apps Script 處理數據、發送提醒與設定自動化觸發條件，建立自己的第一個工作自動化流程。",
        "audience": "所有企業工作者、行政人員，以及希望入門 AI 的零基礎學員。",
        "image": "image/ai-essential.png",
        "days": 1,
        "hours": 6,
        "originalPrice": 8000,
        "price": 5000,
        "time": "依開課公告",
        "scheduleText": "開課日期待公告",
        "location": "依開課公告",
        "preparation": "請攜帶可連網的筆記型電腦，並準備 Google 帳號。",
        "features": [
            {
                "title": "生成式 AI 實戰",
                "desc": "了解 AI 發展與日常工作應用。"
            },
            {
                "title": "Prompt 設計",
                "desc": "練習清楚表達任務、條件與輸出格式。"
            },
            {
                "title": "GAS 入門",
                "desc": "以 AI 協助編寫 Google Apps Script。"
            },
            {
                "title": "提醒自動化",
                "desc": "完成數據分析、提醒與觸發條件設定。"
            }
        ],
        "schedule": [
            {
                "day": "課程綱要",
                "period": "第 1 單元",
                "time": "2.5 小時",
                "topic": "生成式 AI 應用實戰",
                "content": "• AI 發展現況\n• Prompt 設定技巧\n• 生成式 AI 實戰"
            },
            {
                "day": "課程綱要",
                "period": "第 2 單元",
                "time": "3.5 小時",
                "topic": "工作流程 AI 自動化初探",
                "content": "• Google Apps Script 入門\n• 數據分析與提醒自動化\n• 自動化觸發條件設定"
            }
        ]
    },
    "ai-automation": {
        "title": "工作流程 AI 自動化實戰班",
        "subtitle": "GAS 複雜流程 AI 自動化 × No-code × 業務平台與 Grok 每日情報",
        "description": "第一天以 GAS 整合多檔案資料、處理例外，搭配 No-code 工具串接表單、LINE 與自動通知。第二天用 GAS 製作自己的 AI 自動化平台，集中管理業務報價單、客戶紀錄與常用工具；再以 Grok 協助整理每日新知，依主題摘要、分類與保留來源，建立省下搜尋時間的情報彙整流程。",
        "audience": "行政人員、庶務人員、助理及有基礎 AI 應用經驗的工作者。",
        "image": "image/ai-automation.png",
        "days": 2,
        "hours": 12,
        "originalPrice": 16000,
        "price": 10000,
        "time": "依開課公告",
        "scheduleText": "開課日期待公告",
        "location": "依開課公告",
        "preparation": "請攜帶可連網的筆記型電腦，準備 Google、Make.com、LINE 官方帳號與 Grok 帳號。",
        "features": [
            {
                "title": "多檔案整合",
                "desc": "以 GAS 串接數據並處理例外。"
            },
            {
                "title": "No-code 流程自動化",
                "desc": "串接表單、LINE 與通知，練習流程測試及維護。"
            },
            {
                "title": "GAS AI 自動化平台",
                "desc": "整合業務報價單、客戶紀錄與自動化工具網站。"
            },
            {
                "title": "Grok 每日情報員",
                "desc": "依關注主題整理新知、重點摘要與來源連結。"
            }
        ],
        "schedule": [
            {
                "day": "課程綱要",
                "period": "第 1 單元",
                "time": "2.5 小時",
                "topic": "GAS 複雜流程 AI 自動化",
                "content": "• 多檔案間數據整合\n• 錯誤處理與例外管理\n• 流程測試與除錯"
            },
            {
                "day": "課程綱要",
                "period": "第 2 單元",
                "time": "3.5 小時",
                "topic": "No-code 流程自動化",
                "content": "• 跨平台資料串接處理\n• LINE 官方智能聊天機器人\n• 流程監控與維護"
            },
            {
                "day": "課程綱要",
                "period": "第 3 單元",
                "time": "2.5 小時",
                "topic": "GAS AI 自動化平台系統",
                "content": "• 報價單自動生成與紀錄\n• 客戶往來資訊紀錄管理\n• 自動化工具網站製作"
            },
            {
                "day": "課程綱要",
                "period": "第 4 單元",
                "time": "3.5 小時",
                "topic": "Grok 流程自動化",
                "content": "• 關注主題與資料來源設定\n• 每日新知摘要與分類\n• 情報彙整、排程與通知"
            }
        ]
    },
    "ai-analytics": {
        "title": "AI 數據分析與決策輔佐班",
        "subtitle": "AI 資料前處理 × 輿情分析 × 儀表板與自動化決策報告",
        "description": "從問題定義、分析指標與資料品質檢查開始，運用 AI 協助清理與整理資料；再將評論、留言與新聞等文字轉成結構化報表，歸納輿情主題、情緒傾向與顧客關注重點。第二天以 GAS 製作視覺化儀表板，並將分析結果與圖表整合為 Google Slides 自動化報告。",
        "audience": "財務人員、管理階層、決策者、數據分析師、行銷及業務人員。",
        "image": "image/ai-analytics.png",
        "days": 2,
        "hours": 12,
        "originalPrice": 16000,
        "price": 10000,
        "time": "依開課公告",
        "scheduleText": "開課日期待公告",
        "location": "依開課公告",
        "preparation": "請攜帶可連網的筆記型電腦，並準備 Google 帳號。",
        "features": [
            {
                "title": "AI 資料前處理",
                "desc": "清理資料並將非結構化內容轉為報表。"
            },
            {
                "title": "非結構化資料轉報表",
                "desc": "將評論、留言與新聞整理成可比較的資料欄位。"
            },
            {
                "title": "輿情分析與洞察",
                "desc": "歸納討論主題、情緒傾向與顧客需求，整理行動建議。"
            },
            {
                "title": "自動化報告",
                "desc": "以 GAS 製作圖表並生成 Google Slides。"
            }
        ],
        "schedule": [
            {
                "day": "課程綱要",
                "period": "第 1 單元",
                "time": "2.5 小時",
                "topic": "數據分析法則與資料前處理",
                "content": "• 數據分析法則與指標設定\n• AI 輔助資料清理與格式統一\n• 資料品質檢查與結果驗證"
            },
            {
                "day": "課程綱要",
                "period": "第 2 單元",
                "time": "3.5 小時",
                "topic": "非結構化資料轉結構化報表",
                "content": "• 主觀資料轉結構化報表\n• 輿情分類與主題比較\n• 重點摘要與行動建議"
            },
            {
                "day": "課程綱要",
                "period": "第 3 單元",
                "time": "2.5 小時",
                "topic": "GAS 專業視覺化與圖表儀表板",
                "content": "• 圖表選型與視覺化設計\n• GAS 儀表板製作\n• 數據更新與互動呈現"
            },
            {
                "day": "課程綱要",
                "period": "第 4 單元",
                "time": "3.5 小時",
                "topic": "Google Slides 自動化報告生成",
                "content": "• 將分析結果與圖表整合至簡報\n• 以 GAS 自動生成報告\n• 決策重點整理與成果展示"
            }
        ]
    },
    "ai-communication": {
        "title": "營運智慧 AI 通訊助理班",
        "subtitle": "AI 營運規則分析 × GAS LINE 客戶追蹤 × ERP 營運串接",
        "description": "先從營運資料與規則分析出發，整理庫存、銷售異常及追蹤提醒；再用 GAS 串接 LINE，將業務收到的客戶資訊記錄到 Google Sheets，管理客戶狀態、下次聯繫日期與待辦提醒。第二天結合 Ragic 資料庫與 GAS API 串接，完成 ERP／CRM 營運自動化。",
        "audience": "營運管理師、ERP／CRM 專案人員、管理階層與負責採購、庫存、銷售、業務的工作者。",
        "image": "image/ai-communication.png",
        "days": 2,
        "hours": 12,
        "originalPrice": 16000,
        "price": 10000,
        "time": "依開課公告",
        "scheduleText": "開課日期待公告",
        "location": "依開課公告",
        "preparation": "請攜帶筆電，準備 Google、Make.com、LINE 官方帳號與 Ragic 帳號。",
        "features": [
            {
                "title": "LINE 業務追蹤助理",
                "desc": "以 GAS 將客戶資訊記錄至 Google Sheets，追蹤狀態與聯繫提醒。"
            },
            {
                "title": "Ragic 資料庫",
                "desc": "建構採購、庫存、客戶與銷售模組。"
            },
            {
                "title": "GAS API 串接",
                "desc": "以 AI 撰寫抓取、回寫與同步程式。"
            },
            {
                "title": "營運自動化",
                "desc": "完成採購預警與銷售配量建議。"
            }
        ],
        "schedule": [
            {
                "day": "課程綱要",
                "period": "第 1 單元",
                "time": "2.5 小時",
                "topic": "AI 營運資料智能與規則分析",
                "content": "• 多資料來源整合判斷\n• 庫存與銷售異常通知系統\n• 即時營運監控與自動提醒"
            },
            {
                "day": "課程綱要",
                "period": "第 2 單元",
                "time": "3.5 小時",
                "topic": "業務通訊自動化助理",
                "content": "• GAS 串接 LINE 與 Google Sheets\n• 客戶資訊記錄與洽談狀態追蹤\n• 聯繫排程與自動提醒"
            },
            {
                "day": "課程綱要",
                "period": "第 3 單元",
                "time": "2.5 小時",
                "topic": "ERP 與 GAS API 串接",
                "content": "• 建構企業營運資料庫\n• 理解 API 串接流程\n• 抓取與同步營運資料"
            },
            {
                "day": "課程綱要",
                "period": "第 4 單元",
                "time": "3.5 小時",
                "topic": "ERP／CRM 營運自動化實戰",
                "content": "• 安全庫存預警與採購單自動建立\n• 營運智慧分析與自動化儀錶板\n• 營運異常 LINE 通知"
            }
        ]
    },
    "digital-media": {
        "paidAiDays": ["第二天"],
        "title": "自媒體 AI 數位創作經營班",
        "subtitle": "AI 生圖生影、虛擬主播與社群自動化經營",
        "description": "從手機免費 App 體驗 AI 影片生成，拆解影片製作流程，建立生圖與生影 Prompt 的 AI Agent。進一步製作虛擬主播產品推廣短片，以 GAS 蒐集新聞並建立 FB、IG 自動回覆與粉專配圖貼文發布流程。",
        "audience": "行銷人員、社群媒體管理員、自媒體經營者與內容創作者。",
        "image": "image/digital-media.png",
        "days": 2,
        "hours": 12,
        "originalPrice": 16000,
        "price": 10000,
        "time": "依開課公告",
        "scheduleText": "開課日期待公告",
        "location": "依開課公告",
        "preparation": "請攜帶筆電，準備 Google 帳號；社群實作需具管理權限的 FB 粉專／IG 帳號。",
        "features": [
            {
                "title": "手機影片體驗",
                "desc": "以免費 App 體驗 AI 影片製作。"
            },
            {
                "title": "創作 Agent",
                "desc": "設定生圖、生影提示詞生成助理。"
            },
            {
                "title": "虛擬主播短片",
                "desc": "完成具分享吸引力的產品推廣短片。"
            },
            {
                "title": "社群自動化",
                "desc": "新聞蒐集、自動回覆與配圖貼文發布。"
            }
        ],
        "schedule": [
            {
                "day": "課程綱要",
                "period": "第 1 單元",
                "time": "2.5 小時",
                "topic": "AI 影片生成與製作流程",
                "content": "• 體驗 AI 影片生成 App\n• 影片製作流程拆解\n• 腳本、素材與鏡頭規劃"
            },
            {
                "day": "課程綱要",
                "period": "第 2 單元",
                "time": "3.5 小時",
                "topic": "爆款影片 Prompt 與 AI Agent 設定",
                "content": "• AI 生圖 Prompt 設計\n• AI 生影 Prompt 設計\n• 建立提示詞生成 AI Agent 並迭代影片"
            },
            {
                "day": "課程綱要",
                "period": "第 3 單元",
                "time": "2.5 小時",
                "topic": "虛擬主播產品推廣與新聞蒐集",
                "content": "• 病毒式虛擬主播產品推廣短片實作\n• GAS 新聞蒐集自動化\n• 整理新聞並轉換為創作素材"
            },
            {
                "day": "課程綱要",
                "period": "第 4 單元",
                "time": "3.5 小時",
                "topic": "FB／IG 社群經營自動化",
                "content": "• FB、IG 自動回覆機制\n• FB 粉專自動發布配圖貼文\n• 發布流程測試與內容審核"
            }
        ]
    },
    "human-resources": {
        "paidAiDays": ["第二天"],
        "title": "人資 AI 招募排班績效班",
        "subtitle": "建立招募、排班、薪資與多級績效審核 Web 系統",
        "description": "第一天透過 AI 編寫 GAS 後端與 HTML 前端，打造招募、排班與薪資通知的一站式人資 Web 系統。第二天以 Vibe Coding 自然語言開發模式，建立員工自評、主管多級審核與 HR 視覺化儀表板的完整績效考核系統。",
        "audience": "HR 專員、人資主管、薪酬管理師及排班調度人員。",
        "image": "image/human-resources.png",
        "days": 2,
        "hours": 12,
        "originalPrice": 16000,
        "price": 10000,
        "time": "依開課公告",
        "scheduleText": "開課日期待公告",
        "location": "依開課公告",
        "preparation": "請攜帶可連網的筆記型電腦，並準備 Google 帳號。",
        "features": [
            {
                "title": "智慧招募",
                "desc": "履歷表單、職缺關鍵字匹配與評分。"
            },
            {
                "title": "排班與薪資",
                "desc": "設定排班限制與薪資計算、通知流程。"
            },
            {
                "title": "多級考核簽核",
                "desc": "依身分控管自評、退回與核可流程。"
            },
            {
                "title": "HR 儀表板",
                "desc": "九宮格人才矩陣與部門分數分佈。"
            }
        ],
        "schedule": [
            {
                "day": "課程綱要",
                "period": "第 1 單元",
                "time": "2.5 小時",
                "topic": "AI 人資系統建構與智慧招募",
                "content": "• AI 輔助 GAS 後端與 HTML 前端建構\n• 履歷表單與 Google Sheets 串接\n• AI 職缺匹配、評分與篩選"
            },
            {
                "day": "課程綱要",
                "period": "第 2 單元",
                "time": "3.5 小時",
                "topic": "智慧 AI 排班系統實作",
                "content": "• 依人力資源與排規班則自動設計排班\n• 勞基法規與員工偏好計算邏輯\n• 一鍵產出與呈現動態排班結果"
            },
            {
                "day": "課程綱要",
                "period": "第 3 單元",
                "time": "2.5 小時",
                "topic": "Vibe Coding 績效考核系統開發",
                "content": "• 用自然語言設計員工自評與主管多級審核流程\n• 建立 RWD 考評表單、動態評分與評語介面\n• 依員工／主管身分切換介面與可視權限"
            },
            {
                "day": "課程綱要",
                "period": "第 4 單元",
                "time": "3.5 小時",
                "topic": "權限簽核與考核薪資計算",
                "content": "• 多級簽核流程與資料權限控管\n• 考核績效與薪資計算\n• 系統整合、權限測試與部署"
            }
        ]
    },
    "vibe-coding": {
        "paidAiDays": ["第二天"],
        "title": "Vibe Coding AI 軟體開發班",
        "subtitle": "用自然語言打造智慧倉儲 Web App，並部署上線",
        "description": "以 Vibe Coding 實作倉儲 3D 貨物裝載系統、手機 APP、點餐系統與資料庫整合，最後學會 Cloudflare 部署。",
        "audience": "想開發工具的非技術人員、產品經理、新創團隊及個人創作者。",
        "image": "image/vibe-coding.png",
        "days": 2,
        "hours": 12,
        "originalPrice": 16000,
        "price": 10000,
        "time": "依開課公告",
        "scheduleText": "開課日期待公告",
        "location": "依開課公告",
        "preparation": "請攜帶筆電，並準備 AI 與 Cloudflare 帳號；第二天需使用付費 AI 帳號。",
        "features": [
            {
                "title": "3D 貨物裝載系統",
                "desc": "以自然語言打造 Web App。"
            },
            {
                "title": "打造手機 APP ",
                "desc": "實作手機應用程式開發。"
            },
            {
                "title": "Supabase 資料整合",
                "desc": "雲端資料庫串接。"
            },
            {
                "title": "Cloudflare 部署",
                "desc": "將 Web App 部署上線。"
            }
        ],
        "schedule": [
            {
                "day": "課程綱要",
                "period": "第 1 單元",
                "time": "2.5 小時",
                "topic": "3D 智慧倉儲貨物裝載系統",
                "content": "• 認識 Vibe Coding 與自然語言開發\n• 掌握軟體開發流程規範\n• 實作 3D 貨物裝載與配置"
            },
            {
                "day": "課程綱要",
                "period": "第 2 單元",
                "time": "3.5 小時",
                "topic": "手機 APP 開發",
                "content": "• 實作手機應用程式開發\n• 初探手機環境設定與開發工具\n• 即時預覽、除錯與迭代"
            },
            {
                "day": "課程綱要",
                "period": "第 3 單元",
                "time": "2.5 小時",
                "topic": "全端 APP 系統開發",
                "content": "• OCR 收據整合系統\n• 前後端整合運作\n• API 設計與串接技巧"
            },
            {
                "day": "課程綱要",
                "period": "第 4 單元",
                "time": "3.5 小時",
                "topic": "全端訂餐系統開發",
                "content": "• 會員訂餐系統開發\n• 建立 Supabase 資料庫與會員驗證\n• 專案部署與環境變數設定"
            }
        ]
    },
    "microsoft-ai": {
        "title": "Microsoft AI 工作自動化班",
        "subtitle": "Copilot × Make.com × VBA 跨檔案辦公自動化",
        "description": "了解 Copilot 的能力與限制，設定簡單任務 Agent 處理客訴信等工作，結合 Make.com 自動化與授權的 Outlook、OneDrive 資料搜尋及回信流程。第二天以 Copilot 輔助撰寫跨檔案 VBA，完成數據分析、工作流程與固定樣式 PowerPoint 簡報自動化。",
        "audience": "以 Microsoft 作為日常辦公環境的企業、行政人員及數據與簡報工作者。",
        "image": "image/microsoft-ai.png",
        "days": 2,
        "hours": 12,
        "originalPrice": 16000,
        "price": 10000,
        "time": "依開課公告",
        "scheduleText": "開課日期待公告",
        "location": "依開課公告",
        "preparation": "請攜帶可執行 VBA 的桌面版 Office 筆電，準備 Microsoft、Copilot 與 Make.com 帳號。",
        "features": [
            {
                "title": "Copilot 任務助理",
                "desc": "了解限制並設定客訴信回覆等簡單任務。"
            },
            {
                "title": "資料與通訊流程",
                "desc": "透過授權資料搜尋、處理並回傳 Outlook。"
            },
            {
                "title": "跨檔案 VBA",
                "desc": "以 Copilot 輔助數據分析與流程自動化。"
            },
            {
                "title": "固定樣式簡報",
                "desc": "使用 PPT 模板與錨點生成簡報。"
            }
        ],
        "schedule": [
            {
                "day": "課程綱要",
                "period": "第 1 單元",
                "time": "2.5 小時",
                "topic": "Copilot 與簡單任務 Agent",
                "content": "• Copilot 介紹、能力與限制\n• 簡單任務 Agent 設定\n• 客訴信回覆情境實作"
            },
            {
                "day": "課程綱要",
                "period": "第 2 單元",
                "time": "3.5 小時",
                "topic": "Make.com 與 Microsoft 資料自動化",
                "content": "• 簡易數據處理自動化\n• Outlook 與 OneDrive 授權存取\n• RAG 知識庫檢索與郵件結果回傳"
            },
            {
                "day": "課程綱要",
                "period": "第 3 單元",
                "time": "2.5 小時",
                "topic": "Copilot 輔助跨檔案 VBA",
                "content": "• 以 Copilot 撰寫與除錯 VBA\n• 跨檔案數據整合與分析\n• 工作流程自動化"
            },
            {
                "day": "課程綱要",
                "period": "第 4 單元",
                "time": "3.5 小時",
                "topic": "PowerPoint 模板與錨點簡報生成",
                "content": "• 設計固定樣式 PPT 模板與內容錨點\n• 將分析結果寫入指定版位\n• 自動生成簡報並檢查格式"
            }
        ]
    },
    "microsoft-auto": {
        "paidAiDays": ["第一天", "第二天"],
        "paidAiNotice": "兩天皆需具備 Copilot Studio／Power Automate 付費授權。",
        "paidAiDayNotice": "當日需具備 Copilot Studio／Power Automate 相關付費授權",
        "title": "Microsoft AI 全站自動化班",
        "subtitle": "Copilot Studio × Power Automate，串接 Microsoft 365 全流程",
        "description": "以 Copilot Studio 打造團隊知識 Agent 與智慧客服，再用 Power Automate 串接 SharePoint、Teams、Outlook、OneDrive，實作收單通知、簽核、資料整理與報表生成。從 Agent 設定、流程設計到權限與資安控管，建立可管理、可延伸的 Microsoft 365 自動化工作流。",
        "audience": "適合使用 Microsoft 365，想導入 AI 知識助理、客服回覆與跨部門流程自動化的企業團隊、管理者與資訊人員。",
        "image": "image/microsoft-auto.png",
        "days": 2,
        "hours": 12,
        "time": "依開課公告",
        "scheduleText": "開課日期待公告",
        "location": "依開課公告",
        "preparation": "請準備可使用的 Microsoft 365 帳號與筆電。確認 Copilot Studio、Power Automate 是已授權及可用狀態。",
        "features": [
            {
                "title": "Copilot Studio Agent",
                "desc": "設定知識來源、主題與工具，打造團隊 AI 助理。"
            },
            {
                "title": "團隊知識與客服",
                "desc": "整合 SharePoint 知識及 Outlook 智慧客服回信。"
            },
            {
                "title": "Microsoft 365 流程串接",
                "desc": "用 Power Automate 串接 Teams、Outlook、OneDrive 與 SharePoint。"
            },
            {
                "title": "自動報表與流程治理",
                "desc": "自動彙整資料、產出報表，並加入權限與人工審核。"
            }
        ],
        "schedule": [
            {
                "day": "課程綱要",
                "period": "第 1 單元",
                "time": "2.5 小時",
                "topic": "Copilot Studio Agent 與團隊知識管理",
                "content": "• 認識 Copilot 與 Copilot Studio 的差異\n• 設定 AI Agent、指示與知識來源\n• 建置團隊知識管理系統（KAS）"
            },
            {
                "day": "課程綱要",
                "period": "第 2 單元",
                "time": "3.5 小時",
                "topic": "Outlook 智慧客服與 SharePoint 自動化",
                "content": "• 延伸 Agent 串接 Outlook，草擬客服回信\n• SharePoint 網站、文件庫與管理技巧\n• 自動收單並通知 Teams／Outlook"
            },
            {
                "day": "課程綱要",
                "period": "第 3 單元",
                "time": "2.5 小時",
                "topic": "Copilot Studio 工具與 Power Automate 入門",
                "content": "• 串接 SharePoint 主題與 Agent tools\n• 設定權限、人工審核與流程控管\n• 認識 Power Automate 雲端流程"
            },
            {
                "day": "課程綱要",
                "period": "第 4 單元",
                "time": "3.5 小時",
                "topic": "Power Automate 跨平台與報表實戰",
                "content": "• 串接 SharePoint、Teams、Outlook 與 OneDrive\n• 自動整理 OneDrive 檔案並更新追蹤清單\n• 自動彙整資料並生成分析報表"
            }
        ]
    },
    "cluade-master": {
        "paidAiDays": ["第一天", "第二天"],
        "title": "Claude/Codex 全能 AI Agent 大師班",
        "subtitle": "Chat 對話解決問題、Cowork 協作處理工作、Code 做出實用工具",
        "description": "從 Claude/Codex 的實作出發，用三個面向學會讓 AI 幫上忙：Chat，練習把需求說清楚，讓 AI 協助寫文案、整理重點與想辦法；Cowork，學習分配工作、整理資料與製作文件，減少重複操作；Code，用文字描述想做的功能，逐步做出報價計算器、問卷或簡易網站。兩天從日常工作練到實際作品，不必先懂一堆技術名詞。",
        "audience": "想用 Claude/Codex 提升工作效率的企業工作者、個人創作者，以及想把點子做成工具的學員。",
        "image": "image/cluade-master.png",
        "days": 2,
        "hours": 12,
        "originalPrice": 16000,
        "price": 10000,
        "time": "依開課公告",
        "scheduleText": "開課日期待公告",
        "location": "依開課公告",
        "preparation": "請攜帶筆電，兩天皆需擁有付費 AI 帳號（Claude 或可使用 Codex 的帳號）。課程以 Chat、Cowork、Code 三個學習面向安排實作。",
        "features": [
            {
                "title": "Chat｜把需求說清楚",
                "desc": "練習與 Claude/Codex 對話，協助寫文案、整理資料，讓回答更貼近你的需求。"
            },
            {
                "title": "Cowork｜讓 AI 協作做事",
                "desc": "把任務拆成步驟，交給 AI 協助整理檔案、製作文件與簡報，並檢查成果。"
            },
            {
                "title": "Code｜把點子做成工具",
                "desc": "使用 Claude Code／Codex，用文字描述功能，逐步完成簡易網站或工作小工具。"
            }
        ],
        "schedule": [
            {
                "day": "課程綱要",
                "period": "第 1 單元",
                "time": "2.5 小時",
                "topic": "Chat：用 Claude/Codex 把需求說清楚",
                "content": "• Claude/Codex 操作與需求描述\n• 文案撰寫、資料摘要與方案整理\n• 追問、修正與常用指令建立"
            },
            {
                "day": "課程綱要",
                "period": "第 2 單元",
                "time": "3.5 小時",
                "topic": "Cowork：讓 AI 協作處理日常工作",
                "content": "• 任務拆解與資料蒐集整理\n• Excel、Word 與簡報協作\n• 成果檢查與工作流程建立"
            },
            {
                "day": "課程綱要",
                "period": "第 3 單元",
                "time": "2.5 小時",
                "topic": "Code：用 Claude Code／Codex 做出第一個工具",
                "content": "• 工作小工具需求與功能規劃\n• Claude Code／Codex 工具雛形實作\n• 專案規則與修改方式設定"
            },
            {
                "day": "課程綱要",
                "period": "第 4 單元",
                "time": "3.5 小時",
                "topic": "Code 實戰：把工具改到能用並展示成果",
                "content": "• 工作小工具功能整合與介面調整\n• 測試、除錯與 AI 協作修正\n• 成果展示與工作情境應用"
            }
        ]
    }
,
    'enterprise-custom': {
        title: '企業客製化課程',
        mealNote: '由企業提供中餐，午休時段依企業課程安排。',
        subtitle: '依據企業需求量身打造，內容、工具與時數都能彈性調整',
        description: '本課程專為企業量身打造。我們先了解企業的產業特性、工作流程、使用環境（Microsoft 或 Google）與學員程度，再規劃課程主題、實作案例與上課時數。從數小時的主題工作坊到多天的系列培訓都能安排，讓每個部門學到真正用得上的 AI 技能。',
        audience: '想把 AI 導入實際工作流程，需要依部門、職務或使用環境規劃課程的企業與團隊。',
        durationText: '時數彈性，依企業需求安排',
        image: 'image/enterprise-custom.jpg',
        features: [
            { title: '需求分析', desc: '深入了解企業業務流程與 AI 應用需求' },
            { title: '客製化設計', desc: '根據企業特性設計專屬培訓內容' },
            { title: '分層教學', desc: '針對不同職級與技術背景設計課程' },
            { title: '持續支援', desc: '提供培訓後的技術支援與諮詢服務' }
        ],
        schedule: [
            { day: '合作流程', period: '第 1 階段', time: '1～2 週', topic: '需求調研與現況分析', content: '• 業務流程與 AI 應用機會盤點\n• 員工技能評估\n• 培訓需求確認' },
            { day: '合作流程', period: '第 2 階段', time: '2～3 週', topic: '課程設計與方案制定', content: '• 課程內容與教學方式規劃\n• 教材準備\n• 評估機制建立' },
            { day: '合作流程', period: '第 3 階段', time: '時數彈性', topic: '分階段培訓執行', content: '• 基礎概念與實務操作演練\n• 專案實作指導\n• 成果驗收' },
            { day: '合作流程', period: '第 4 階段', time: '持續', topic: '後續支援與優化', content: '• 問題諮詢與進階應用指導\n• 成效追蹤評估\n• 持續改進建議' }
        ]
    }
};

// 全域變數存儲課程資料（由Google Apps Script自動推送更新到GitHub）
let dynamicCourseData = [
  {
    "課程名稱": "Vibe Coding AI 軟體開發班",
    "上課日期1": "2026/4/23(四)",
    "上課日期2": "2026/4/24(五)",
    "上課時間": "09:30~16:30",
    "上課地點": "GACC傑登商務會議中心"
  }
];

// Apps Script Web App URL（報名與驗證服務）
const REGISTRATION_API_URL = 'https://script.google.com/macros/s/AKfycbzOvqWqexStJaVmNfWGE6x-YKZzIg_c_LWBVfqWVvpgfcwv3vzhqMKrW0t3aeyJwM7I/exec';

// 生成分組課程表格HTML（按課程類型分組，每種課程顯示最近3堂）
function generateSortedCourseTable() {
    // 如果沒有動態資料，使用預設資料作為備用
    if (!dynamicCourseData || dynamicCourseData.length === 0) {
        console.log('使用預設課程資料');
        return generateDefaultCourseTable();
    }
    
    const today = new Date();
    today.setHours(0, 0, 0, 0); // 設定為今天00:00
    
    // 按課程名稱分組
    const courseGroups = {};
    
    dynamicCourseData.forEach(course => {
        const courseName = course['課程名稱'];
        if (!courseName) return;
        
        if (!courseGroups[courseName]) {
            courseGroups[courseName] = [];
        }
        
        // 處理每個課程實例
        const date1 = parseDate(course['上課日期1']);
        const date2 = parseDate(course['上課日期2']);
        
        let status = '';
        let statusClass = '';
        let priority = 0;
        
        // 判斷課程狀態
        if (date1 && date2) {
            if (date1 <= today && date2 >= today) {
                // 進行中
                status = '進行中';
                statusClass = 'status-ongoing';
                priority = 1;
            } else if (date1 > today) {
                // 即將到來
                status = '即將到來';
                statusClass = 'status-upcoming';
                priority = 2;
            } else {
                // 已結束
                status = '已結束';
                statusClass = 'status-ended';
                priority = 3;
            }
        } else if (date1) {
            if (date1.toDateString() === today.toDateString()) {
                status = '進行中';
                statusClass = 'status-ongoing';
                priority = 1;
            } else if (date1 > today) {
                status = '即將到來';
                statusClass = 'status-upcoming';
                priority = 2;
            } else {
                status = '已結束';
                statusClass = 'status-ended';
                priority = 3;
            }
        }
        
        courseGroups[courseName].push({
            ...course,
            date1,
            date2,
            status,
            statusClass,
            priority,
            earliestDate: date1 || date2,
            daysFromToday: date1 ? Math.abs((date1 - today) / (1000 * 60 * 60 * 24)) : 999
        });
    });
    
    // 為每個課程組排序並取前3個
    Object.keys(courseGroups).forEach(courseName => {
        courseGroups[courseName] = courseGroups[courseName]
            .sort((a, b) => {
                // 按優先級排序（進行中 > 即將到來 > 已結束）
                if (a.priority !== b.priority) {
                    return a.priority - b.priority;
                }
                // 相同優先級按距離今天的天數排序
                return a.daysFromToday - b.daysFromToday;
            })
            .slice(0, 3); // 每種課程最多3堂
    });
    
    // 生成HTML
    let tablesHTML = '';
    
    Object.keys(courseGroups).forEach(courseName => {
        const courses = courseGroups[courseName];
        if (courses.length === 0) return;
        
        const courseId = getCourseIdFromName(courseName);
        
        const tableRows = courses.map(course => {
            const scheduleText = formatScheduleText(course['上課日期1'], course['上課日期2']);
            
            return `
            <tr>
                <td>${scheduleText}</td>
                <td>${course['上課時間'] || ''}</td>
                <td><a href="https://www.google.com/maps/search/${encodeURIComponent(course['上課地點'] || '')}" target="_blank" class="location-link" title="點擊開啟Google Maps">${course['上課地點'] || ''}</a></td>
                <td><span class="course-status ${course.statusClass}" data-status="${course.status}">${course.status}</span></td>
            </tr>
            `;
        }).join('');
        
        tablesHTML += `
        <div class="course-group-table" style="margin-bottom: 2rem;">
            <h4 class="course-group-title">
                <a href="#course-${courseId}" data-course-id="${courseId}" class="course-link" style="font-size: 1.2rem; font-weight: 600;">
                    ${courseName}
                </a>
            </h4>
            <div class="table-responsive">
                <table style="margin-top: 0.5rem;">
                    <thead>
                        <tr>
                            <th>上課日期</th>
                            <th>上課時間</th>
                            <th>上課地點</th>
                            <th>狀態</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${tableRows}
                    </tbody>
                </table>
            </div>
        </div>
        `;
    });
    
    return tablesHTML;
}

// 預設課程表格（當沒有Google Sheets資料時）
function generateDefaultCourseTable() {
    const courses = Object.entries(courseData).filter(([key]) => !key.startsWith('enterprise-'));

    let tablesHTML = '';
    
    courses.forEach(([courseId, course]) => {
        tablesHTML += `
        <div class="course-group-table" style="margin-bottom: 2rem;">
            <h4 class="course-group-title">
                <a href="#course-${courseId}" data-course-id="${courseId}" class="course-link" style="font-size: 1.2rem; font-weight: 600;">
                    ${course.title}
                </a>
            </h4>
            <div class="table-responsive">
                <table style="margin-top: 0.5rem;">
                    <thead>
                        <tr>
                            <th>上課日期</th>
                            <th>上課時間</th>
                            <th>上課地點</th>
                            <th>狀態</th>
                        </tr>
                    </thead>
                    <tbody>
                        <tr>
            <td>${course.scheduleText}</td>
            <td>${course.time}</td>
            <td>${course.location}</td>
                            <td><span class="course-status status-ended" data-status="待公告">待公告</span></td>
        </tr>
                    </tbody>
                </table>
            </div>
        </div>
        `;
    });

    return tablesHTML;
}

// 解析日期字符串
function parseDate(dateStr) {
    if (!dateStr) return null;
    
    // 處理各種日期格式
    if (typeof dateStr === 'string') {
        // 格式：2025/9/5 或 2025-9-5
        const cleanDate = dateStr.replace(/[()週一二三四五六日]/g, '').trim();
        const parts = cleanDate.split(/[/-]/);
        
        if (parts.length >= 3) {
            const year = parseInt(parts[0]);
            const month = parseInt(parts[1]) - 1; // JavaScript月份從0開始
            const day = parseInt(parts[2]);
            return new Date(year, month, day);
        }
    }
    
    // 如果是Date物件，直接返回
    if (dateStr instanceof Date) {
        return dateStr;
    }
    
    return null;
}

// 根據課程名稱獲取對應的courseId
function getCourseIdFromName(courseName) {
    const normalizedName = courseName === '數據分析 AI 決策輔佐班' ? 'AI 數據分析與決策輔佐班' : courseName;
    return Object.keys(courseData).find(id => courseData[id].title === normalizedName) || null;
}

// 格式化課程時間顯示
function formatScheduleText(date1, date2) {
    if (!date1 && !date2) return '';
    
    const formatDate = (dateStr) => {
        if (!dateStr) return '';
        if (typeof dateStr === 'string') return dateStr;
        
        // 如果是Date物件，格式化為 YYYY/M/D(週X)
        const year = dateStr.getFullYear();
        const month = dateStr.getMonth() + 1;
        const day = dateStr.getDate();
        const weekdays = ['日', '一', '二', '三', '四', '五', '六'];
        const weekday = weekdays[dateStr.getDay()];
        
        return `${year}/${month}/${day}(${weekday})`;
    };
    
    const formattedDate1 = formatDate(date1);
    const formattedDate2 = formatDate(date2);
    
    if (formattedDate1 && formattedDate2) {
        return `${formattedDate1}、${formattedDate2}`;
    }
    
    return formattedDate1 || formattedDate2;
}

// 生成課程詳細頁面的時段區段
function generateCourseScheduleSection(courseId) {
    // 企業內訓課程不顯示時段選擇
    if (courseId === 'enterprise-custom') {
        return '';
    }
    
    // 如果沒有動態資料，返回空
    if (!dynamicCourseData || dynamicCourseData.length === 0) {
        return '';
    }
    
    const course = courseData[courseId];
    if (!course) return '';
    
    // 過濾出對應課程的時段
    const courseSchedules = dynamicCourseData.filter(item => {
        const courseName = item['課程名稱'];
        return courseName === course.title;
    });
    
    if (courseSchedules.length === 0) {
        return '';
    }
    
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    // 處理並排序課程時段
    const processedSchedules = courseSchedules.map(schedule => {
        const date1 = parseDate(schedule['上課日期1']);
        const date2 = parseDate(schedule['上課日期2']);
        
        let status = '';
        let statusClass = '';
        let priority = 0;
        let canRegister = false;
        
        // 判斷課程狀態
        if (date1 && date2) {
            if (date1 <= today && date2 >= today) {
                // 進行中
                status = '進行中';
                statusClass = 'status-ongoing';
                priority = 1;
                canRegister = false;
            } else if (date1 > today) {
                // 即將到來
                status = '即將到來';
                statusClass = 'status-upcoming';
                priority = 2;
                canRegister = true;
            } else {
                // 已結束
                status = '已結束';
                statusClass = 'status-ended';
                priority = 3;
                canRegister = false;
            }
        } else if (date1) {
            if (date1.toDateString() === today.toDateString()) {
                status = '進行中';
                statusClass = 'status-ongoing';
                priority = 1;
                canRegister = false;
            } else if (date1 > today) {
                status = '即將到來';
                statusClass = 'status-upcoming';
                priority = 2;
                canRegister = true;
            } else {
                status = '已結束';
                statusClass = 'status-ended';
                priority = 3;
                canRegister = false;
            }
        }
        
        return {
            ...schedule,
            date1,
            date2,
            status,
            statusClass,
            priority,
            canRegister,
            earliestDate: date1 || date2,
            daysFromToday: date1 ? Math.abs((date1 - today) / (1000 * 60 * 60 * 24)) : 999
        };
    }).sort((a, b) => {
        // 按優先級排序（進行中 > 即將到來 > 已結束）
        if (a.priority !== b.priority) {
            return a.priority - b.priority;
        }
        // 相同優先級按距離今天的天數排序
        return a.daysFromToday - b.daysFromToday;
    }).slice(0, 3); // 只取前3個
    
    if (processedSchedules.length === 0) {
        return '';
    }
    
    const tableRows = processedSchedules.map((schedule, index) => {
        const scheduleText = formatScheduleText(schedule['上課日期1'], schedule['上課日期2']);
        const scheduleId = `${courseId}-${index}`;
        
        return `
        <tr data-schedule-id="${scheduleId}" data-can-register="${schedule.canRegister}">
            <td>${scheduleText}</td>
            <td>${schedule['上課時間'] || ''}</td>
            <td><a href="https://www.google.com/maps/search/${encodeURIComponent(schedule['上課地點'] || '')}" target="_blank" class="location-link" title="點擊開啟Google Maps">${schedule['上課地點'] || ''}</a></td>
            <td><span class="course-status ${schedule.statusClass}" data-status="${schedule.status}">${schedule.status}</span></td>
            <td style="text-align: center;">
                ${schedule.canRegister ? 
                    `<a class="btn btn-primary" href="https://line.me/ti/p/@154gflfs" target="_blank" rel="noopener noreferrer" style="display: inline-block; padding: 0.5rem 1rem; font-size: 0.9rem; text-decoration: none;">
                        <i class="fab fa-line"></i> LINE 詢問場次
                    </a>` :
                    `<button class="btn" style="padding: 0.5rem 1rem; font-size: 0.9rem; background: var(--border); color: var(--muted); cursor: not-allowed;" disabled>
                        ${schedule.status === '進行中' ? '進行中' : '已截止'}
                    </button>`
                }
            </td>
        </tr>
        `;
    }).join('');

    
    // 儲存課程時段資料供報名頁面使用
    window.courseScheduleData = window.courseScheduleData || {};
    window.courseScheduleData[courseId] = processedSchedules;
    
    return `
    <div class="course-available-schedules" style="margin: 3rem 0;">
        <h3><i class="fas fa-clock"></i> 近期開課時段</h3>
        <div class="course-table">
            <div class="table-responsive">
                <table class="schedule-table">
                    <thead>
                        <tr>
                            <th>上課日期</th>
                            <th>上課時間</th>
                            <th>上課地點</th>
                            <th>狀態</th>
                            <th>報名</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${tableRows}
                    </tbody>
                </table>
            </div>
        </div>
    </div>
    `;
}

// 課程資料現在由Google Apps Script自動推送到GitHub
// dynamicCourseData陣列會在下方自動更新

// 全域變數儲存返回頁面
let previousPage = 'corporate';

let currentDetailCourseId = null;
let courseSwitchTimer;

function getCourseNeighbors(courseId) {
    const ids = courseId.startsWith('enterprise-')
        ? courseEnvironments.enterprise
        : [...courseEnvironments.microsoft, ...courseEnvironments.google];
    const index = ids.indexOf(courseId);
    return { previous: ids[index - 1], next: ids[index + 1], index, total: ids.length };
}

function getPaidAiNotice(course, compact = false) {
    if (!course?.paidAiDays?.length) return '';
    if (course.paidAiNotice) return course.paidAiNotice;
    const days = course.paidAiDays.length === course.days ? '兩天皆' : course.paidAiDays.join('、');
    return `${days}需擁有付費 AI 帳號${compact ? '' : '（建議 Codex 或 Claude）。'}`;
}

function renderCourseSwitcher(courseId) {
    const neighbors = getCourseNeighbors(courseId);
    if (neighbors.total < 2) return '';
    const link = (id, direction) => id ? `
        <a class="course-switch-link" href="#course-${id}" data-course-id="${id}" data-course-step="${direction}" aria-label="${direction === 'previous' ? '上一堂課程' : '下一堂課程'}：${courseData[id].title}" aria-describedby="course-navigation-hint" title="${courseData[id].title}">
            <span class="course-switch-arrow" aria-hidden="true">${direction === 'previous' ? '←' : '→'}</span>
            <span><span class="course-switch-label">${direction === 'previous' ? '上一堂' : '下一堂'}</span><span class="course-switch-title">${courseData[id].title}</span></span>
        </a>` : `<span class="course-switch-link unavailable" aria-disabled="true"><span class="course-switch-arrow" aria-hidden="true">${direction === 'previous' ? '←' : '→'}</span><span>${direction === 'previous' ? '已是第一堂' : '已是最後一堂'}</span></span>`;
    return `<nav class="course-switcher" aria-label="切換課程">
        <div class="course-switch-links">${link(neighbors.previous, 'previous')}<span class="course-switch-count" aria-label="第 ${neighbors.index + 1} 堂，共 ${neighbors.total} 堂">${neighbors.index + 1} / ${neighbors.total}</span>${link(neighbors.next, 'next')}</div>
    </nav>`;
}

function announceCourseSwitch(title, boundary = false) {
    const status = document.getElementById('course-switch-status');
    clearTimeout(courseSwitchTimer);
    status.textContent = boundary ? title : `已切換至「${title}」`;
    status.classList.add('visible');
    courseSwitchTimer = setTimeout(() => status.classList.remove('visible'), 2500);
}

function resetCourseToolbar() {
    document.querySelector('.course-detail-toolbar').classList.remove('is-floating');
    document.querySelector('.course-toolbar-slot').style.height = '';
}

function initializeCourseToolbar() {
    const toolbar = document.querySelector('.course-detail-toolbar');
    const slot = document.querySelector('.course-toolbar-slot');
    const page = document.getElementById('course-detail');
    let lastY = window.scrollY;
    let pending = false;
    const updateGeometry = () => {
        const bounds = slot.getBoundingClientRect();
        const headerBottom = document.querySelector('.header').getBoundingClientRect().bottom;
        toolbar.style.setProperty('--toolbar-top', `${headerBottom + 8}px`);
        toolbar.style.setProperty('--toolbar-left', `${bounds.left}px`);
        toolbar.style.setProperty('--toolbar-width', `${bounds.width}px`);
        return { bounds, headerBottom };
    };
    window.addEventListener('scroll', () => {
        if (pending) return;
        pending = true;
        requestAnimationFrame(() => {
            pending = false;
            const y = Math.max(0, window.scrollY);
            if (!page.classList.contains('active')) { resetCourseToolbar(); lastY = y; return; }
            const delta = y - lastY;
            const { bounds, headerBottom } = updateGeometry();
            if (bounds.bottom > headerBottom || delta >= 8) resetCourseToolbar();
            else if (delta <= -8 && !toolbar.classList.contains('is-floating')) {
                slot.style.height = `${toolbar.offsetHeight}px`;
                toolbar.classList.add('is-floating');
            }
            if (Math.abs(delta) >= 8 || y === 0) lastY = y;
        });
    }, { passive: true });
    window.addEventListener('resize', updateGeometry);
}

function initializeCourseSwipe() {
    const content = document.getElementById('course-detail-content');
    if (!content) return;
    let gesture = null;
    const reset = () => {
        gesture = null;
        content.classList.remove('course-dragging');
    };
    content.addEventListener('pointerdown', event => {
        if (!event.isPrimary || event.button !== 0 || !document.getElementById('course-detail').classList.contains('active')) return;
        // Preserve links, form controls, text selection and independent table scrolling.
        if (event.target.closest('a, button, input, textarea, select, table, [contenteditable="true"]') || window.getSelection().toString()) return;
        gesture = { id: event.pointerId, x: event.clientX, y: event.clientY, started: performance.now() };
        content.setPointerCapture(event.pointerId);
    });
    content.addEventListener('pointermove', event => {
        if (!gesture || gesture.id !== event.pointerId) return;
        const dx = event.clientX - gesture.x;
        const dy = event.clientY - gesture.y;
        if (Math.abs(dy) > 24 && Math.abs(dy) > Math.abs(dx)) { reset(); return; }
        if (Math.abs(dx) > 18 && Math.abs(dx) > Math.abs(dy) * 1.5) {
            content.classList.add('course-dragging');
            event.preventDefault();
        }
    });
    content.addEventListener('pointerup', event => {
        if (!gesture || gesture.id !== event.pointerId) return;
        const dx = event.clientX - gesture.x;
        const dy = event.clientY - gesture.y;
        const elapsed = performance.now() - gesture.started;
        reset();
        if (Math.abs(dx) < 65 || Math.abs(dx) <= Math.abs(dy) * 1.5 || elapsed > 1500 || !currentDetailCourseId) return;
        const neighbors = getCourseNeighbors(currentDetailCourseId);
        const nextId = dx < 0 ? neighbors.next : neighbors.previous;
        if (!nextId) { announceCourseSwitch(dx < 0 ? '已是最後一堂課程' : '已是第一堂課程', true); return; }
        showCourseDetail(nextId);
        announceCourseSwitch(courseData[nextId].title);
    });
    content.addEventListener('pointercancel', reset);
    content.addEventListener('lostpointercapture', reset);
}

// 課程安排表格列；單元內有多個主題時（parts），共用同一格單元與時數
function renderSessionRows(session) {
    const timeCell = rows => `<td${rows > 1 ? ` rowspan="${rows}"` : ''} style="text-align: center;">${session.period ? `<strong>${session.period}</strong><br>` : ''}${session.time}</td>`;
    const contentCells = item => `
        <td style="text-align: center;"><strong>${item.topic}</strong></td>
        <td style="text-align: center; white-space: pre-line;">${item.content}</td>`;
    if (!session.parts) return `<tr>${timeCell(1)}${contentCells(session)}</tr>`;
    return `<tr>${timeCell(session.parts.length + 1)}<td colspan="2" class="course-unit-title"><strong>${session.topic}</strong></td></tr>`
        + session.parts.map(part => `<tr class="course-unit-part">${contentCells(part)}</tr>`).join('');
}

// 各環境的課程地圖，依建議學習順序排列
const courseMaps = {
    microsoft: {
        title: '微軟環境課程地圖',
        stages: [
            { name: '入門基礎', courses: ['ms-ai-basic'] },
            { name: '進階實作', courses: ['ms-ai-advanced', 'microsoft-ai'] },
            { name: '全面整合', courses: ['microsoft-auto'] },
            { name: '管理決策', courses: ['ai-dashboard', 'ms-ai-manager'] }
        ]
    },
    google: {
        title: 'Google 環境課程地圖',
        stages: [
            { name: '入門基礎', courses: ['ai-essential'] },
            { name: '職能應用', courses: ['ai-automation', 'ai-analytics', 'ai-communication', 'digital-media', 'human-resources'] },
            { name: '開發與 AI Agent', courses: ['vibe-coding', 'cluade-master'] }
        ]
    }
};

function renderCourseMap(courseId) {
    const environment = Object.keys(courseMaps).find(key => courseEnvironments[key].includes(courseId));
    const maps = environment ? [courseMaps[environment]] : Object.values(courseMaps);
    let intro = '有的！企業課程可以依團隊的使用環境與程度，從下面的課程地圖挑選或組合內容。';
    if (environment) {
        const stages = courseMaps[environment].stages;
        const next = stages[stages.findIndex(stage => stage.courses.includes(courseId)) + 1];
        intro = next
            ? `有的！建議下一步進入「${next.name}」階段，${next.courses.length > 1 ? '再依工作需求選擇適合的課程' : `學習「${courseData[next.courses[0]].title}」`}。`
            : '這門課已經是課程地圖的最後階段。你可以選修其他課程補強，或由我們依企業需求規劃客製化課程。';
    }
    return `<p class="course-map-intro">${intro}</p>` + maps.map(map => `
        <div class="course-map">
            <h5>${map.title}</h5>
            <ol>${map.stages.map((stage, index) => `
                <li>
                    <strong><span>${index + 1}</span>${stage.name}</strong>
                    ${stage.courses.map(id => id === courseId
                        ? `<span class="course-map-item current" aria-current="true">${courseData[id].title}<small>目前課程</small></span>`
                        : `<a class="course-map-item" href="#course-${id}" data-course-id="${id}">${courseData[id].title}</a>`).join('')}
                </li>`).join('')}
            </ol>
        </div>`).join('');
}

// 顯示課程詳細頁面
function showCourseDetail(courseId) {
    resetCourseToolbar();
    clearTimeout(courseSwitchTimer);
    document.getElementById('course-switch-status').classList.remove('visible');
    // 隱藏下拉選單
    hideDropdown();
    
    // 記錄當前頁面
    const currentActive = document.querySelector('.page-section.active');
    if (currentActive) {
        previousPage = currentActive.id;
        window.lastCourseSourcePage = currentActive.id; // 記錄來源頁面
    }
    
    // 記錄點擊的課程卡片位置
    const courseCard = document.querySelector(`.card[data-course-id="${courseId}"]`);
    if (courseCard) {
        window.lastCourseScrollPosition = courseCard.offsetTop - 100; // 減去100px讓卡片稍微在視窗上方
        window.lastClickedCourseId = courseId;
    }
    
    // 簡化邏輯：根據課程類型直接設置返回頁面
    // 企業內訓課程返回 AI 課程頁
    if (courseId === 'enterprise-custom') {
        window.lastCourseSourcePage = 'corporate';
        window.isFromHomeTable = false;
    } 
    // 一般課程：根據當前頁面和點擊來源判斷
    else if (Object.keys(courseData).filter(id => !id.startsWith('enterprise-')).includes(courseId)) {
        // 檢查是否從首頁的課程表格點擊
        const courseLink = document.querySelector(`#home a[data-course-id="${courseId}"]`);
        const isFromHomeTable = currentActive && currentActive.id === 'home' && 
                               courseLink && courseLink.classList.contains('course-link');
        
        if (isFromHomeTable && !window.clickedFromNavMenu) {
            window.isFromHomeTable = true;
        } else {
            window.lastCourseSourcePage = 'corporate';
            window.isFromHomeTable = false;
        }
    } 
    // 其他情況
    else {
        window.lastCourseSourcePage = currentActive ? currentActive.id : 'corporate';
        window.isFromHomeTable = false;
    }
    
    // 清除導航選單點擊標記
    window.clickedFromNavMenu = false;
    
    // 記錄課程卡片位置用於返回時高亮顯示
    const allCourseCards = document.querySelectorAll(`[data-course-id="${courseId}"]`);
    if (allCourseCards.length > 0) {
        // 優先選擇卡片類型的元素（用於高亮顯示）
        const cardElement = Array.from(allCourseCards).find(card => 
            card.classList.contains('clickable-card') || card.classList.contains('card')
        );
        if (cardElement) {
            window.lastCourseCardElement = cardElement;
        }
    }
    

    const course = courseData[courseId];
    if (!course) return;

    // 更新頁面標題
    updatePageTitle('course-detail', course.title);

    // 更新瀏覽器URL，添加課程標籤
    history.pushState({page: 'course-detail', courseId: courseId}, '', `#course-${courseId}`);

    // 生成課程詳細內容
    currentDetailCourseId = courseId;
    document.getElementById('course-switcher-container').innerHTML = renderCourseSwitcher(courseId);
    const contentHTML = `
        <div class="course-header">
            <img src="${course.image}" alt="${course.title}" class="course-hero-image" draggable="false">
            <h1 class="course-title">${course.title}</h1>
            <p class="course-subtitle">${course.subtitle}</p>
            <div class="price-section">
                ${courseId === 'enterprise-custom' ? 
                    '<span style="color: var(--muted); font-weight: 600; font-size: 1.5rem;">依需求報價</span>' :
                    course.price == null ?
                    '<span style="color: var(--muted); font-weight: 600; font-size: 1.2rem;">課程費用請洽官方 LINE</span>' :
                    `<span class="original-price">原價 NT$ ${course.originalPrice.toLocaleString()}</span>
                    <span class="current-price">NT$ ${course.price.toLocaleString()}</span>
                    <span class="discount-badge">限時優惠 38% OFF</span>`
                }
            </div>
        </div>

        <div class="course-description">
            <h3>課程簡介</h3>
            <p>${course.description}</p>
            ${course.audience ? `<p class="course-audience"><strong>適合對象：</strong>${course.audience}</p>` : ''}
            ${course.preparation ? `<p class="course-preparation"><strong>課前準備：</strong>${course.preparation}</p>` : ''}
            ${course.license ? `<p class="course-paid-ai-note"><strong>授權軟體：</strong>${course.license}</p>` : ''}
            ${course.paidAiDays ? `<p class="course-paid-ai-note"><strong>${course.paidAiNotice ? '授權軟體' : 'AI 帳號需求'}：</strong>${getPaidAiNotice(course).replace('第二天', '第二天（第 3、4 單元）')}</p>` : ''}
        </div>

        <div class="course-features">
            ${course.features.map(feature => `
                <div class="feature-item">
                    <h4>${feature.title}</h4>
                    <p>${feature.desc}</p>
                </div>
            `).join('')}
        </div>

        <div class="course-schedule">
            <h3><i class="fas fa-calendar-alt"></i> 課程安排${course.durationText ? `（${course.durationText}）` : course.days ? `（${course.days}天共${course.hours}小時）` : ''}</h3>
            <p class="course-preparation course-meal-note"><strong>中午用餐與午休：</strong>${course.mealNote || '本課程中午提供餐點。'}</p>
            <table class="schedule-table">
                <thead>
                    <tr>
                        <th>時間</th>
                        <th>主題</th>
                        <th>內容大綱</th>
                    </tr>
                </thead>
                <tbody>
                    ${course.schedule.map((session, index) => `
                        ${session.day && (index === 0 || session.day !== course.schedule[index-1].day) ? 
                            `<tr><td colspan="3" class="day-header">${session.day}${course.paidAiDays?.includes(session.day) ? `<span class="course-day-paid-ai">${course.paidAiDayNotice || '需擁有付費 AI 帳號（建議 Codex 或 Claude）'}</span>` : ''}</td></tr>` : ''}
                        ${session.time === '' && session.topic === '' && session.content === '' && course.additionalInfo ? 
                            `<tr>
                                <td colspan="3" style="text-align: center; vertical-align: middle; padding: 2rem 0; background: var(--surface-soft);">
                                    <a href="${course.additionalInfo.buttonLink}" class="btn btn-primary" style="display: inline-flex; align-items: center; gap: 0.5rem; text-decoration: none; font-size: 1rem; padding: 0.8rem 1.5rem;">
                                        <i class="fas fa-calendar-alt"></i>
                                        ${course.additionalInfo.buttonText}
                                    </a>
                                </td>
                            </tr>` : 
                            renderSessionRows(session)
                        }
                    `).join('')}
                </tbody>
            </table>
        </div>

        ${courseId === 'vibe-coding' ? '' : generateCourseScheduleSection(courseId)}

        <!-- 舊版課程 FAQ 與注意事項（暫時保留）：
        <div class="course-faq" style="margin: 4rem 0;">
            <h3><i class="fas fa-question-circle"></i> 課程常見問題</h3>
            <div style="background: var(--surface-soft); border-radius: 15px; padding: 2rem; margin: 0.5rem 0;">
                <div style="margin-bottom: 1.5rem;">
                    <h4 style="color: #667eea; margin-bottom: 0.5rem;"><i class="fas fa-utensils" style="margin-right: 0.5rem;"></i>課程有供餐嗎？</h4>
                    <p style="color: var(--text-secondary); margin-left: 1.5rem;">${course.mealNote || '有的！本課程中午提供精美餐點，讓您專心學習無後顧之憂。'}</p>
                </div>
                
                <div style="margin-bottom: 1.5rem;">
                    <h4 style="color: #667eea; margin-bottom: 0.5rem;"><i class="fas fa-laptop" style="margin-right: 0.5rem;"></i>上課需要帶電腦嗎？</h4>
                    <p style="color: var(--text-secondary); margin-left: 1.5rem;">需要！請攜帶個人筆記型電腦，課程中會進行實作練習。建議使用 Windows 或 Mac 系統，並確保網路連線功能正常。</p>
                </div>
                
                <div style="margin-bottom: 1.5rem;">
                    <h4 style="color: #667eea; margin-bottom: 0.5rem;"><i class="fas fa-graduation-cap" style="margin-right: 0.5rem;"></i>上完這門課後有進階課程嗎？</h4>
                    <p style="color: var(--text-secondary); margin-left: 1.5rem;">有的！我們提供完整的學習路徑，建議按照目前課程順序：人人都該會的生成式 AI 應用班 → 依工作需求選修工作流程、數據分析、商務營運、自媒體、人資、Vibe Coding、Microsoft 或 Claude/Codex 課程，逐步掌握 AI 應用與實務操作，讓你能更智慧的過好未來每一日！<span style="background: linear-gradient(135deg, #48bb78, #38a169); color: white; padding: 0.3rem 0.8rem; border-radius: 20px; font-weight: 600; font-size: 1.1rem; margin-left: 0.5rem;">🎯 續班學員享有優先報名權與專屬折扣，詳見報名後提供的「報名成功信件」！</span></p>
                </div>
                
                <div style="margin-bottom: 0;">
                    <h4 style="color: #667eea; margin-bottom: 0.5rem;"><i class="fas fa-clipboard-list" style="margin-right: 0.5rem;"></i>報名流程為何？</h4>
                    <p style="color: var(--text-secondary); margin-left: 1.5rem;">
                        1. 填寫報名表單並完成 Email 驗證<br>
                        2. 我們會在 1 小時內寄送「報名成功信件」<br>
                        3. 收到「報名成功信件」後依照繳費通知完成付款，<span style="background: linear-gradient(135deg, #e53e3e, #f56565); color: white; padding: 0.2rem 0.6rem; border-radius: 15px; font-weight: 600; font-size: 1.1rem;">⏰ 請於收到通知後 72 小時內完成付款</span>，逾期將取消報名資格<br>
                        4. 開課前 3 天會發送上課提醒與詳細資訊
                    </p>
                </div>
            </div>
        </div>

        <div class="course-notice" style="margin: 4rem 0;">
            <h3><i class="fas fa-exclamation-triangle"></i> 注意事項</h3>
            <div style="background: var(--notice-bg); border: 1px solid var(--notice-border); border-radius: 15px; padding: 2rem; margin: 1rem 0;">
                <div style="margin-bottom: 1.5rem;">
                    <h4 style="color: #e53e3e; margin-bottom: 0.5rem;"><i class="fas fa-calendar-alt" style="margin-right: 0.5rem;"></i>課程調整</h4>
                    <p style="color: var(--text-secondary); margin-left: 1.5rem;">
                        如遇不可抗力因素（如天災、疫情等）或其他變動因素，主辦單位保留調整課程時間、地點或改為線上授課的權利。若有異動將於開課前 48 小時寄送信件通知學員，請密切留意信件！
                    </p>
                </div>
                
                <div style="margin-bottom: 1.5rem;">
                    <h4 style="color: #e53e3e; margin-bottom: 0.5rem;"><i class="fas fa-receipt" style="margin-right: 0.5rem;"></i>發票統編開立辦法</h4>
                    <p style="color: var(--text-secondary); margin-left: 1.5rem;">
                        如需開立統編發票，請於報名時填寫正確的統一編號與公司名稱。
                        發票將於課程結束後 7 個工作天內開立並寄送。
                    </p>
                </div>
                
                <div style="margin-bottom: 1.5rem;">
                    <h4 style="color: #e53e3e; margin-bottom: 0.5rem;"><i class="fas fa-undo" style="margin-right: 0.5rem;"></i>退費規定</h4>
                    <div style="color: var(--text-secondary); margin-left: 1.5rem;">
                        <p style="margin-bottom: 0.5rem;"><strong>根據最新退費法規：</strong></p>
                        <ul style="margin-left: 1rem;">
                            <li>開課日 30 天前（含）提出：退回 95% 學費</li>
                            <li>開課日前 15 至 29 天提出：退回 85% 學費</li>
                            <li>開課日前 4 至 14 天提出：退回 60% 學費</li>
                            <li>開課日前 1 至 3 天提出：退回 30% 學費</li>
                            <li>開課日當天提出：不接受退費</li>
                        </ul>
                        <p style="margin-top: 1rem;"><strong>其他退費規定：</strong></p>
                        <ul style="margin-left: 1rem;">
                            <li>學員因個人因素無法參與課程，可申請保留名額至下期課程（限一次）</li>
                            <li>退費申請需以書面方式提出，退款將於 30 個工作天內完成</li>
                        </ul>
                    </div>
                </div>
                
                <div style="margin-bottom: 0;">
                    <h4 style="color: #e53e3e; margin-bottom: 0.5rem;"><i class="fas fa-shield-alt" style="margin-right: 0.5rem;"></i>個資相關規定</h4>
                    <p style="color: var(--text-secondary); margin-left: 1.5rem;">
                        課程期間所拍攝之照片、影片，僅做相關活動推廣使用，同時會依據個資法妥善保管資料，若不同意請主動告知，否則將視為同意授權使用。
                    </p>
                </div>
            </div>
        </div>
        -->

        <div class="course-faq" style="margin: 4rem 0;">
            <h3><i class="fas fa-question-circle"></i> 課程常見問題</h3>
            <div style="background: var(--surface-soft); border-radius: 15px; padding: 2rem; margin: 0.5rem 0;">
                <div style="margin-bottom: 1.5rem;">
                    <h4 style="color: #667eea; margin-bottom: 0.5rem;"><i class="fas fa-utensils" style="margin-right: 0.5rem;"></i>課程有供餐嗎？</h4>
                    <p style="color: var(--text-secondary); margin-left: 1.5rem;">${course.mealNote || '有的！本課程中午提供精美餐點，讓您專心學習無後顧之憂。'}</p>
                </div>
                
                <div style="margin-bottom: 1.5rem;">
                    <h4 style="color: #667eea; margin-bottom: 0.5rem;"><i class="fas fa-laptop" style="margin-right: 0.5rem;"></i>上課需要帶電腦嗎？</h4>
                    <p style="color: var(--text-secondary); margin-left: 1.5rem;">需要！請攜帶個人筆記型電腦，課程中會進行實作練習。建議使用 Windows 或 Mac 系統，並確保網路連線功能正常。</p>
                </div>
                
                <div style="margin-bottom: 1.5rem;">
                    <h4 style="color: #667eea; margin-bottom: 0.5rem;"><i class="fas fa-graduation-cap" style="margin-right: 0.5rem;"></i>上完這門課後有進階課程嗎？</h4>
                    ${renderCourseMap(courseId)}
                </div>
            </div>
        </div>

        <div style="text-align: center; margin-top: 3rem;">
            <a href="https://line.me/ti/p/@154gflfs" target="_blank" rel="noopener noreferrer" class="btn btn-primary" style="font-size: 1.2rem; padding: 1rem 2rem;">
                <i class="fab fa-line"></i> LINE 課程諮詢
            </a>
            <p style="color: var(--text-secondary); margin-top: 0.75rem;">先聊聊課程內容與場次，確認適合後再決定是否報名。</p>
        </div>
        
    `;

    // 更新課程詳細內容
    document.getElementById('course-detail-content').innerHTML = contentHTML;

    // 更新浮動返回按鈕
    const backButton = document.getElementById('dynamic-back-button');
    if (backButton) {
        if (isFromHomeTable) {
            backButton.innerHTML = '<i class="fas fa-home"></i> 返回首頁';
            backButton.onclick = goBackToHome;
        } else {
            backButton.innerHTML = '<i class="fas fa-arrow-left"></i> 返回課程列表';
            backButton.onclick = goBackToCourses;
        }
        backButton.style.display = 'inline-flex';
    }

    // 切換到課程詳細頁面
    showPage('course-detail');
    updatePageTitle('course-detail', course.title);
    
    // 更新導航狀態 - 設置課程詳細頁面的高亮狀態
    updateCourseDetailNavState(courseId);
    
    // 滾動到頁面最上方
    window.scrollTo({
        top: 0,
        behavior: 'smooth'
    });
}

// 返回課程列表
function goBackToCourses() {
    // 根據來源頁面決定返回位置
    const sourcePage = window.lastCourseSourcePage || 'corporate';
    showPage(sourcePage);
    
    // 延遲滾動到課程位置，確保頁面已完全載入
    setTimeout(() => {
        if (window.lastCourseScrollPosition !== undefined) {
            window.scrollTo({
                top: window.lastCourseScrollPosition,
                behavior: 'smooth'
            });
            
            // 高亮顯示剛才點擊的課程卡片
            if (window.lastClickedCourseId) {
                // 尋找對應的課程卡片（優先選擇.clickable-card類型）
                const allCards = document.querySelectorAll(`[data-course-id="${window.lastClickedCourseId}"]`);
                const courseCard = Array.from(allCards).find(card => 
                    card.classList.contains('clickable-card') || card.classList.contains('card')
                ) || allCards[0];
                
                if (courseCard) {
                    courseCard.style.transform = 'scale(1.02)';
                    courseCard.style.boxShadow = '0 25px 50px rgba(0, 212, 255, 0.4)';
                    courseCard.style.border = '2px solid #00d4ff';
                    courseCard.style.transition = 'all 0.3s ease';
                    
                    // 3秒後恢復正常樣式
                    setTimeout(() => {
                        courseCard.style.transform = '';
                        courseCard.style.boxShadow = '';
                        courseCard.style.border = '';
                        courseCard.style.transition = '';
                    }, 3000);
                }
            }
        } else {
            // 如果沒有記錄位置，滾動到課程區域開始
            const courseSection = document.querySelector('#corporate .card-grid');
            if (courseSection) {
                window.scrollTo({
                    top: courseSection.offsetTop - 120,
                    behavior: 'smooth'
                });
            }
        }
    }, 100);
}

// 返回首頁並定位到課程表格
function goBackToHome() {
    showPage('home');
    
    // 延遲滾動到課程表格位置
    setTimeout(() => {
        const courseTable = document.querySelector('.course-table');
        if (courseTable) {
            const tablePosition = courseTable.offsetTop - 100; // 減去100px讓表格稍微在視窗上方
            window.scrollTo({
                top: tablePosition,
                behavior: 'smooth'
            });
        }
    }, 100);
}

// 切換頁面但不自動滾動到頂部
function showPageWithoutScroll(pageId) {
    // 隱藏所有頁面
    const pages = document.querySelectorAll('.page-section');
    pages.forEach(page => page.classList.remove('active'));
    
    // 顯示選中頁面
    const targetPage = document.getElementById(pageId);
    if (targetPage) {
        targetPage.classList.add('active');
    }
    
    // 更新導航狀態
    updateNavActiveState(pageId);
    
    // 移動端選單收起
    const navMenu = document.querySelector('.nav-menu');
    if (navMenu) {
        navMenu.classList.remove('active');
    }
}



