import Phaser from 'phaser';
import './style.css';

const SAVE_KEY = 'shinobi-chronicles-save-v1';
const freshSave = () => ({
  name:'Shinobi', gender:'Male', face:'Calm', hair:'Spiky', hairColor:'#202b42',
  outfit:'Teal', headband:'Blue', level:1, xp:0, gold:100, hp:100, chakra:50, wins:0, potions:1,
  created:false
});
const loadSave = () => {
  try { return {...freshSave(), ...JSON.parse(localStorage.getItem(SAVE_KEY) || '{}')}; }
  catch { return freshSave(); }
};
let player = loadSave();
const persist = () => localStorage.setItem(SAVE_KEY, JSON.stringify(player));

const choices = {
  gender:['Male','Female'],
  face:['Calm','Focused','Cheerful'],
  hair:['Spiky','Short','Long'],
  hairColor:[{label:'Hitam',value:'#202b42'},{label:'Putih',value:'#e8e8e8'},{label:'Merah',value:'#b94a48'},{label:'Biru',value:'#4269a8'},{label:'Pirang',value:'#d8ad55'}],
  outfit:[{label:'Teal',value:'#287f79'},{label:'Merah',value:'#9c4545'},{label:'Ungu',value:'#66518f'},{label:'Gelap',value:'#303b50'}],
  headband:[{label:'Biru',value:'#4269a8'},{label:'Merah',value:'#b94a48'},{label:'Hitam',value:'#263044'},{label:'Tanpa Ikat Kepala',value:'none'}]
};
const cycle = (key) => {
  const list=choices[key], current=player[key];
  const idx=list.findIndex(v => (typeof v==='object'?v.value:v)===current);
  const next=list[(idx+1)%list.length];
  player[key]=typeof next==='object'?next.value:next;
  persist();
};

function drawAvatar(scene,x,y,scale=1){
  const c=scene.add.container(x,y).setScale(scale);
  const skin=0xf0c7a5, hair=Phaser.Display.Color.HexStringToColor(player.hairColor).color;
  const outfit=Phaser.Display.Color.HexStringToColor(player.outfit).color;
  const band=player.headband==='none'?null:Phaser.Display.Color.HexStringToColor(player.headband).color;
  c.add(scene.add.ellipse(0,78,108,22,0x101827,0.35));
  c.add(scene.add.rectangle(0,48,66,62,outfit).setStrokeStyle(3,0x172033));
  c.add(scene.add.triangle(-17,28,0,0,26,0,0,50,skin));
  c.add(scene.add.triangle(17,28,0,0,-26,0,0,50,skin));
  c.add(scene.add.circle(0,-5,38,skin).setStrokeStyle(3,0x172033));
  // Hair silhouette and selectable style
  if(player.hair==='Spiky'){
    c.add(scene.add.triangle(-20,-31,-32,0,-5,0,-23,-42,hair));
    c.add(scene.add.triangle(0,-36,-16,0,17,0,2,-53,hair));
    c.add(scene.add.triangle(20,-29,5,0,34,0,27,-43,hair));
  } else if(player.hair==='Long'){
    c.add(scene.add.rectangle(-34,2,13,66,hair));
    c.add(scene.add.rectangle(34,2,13,66,hair));
    c.add(scene.add.ellipse(0,-34,68,25,hair));
  } else {
    c.add(scene.add.ellipse(0,-30,72,26,hair));
    c.add(scene.add.rectangle(0,-20,65,15,hair));
  }
  if(band!==null){
    c.add(scene.add.rectangle(0,-21,69,10,band).setStrokeStyle(2,0x172033));
    c.add(scene.add.circle(0,-21,6,0xc6d2df));
  }
  c.add(scene.add.ellipse(-14,-4,8,5,0x172033));
  c.add(scene.add.ellipse(14,-4,8,5,0x172033));
  c.add(scene.add.arc(0,8,9,0,Math.PI,false,0x8b4f4a).setStrokeStyle(2,0x8b4f4a));
  c.add(scene.add.rectangle(0,78,42,8,0x172033));
  if(player.gender==='Female'){
    c.add(scene.add.rectangle(-39,4,9,45,hair));
  }
  return c;
}
function addButton(scene,x,y,label,fn,w=180){
  const bg=scene.add.rectangle(x,y,w,38,0x354a68).setStrokeStyle(2,0x91a9c8).setInteractive({useHandCursor:true});
  const txt=scene.add.text(x,y,label,{fontSize:'14px',color:'#fff',fontStyle:'bold'}).setOrigin(.5);
  bg.on('pointerover',()=>bg.setFillStyle(0x526b8d));
  bg.on('pointerout',()=>bg.setFillStyle(0x354a68));
  bg.on('pointerdown',fn);
  return {bg,txt};
}

