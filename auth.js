/**
 * AUTH - מודול אבטחה וכניסה מאובטחת למערכת
 * בודק שהמשתמש מחובר לפני גישה לדפי הדשבורד והלידים.
 */

const PASSWORD_HASH = 'שבלול'; // הסיסמה שהמשתמש הגדיר

const Auth = {
    // בדיקה האם המשתמש מחובר
    isAuthenticated() {
        return sessionStorage.getItem('lead_portal_auth') === 'true';
    },

    // ניסיון התחברות
    login(password) {
        if (password === PASSWORD_HASH) {
            sessionStorage.setItem('lead_portal_auth', 'true');
            return true;
        }
        return false;
    },

    // התנתקות
    logout() {
        sessionStorage.removeItem('lead_portal_auth');
        window.location.href = 'login.html';
    },

    // בדיקה אוטומטית והפניה במידת הצורך
    checkAuthAndRedirect() {
        const currentPage = window.location.pathname.split('/').pop();
        
        // אם הדף הנוכחי אינו login.html והמשתמש אינו מחובר - נעביר אותו לדף ההתחברות
        if (currentPage !== 'login.html' && !this.isAuthenticated()) {
            window.location.href = 'login.html';
        }
        
        // אם המשתמש מחובר והוא בדף ההתחברות - נעביר אותו ישירות לדשבורד
        if (currentPage === 'login.html' && this.isAuthenticated()) {
            window.location.href = 'index.html';
        }
    }
};

// הרצה מיידית של הבדיקה כדי למנוע טעינת דפים ללא הרשאה
Auth.checkAuthAndRedirect();

// ייצוא גלובלי
window.Auth = Auth;
