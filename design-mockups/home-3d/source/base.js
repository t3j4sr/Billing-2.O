const logo=(c,a,h)=>`<svg height="${h}" viewBox="28 28 382 130" style="display:block"><path d="M34 43H118a29 29 0 0 1 0 59H62a19 19 0 0 0-19 19V157M104 102L140 144H252a21 21 0 0 0 0-42H190a29 29 0 0 1 0-59H325V157" fill="none" stroke="${c}" stroke-width="26"/><path d="M362 30H406L392 56H346Z" fill="${a}"/></svg>`;
const ic=(n,s=22)=>`<i data-lucide="${n}" width="${s}" height="${s}"></i>`;
const P=[['Sanjeevani Clinic','18,420',62,3],['Lakshmi Nursing Home','12,650',41,2],['City Care Diagnostics','9,800',33,1],['Aarogya Hospital','4,310',12,1],['Nandi Dental Care','2,960',6,1]];
const S=[['ECG Gel 250ml','6 bottles'],['Barcode Label 50x25','4 rolls'],['Surgical Spirit 5Kg','2 cans']];
const stat=`<div class="stat"><b>9:41</b><span>${ic('signal',15)}${ic('wifi',15)}${ic('battery-full',18)}</span></div>`;
const show=(phone,desk)=>{document.querySelectorAll("body style").forEach(s=>document.head.append(s));document.body.innerHTML=`<div class="board"><div class="phone"><div class="scr">${stat}${phone}</div></div><div class="desk">${desk}</div></div><p class="cap">Sample names and amounts, not your real data</p>`;lucide.createIcons()};