class CreatorScene extends Phaser.Scene {
  constructor(){super('Creator');}
  create(){
    this.cameras.main.setBackgroundColor('#172033');
    this.add.rectangle(480,270,920,500,0x24334b).setStrokeStyle(3,0x7186a6);
    this.add.text(480,34,'BUAT NINJA-MU',{fontSize:'29px',color:'#f4d58d',fontStyle:'bold'}).setOrigin(.5);
    this.add.text(480,65,'Sesuaikan penampilan karakter sebelum memulai petualangan',{fontSize:'14px',color:'#c4d1e3'}).setOrigin(.5);
    this.preview=this.add.container(250,270);
    this.refreshPreview();
    this.nameText=this.add.text(250,420,`Nama: ${player.name}`,{fontSize:'18px',color:'#fff'}).setOrigin(.5);
    addButton(this,250,462,'GANTI NAMA',()=>{
      const value=window.prompt('Masukkan nama ninja:',player.name);
      if(value && value.trim()){player.name=value.trim().slice(0,18);persist();this.nameText.setText(`Nama: ${player.name}`);}
    },180);
    const rows=[
      ['gender','Gender'],['face','Wajah'],['hair','Rambut'],['hairColor','Warna Rambut'],['outfit','Pakaian'],['headband','Ikat Kepala']
    ];
    rows.forEach(([key,label],i)=>{
      const y=132+i*54;
      this.add.text(490,y, label,{fontSize:'15px',color:'#c4d1e3'}).setOrigin(0,0.5);
      const value=this.add.text(665,y,this.valueLabel(key),{fontSize:'15px',color:'#f4d58d'}).setOrigin(.5);
      const b=addButton(this,820,y,'GANTI',()=>{
        cycle(key);value.setText(this.valueLabel(key));this.refreshPreview();
      },100);
    });
    addButton(this,690,475,'MULAI PETUALANGAN',()=>{
      player.created=true;player.hp=100;player.chakra=50;persist();this.scene.start('Battle');
    },250);
    this.add.text(480,515,'Pilihan tersimpan otomatis di perangkat ini.',{fontSize:'12px',color:'#9fb0c7'}).setOrigin(.5);
  }
  valueLabel(key){
    const v=player[key];
    if(key==='hairColor') return choices.hairColor.find(x=>x.value===v)?.label||'Hitam';
    if(key==='outfit') return choices.outfit.find(x=>x.value===v)?.label||'Teal';
    if(key==='headband') return choices.headband.find(x=>x.value===v)?.label||'Biru';
    return v;
  }
  refreshPreview(){
    if(this.preview) this.preview.destroy(true);
    this.preview=drawAvatar(this,250,270,1.45);
  }
}


