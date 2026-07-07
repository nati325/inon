/**
 * MASTER DB - מנהל בסיס הנתונים המרכזי של הלידים
 * משתמש ב-localStorage כדי לשמור ולנהל את הלידים בדפדפן.
 */

const STORAGE_KEY = 'lead_master_db';
const VIEWS_STORAGE_KEY = 'lead_master_views';

const Database = {
    // קבלת כל הלידים ממוינים לפי תאריך יצירה (החדש ביותר בהתחלה)
    getLeads() {
        const data = localStorage.getItem(STORAGE_KEY);
        if (!data) {
            // אם המאגר ריק, נאתחל אותו עם מספר לידים לדוגמה כדי שנוכל לראות את הדשבורד בפעולה
            const demoLeads = this.getDemoLeads();
            this.saveLeadsRaw(demoLeads);
            return demoLeads;
        }
        try {
            const leads = JSON.parse(data);
            return leads.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
        } catch (e) {
            console.error('Error parsing leads database:', e);
            return [];
        }
    },

    // שמירת כל הלידים
    saveLeadsRaw(leads) {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(leads));
        // שליחת אירוע לעדכון דפים פתוחים אחרים בזמן אמת
        window.dispatchEvent(new Event('storage'));
    },

    // הוספת ליד חדש
    addLead(leadData) {
        const leads = this.getLeads();
        
        // יצירת מזהה ייחודי
        const newLead = {
            id: 'lead_' + Math.random().toString(36).substr(2, 9) + '_' + Date.now(),
            fullName: leadData.fullName || '',
            phone: leadData.phone || '',
            city: leadData.city || '',
            createdAt: new Date().toISOString(),
            leadSource: leadData.leadSource || 'הקלדה ידנית',
            status: leadData.status || 'טרם שויך', // ברירת מחדל, המנהלים ישנו לינון או דניאל
            candidateStatus: leadData.candidateStatus || '', // סטטוס עובד משני (נשלח לסוכנות, פניתי אליו וכו')
            notes: leadData.notes || ''
        };

        leads.push(newLead);
        this.saveLeadsRaw(leads);
        return newLead;
    },

    // עדכון סטטוס/שיוך של ליד (ינון / דניאל / טרם שויך)
    updateLeadStatus(leadId, newStatus) {
        const leads = this.getLeads();
        const leadIndex = leads.findIndex(l => l.id === leadId);
        if (leadIndex !== -1) {
            leads[leadIndex].status = newStatus;
            // אם הליד מוחזר ל'טרם שויך', נאפס גם את הסטטוס המשני
            if (newStatus === 'טרם שויך') {
                leads[leadIndex].candidateStatus = '';
            }
            this.saveLeadsRaw(leads);
            return true;
        }
        return false;
    },

    // עדכון סטטוס עובד משני (לאחר שמשויך לינון או דניאל)
    updateLeadCandidateStatus(leadId, newCandidateStatus) {
        const leads = this.getLeads();
        const leadIndex = leads.findIndex(l => l.id === leadId);
        if (leadIndex !== -1) {
            leads[leadIndex].candidateStatus = newCandidateStatus;
            this.saveLeadsRaw(leads);
            return true;
        }
        return false;
    },

    // עדכון הערות של ליד
    updateLeadNotes(leadId, newNotes) {
        const leads = this.getLeads();
        const leadIndex = leads.findIndex(l => l.id === leadId);
        if (leadIndex !== -1) {
            leads[leadIndex].notes = newNotes;
            this.saveLeadsRaw(leads);
            return true;
        }
        return false;
    },

    // מחיקת ליד
    deleteLead(leadId) {
        let leads = this.getLeads();
        leads = leads.filter(l => l.id !== leadId);
        this.saveLeadsRaw(leads);
        return true;
    },

    // מחיקת כל הנתונים
    clearDatabase() {
        this.saveLeadsRaw([]);
        this.clearViews(); // מאפס גם את מונה הכניסות
        return true;
    },

    // --- מערכת אנליטיקה וכניסות (Page Views) ---

    // הגדלת מונה כניסות לדף נחיתה
    incrementView(sourceName) {
        const views = this.getViewStats();
        views[sourceName] = (views[sourceName] || 0) + 1;
        localStorage.setItem(VIEWS_STORAGE_KEY, JSON.stringify(views));
        window.dispatchEvent(new Event('storage'));
    },

    // קבלת סטטיסטיקות כניסה
    getViewStats() {
        const data = localStorage.getItem(VIEWS_STORAGE_KEY);
        if (!data) return {};
        try {
            return JSON.parse(data);
        } catch (e) {
            console.error('Error parsing views database:', e);
            return {};
        }
    },

    // קבלת כמות כניסות כוללת
    getTotalViews() {
        const views = this.getViewStats();
        return Object.values(views).reduce((sum, val) => sum + val, 0);
    },

    // חישוב אחוז המרה לכל מקור
    getConversionRate(sourceName) {
        const leads = this.getLeads().filter(l => l.leadSource === sourceName).length;
        const views = this.getViewStats()[sourceName] || 0;
        if (views === 0) return 0;
        return ((leads / views) * 100).toFixed(1);
    },

    // איפוס מונה כניסות
    clearViews() {
        localStorage.setItem(VIEWS_STORAGE_KEY, JSON.stringify({}));
        window.dispatchEvent(new Event('storage'));
    },

    // נתוני בדיקה ראשוניים (דמו)
    getDemoLeads() {
        return [
            {
                id: 'lead_demo_1',
                fullName: 'ישראל ישראלי',
                phone: '0501234567',
                city: 'תל אביב',
                createdAt: new Date(Date.now() - 1000 * 60 * 30).toISOString(), // לפני 30 דקות
                leadSource: 'דף נחיתה ללא ניסיון',
                status: 'ינון',
                notes: 'מעוניין להתחיל לעבוד מיד, מחכה לשיחה'
            },
            {
                id: 'lead_demo_2',
                fullName: 'דנה לוי',
                phone: '0547654321',
                city: 'חיפה',
                createdAt: new Date(Date.now() - 1000 * 60 * 120).toISOString(), // לפני שעתיים
                leadSource: 'דף נחיתה אבטחה',
                status: 'דניאל',
                notes: 'סטודנטית, מחפשת משרה חלקית'
            },
            {
                id: 'lead_demo_3',
                fullName: 'יוסי כהן',
                phone: '0521112222',
                city: 'באר שבע',
                createdAt: new Date(Date.now() - 1000 * 60 * 600).toISOString(), // לפני 10 שעות
                leadSource: 'דף נחיתה עבודה מועדפת',
                status: 'טרם שויך',
                notes: 'רוצה לעבוד מועדפת'
            }
        ];
    }
};

// ייצוא המודול לשימוש גלובלי בדפדפן
window.Database = Database;
