const defaultProducts = [
  {id:1,name:"Lodos",category:"Klasik",price:"₺890",fabric:"%100 Pamuk",size:"100 × 180 cm",color:"Kum Beji",description:"İnce çizgileri ve doğal tonuyla dinginliğin yalın ifadesi. Hafif yapısı sayesinde plajdan banyoya her anınıza eşlik eder.",image:"https://images.unsplash.com/photo-1600369672770-985fd30004eb?auto=format&fit=crop&w=900&q=85"},
  {id:2,name:"Sahil",category:"Premium",price:"₺1.150",fabric:"Pamuk & Bambu",size:"100 × 190 cm",color:"Doğal Ekru",description:"Bambu liflerinin ipeksi yumuşaklığı, geleneksel peştemal dokusuyla bir arada. Zarif ve yüksek emiciliğe sahip.",image:"https://images.unsplash.com/photo-1632733711679-529326f6db12?auto=format&fit=crop&w=900&q=85"},
  {id:3,name:"Ada",category:"Klasik",price:"₺940",fabric:"%100 Organik Pamuk",size:"100 × 180 cm",color:"Toprak",description:"Toprağın sakin tonlarından ilham alan Ada, güçlü dokusu ve karakteristik püskülleriyle zamansız bir parça.",image:"https://images.unsplash.com/photo-1620916566398-39f1143ab7be?auto=format&fit=crop&w=900&q=85"},
  {id:4,name:"Miras",category:"Özel Dokuma",price:"₺1.390",fabric:"Keten & Pamuk",size:"110 × 200 cm",color:"Taş Gri",description:"Buldan'ın geleneksel tezgâhlarından ilham alan özel dokusu, ketenin sofistike karakteriyle buluşuyor.",image:"https://images.unsplash.com/photo-1604014237800-1c9102c219da?auto=format&fit=crop&w=900&q=85"},
  {id:5,name:"Rüzgâr",category:"Premium",price:"₺1.090",fabric:"Pamuk & Bambu",size:"100 × 180 cm",color:"Adaçayı",description:"Yumuşak adaçayı tonu ve hafif dokusuyla ferah bir his. Çabuk kurur, kolay taşınır ve her kullanımda yumuşar.",image:"https://images.unsplash.com/photo-1616627547584-bf28cee262db?auto=format&fit=crop&w=900&q=85"},
  {id:6,name:"Yakamoz",category:"Özel Dokuma",price:"₺1.290",fabric:"%100 Organik Pamuk",size:"100 × 190 cm",color:"Gece Mavisi",description:"Derin mavi tonları ve ince dokuma detaylarıyla koleksiyonun güçlü parçası. Akşam serinliğinde şal olarak da kullanılabilir.",image:"https://images.unsplash.com/photo-1618220179428-22790b461013?auto=format&fit=crop&w=900&q=85"}
];
function loadProducts(){
  const stored = localStorage.getItem("buldanProducts");
  if(!stored) return structuredClone(defaultProducts);
  if(/[ÃÅÄ]/.test(stored)) {
    localStorage.removeItem("buldanProducts");
    return structuredClone(defaultProducts);
  }
  try {
    return JSON.parse(stored);
  } catch {
    return structuredClone(defaultProducts);
  }
}
let products = loadProducts();
let activeFilter = "Tümü";
const $ = s => document.querySelector(s);
const grid = $("#productGrid");