class VillageScene extends Phaser.Scene {
  constructor(){ super('Village'); }
  create(){
    this.cameras.main.setBackgroundColor('#172033');
    this.add.rectangle(480,270,920,500,0x263d48).setStrokeStyle(3,0x7186a6);
    // Village paths and grassy plots
    this.add.rectangle(480,285,900,105,0xb89a6a);
    this.add.rectangle(480,285,900,8,0xd9c29a);
    this.add.rectangle(480,285,8,500,0xd9c29a);
    for(let i=0;i<18;i++){
      const x=35+(i%9)*110, y=115+Math.floor(i/9)*300;
      this.add.circle(x,y,13,0x3e7958);
      this.add.circle(x-7,y-6,8,0x5b9a68);
    }
    this.add.text(480,30,'DESA KONOHA EMBER',{fontSize:'28px',color:'#f4d58d',fontStyle:'bold'}).setOrigin(.5);
    this.add.text(480,62,`${player.name}  •  Lv.${player.level}  •  Gold ${player.gold}`,{fontSize:'14px',color:'#e5edf7'}).setOrigin(.5);
    this.building(165,170,'ACADEMY',0x496b91,()=>this.panel('NINJA ACADEMY','Latih kemampuanmu. Skill Tree dan latihan atribut akan dibuka pada tahap berikutnya.'));
    this.building(480,170,'SHOP',0x8b6944,()=>this.shop());
    this.building(795,170,'MISSION HQ',0x6a638f,()=>this.missions());
    this.building(165,390,'CLINIC',0x4d806e,()=>this.clinic());
    this.building(795,390,'TRAINING FIELD',0x9a6255,()=>this.panel('TRAINING FIELD','Tempat latihan dan uji kemampuan. Fitur latihan akan dikembangkan pada tahap selanjutnya.'));
    this.add.text(480,292,'JALAN DESA',{fontSize:'14px',color:'#493c2c',fontStyle:'bold'}).setOrigin(.5);
    addButton(this,480,465,'MASUK ARENA BATTLE',()=>this.scene.start('Battle'),240);
    addButton(this,165,465,'KARAKTER',()=>this.scene.start('Creator'),140);
    addButton(this,795,465,'STATUS',()=>this.panel('STATUS NINJA',`Nama: ${player.name}\nLevel: ${player.level}\nEXP: ${player.xp}/${player.level*100}\nGold: ${player.gold}\nKemenangan: ${player.wins}\nPotion: ${player.potions||0}`),140);
    this.add.text(480,515,'Pilih bangunan untuk berinteraksi',{fontSize:'12px',color:'#c4d1e3'}).setOrigin(.5);
  }
  building(x,y,label,color,fn){
    const g=this.add.container(x,y);
    g.add(this.add.rectangle(0,15,150,90,color).setStrokeStyle(3,0xe1c99d));
    g.add(this.add.triangle(0,-45,-86,30,0,-35,86,30,0x9b5547).setStrokeStyle(2,0x452f35));
    g.add(this.add.rectangle(0,29,28,42,0x503b36));
    g.add(this.add.text(0,80,label,{fontSize:'13px',color:'#fff',fontStyle:'bold',backgroundColor:'#172033',padding:{x:6,y:3}}).setOrigin(.5));
    const hit=this.add.rectangle(x,y+5,160,140,0xffffff,0.001).setInteractive({useHandCursor:true});
    hit.on('pointerover',()=>g.setScale(1.05));
    hit.on('pointerout',()=>g.setScale(1));
    hit.on('pointerdown',fn);
  }
  panel(title,body){
    const shade=this.add.rectangle(480,270,920,500,0x000000,.72).setInteractive();
    const box=this.add.rectangle(480,270,570,260,0x24334b).setStrokeStyle(3,0xf4d58d);
    const heading=this.add.text(480,190,title,{fontSize:'23px',color:'#f4d58d',fontStyle:'bold'}).setOrigin(.5);
    const content=this.add.text(480,270,body,{fontSize:'17px',color:'#fff',align:'center',wordWrap:{width:480},lineSpacing:9}).setOrigin(.5);
    const close=addButton(this,480,355,'KEMBALI KE DESA',()=>{shade.destroy();box.destroy();heading.destroy();content.destroy();close.bg.destroy();close.txt.destroy();},190);
  }
  shop(){
    const price=30;
    if((player.potions||0)>=5){this.panel('TOKO ITEM','Kamu sudah membawa jumlah potion maksimum (5).');return;}
    if(player.gold<price){this.panel('TOKO ITEM',`Potion pemulihan berharga ${price} Gold.\nGold kamu belum cukup.`);return;}
    player.gold-=price;player.potions=(player.potions||0)+1;persist();
    this.panel('PEMBELIAN BERHASIL',`Kamu membeli 1 Potion.\nSisa Gold: ${player.gold}\nPotion: ${player.potions}`);
  }
  missions(){
    this.panel('MISSION HQ','Misi tersedia:\n\n• Bandit di Hutan — Normal\nHadapi bandit untuk mendapatkan 35 EXP dan 25 Gold.\n\nPilih MASUK ARENA BATTLE untuk menjalankan misi.');
  }
  clinic(){
    player.hp=100;player.chakra=50;persist();
    this.panel('KLINIK DESA','Pemulihan selesai!\nHP dan Chakra kamu telah dipulihkan.');
  }
}

