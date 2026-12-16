'use strict';

// Persisted portrait slots also occur in custom actors and historical snapshots.
const retiredPortraits = [
  'lu-yan','ji-he','xia-zhi','mo-yu','wen-li','chao-sheng','lan-dou','shuo-yu','cheng-ji','you-guo'
];
const retiredActorIds = new Set(retiredPortraits.map(slug=>'library-'+slug));

const selectedPortraitStart = 16;
const selectedCast = [
  ["blue-crew","青禾","QING HE","少年","蓝色卫衣","黑色短发，蓝色圆领卫衣叠穿白色内搭。"],
  ["frost-veil","霜帷","FROST VEIL","插画","红色针织","白色齐刘海长发，玫红镜片，红色高领针织衫配黑裤。"],
  ["lux-13","流光","LUX-13","时装","珠光西装","白色短发，面颈纹样，珠光西服配浅色运动鞋。"],
  ["orbit","环轨","ORBIT","工装","橙色镜框","橄榄绿连体工装与宽檐帽，橙色镜框和织带。"],
  ["navy-suit","柏恩","BOWEN","正装","灰髭","灰黑短发与络腮胡，藏蓝西装配白衬衫和深色领带。"],
  ["mint-bow","薄荷","MINT BOW","潮玩","飞行镜","玫红蝴蝶结搭金色护目镜，薄荷色短裤与高帮鞋。"],
  ["alloy","折翼","ALLOY","机甲","金属装甲","双角形金属头甲，琥珀色灯点，叠片装甲和腰包。"],
  ["grey-cap","灰帽","GREY CAP","黑白","复古制服","黑白造型，硬檐帽与灰色制服，皮带斜跨胸前。"],
  ["silver-frame","银镜","SILVER FRAME","都市","黑框眼镜","银灰短发与黑框方眼镜，黑色宽松上衣配浅蓝牛仔裤和棕靴。"],
  ["white-tee","白棠","BAI TANG","生活感","白色短袖","深色长发，小圈耳环，白色圆领上衣。"],
  ["chestnut","栗安","LI AN","生活感","栗色针织","侧分短发，发梢内扣，栗色针织上衣。"],
  ["sunlit","晴枝","QING ZHI","生活感","米色织物","齐肩深发，发梢外翻，米色无袖纹理上衣。"],
  ["reef","阿礁","REEF","生物","花背心","蓝绿色鳞片与扇形侧鳍，木珠贝壳项链，花背心配绿短裤和绳凉鞋。"],
  ["billy","比利","BILLY","木偶","黄铜领结","胡桃木雕面孔，琥珀色玻璃眼，栗色卷发，酒红丝绒外套配黄铜领结。"],
  ["buddy","巴迪","BUDDY","毛绒","独角","橙色绒毛，紫色独角，玫红领巾配钥匙吊坠。"],
  ["valak","瓦拉克","VALAK","戏服","黑白头纱","黑色头纱和白色包头帽，浅色面妆与深眼眶。"],
  ["hannibal","汉尼拔","HANNIBAL","写实","深灰衬衫","东亚面容，后梳的花白短发、深棕眼睛和眉梢小缺口，炭灰翻领衬衫配灰色内搭。"],
  ["art","阿特","ART","默剧","蓝色单眉","雀斑面孔和钴蓝色单眉，砖红贝雷帽、蓝白条纹衫、红色背带与象牙色手套。"]
];

const selectedActors = selectedCast.map(([slug,name,en,medium,detail,appearance],index)=>({
  id:'selected-'+slug, name, en, portrait:selectedPortraitStart+index,
  tagline:medium+' · '+detail, tags:[medium,detail], appearance, status:'待试戏',
  version:'0.1', drive:'', tension:'', style:'', avoid:'', voice:'',
  expression:50, pace:50, release:50, skills:[]
}));

function selectedAsset(actor,stage=false) {
  const entry=selectedCast[actor.portrait-selectedPortraitStart];
  return entry ? 'assets/selected/'+entry[0]+(stage?'-stage':'')+'.webp'+castingImageRevision(entry[0]) : '';
}

function castingImageRevision(slug){
  return slug==='art'||slug==='billy'?'?v=2':'';
}

function refreshCastingLook(actor){
  const previous={
    'selected-billy':['木偶','红色领结','黑发白面木偶，面颊红色螺旋，红领结配黑西装。'],
    'selected-art':['小丑','黑白戏服','黑白面妆，歪戴黑色小礼帽，褶裥领口和双色戏服。']
  }[actor.id];
  if(!previous || actor.image)return actor;
  const current=selectedActors.find(a=>a.id===actor.id && a.portrait===actor.portrait);
  if(!current)return actor;
  return {...actor,
    appearance:actor.appearance===previous[2]?current.appearance:actor.appearance,
    tags:actor.tags.length===2 && actor.tags.every((v,i)=>v===previous[i])?[...current.tags]:actor.tags,
    tagline:actor.tagline===previous.slice(0,2).join(' · ')?current.tagline:actor.tagline
  };
}

function libraryPortrait(actor) {
  const chosen=selectedAsset(actor);
  if(chosen)return chosen;
  const slug=retiredPortraits[actor.portrait-6];
  return slug ? 'assets/library/'+slug+'.webp' : '';
}