function save(){
  try {
    localStorage.setItem("buldanProducts",JSON.stringify(products));
    render();
    renderEditor();
    return true;
  } catch {
    alert("Görsel kaydedilemedi. Fotoğraf çok büyük olabilir; daha küçük bir görsel deneyin veya 'Görsel bağlantısı' alanına internet adresi ekleyin.");
    return false;
  }
}
function imageToDataUrl(file){
  return new Promise((resolve,reject)=>{
    if(!file.type.startsWith("image/")) return reject(new Error("Lütfen JPG, PNG veya WebP formatında bir görsel seçin."));
    const reader=new FileReader();
    reader.onerror=()=>reject(new Error("Dosya okunamadı."));
    reader.onload=()=>{
      const img=new Image();
      img.onerror=()=>reject(new Error("Görsel yüklenemedi. Farklı bir fotoğraf deneyin."));
      img.onload=()=>{
        const max=1400;
        const scale=Math.min(1,max/Math.max(img.width,img.height));
        const canvas=document.createElement("canvas");
        canvas.width=Math.max(1,Math.round(img.width*scale));
        canvas.height=Math.max(1,Math.round(img.height*scale));
        canvas.getContext("2d").drawImage(img,0,0,canvas.width,canvas.height);
        resolve(canvas.toDataURL("image/jpeg",0.82));
      };
      img.src=reader.result;
    };
    reader.readAsDataURL(file);
  });
}
function renderFilters(){
  const categories=["Tümü",...new Set(products.map(p=>p.category))];
  $("#filters").innerHTML=categories.map(c=>`<button class="${c===activeFilter?"active":""}" data-filter="${c}">${c}</button>`).join("");
  document.querySelectorAll("[data-filter]").forEach(b=>b.onclick=()=>{activeFilter=b.dataset.filter;renderFilters();renderProducts()});
}
function renderProducts(){
  const shown=activeFilter==="Tümü"?products:products.filter(p=>p.category===activeFilter);
  grid.innerHTML=shown.map((p,i)=>`<article class="product-card" data-id="${p.id}">
    <div class="product-image"><img src="${p.image}" alt="${p.name} peştemal"><span class="product-index">${String(i+1).padStart(2,"0")}</span></div>
    <div class="product-info"><h3>${p.name}</h3><p>${p.fabric} · ${p.size}</p><strong>${p.price}</strong></div>
  </article>`).join("");
  document.querySelectorAll(".product-card").forEach(c=>c.onclick=()=>showProduct(Number(c.dataset.id)));
}
function render(){renderFilters();renderProducts()}
function showProduct(id){
  const p=products.find(x=>x.id===id); if(!p)return;
  $("#modalContent").innerHTML=`<div class="modal-inner"><img src="${p.image}" alt="${p.name}"><div class="modal-copy"><p class="eyebrow">${p.category}</p><h2>${p.name}</h2><p class="price">${p.price}</p><p>${p.description}</p><div class="details"><div><span>Kumaş</span><strong>${p.fabric}</strong></div><div><span>Ölçü</span><strong>${p.size}</strong></div><div><span>Renk</span><strong>${p.color}</strong></div><div><span>Bakım</span><strong>40° hassas yıkama</strong></div></div></div></div>`;
  $("#productModal").showModal();
}
$("#closeModal").onclick=()=>$("#productModal").close();
$("#productModal").onclick=e=>{if(e.target===$("#productModal"))$("#productModal").close()};

function renderEditor(){
  $("#editorProducts").innerHTML=products.map(p=>`<details class="editor-item"><summary>${p.name} · ${p.price}</summary>
    <div class="edit-fields">
      ${field(p,"name","Ürün adı")}${field(p,"price","Fiyat")}${field(p,"category","Kategori")}${field(p,"fabric","Kumaş")}
      ${field(p,"size","Ölçü")}${field(p,"color","Renk")}
      <label class="full">Açıklama<textarea data-id="${p.id}" data-key="description">${p.description}</textarea></label>
      <label class="full">Görsel bağlantısı<input data-id="${p.id}" data-key="image" value="${p.image}"></label>
      <label class="full">Bilgisayardan görsel yükle<input type="file" accept="image/*" data-upload="${p.id}"></label>
    </div><button class="delete-product" data-delete="${p.id}">Ürünü sil</button></details>`).join("");
  document.querySelectorAll("[data-key]").forEach(el=>el.onchange=()=>{const p=products.find(x=>x.id===Number(el.dataset.id));p[el.dataset.key]=el.value;save()});
  document.querySelectorAll("[data-upload]").forEach(el=>el.onchange=async()=>{const file=el.files[0];if(!file)return;try{const dataUrl=await imageToDataUrl(file);const p=products.find(x=>x.id===Number(el.dataset.upload));const oldImage=p.image;p.image=dataUrl;if(!save())p.image=oldImage}catch(err){alert(err.message)}finally{el.value=""}});
  document.querySelectorAll("[data-delete]").forEach(el=>el.onclick=()=>{if(confirm("Bu ürünü silmek istediğinize emin misiniz?")){products=products.filter(x=>x.id!==Number(el.dataset.delete));save()}});
}
function field(p,key,label){return `<label>${label}<input data-id="${p.id}" data-key="${key}" value="${p[key]}"></label>`}
function toggleEditor(open){$("#editor").classList.toggle("open",open);$("#overlay").classList.toggle("show",open);$("#editor").setAttribute("aria-hidden",!open)}
$("#openEditor").onclick=()=>toggleEditor(true);$("#closeEditor").onclick=()=>toggleEditor(false);$("#overlay").onclick=()=>toggleEditor(false);
$("#addProduct").onclick=()=>{products.push({id:Date.now(),name:"Yeni Ürün",category:"Klasik",price:"₺0",fabric:"%100 Pamuk",size:"100 × 180 cm",color:"Doğal",description:"Ürün açıklamasını buradan düzenleyebilirsiniz.",image:"https://images.unsplash.com/photo-1600369672770-985fd30004eb?auto=format&fit=crop&w=900&q=85"});save()};
$("#resetData").onclick=()=>{if(confirm("Tüm düzenlemeler silinip örnek ürünlere dönülsün mü?")){products=structuredClone(defaultProducts);activeFilter="Tümü";save()}};
$("#exportData").onclick=()=>{const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([JSON.stringify(products,null,2)],{type:"application/json"}));a.download="buldan-petamal-urunler.json";a.click();URL.revokeObjectURL(a.href)};
$("#importData").onchange=e=>{const r=new FileReader();r.onload=()=>{try{products=JSON.parse(r.result);save()}catch{alert("Geçerli bir katalog dosyası seçin.")}};r.readAsText(e.target.files[0])};
render();renderEditor();