class BattleScene extends Phaser.Scene {
  constructor(){ super('Battle'); this.turn='player'; this.busy=false; }
  create(){
    this.cameras.main.setBackgroundColor('#172033');
    this.add.rectangle(480,270,900,480,0x24334b).setStrokeStyle(3,0x7186a6);
    this.add.text(480,42,'SHINOBI CHRONICLES',{fontSize:'30px',color:'#f4d58d',fontStyle:'bold'}).setOrigin(.5);
    this.add.text(480,76,`${player.name} • Level ${player.level}`,{fontSize:'14px',color:'#c4d1e3'}).setOrigin(.5);
    addButton(this,105,78,'KEMBALI DESA',()=>this.scene.start('Village'),130);
    this.add.text(250,125,player.name.toUpperCase(),{fontSize:'16px',color:'#9fe3c1'}).setOrigin(.5);
    this.add.text(710,125,'BANDIT HUTAN',{fontSize:'16px',color:'#ffb4a2'}).setOrigin(.5);
    this.hero=drawAvatar(this,250,235,0.85);
    this.enemy=this.add.container(710,235);
    this.enemy.add(this.add.circle(0,0,45,0x9c4b45).setStrokeStyle(4,0xffc0ad));
    this.enemy.add(this.add.circle(0,-10,20,0xd9a783));
    this.enemy.add(this.add.rectangle(0,10,42,14,0x382b35));
    this.heroLabel=this.add.text(250,310,'',{fontSize:'14px',color:'#fff'}).setOrigin(.5);
    this.enemyLabel=this.add.text(710,310,'',{fontSize:'14px',color:'#fff'}).setOrigin(.5);
    this.status=this.add.text(480,360,'Giliranmu. Pilih tindakan.',{fontSize:'16px',color:'#f4d58d'}).setOrigin(.5);
    addButton(this,145,425,'SERANG',()=>this.playerAction('attack'),125);
    addButton(this,365,425,'API KECIL · 12 CP',()=>this.playerAction('fire'),170);
    addButton(this,585,425,'PULIHKAN · 8 CP',()=>this.playerAction('heal'),170);
    addButton(this,805,425,`POTION (${player.potions||0})`,()=>this.playerAction('potion'),125);
    this.refresh();
  }
  newEnemy(){ return {hp:75,maxHp:75,attack:9+Math.floor(player.level*1.5)}; }
  initBattle(){ this.enemyData=this.newEnemy(); this.turn='player'; this.busy=false; this.refresh(); }
  refresh(){
    if(!this.enemyData) this.initBattle();
    this.heroLabel.setText(`HP ${player.hp}/100   Chakra ${player.chakra}/50`);
    this.enemyLabel.setText(`HP ${Math.max(0,this.enemyData.hp)}/${this.enemyData.maxHp}`);
  }
  playerAction(action){
    if(this.busy || this.turn!=='player' || this.enemyData.hp<=0) return;
    this.busy=true;
    if(action==='attack'){
      const dmg=12+Math.floor(Math.random()*7)+player.level;
      this.enemyData.hp-=dmg; this.status.setText(`Serangan biasa mengenai ${dmg} damage!`);
    } else if(action==='fire'){
      if(player.chakra<12){this.status.setText('Chakra tidak cukup!');this.busy=false;return;}
      player.chakra-=12; const dmg=25+Math.floor(Math.random()*9)+player.level*2;
      this.enemyData.hp-=dmg; this.status.setText(`Jutsu Api mengenai ${dmg} damage!`);
    } else if(action==='heal'){
      if(player.chakra<8){this.status.setText('Chakra tidak cukup!');this.busy=false;return;}
      player.chakra-=8; const amount=22; player.hp=Math.min(100,player.hp+amount);
      this.status.setText(`Teknik pemulihan memulihkan ${amount} HP.`);
    } else {
      if((player.potions||0)<1){this.status.setText('Potion tidak tersedia. Beli di Shop desa.');this.busy=false;return;}
      if(player.hp>=100){this.status.setText('HP masih penuh. Simpan potion untuk nanti.');this.busy=false;return;}
      player.potions--; player.hp=Math.min(100,player.hp+45);
      this.status.setText('Potion digunakan. HP pulih 45 poin.');
    }
    this.refresh();
    if(this.enemyData.hp<=0){ this.victory(); return; }
    this.turn='enemy'; this.time.delayedCall(850,()=>this.enemyTurn());
  }
  enemyTurn(){
    const dmg=this.enemyData.attack+Math.floor(Math.random()*5);
    player.hp=Math.max(0,player.hp-dmg);
    this.status.setText(`Bandit menyerang. Kamu menerima ${dmg} damage.`);
    if(player.hp<=0){ this.status.setText('Kamu kalah. Tekan MULAI ULANG untuk mencoba lagi.'); this.busy=false; persist(); this.refresh(); return; }
    this.turn='player'; this.busy=false; persist(); this.refresh();
  }
  victory(){
    player.wins++; player.xp+=35; player.gold+=25; player.chakra=Math.min(50,player.chakra+10);
    if(player.xp>=player.level*100){player.xp-=player.level*100;player.level++;player.hp=100;player.chakra=50;this.status.setText('MENANG! Naik level! HP dan Chakra pulih. +35 EXP, +25 Gold.');}
    else this.status.setText('MENANG! +35 EXP, +25 Gold. Chakra +10.');
    persist(); this.busy=false; this.refresh();
    this.time.delayedCall(1800,()=>{this.enemyData=this.newEnemy();this.turn='player';this.status.setText('Lawan baru datang! Giliranmu.');this.refresh();});
  }
  restart(){ player.hp=100;player.chakra=50;persist();this.enemyData=this.newEnemy();this.turn='player';this.busy=false;this.status.setText('Pertarungan baru dimulai.');this.refresh(); }
}

const initialScene = player.created ? 'Village' : 'Creator';
new Phaser.Game({
  type:Phaser.AUTO, parent:'game', width:960, height:540,
  backgroundColor:'#172033', scene:[CreatorScene,VillageScene,BattleScene],
  scale:{mode:Phaser.Scale.FIT,autoCenter:Phaser.Scale.CENTER_BOTH},
  render:{antialias:true}
});
