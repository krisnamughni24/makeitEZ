# A book source names a group (small: a subject or a few authors). Readers never see groups; they only keep the data files small
# and set the order on the shelf. What readers see is the category the group belongs to.
# Category: id, room ("non" is the study, "sastra" the music room), Indonesian name, English name, groups in shelf order
KATEGORI=[
 ("psikologi","non","Psikologi","Psychology","diri pikir jiwa"),
 ("kerja","non","Kepemimpinan dan kerja","Leadership and work","kerja pimpin sdm modal"),
 ("bisnis","non","Bisnis","Business","manajemen strategi org bumn"),
 ("filsafat","non","Filsafat","Philosophy","zhuzi klasik bebas eksis nietzsche"),
 ("sejarah","non","Sejarah dan politik","History and politics","tarikh politik sejarah catatan"),
 ("agama","non","Agama","Religion","iman"),
 ("seni","non","Seni","Arts","karya esai"),
 ("rusia","sastra","Sastra Rusia","Russian literature","rusia"),
 ("jepang","sastra","Sastra Jepang","Japanese literature","meiji showa jepang perang haruki kini baru misteri"),
 ("tiongkok","sastra","Sastra Tiongkok","Chinese literature","syair cerita luxun minguo kisah wuxia"),
 ("barat","sastra","Sastra Barat","Western literature","barat"),
 ("indonesia","sastra","Sastra Indonesia","Indonesian literature","pramoedya tohari hamka awal lubis mangun leila eka laksmi okky ayu dee hirata fuadi ziggy tereliye yusi mahfud kumala"),
]
GRUP={g:k for k,_,_,_,gs in KATEGORI for g in gs.split()}
# The first 51 books, by group
OLD={}
for t,ids in dict(
 diri="insight surrounded-by-idiots range serendipity-mindset grit situated happiness hbr-leading-with-purpose what-do-you-really-stand-for flourish",
 pikir="emotions-of-normal-people personality-brokers influence",
 kerja="handbook-io-psychology human-side-of-enterprise motivation-and-personality achieving-society motivation-to-work work-and-motivation driven hbr-employee-engagement",
 pimpin="fearless-organization cultures-of-growth magic-words games-people-play hbr-collaborative-teams superteams scaling-people hbr-leadership ceo-excellence 48-laws-of-power give-and-take how-leaders-build-value",
 sdm="hr-from-the-outside-in war-for-talent delivering-results hrm-dessler hrm-torrington hrm-bratton-gold competence-at-work people-resourcing managing-performance-reward",
 manajemen="measure-what-matters", strategi="competitive-advantage hbr-strategy",
 org="designing-organizations what-you-do leading-change hbr-change-management man-who-broke-capitalism humanocracy").items():
    for i in ids.split(): OLD[i]=t
