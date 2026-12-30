/* The Quiet Swans - the calendar. Day 1 is Thursday 3 December 2026: stone fruit weather. */
const MONN=['January','February','March','April','May','June','July','August','September','October','November','December'],WKN=['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
const dateOf=d=>new Date(Date.UTC(2026,11,2+d)),ORD=n=>n+(n%100>10&&n%100<14?'th':['th','st','nd','rd'][n%10]||'th');
const dateS=d=>{const q=dateOf(d);return`${WKN[q.getUTCDay()].slice(0,3)} ${q.getUTCDate()} ${MONN[q.getUTCMonth()].slice(0,3)} ${q.getUTCFullYear()}`;},dateL=d=>{const q=dateOf(d);return`${WKN[q.getUTCDay()]}, ${q.getUTCDate()} ${MONN[q.getUTCMonth()]} ${q.getUTCFullYear()}`;};
/* days when most shops stay shut */
const holiday=d=>{const q=dateOf(d),k=(q.getUTCMonth()+1)+'-'+q.getUTCDate();return{'12-25':'Christmas Day','12-26':'Boxing Day','1-1':'New Year\u2019s Day','1-26':'Australia Day','4-25':'Anzac Day'}[k]||'';};
