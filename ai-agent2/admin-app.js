/* AI AGENT 운영 관리자 로컬 프로토타입
   - 외부 API 없이 localStorage에 저장되는 가상 운영 데이터
   - 회원/콘텐츠/결제 원천 정보는 키드키즈 기존 시스템 연동을 가정 */
'use strict';

const STORAGE_KEY='ai-agent-admin-prototype-v3';
const FEEDBACK_KEY='ai-agent-shared-feedback-v1';
const APP_VERSION=3;
const TODAY='2026-11-24';
const ADMIN='서비스 운영자';
const MONTH_TOPICS={1:'생활도구',2:'즐거웠던 우리 반',3:'우리 원과 친구',4:'봄과 동식물',5:'나와 가족',6:'우리 동네',7:'신나는 여름',8:'여름·건강과 안전',9:'가을',10:'가을 자연 놀이',11:'환경과 생활',12:'겨울'};
const FRONT_KEYWORDS={
  1:['새해','날씨','무지개','겨울놀이'],2:['복주머니','수료','한복','설날'],3:['친구','유치원','직업','나무'],4:['봄꽃','나비','개구리','곤충'],5:['가족','나의 몸','감정','숲'],6:['공공기관','시장놀이','물놀이','여름곤충'],7:['바다','수박','아이스크림','바다 생물'],8:['자동차','별자리','기차','교통기관'],9:['농장동물','공룡','전통놀이','추석'],10:['가을열매','낙엽','도토리','허수아비'],11:['김장','지구','우주과학','골목길'],12:['겨울놀이','크리스마스','눈사람','붕어빵']
};
const SEASON_SEED=[
  ['SK-001','러브버그','러브버그 유아 관찰','러브버그,여름곤충,생태','3~5세','2026-06-01','2026-06-30','종료','미사용'],
  ['SK-002','월드컵','월드컵 응원 놀이','축구,응원,세계 여러 나라','4~5세','2026-06-08','2026-07-20','종료','미사용'],
  ['SK-003','폭염','폭염과 여름 안전','더위,건강,물,그늘','3~5세','2026-07-01','2026-08-31','종료','미사용'],
  ['SK-004','첫눈','첫눈 겨울 자연 관찰','눈,얼음,겨울 날씨','3~5세','2026-11-15','2026-12-15','노출중','사용'],
  ['SK-005','크리스마스','크리스마스 놀이','겨울,선물,트리','3~5세','2026-12-01','2026-12-25','예약','사용'],
  ['SK-006','졸업 및 입학','졸업 입학 새 학기','수료,진급,학교,새 친구','4~5세','2027-02-01','2027-03-15','예약','사용']
];
const CONTENT_CATALOG=[
  {id:'CT-10031',name:'가을 캠핑 사진자료',type:'클립자료',age:'3~5세',thumb:'🏕️',active:true},
  {id:'CT-10042',name:'가을 자연물 관찰 카드',type:'활동지',age:'3~5세',thumb:'🍂',active:true},
  {id:'CT-10058',name:'관찰 기록지',type:'활동지',age:'3~5세',thumb:'📝',active:true},
  {id:'CT-10102',name:'캠핑 소품 도안',type:'컷도안',age:'3~5세',thumb:'✂️',active:true},
  {id:'CT-10111',name:'캠핑 역할놀이 배경',type:'활동계획안',age:'4~5세',thumb:'⛺',active:true},
  {id:'CT-10145',name:'태극기 이야기 카드',type:'클립자료',age:'4~5세',thumb:'🇰🇷',active:true},
  {id:'CT-10156',name:'우리나라 전통놀이 영상',type:'영상',age:'3~5세',thumb:'🎬',active:true},
  {id:'CT-10201',name:'겨울 동물 발자국 카드',type:'활동지',age:'3~5세',thumb:'🐾',active:true},
  {id:'CT-10218',name:'첫눈 동요',type:'동요',age:'3~5세',thumb:'🎵',active:true},
  {id:'CT-09991',name:'구버전 가을 열매 카드',type:'클립자료',age:'3~5세',thumb:'🌰',active:false}
];

function seedDB(){
  const monthly=[];let seq=1;
  Object.entries(FRONT_KEYWORDS).forEach(([month,words])=>words.forEach((word,idx)=>monthly.push({id:`MK-${String(seq++).padStart(3,'0')}`,month:Number(month),display:word,query:word,age:'유아(3~5세)',theme:MONTH_TOPICS[month],related:word+(Number(month)>=9?',계절 놀이':''),collectionIds:[],order:idx+1,enabled:true,updated:'2026-11-20',editor:'콘텐츠 운영팀'})));
  const season=SEASON_SEED.map(x=>({id:x[0],display:x[1],query:x[2],related:x[3],age:x[4],start:x[5],end:x[6],status:x[7],enabled:x[8]==='사용',collectionIds:[],updated:'2026-11-21',editor:'콘텐츠 운영팀'}));
  const flows=[
    {title:'캠핑 사진 속 가을 찾기',desc:'사진을 보며 계절의 특징을 관찰해요.',question:'어떤 모습에서 가을이라고 생각했나요?',point:'색과 자연물 요소를 먼저 발견하는지 살펴봐요.'},
    {title:'주변 자연물 찾아보기',desc:'낙엽과 열매, 나뭇가지를 직접 찾아요.',question:'서로 닮은 자연물을 찾아볼까요?',point:'자연물을 스스로 선택하고 특징을 표현하는지 살펴봐요.'},
    {title:'특징 비교하기',desc:'색, 모양, 크기와 촉감을 비교해요.',question:'어떤 점이 같고 어떤 점이 다른가요?',point:'여러 기준으로 공통점과 차이점을 발견하는지 살펴봐요.'},
    {title:'발견 기록하기',desc:'기록지에 그리고 친구에게 소개해요.',question:'가장 기억에 남는 자연물은 무엇인가요?',point:'관찰한 내용을 말과 그림으로 표현하는지 살펴봐요.'}
  ];
  const collections=[
    {id:'PKG-2401',thumb:'🏕️',name:'캠핑장에서 만난 가을을 찾아봐요',type:'운영자 제작',age:'유아(3~5세)',month:9,theme:'가을',keywords:['가을캠핑','낙엽','자연물'],areas:['자연탐구'],materials:['CT-10031','CT-10042','CT-10058'],intro:'가을 캠핑장 풍경을 관찰하고 자연물을 찾아 비교·기록하는 놀이예요.',flow:flows,today:'도토리는 열매지만 솔방울은 열매가 아니에요.',home:'오늘은 가을 자연물을 찾아 관찰하고 비교해 보았습니다.',main:false,status:'공개',views:8420,uses:1284,created:'2026-09-01',updated:'2026-11-22',owner:'김하늘',validity:'정상'},
    {id:'PKG-2402',thumb:'✂️',name:'캠핑을 꾸밀 소품을 만들어요',type:'AI 결과 기반',age:'유아(3~5세)',month:9,theme:'가을',keywords:['가을캠핑','미술','소품'],areas:['미술'],materials:['CT-10102','CT-10111'],intro:'캠핑 소품을 구상하고 만들며 표현하는 놀이예요.',flow:flows.map((x,i)=>({...x,title:['소품 살펴보기','소품 디자인하기','소품 만들기','캠핑장 꾸미기'][i]})),today:'재료의 성질에 따라 만들 수 있는 모양이 달라져요.',home:'오늘은 캠핑 소품을 직접 구상하고 만들어 보았습니다.',main:true,status:'공개',views:6210,uses:932,created:'2026-09-03',updated:'2026-11-20',owner:'박지수',validity:'정상'},
    {id:'PKG-2403',thumb:'🇰🇷',name:'태극기 속 이야기를 찾아봐요',type:'운영자 제작',age:'유아(4~5세)',month:8,theme:'여름·건강과 안전',keywords:['태극기 이야기','우리나라'],areas:['언어','미술'],materials:['CT-10145','CT-10156'],intro:'태극기의 색과 모양을 관찰하고 우리나라 상징을 알아보는 놀이예요.',flow:flows,today:'태극의 빨강과 파랑은 서로 어우러지는 의미를 담아요.',home:'오늘은 태극기의 모양과 색을 천천히 살펴보았습니다.',main:true,status:'공개',views:5130,uses:811,created:'2026-08-05',updated:'2026-11-18',owner:'정수민',validity:'정상'},
    {id:'PKG-2404',thumb:'❄️',name:'첫눈을 기다리는 겨울 탐구',type:'AI 결과 기반',age:'유아(3~5세)',month:11,theme:'환경과 생활',keywords:['첫눈','겨울','얼음'],areas:['자연탐구'],materials:['CT-10201','CT-10218'],intro:'첫눈과 겨울 날씨 변화를 관찰하는 놀이예요.',flow:flows,today:'눈 결정은 만들어지는 환경에 따라 모양이 달라져요.',home:'오늘은 첫눈과 겨울 날씨에 대해 이야기했습니다.',main:false,status:'검수대기',views:0,uses:0,created:'2026-11-20',updated:'2026-11-23',owner:'AI 결과 선별',validity:'정상'},
    {id:'PKG-2405',thumb:'🌰',name:'가을 열매를 분류해요',type:'운영자 제작',age:'유아(4~5세)',month:10,theme:'가을 자연 놀이',keywords:['가을열매','분류'],areas:['수·조작'],materials:['CT-09991','CT-10058'],intro:'가을 열매의 특징을 찾아 여러 기준으로 나누어 보는 놀이예요.',flow:flows,today:'열매는 씨앗을 보호하고 퍼뜨리는 역할을 해요.',home:'오늘은 가을 열매를 관찰하고 분류했습니다.',main:false,status:'공개',views:3890,uses:621,created:'2026-10-02',updated:'2026-11-17',owner:'최유진',validity:'연결자료 오류'},
    {id:'PKG-2406',thumb:'🎄',name:'크리스마스 빛과 색 놀이',type:'운영자 제작',age:'유아(3~5세)',month:12,theme:'겨울',keywords:['크리스마스','빛','색'],areas:['미술','과학'],materials:['CT-10058'],intro:'다양한 빛과 색을 탐색하고 겨울 장식을 표현하는 놀이예요.',flow:flows,today:'빛은 투명한 재료를 통과하며 색을 만들 수 있어요.',home:'오늘은 빛과 색을 활용해 겨울 장식을 표현했습니다.',main:false,status:'비공개',views:0,uses:0,created:'2026-11-15',updated:'2026-11-19',owner:'이서현',validity:'정상'},
    {id:'PKG-2390',thumb:'🌊',name:'여름 물놀이 안전 약속',type:'AI 결과 기반',age:'유아(3~5세)',month:7,theme:'신나는 여름',keywords:['물놀이','안전'],areas:['안전교육'],materials:['CT-10031'],intro:'물놀이 상황을 살펴보고 안전 약속을 정하는 놀이예요.',flow:flows,today:'물에서는 어른과 함께 정한 안전 약속이 필요해요.',home:'오늘은 물놀이 안전 약속을 함께 정했습니다.',main:false,status:'노출종료',views:7440,uses:1089,created:'2026-06-20',updated:'2026-09-01',owner:'AI 결과 선별',validity:'정상'}
  ];
  const members=[
    ['M10001','hana01','김하나','일반회원','미구매','',3,0,0,0,'','','2026-11-24','무료 미사용'],
    ['M10002','minseo22','박민서','일반회원','미구매','',3,1,0,0,'','','2026-11-23','무료 1회'],
    ['M10003','teacher77','이서윤','정회원','미구매','',3,2,0,0,'','','2026-11-24','무료 2회'],
    ['M10004','spring04','정다은','정회원','미구매','',3,3,0,0,'','','2026-11-22','무료 소진·미구매'],
    ['M10005','multi88','최유진','멀티회원','이용중','AI 이용권 기간형(샘플)',3,3,0,14,'2026-11-01','2026-12-01','2026-11-24','소진 후 구매'],
    ['M10006','simple09','한지우','일반회원','이용중','AI 이용권 횟수형(샘플)',3,0,0,8,'2026-11-10','','2026-11-23','바로 구매'],
    ['M10007','oldpass7','윤서아','정회원','만료','AI 이용권 기간형(샘플)',3,3,0,21,'2026-09-01','2026-10-01','2026-10-01','이용권 만료'],
    ['M10008','rebuy08','오하린','멀티회원','이용중','AI 이용권 기간형(샘플)',3,3,0,35,'2026-11-15','2026-12-15','2026-11-24','재구매'],
    ['M10009','restore9','송지안','일반회원','미구매','',3,2,1,0,'','','2026-11-23','오류 복구'],
    ['M10010','bonus10','남예린','정회원','미구매','',3,3,2,0,'','','2026-11-24','추가 지급']
  ].map((x,i)=>({no:x[0],id:x[1],name:x[2],kidsMembership:x[3],aiStatus:x[4],aiProduct:x[5],freeBase:x[6],freeUsed:x[7],freeExtra:x[8],paidUses:x[9],purchaseDate:x[10],expiryDate:x[11],lastUse:x[12],caseLabel:x[13],firstUse:i===0?'':`2026-${String(9+(i%3)).padStart(2,'0')}-${String(2+i).padStart(2,'0')}`,freeExhausted:x[7]>=x[6]+x[8]?'2026-11-'+String(10+i).padStart(2,'0'):'',created:'2025-03-01'}));
  const requests=[];let rid=1;
  members.forEach((m,mi)=>{
    const total=m.freeUsed+m.paidUses;
    const count=Math.min(total|| (mi===0?0:1),5);
    for(let j=0;j<count;j++) requests.push({id:`REQ-${String(rid++).padStart(5,'0')}`,memberNo:m.no,memberId:m.id,date:`2026-11-${String(24-((mi+j)%8)).padStart(2,'0')} ${String(9+(j%8)).padStart(2,'0')}:${String((j*13)%60).padStart(2,'0')}`,query:['가을캠핑','첫눈','태극기 이야기','크리스마스','낙엽 관찰'][j%5],age:j%2?'4세':'유아(3~5세)',month:[9,11,8,12,10][j%5],kidsMembership:m.kidsMembership,aiStatus:m.aiStatus,charge:j<m.freeUsed?'무료':'유료',step:'놀이 흐름 확인',process:['자료모음 구성','흐름 생성','결과 저장'][j%3],result:(m.no==='M10009'&&j===1)?'실패':'정상 완료',deduct:1,model:'샘플 모델 A',latency:1200+j*140,inputTokens:950+j*30,outputTokens:620+j*25,cost:0.031+j*.004});
  });
  requests.push({id:'REQ-00999',memberNo:'M10009',memberId:'restore9',date:'2026-11-23 14:22',query:'겨울 동물',age:'4세',month:11,kidsMembership:'일반회원',aiStatus:'미구매',charge:'무료',step:'놀이 방향 선택',process:'놀이 방향 생성',result:'실패',deduct:1,model:'샘플 모델 A',latency:840,inputTokens:610,outputTokens:0,cost:.012});
  const passes=[
    {order:'OD-AI-1001',memberNo:'M10005',memberId:'multi88',name:'최유진',kidsMembership:'멀티회원',product:'AI 이용권 기간형(샘플)',purchase:'2026-11-01',price:0,start:'2026-11-01',expiry:'2026-12-01',passStatus:'이용중',payStatus:'결제완료',refund:false,repeat:false},
    {order:'OD-AI-1002',memberNo:'M10006',memberId:'simple09',name:'한지우',kidsMembership:'일반회원',product:'AI 이용권 횟수형(샘플)',purchase:'2026-11-10',price:0,start:'2026-11-10',expiry:'',passStatus:'이용중',payStatus:'결제완료',refund:false,repeat:false},
    {order:'OD-AI-0990',memberNo:'M10007',memberId:'oldpass7',name:'윤서아',kidsMembership:'정회원',product:'AI 이용권 기간형(샘플)',purchase:'2026-09-01',price:0,start:'2026-09-01',expiry:'2026-10-01',passStatus:'만료',payStatus:'결제완료',refund:false,repeat:false},
    {order:'OD-AI-1003',memberNo:'M10008',memberId:'rebuy08',name:'오하린',kidsMembership:'멀티회원',product:'AI 이용권 기간형(샘플)',purchase:'2026-11-15',price:0,start:'2026-11-15',expiry:'2026-12-15',passStatus:'이용중',payStatus:'결제완료',refund:false,repeat:true},
    {order:'OD-AI-0971',memberNo:'M10008',memberId:'rebuy08',name:'오하린',kidsMembership:'멀티회원',product:'AI 이용권 기간형(샘플)',purchase:'2026-08-01',price:0,start:'2026-08-01',expiry:'2026-09-01',passStatus:'만료',payStatus:'결제완료',refund:false,repeat:false},
    {order:'OD-AI-0998',memberNo:'M10002',memberId:'minseo22',name:'박민서',kidsMembership:'일반회원',product:'AI 이용권(샘플)',purchase:'2026-10-22',price:0,start:'',expiry:'',passStatus:'취소',payStatus:'환불완료',refund:true,repeat:false}
  ];
  const ledger=[
    {id:'LG-001',memberNo:'M10009',date:'2026-11-23 14:22',type:'사용 차감',amount:-1,before:2,after:1,request:'REQ-00999',reason:'AI 추천 요청',admin:'시스템'},
    {id:'LG-002',memberNo:'M10009',date:'2026-11-23 14:30',type:'복구',amount:1,before:1,after:2,request:'REQ-00999',reason:'생성 실패 자동 복구',admin:'시스템'},
    {id:'LG-003',memberNo:'M10010',date:'2026-11-22 10:00',type:'추가 지급',amount:2,before:0,after:2,request:'',reason:'운영 테스트 참여 보상',admin:'서비스 운영자'}
  ];
  const errors=qualityExampleErrors();
  const exposure={
    month:'2026-11',
    keywords:[
      ...monthlyExposureRows(monthly,'2026-11','노출중'),
      {source:'season',id:'SK-004',order:1,start:'2026-11-15',end:'2026-12-15',status:'노출중'}
    ],
    collections:{mode:'고정 + 랜덤',total:4,fixedCount:2,randomCount:2,start:'2026-11-01',end:'2026-11-30',age:'전체',fixed:['PKG-2402','PKG-2403'],random:['PKG-2401','PKG-2404','PKG-2405'],enabled:true}
  };
  const audits=[{id:'AUD-001',date:'2026-11-24 09:10',admin:'서비스 운영자',target:'메인 추천 자료모음',type:'편성 변경',before:'고정 1개',after:'고정 2개',reason:'11월 운영 편성',detail:'PKG-2402, PKG-2403'}];
  return {version:APP_VERSION,monthly,season,collections,contentCatalog:CONTENT_CATALOG,members,requests,passes,ledger,errors,exposure,searchTests:[],audits,policy:{freeBase:3,target:'전체 회원',grantTime:'최초 AI 이용 시',cycle:'최초 1회',deductAt:'정책 확인 필요',retry:'정책 확인 필요',applyDate:'2026-12-01',applyTarget:'신규 지급 회원',actions:{condition:false,recommend:false,final:false,research:false,reopen:false,operatorCollection:false,systemError:false},preventDuplicate:true,autoRestore:true},events:{keywordViews:12840,keywordClicks:3248,collectionViews:9840,collectionClicks:2740,downloads:1184},savedAt:new Date().toISOString()};
}

function qualityExampleErrors(){
  return [
    {date:'2026-11-24 08:41',request:'REQ-01024',memberId:'teacher77',query:'첫눈 관찰',stage:'자료 검색',type:'결과 없음',charge:'무료',deducted:false,recovered:false,status:'확인중',detail:'직접 일치 자료 0건'},
    {date:'2026-11-23 14:22',request:'REQ-00999',memberId:'restore9',query:'겨울 동물',stage:'놀이 방향 생성',type:'응답 시간 초과',charge:'무료',deducted:true,recovered:true,status:'처리완료',detail:'자동 복구 완료'},
    {date:'2026-11-22 16:08',request:'REQ-00951',memberId:'multi88',query:'가을 열매',stage:'최종 놀이 흐름',type:'생성 실패',charge:'유료',deducted:false,recovered:false,status:'처리완료',detail:'재시도 성공'}
  ];
}

function qualityExampleSearchTests(data){
  const cases=[
    {suffix:'01',collectionId:'PKG-2401',date:'2026-11-24 10:35',keyword:'가을캠핑',age:'유아(3~5세)',month:9,direction:'자연물 탐구',natural:'3~5세 아이들과 캠핑 사진을 보고 가을 자연물을 관찰하고 싶어요.',terms:['캠핑','낙엽','자연물'],model:'추천 방식 A',time:1380,eval:'적합',opinion:'사진에서 본 자연물을 직접 찾고, 관찰 기록지에 남기는 흐름이 자연스러워요.'},
    {suffix:'02',collectionId:'PKG-2402',date:'2026-11-24 09:50',keyword:'캠핑 소품',age:'4세',month:9,direction:'미술 표현',natural:'캠핑장을 꾸밀 소품을 직접 만드는 놀이를 찾고 있어요.',terms:['소품 만들기','캠핑장 꾸미기'],model:'추천 방식 B',time:1460,eval:'애매',opinion:'소품 도안은 적절하지만 역할놀이 배경보다 완성 예시 사진이 더 도움이 될 것 같아요.'},
    {suffix:'03',collectionId:null,date:'2026-11-23 16:20',keyword:'첫눈 관찰',age:'5세',month:11,direction:'자연물 탐구',natural:'첫눈이 내린 뒤 눈의 모양을 관찰하고 기록하고 싶어요.',terms:['눈 결정','겨울 날씨'],model:'추천 방식 A',time:720,eval:'부적합',opinion:'눈 결정 관찰에 바로 사용할 수 있는 자료나 놀이 흐름이 제안되지 않았어요.'}
  ];
  return cases.map(example=>{
    const collection=data.collections.find(c=>c.id===example.collectionId);
    const materials=(collection?.materials||[]).map(id=>data.contentCatalog.find(material=>material.id===id)).filter(Boolean)
      .map((material,index)=>({...material,score:(.96-index*.09).toFixed(2),match:index<2?'직접 일치':'연계'}));
    const id='TEST-예시-'+example.suffix;
    const {date,keyword,age,month,direction,natural,terms,model,time,eval:rating,opinion}=example;
    const result={
      id,date,keyword,age,month,model,time,parsed:{연령:age,월:`${month}월`,키워드:keyword,'자연어 입력':natural,'놀이 방향':direction},
      extracted:[keyword,...terms.slice(0,1)],expanded:terms,materials,recommended:collection?[collection.id]:[],
      flow:(collection?.flow||[]).map(step=>step.title),eval:rating,opinion
    };
    return {id,date,keyword,age,month,model,resultCount:materials.length,eval:rating,opinion,result};
  });
}

function qualityExampleFeedbacks(data){
  const cases=[
    {suffix:'01',memberNo:'M10003',date:'2026-11-24 14:40',query:'가을캠핑',collectionId:'PKG-2401',direction:'자연물 탐구',sentiment:'positive',comment:'사진과 관찰 기록지를 같은 활동에 쓸 수 있어서 좋았어요.',reviewStatus:'미검토'},
    {suffix:'02',memberNo:'M10005',date:'2026-11-24 13:25',query:'캠핑 소품 만들기',collectionId:'PKG-2402',direction:'미술 표현',sentiment:'negative',reasons:['활용할 자료가 부족해요.','연령에 맞지 않는 활동이에요.'],comment:'소품 도안 외에 3세 아이들이 참고할 완성 사진이 있으면 좋겠어요.',reviewStatus:'품질 개선 필요',reviewMemo:'어린 연령에서 참고할 수 있는 완성 예시와 간단한 도안을 보강합니다.'},
    {suffix:'03',memberNo:'M10002',date:'2026-11-24 11:10',query:'낙엽 관찰',collectionId:'PKG-2401',direction:'자연물 탐구',sentiment:'negative',reasons:['자료가 열리지 않아요.'],comment:'관찰 기록지 미리보기를 눌러도 화면이 열리지 않았어요.',reviewStatus:'미검토'},
    {suffix:'04',memberNo:'M10008',date:'2026-11-23 16:45',query:'태극기 이야기',collectionId:'PKG-2403',direction:'이야기 나누기',sentiment:'positive',reviewStatus:'정상 결과',reviewMemo:'검색 주제와 추천 자료의 관련성을 확인했습니다.'},
    {suffix:'05',memberNo:'M10004',date:'2026-11-23 10:55',query:'가을 열매 분류',collectionId:'PKG-2405',direction:'수·조작',sentiment:'negative',reasons:['활용할 자료가 부족해요.'],comment:'열매를 종류별로 나누어 붙일 그림 자료가 더 필요했어요.',reviewStatus:'미검토'}
  ];
  return cases.map(example=>{
    const {suffix,memberNo,date,query,collectionId,direction,sentiment,reasons=[],comment='',reviewStatus,reviewMemo=''}=example;
    const member=data.members.find(m=>m.no===memberNo);
    const collection=data.collections.find(c=>c.id===collectionId);
    const age=collection?.age||'유아(3~5세)';
    const month=`${collection?.month||9}월`;
    return {
      feedbackId:'FB-예시-'+suffix,memberNo,memberId:member?.id||'예시 계정',requestId:'REQ-예시-FB-'+suffix,resultId:'AIRES-예시-'+suffix,
      query,conditions:{age,month,direction},resultSnapshot:{
        title:collection?.name||query,age,month,direction,
        flow:(collection?.flow||[]).map(step=>({title:step.title,desc:step.desc}))
      },
      model:'추천 방식 A',kidsMembership:member?.kidsMembership||'일반회원',aiPassStatus:member?.aiStatus||'미구매',
      chargeType:member?.aiStatus==='이용중'?'유료':'무료',deducted:true,sentiment,reasons,comment,
      createdAt:date,updatedAt:'',reviewStatus,reviewMemo,reviewedAt:reviewMemo?'2026-11-24 16:00':'',reviewedBy:reviewMemo?ADMIN:'',
      recovered:false,recoveryLedgerId:''
    };
  });
}

function fillQualityExamples(data){
  let changed=false;
  if(!data.searchTests?.length){data.searchTests=qualityExampleSearchTests(data);changed=true}
  if(!data.errors?.length){data.errors=qualityExampleErrors();changed=true}
  if(!Array.isArray(data.qualityExampleFeedbacks)){data.qualityExampleFeedbacks=qualityExampleFeedbacks(data);changed=true}
  return changed;
}

function loadDB(){
  let saved;
  try{saved=JSON.parse(localStorage.getItem(STORAGE_KEY))}catch(e){}
  const isExisting=saved?.version===APP_VERSION;
  const data=isExisting?saved:seedDB();
  if(fillQualityExamples(data)||!isExisting){
    localStorage.setItem(STORAGE_KEY,JSON.stringify(data));
  }
  return data;
}
const AGE_INFANT='영아(0~2세)',AGE_TODDLER='유아(3~5세)',AGE_OPTIONS=[AGE_INFANT,AGE_TODDLER];
/* 연령 표기는 교사용 화면과 같은 영아/유아 두 그룹만 쓴다. 4세·5세·4~5세처럼 세부로 저장된 값은 유아로 묶고, 원래 값은 ageDetail에 보관한다. */
function normAge(v){const t=String(v||'');if(!t)return AGE_TODDLER;if(t===AGE_INFANT||t===AGE_TODDLER)return t;return /0~2|^[012]세/.test(t)?AGE_INFANT:AGE_TODDLER}
function normAgeField(o){if(!o||typeof o!=='object'||!('age' in o))return;const n=normAge(o.age);if(o.age!==n){if(!o.ageDetail)o.ageDetail=o.age;o.age=n}}
function normAgeDeep(o){if(!o||typeof o!=='object')return;if(Array.isArray(o)){o.forEach(normAgeDeep);return}normAgeField(o);Object.keys(o).forEach(k=>{if(o[k]&&typeof o[k]==='object')normAgeDeep(o[k])})}
function normalizeAges(d){normAgeDeep(d.searchTests);normAgeDeep(d.qualityExampleFeedbacks);['monthly','season','collections','contentCatalog','requests','searchTests','members','qualityExampleFeedbacks'].forEach(k=>(d[k]||[]).forEach(o=>{normAgeField(o);normAgeField(o.result);normAgeField(o.conditions);normAgeField(o.resultSnapshot);if(o.result&&o.result.parsed&&o.result.parsed['연령'])o.result.parsed['연령']=normAge(o.result.parsed['연령'])}));const ex=d.exposure&&d.exposure.collections;if(ex&&ex.ageDetail==='전체'){ex.age='전체';delete ex.ageDetail}}
/* 이용 단계는 교사용에 보이는 3단계(조건 확인 → 놀이 방향 선택 → 놀이 흐름 확인)만 쓴다. 자료모음 구성 등은 내부 처리 단계(process), 완료는 결과 상태(result)로 분리한다. */
const USER_STEPS=['조건 확인','놀이 방향 선택','놀이 흐름 확인'];
function normalizeSteps(d){(d.requests||[]).forEach(r=>{const t=String(r.step||'');if(USER_STEPS.includes(t))return;if(/STEP 01|조건/.test(t))r.step='조건 확인';else if(/STEP 02|방향/.test(t)){r.step='놀이 방향 선택';if(!r.process)r.process='놀이 방향 생성'}else{if(!r.process)r.process=/자료모음/.test(t)?'자료모음 구성':'결과 저장';r.step='놀이 흐름 확인'}})}
function normalizeDisplayData(d){normalizeAges(d);normalizeSteps(d);d.members.forEach(m=>{if(m.aiProduct)m.aiProduct=m.aiProduct.replace(/\(샘플\)/g,'').trim()});d.passes.forEach(p=>{p.product=p.product.replace(/\(샘플\)/g,'').trim()});d.requests.forEach(r=>{if(r.model==='샘플 모델 A')r.model='추천 방식 A'});d.searchTests.forEach(t=>{if(t.model==='샘플 모델 A')t.model='추천 방식 A';if(t.result?.model==='샘플 모델 A')t.result.model='추천 방식 A'});return d}
let db=normalizeDisplayData(loadDB());
let ui={view:'dashboard',tab:'',month:11,page:1,pageSize:10,filters:{},selected:new Set(),memberTab:'usage',statsTab:'usage',statsRange:'30일',editorCollection:null};
const main=document.getElementById('main');

function now(){return new Date().toLocaleString('sv-SE',{hour12:false}).replace('T',' ').slice(0,16)}
function clone(v){return JSON.parse(JSON.stringify(v))}
function persist(){db.savedAt=new Date().toISOString();localStorage.setItem(STORAGE_KEY,JSON.stringify(db))}
function loadFeedbackStore(){try{const x=JSON.parse(localStorage.getItem(FEEDBACK_KEY));if(x&&x.version===1&&Array.isArray(x.feedbacks))return x}catch(e){}return {version:1,feedbacks:[]}}
function persistFeedbackStore(store){store.updatedAt=new Date().toISOString();localStorage.setItem(FEEDBACK_KEY,JSON.stringify(store))}
function normFeedback(f){const c=clone(f);normAgeField(c.conditions);normAgeField(c.resultSnapshot);return c}
function feedbacks(){return [...loadFeedbackStore().feedbacks,...db.qualityExampleFeedbacks].map(normFeedback)}
function audit(target,type,before,after,reason='운영 처리'){db.audits.unshift({id:'AUD-'+String(Date.now()).slice(-8),date:now(),admin:ADMIN,target,type,before:typeof before==='string'?before:JSON.stringify(before),after:typeof after==='string'?after:JSON.stringify(after),reason,detail:''});persist()}
function esc(v=''){return String(v).replace(/[&<>'"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;',"'":'&#39;','"':'&quot;'}[c]))}
function number(v){return Number(v||0).toLocaleString('ko-KR')}
function pct(a,b){return b?((a/b)*100).toFixed(1)+'%':'집계 불가'}
function statusClass(s){if(['공개','노출중','사용','이용중','정상 완료','처리완료','결제완료','정상','정상 결과','긍정','복구완료'].includes(s))return'green';if(['예약','검수대기','확인중','부분 사용','미검토','품질 개선 필요'].includes(s))return'orange';if(['비공개','실패','오류','오류 확인','연결자료 오류','취소','미사용','부정'].includes(s))return'red';return'blue'}
function tag(s){return `<span class="tag ${statusClass(s)}">${esc(s)}</span>`}
function phaseTwoLabel(label){return `<span class="v2-text">${esc(label)} (2차)</span>`}
function uid(prefix,list){let n=1;while(list.some(x=>x.id===`${prefix}-${String(n).padStart(3,'0')}`))n++;return `${prefix}-${String(n).padStart(3,'0')}`}
function getCollection(id){return db.collections.find(x=>x.id===id)}
function getKeyword(source,id){return (source==='season'?db.season:db.monthly).find(x=>x.id===id)}
function freeTotal(m){return m.freeBase+m.freeExtra}
function freeRemain(m){return Math.max(0,freeTotal(m)-m.freeUsed)}
function freeStatus(m){return m.freeUsed===0?'미사용':freeRemain(m)===0?'소진':'사용중'}
function navigate(view,extra={}){ui.view=view;ui.page=1;ui.selected.clear();Object.assign(ui,extra);render();window.scrollTo({top:0,behavior:'smooth'})}
function toast(msg,error=false){const el=document.getElementById('toast');document.getElementById('toastText').textContent=msg;el.style.background=error?'#a63d47':'#17394c';el.classList.add('show');clearTimeout(window._toastTimer);window._toastTimer=setTimeout(()=>el.classList.remove('show'),2500)}
function openModal(title,desc,body,foot='',wide=false){document.getElementById('modalTitle').textContent=title;document.getElementById('modalDesc').textContent=desc||'';document.getElementById('modalBody').innerHTML=body;document.getElementById('modalFoot').innerHTML=foot;document.getElementById('modal').classList.toggle('wide',!!wide);const w=document.getElementById('modalWrap');w.classList.add('open');w.setAttribute('aria-hidden','false')}
function closeModal(){const w=document.getElementById('modalWrap');w.classList.remove('open');w.setAttribute('aria-hidden','true')}
function openDrawer(title,desc,body){document.getElementById('drawerTitle').textContent=title;document.getElementById('drawerDesc').textContent=desc||'';document.getElementById('drawerBody').innerHTML=body;const w=document.getElementById('drawerWrap');w.classList.add('open');w.setAttribute('aria-hidden','false')}
function closeDrawer(){const w=document.getElementById('drawerWrap');w.classList.remove('open');w.setAttribute('aria-hidden','true')}
function pageHead(group,title,desc,actions=''){return `<div class="crumb"><span>AI AGENT 운영</span><span>›</span><b>${group}</b><span>›</span><span>${title}</span></div><div class="page-head"><div><h1>${title}</h1><p>${desc}</p></div><div class="actions">${actions}</div></div>`}
function tabs(items,active,scope='page'){
  return `<div class="tabs">${items.map(([id,label,phaseTwo])=>
    `<button class="tab ${active===id?'active':''}" type="button" data-tab="${id}" data-tab-scope="${scope}">${phaseTwo?phaseTwoLabel(label):label}</button>`
  ).join('')}</div>`;
}
function filterGroup(label,html){return `<div class="filter-group"><label>${label}</label>${html}</div>`}
function paginate(items){const size=ui.pageSize,total=items.length,pages=Math.max(1,Math.ceil(total/size));if(ui.page>pages)ui.page=pages;return {rows:items.slice((ui.page-1)*size,ui.page*size),total,pages}}
function pager(p){return `<div class="pager"><span class="pager-info">총 ${number(p.total)}건 · 페이지당 <select class="select" data-page-size><option ${ui.pageSize===10?'selected':''}>10</option><option ${ui.pageSize===20?'selected':''}>20</option><option ${ui.pageSize===50?'selected':''}>50</option></select>건</span><div class="page-buttons">${Array.from({length:p.pages},(_,i)=>`<button class="page-btn ${ui.page===i+1?'active':''}" data-page="${i+1}">${i+1}</button>`).join('')}</div></div>`}
function empty(title,desc){return `<div class="empty"><b>${title}</b>${desc}</div>`}
function downloadCSV(filename,rows){if(!rows.length){toast('내보낼 내용이 없습니다.',true);return}const cols=Object.keys(rows[0]);const csv='\uFEFF'+[cols.join(','),...rows.map(r=>cols.map(c=>'"'+String(r[c]??'').replace(/"/g,'""')+'"').join(','))].join('\n');const blob=new Blob([csv],{type:'text/csv;charset=utf-8'});const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=filename;a.click();URL.revokeObjectURL(a.href);toast('목록 파일을 내려받았습니다.')}

const NAV=[
  {label:'운영 현황',items:[['dashboard','▦','운영 대시보드']]},
  {label:'콘텐츠 운영',items:[['keywords','⌕','키워드 관리'],['collections','▤','자료모음 관리'],['exposure','▣','메인 노출 관리']]},
  {label:'회원 및 이용권 운영',items:[['members','♙','회원 AI 이용 관리'],['passes','◈','AI 이용권 관리']]},
  {label:'검색 및 성과 분석',items:[['search','✦','AI 검색 관리'],['stats','▥','서비스 이용 통계']]},
  {label:'운영',items:[['settings','⚙','운영 설정·이력']]}
];
function renderNav(){document.getElementById('sideNav').innerHTML=NAV.map(g=>`<div class="nav-group"><div class="nav-label">${g.label}</div>${g.items.map(x=>{let badge='';if(x[0]==='search'){const pending=db.errors.filter(e=>e.status==='확인중').length+feedbacks().filter(f=>f.reviewStatus==='미검토').length;if(pending)badge='<span class="nav-badge warn">'+pending+'</span>'}if(x[0]==='collections'&&db.collections.some(c=>c.validity!=='정상'))badge='<span class="nav-badge warn">!</span>';return `<button class="nav-btn ${ui.view===x[0]?'active':''}" data-view="${x[0]}" title="${x[2]}"><span class="nav-ico">${x[1]}</span><span>${x[2]}</span>${badge}</button>`}).join('')}</div>`).join('')}

function metric(label,value,sub,icon,route='',tint='var(--blue-s)'){return `<article class="metric ${route?'clickable':''}" style="--tint:${tint}" ${route?`data-metric-route="${route}"`:''}><div class="metric-label"><span>${label}</span><span class="metric-icon">${icon}</span></div><strong>${value}</strong><small>${sub}</small></article>`}
function dashboardStats(){
  const usedMembers=new Set(db.requests.map(r=>r.memberNo));
  const exhausted=db.members.filter(m=>freeStatus(m)==='소진');
  const noPurchase=exhausted.filter(m=>m.aiStatus==='미구매');
  const buyers=new Set(db.passes.filter(p=>p.payStatus==='결제완료').map(p=>p.memberNo));
  const active=db.members.filter(m=>m.aiStatus==='이용중');
  const failed=db.requests.filter(r=>r.result==='실패').length+db.errors.filter(e=>e.status==='확인중').length;
  return {visitors:142,usedToday:new Set(db.requests.filter(r=>r.date.startsWith(TODAY)).map(r=>r.memberNo)).size,todayRequests:db.requests.filter(r=>r.date.startsWith(TODAY)).length,usedMembers:usedMembers.size,exhausted:exhausted.length,noPurchase:noPurchase.length,buyers:buyers.size,active:active.length,conversion:pct(buyers.size,usedMembers.size),failed};
}
function renderDashboard(){
  const s=dashboardStats();
  const daily=['11.18','11.19','11.20','11.21','11.22','11.23','11.24'].map((d,i)=>({d,free:[18,24,21,29,26,31,db.requests.filter(r=>r.date.startsWith('2026-'+d)).filter(r=>r.charge==='무료').length][i],paid:[6,9,8,12,11,14,db.requests.filter(r=>r.date.startsWith('2026-'+d)).filter(r=>r.charge==='유료').length][i]}));
  const keywordCounts={};db.requests.forEach(r=>keywordCounts[r.query]=(keywordCounts[r.query]||0)+1);const top=Object.entries(keywordCounts).sort((a,b)=>b[1]-a[1]).slice(0,10);
  const mainCols=db.exposure.collections.fixed.map(getCollection).filter(Boolean);
  const mainKeywords=keywordExposureRows('monthly');
  const membershipRows=['일반회원','정회원','멀티회원'].map(name=>({name,uses:db.requests.filter(r=>r.kidsMembership===name).length,buyers:new Set(db.passes.filter(p=>p.kidsMembership===name&&p.payStatus==='결제완료').map(p=>p.memberNo)).size}));
  const topCollections=[...db.collections].sort((a,b)=>b.uses-a.uses).slice(0,10);
  return `${pageHead('운영 현황','운영 대시보드','오늘의 서비스 이용 현황과 주요 운영 지표를 확인합니다.',`<button class="btn" data-export="dashboard">지표 내려받기</button><button class="btn primary" data-view="stats">상세 통계</button>`)}
  <div class="notice"><span>ⓘ</span><div><b>운영 안내</b> 현재 회원·결제·자료 정보는 운영 확인을 위한 예시값으로 표시됩니다.</div></div>
  <section class="grid metric-grid">
    ${metric('오늘 방문 회원',number(s.visitors),'오늘 방문한 회원','♙','members:today')}
    ${metric('오늘 AI 이용 회원',number(s.usedToday),'중복 회원 제외','✦','members:usedToday')}
    ${metric('오늘 AI 이용 건수',number(s.todayRequests),'무료·유료 요청 합계','▤','stats:usage')}
    ${metric('누적 AI 이용 회원',number(s.usedMembers),'전체 조회 기간','♙','members:allUsed')}
    ${metric('검색·생성 실패',number(s.failed),'확인중 오류 포함','!','search:errors','var(--red-s)')}
    ${metric('무료 3회 소진 회원',number(s.exhausted),'기본·추가 지급 기준 계산','3','members:exhausted','var(--orange-s)')}
    ${metric('소진 후 미구매',number(s.noPurchase),'전환 관리 대상','×','members:noPurchase','var(--red-s)')}
    ${metric('AI 이용권 구매 회원',number(s.buyers),'결제완료 회원 중복 제거','◈','passes:buyers','var(--green-s)')}
    ${metric('현재 이용권 이용중',number(s.active),'기간형·횟수형 합계','●','members:active','var(--green-s)')}
    ${metric('구매 전환율',s.conversion,'구매 회원 ÷ AI 이용 회원','%','stats:conversion','var(--purple-s)')}
  </section>
  <section class="grid layout-2">
    <article class="card"><div class="card-head"><div><h2>일별 AI 이용 추이</h2><p>무료 이용과 유료 이용 요청을 구분합니다.</p></div><div class="legend"><span><i></i>무료</span><span><i class="alt"></i>유료</span></div></div><div class="card-body"><div class="chart">${daily.map(x=>`<div class="chart-col"><b>${x.free+x.paid}</b><div class="chart-bar-wrap"><div class="chart-bar" style="height:${Math.max(4,x.free*3)}px"></div><div class="chart-bar alt" style="height:${Math.max(4,x.paid*3)}px"></div></div><span>${x.d}</span></div>`).join('')}</div></div></article>
    <article class="card"><div class="card-head"><div><h2>인기 검색 키워드 TOP 10</h2><p>AI 이용 요청의 최초 입력값 기준</p></div><button class="text-btn" data-view="stats" data-next-tab="keywords">상세 통계</button></div><div class="card-body rank-list">${top.length?top.map((x,i)=>`<div class="rank-row"><span class="rank-no">${i+1}</span><b>${esc(x[0])}</b><span>${number(x[1])}건</span></div>`).join(''):empty('검색 데이터 없음','AI 이용 요청이 누적되면 표시됩니다.')}</div></article>
  </section>
  <section class="grid layout-equal" style="margin-top:14px">
    <article class="card"><div class="card-head"><div><h2>이번 달 일반 키워드 편성</h2><p>${db.exposure.month} · ${mainKeywords.filter(({keyword})=>keyword.enabled).length}개 편성</p></div><button class="text-btn" data-view="exposure" data-next-tab="keywords">편성 관리</button></div><div class="card-body"><div class="chips">${mainKeywords.map(({entry,keyword})=>`<span class="chip">${esc(keyword.display)} ${tag(keyword.enabled?entry.status:'미사용')}</span>`).join('')}</div></div></article>
    <article class="card"><div class="card-head"><div><h2>${phaseTwoLabel('메인 추천 자료모음')}</h2><p>${db.exposure.collections.mode} · 전체 ${db.exposure.collections.total}개</p></div><button class="text-btn" data-view="exposure" data-next-tab="collections">${phaseTwoLabel('편성 관리')}</button></div><div class="card-body rank-list">${mainCols.map((c,i)=>`<div class="rank-row"><span class="rank-no">${i+1}</span><b>${c.thumb} ${esc(c.name)}</b><span>고정 · 활용 ${number(c.uses)}</span></div>`).join('')||empty('고정 노출 없음','메인 노출 관리에서 편성해 주세요.')}</div></article>
  </section>
  <section class="grid layout-2" style="margin-top:14px">
    <article class="card"><div class="card-head"><div><h2>키드키즈 멤버십별 AI 이용·구매</h2><p>이용 당시 및 구매 당시 멤버십 기준</p></div><button class="text-btn" data-view="stats" data-next-tab="membership">상세 통계</button></div><div class="card-body rank-list">${membershipRows.map((x,i)=>`<div class="rank-row"><span class="rank-no">${i+1}</span><b>${x.name}</b><span>AI 이용 ${x.uses}건 · 구매 ${x.buyers}명</span></div>`).join('')}</div></article>
    <article class="card"><div class="card-head"><div><h2>추천 자료모음 이용 TOP 10</h2><p>자료모음 활용 수 기준</p></div><button class="text-btn" data-view="stats" data-next-tab="collections">상세 통계</button></div><div class="card-body rank-list">${topCollections.map((c,i)=>`<div class="rank-row"><span class="rank-no">${i+1}</span><b>${c.thumb} ${esc(c.name)}</b><span>${number(c.uses)}회</span></div>`).join('')}</div></article>
  </section>`;
}

function keywordFilters(list,type){const q=(ui.filters.keywordQ||'').toLowerCase(),enabled=ui.filters.keywordEnabled||'전체';return list.filter(x=>(!q||`${x.display} ${x.query} ${x.id}`.toLowerCase().includes(q))&&(enabled==='전체'||(enabled==='사용')===!!x.enabled)&&(type==='season'||x.month===ui.month))}
function renderKeywords(){
  ui.tab=ui.tab||'monthly';const monthly=ui.tab==='monthly';const source=monthly?db.monthly:db.season;const list=keywordFilters(source,monthly?'monthly':'season');const p=paginate(list);
  return `${pageHead('콘텐츠 운영','키워드 관리','1차 교사용 화면에 제공할 월별 일반 키워드를 관리합니다.',`<button class="btn" data-export="keywords">목록 내려받기</button><button class="btn primary" data-keyword-edit="new">키워드 등록</button>`)}
  ${tabs([['monthly','월별 일반 키워드'],['season','시즌·이슈 키워드',true]],ui.tab)}
  <article class="card">${monthly?`<div class="month-tabs">${Array.from({length:12},(_,i)=>`<button class="month-btn ${ui.month===i+1?'active':''}" data-month="${i+1}">${i+1}월</button>`).join('')}</div>`:''}
    <div class="filter">${filterGroup('키워드 검색',`<input class="input search" data-filter="keywordQ" value="${esc(ui.filters.keywordQ||'')}" placeholder="노출명, 검색어, 관리번호">`)}${filterGroup('사용 여부',`<select class="select" data-filter="keywordEnabled"><option>전체</option><option ${ui.filters.keywordEnabled==='사용'?'selected':''}>사용</option><option ${ui.filters.keywordEnabled==='미사용'?'selected':''}>미사용</option></select>`)}<button class="btn small" data-search-apply>검색</button><button class="btn small" data-reset-filter>초기화</button><span class="filter-spacer"></span><span class="filter-summary">${monthly?`${ui.month}월 · ${MONTH_TOPICS[ui.month]} · `:''}${list.length}개</span></div>
    <div class="table-tools"><span class="selected-count">선택 <b>${ui.selected.size}</b>개</span><button class="btn small v2-control" data-bulk-keyword="enable" ${ui.selected.size?'':'disabled'}>일괄 사용 (2차)</button><button class="btn small v2-control" data-bulk-keyword="disable" ${ui.selected.size?'':'disabled'}>일괄 미사용 (2차)</button><button class="btn small v2-control" data-bulk-keyword="duplicate" ${ui.selected.size===1?'':'disabled'}>키워드 복제 (2차)</button></div>
    <div class="table-wrap"><table class="table"><thead><tr><th><input type="checkbox" data-check-all></th><th>관리번호</th>${monthly?'<th>월</th>':'<th>노출 기간</th>'}<th>노출 키워드 / 실제 검색값</th><th>연령·생활주제</th><th>연관 키워드</th><th>자료모음</th><th>순서</th><th>상태</th><th>최근 수정</th><th>관리</th></tr></thead><tbody>${p.rows.length?p.rows.map((x,idx)=>`<tr><td><input type="checkbox" data-select-id="${x.id}" ${ui.selected.has(x.id)?'checked':''}></td><td>${x.id}</td><td>${monthly?`${x.month}월`:`${x.start}<br>~ ${x.end}`}</td><td class="cell-title"><b>${esc(x.display)}</b><span>${esc(x.query)}</span></td><td>${x.age}<br><span class="tag">${monthly?x.theme:'기간형'}</span></td><td>${esc(x.related||'-')}</td><td>${x.collectionIds.length}개 <button class="text-btn" data-search-test="${esc(x.query)}">결과 확인</button></td><td><div class="row-actions"><button class="icon-btn" data-order="up" data-source="${monthly?'monthly':'season'}" data-id="${x.id}" aria-label="위로">↑</button><button class="icon-btn" data-order="down" data-source="${monthly?'monthly':'season'}" data-id="${x.id}" aria-label="아래로">↓</button></div></td><td>${tag(x.enabled?'사용':'미사용')} ${!monthly?tag(x.status):''}</td><td>${x.updated}<br>${x.editor}</td><td><div class="row-actions"><button class="btn small" data-keyword-edit="${x.id}">수정</button><button class="text-btn" data-keyword-delete="${x.id}">삭제</button></div></td></tr>`).join(''):`<tr><td colspan="11">${empty('검색 결과가 없습니다.','검색 조건을 변경하거나 새 키워드를 등록해 주세요.')}</td></tr>`}</tbody></table></div>${pager(p)}
  </article>`;
}

function keywordForm(id){const type=ui.tab==='season'?'season':'monthly';const src=type==='season'?db.season:db.monthly;const item=src.find(x=>x.id===id)||{id:'',month:ui.month,display:'',query:'',age:'유아(3~5세)',theme:MONTH_TOPICS[ui.month],related:'',collectionIds:[],order:src.length+1,enabled:true,start:TODAY,end:TODAY,status:'예약'};return `<form id="keywordForm" data-keyword-type="${type}" data-id="${item.id}"><div class="form-grid">${type==='monthly'?`<div class="field"><label>적용 월 <em>*</em></label><select name="month">${Array.from({length:12},(_,i)=>`<option value="${i+1}" ${item.month===i+1?'selected':''}>${i+1}월 · ${MONTH_TOPICS[i+1]}</option>`).join('')}</select></div>`:`<div class="field"><label>노출 시작일 <em>*</em></label><input type="date" name="start" value="${item.start}"></div><div class="field"><label>노출 종료일 <em>*</em></label><input type="date" name="end" value="${item.end}"></div>`}<div class="field"><label>대상 연령</label><select name="age">${AGE_OPTIONS.map(x=>`<option ${normAge(item.age)===x?'selected':''}>${x}</option>`).join('')}</select></div><div class="field full"><label>화면에 보이는 키워드 <em>*</em></label><input name="display" value="${esc(item.display)}" placeholder="예: 첫눈"></div><div class="field full"><label>추천에 사용할 검색어 <em>*</em></label><input name="query" value="${esc(item.query)}" placeholder="예: 첫눈 겨울 자연 관찰"></div><div class="field full v2-field"><label>연관 검색어 세부 설정 (2차)</label><input name="related" value="${esc(item.related)}" placeholder="쉼표로 구분"><span class="help">2차 표시 기능도 현재 화면에서 확인하고 입력할 수 있습니다.</span></div>${type==='monthly'?`<div class="field"><label>생활주제</label><input name="theme" value="${esc(item.theme)}"></div><div class="field"><label>노출 순서</label><input type="number" min="1" name="order" value="${item.order}"></div>`:''}<div class="field"><label>사용 여부</label><select name="enabled"><option value="true" ${item.enabled?'selected':''}>사용</option><option value="false" ${!item.enabled?'selected':''}>미사용</option></select></div><div class="field"><label>직접 연결할 자료모음</label><select name="collection"><option value="">연결 안 함</option>${db.collections.map(c=>`<option value="${c.id}" ${item.collectionIds.includes(c.id)?'selected':''}>${c.id} · ${esc(c.name)}</option>`).join('')}</select></div></div></form>`}
function openKeywordEditor(id){openModal(id==='new'?'키워드 등록':'키워드 수정',ui.tab==='season'?'기간형 시즌·이슈 키워드':'매년 반복 사용하는 월별 기본 키워드',keywordForm(id),`<button class="btn" data-search-test-form>검색 결과 테스트</button><button class="btn" data-close-modal>취소</button><button class="btn primary" data-save-keyword>저장</button>`)}

function collectionFiltered(){const q=(ui.filters.collectionQ||'').toLowerCase(),type=ui.filters.collectionType||'전체',status=ui.filters.collectionStatus||'전체',mainF=ui.filters.collectionMain||'전체',month=ui.filters.collectionMonth||'전체',age=ui.filters.collectionAge||'전체';return db.collections.filter(c=>(!q||`${c.name} ${c.id} ${c.keywords.join(' ')}`.toLowerCase().includes(q))&&(type==='전체'||c.type===type)&&(status==='전체'||c.status===status)&&(mainF==='전체'||(mainF==='메인 노출')===c.main)&&(month==='전체'||c.month===Number(month))&&(age==='전체'||c.age===age))}
function renderCollections(){const list=collectionFiltered(),p=paginate(list);return `${pageHead('콘텐츠 운영','자료모음 관리','운영자가 선별한 자료모음을 등록·수정하고 기존 자료를 연결해 공개합니다.',`<button class="btn" data-export="collections">목록 내려받기</button><button class="btn primary" data-collection-edit="new">자료모음 등록</button>`)}
  ${db.collections.some(c=>c.validity!=='정상')?`<div class="notice v2-block"><span>!</span><div><b>연결 자료 자동 점검 (2차)</b> 공개 자료모음 ${db.collections.filter(c=>c.validity!=='정상').length}건의 연결 상태 예시입니다.</div></div>`:''}
  <article class="card"><div class="filter">${filterGroup('자료모음 검색',`<input class="input search" data-filter="collectionQ" value="${esc(ui.filters.collectionQ||'')}" placeholder="자료모음명 또는 ID">`)}${filterGroup('월',`<select class="select" data-filter="collectionMonth"><option>전체</option>${Array.from({length:12},(_,i)=>`<option value="${i+1}" ${Number(ui.filters.collectionMonth)===i+1?'selected':''}>${i+1}월</option>`).join('')}</select>`)}${filterGroup('연령',`<select class="select" data-filter="collectionAge"><option>전체</option>${AGE_OPTIONS.map(x=>`<option ${ui.filters.collectionAge===x?'selected':''}>${x}</option>`).join('')}</select>`)}${filterGroup('제작 유형',`<select class="select" data-filter="collectionType"><option>전체</option><option ${ui.filters.collectionType==='운영자 제작'?'selected':''}>운영자 제작</option><option ${ui.filters.collectionType==='AI 결과 기반'?'selected':''}>AI 결과 기반</option></select>`)}${filterGroup('공개 상태',`<select class="select" data-filter="collectionStatus"><option>전체</option>${['공개','검수대기','비공개','노출종료'].map(x=>`<option ${ui.filters.collectionStatus===x?'selected':''}>${x}</option>`).join('')}</select>`)}${filterGroup('메인 노출',`<select class="select" data-filter="collectionMain"><option>전체</option><option ${ui.filters.collectionMain==='메인 노출'?'selected':''}>메인 노출</option><option ${ui.filters.collectionMain==='미노출'?'selected':''}>미노출</option></select>`)}<button class="btn small" data-search-apply>검색</button><button class="btn small" data-reset-filter>초기화</button><span class="filter-spacer"></span><span class="filter-summary">${list.length}개</span></div>
  <div class="table-wrap"><table class="table"><thead><tr><th>관리번호</th><th>대표</th><th>자료모음명</th><th>제작 유형</th><th>연령·월·주제</th><th>영역/자료</th><th>메인</th><th>상태</th><th>성과</th><th>등록·수정</th><th>관리</th></tr></thead><tbody>${p.rows.length?p.rows.map(c=>`<tr><td>${c.id}</td><td><span class="thumb">${c.thumb}</span></td><td class="cell-title"><b>${esc(c.name)}</b><span>${esc(c.keywords.join(' · '))}</span>${c.validity!=='정상'?`<span class="v2-text">연결 상태 확인 (2차)</span>`:''}</td><td>${tag(c.type)}</td><td>${c.age}<br>${c.month}월 · ${c.theme}</td><td>${c.areas.length}영역 / ${c.materials.length}종</td><td>${tag(c.main?'노출중':'미노출')}</td><td>${tag(c.status)}</td><td>조회 ${number(c.views)}<br>활용 ${number(c.uses)}</td><td>${c.created}<br>${c.updated} · ${c.owner}</td><td><div class="row-actions"><button class="btn small" data-collection-preview="${c.id}">미리보기</button><button class="btn small" data-collection-edit="${c.id}">수정</button><button class="text-btn" data-collection-status="${c.id}" data-next-status="${c.status==='공개'?'비공개':'공개'}">${c.status==='공개'?'비공개':'공개'}</button><button class="text-btn v2-control" data-collection-clone="${c.id}">자료모음 복제 (2차)</button><button class="text-btn danger-text" data-collection-delete="${c.id}">삭제</button></div></td></tr>`).join(''):`<tr><td colspan="11">${empty('자료모음이 없습니다.','검색 조건을 변경하거나 새 자료모음을 등록해 주세요.')}</td></tr>`}</tbody></table></div>${pager(p)}</article>`}

function previewCollection(c,adminMark=''){return `<div class="preview-frame"><div class="preview-head"><span>AI AGENT 추천 자료모음 미리보기</span><b>${c.thumb} ${esc(c.name)}</b><span>${esc(c.intro)}</span></div><div class="preview-keywords">${c.keywords.map(k=>`<span class="preview-keyword">${esc(k)}</span>`).join('')}</div><div class="preview-grid">${c.flow.slice(0,4).map((f,i)=>`<div class="preview-card">${adminMark?`<span class="preview-mark">${adminMark}</span>`:''}<b>${i+1}. ${esc(f.title)}</b><p>${esc(f.desc)}</p></div>`).join('')}</div></div>`}
function collectionEditor(id){const c=id==='__current'?ui.editorCollection:id==='new'?{id:'',thumb:'🗂️',name:'',type:'운영자 제작',age:'유아(3~5세)',month:11,theme:MONTH_TOPICS[11],keywords:[],areas:['자연탐구'],materials:[],intro:'',flow:[{title:'활동 1',desc:'활동 설명',question:'',point:''}],today:'',home:'',extension:'',family:'',status:'임시저장',main:false}:clone(getCollection(id));c.extension=c.extension||'';c.family=c.family||'';ui.editorCollection=c;return `<div class="editor-layout"><div class="section-stack"><div class="subcard"><h3>기본 정보</h3><div class="form-grid"><div class="field full"><label>자료모음명 <em>*</em></label><input id="ceName" value="${esc(c.name)}"></div><div class="field full"><label>소개 문구 <em>*</em></label><textarea id="ceIntro">${esc(c.intro)}</textarea></div><div class="field"><label>제작 유형</label><select id="ceType"><option ${c.type==='운영자 제작'?'selected':''}>운영자 제작</option><option ${c.type==='AI 결과 기반'?'selected':''}>AI 결과 기반</option></select></div><div class="field"><label>대상 연령</label><select id="ceAge">${AGE_OPTIONS.map(x=>`<option ${normAge(c.age)===x?'selected':''}>${x}</option>`).join('')}</select></div><div class="field"><label>적용 월</label><select id="ceMonth">${Array.from({length:12},(_,i)=>`<option value="${i+1}" ${c.month===i+1?'selected':''}>${i+1}월</option>`).join('')}</select></div><div class="field"><label>생활주제</label><input id="ceTheme" value="${esc(c.theme)}"></div><div class="field full"><label>관련 키워드</label><input id="ceKeywords" value="${esc(c.keywords.join(','))}" placeholder="쉼표로 구분"></div><div class="field full"><label>놀이 영역</label><input id="ceAreas" value="${esc(c.areas.join(','))}" placeholder="쉼표로 구분"></div></div></div>
  <div class="subcard"><div class="subcard-title"><div><h3 style="margin:0">놀이 구성</h3><p class="help">단계별 활동·교사 발문·관찰 포인트를 실제 교사용 화면 기준으로 편집합니다.</p></div><button class="btn small" data-add-flow>단계 추가</button></div><div class="section-stack" id="ceFlowList">${c.flow.map((f,i)=>`<div class="subcard" data-flow-row="${i}"><div class="subcard-title"><b><span class="flow-num">${i+1}</span> 수업 단계 ${i+1}</b><button class="text-btn" data-remove-flow="${i}">삭제</button></div><div class="form-grid"><div class="field"><label>활동명</label><input data-flow-field="title" value="${esc(f.title)}"></div><div class="field"><label>활동 설명</label><input data-flow-field="desc" value="${esc(f.desc)}"></div><div class="field full"><label>교사 발문</label><textarea data-flow-field="question">${esc(f.question||'')}</textarea></div><div class="field full"><label>관찰 포인트</label><textarea data-flow-field="point">${esc(f.point||'')}</textarea></div></div></div>`).join('')}</div><div class="form-grid" style="margin-top:10px"><div class="field full"><label>오늘의 발견 · 지식 TIP</label><textarea id="ceToday">${esc(c.today)}</textarea></div><div class="field full"><label>수업 후 알림장 예문</label><textarea id="ceHome">${esc(c.home)}</textarea></div><div class="field full"><label>확장 놀이 제안</label><textarea id="ceExtension" placeholder="현재 놀이에서 자연스럽게 이어지는 확장 활동">${esc(c.extension)}</textarea></div><div class="field full"><label>가정 연계 지원</label><textarea id="ceFamily" placeholder="가정에서 이어갈 수 있는 관찰·대화 제안">${esc(c.family)}</textarea></div></div></div>
  <div class="subcard"><div class="subcard-title"><div><h3 style="margin:0">기존 자료 연결</h3><p class="help">키드키즈에 등록된 자료를 찾아 연결하고 화살표로 노출 순서를 정합니다.</p></div><button class="btn small" data-open-content-search>자료 찾기</button></div><div class="linked-list" id="ceMaterials">${c.materials.length?c.materials.map((id,i)=>{const m=db.contentCatalog.find(x=>x.id===id);return m?`<div class="linked-item"><span>${m.thumb}</span><div><b>${m.name}</b><span>자료번호 ${m.id} · ${m.type} · ${m.age} ${m.active?'':'· 비공개'}</span></div><div class="row-actions"><button class="icon-btn" data-material-order="up" data-material-id="${id}" ${i===0?'disabled':''}>↑</button><button class="icon-btn" data-material-order="down" data-material-id="${id}" ${i===c.materials.length-1?'disabled':''}>↓</button><button class="text-btn" data-material-preview="${id}">미리보기</button><button class="text-btn" data-unlink-content="${id}">해제</button></div></div>`:''}).join(''):empty('연결 자료 없음','키드키즈에 등록된 자료를 찾아 연결해 주세요.')}</div></div></div>
  <aside class="section-stack"><div class="subcard"><h3>공개 관리</h3><div class="field"><label>상태</label><select id="ceStatus"><option value="${c.status}">${c.status==='검수대기'?'검수대기 (2차)':c.status}</option>${['임시저장','검수대기','공개','비공개'].filter(x=>x!==c.status).map(x=>`<option class="${x==='검수대기'?'v2-text':''}" value="${x}">${x==='검수대기'?'검수대기 (2차)':x}</option>`).join('')}</select><span class="help">2차 표시 기능도 현재 화면에서 내용을 확인하고 선택할 수 있습니다.</span></div></div><div class="subcard">${previewCollection(c)}</div><div class="notice warn"><span>ⓘ</span><div><b>자료 연결 안내</b> 새 파일을 올리지 않고 키드키즈에 등록된 기존 자료를 연결합니다.</div></div></aside></div>`}
function openCollectionEditor(id){openDrawer(id==='new'?'자료모음 등록':getCollection(id).name,id==='new'?'새 추천 자료모음을 구성합니다.':`${id} · 실제 교사용 결과 구성 기준`,collectionEditor(id)+`<div class="actions" style="margin-top:16px"><button class="btn" data-save-collection="draft">저장</button><button class="btn" data-collection-live-preview>미리보기</button><button class="btn v2-control" data-save-collection="review">다단계 검수·승인 요청 (2차)</button></div>`)}
function syncCollectionEditor(){const c=ui.editorCollection;if(!c||!document.getElementById('ceName'))return;c.name=document.getElementById('ceName').value;c.intro=document.getElementById('ceIntro').value;c.type=document.getElementById('ceType').value;c.age=document.getElementById('ceAge').value;c.month=Number(document.getElementById('ceMonth').value);c.theme=document.getElementById('ceTheme').value;c.keywords=document.getElementById('ceKeywords').value.split(',').map(x=>x.trim()).filter(Boolean);c.areas=document.getElementById('ceAreas').value.split(',').map(x=>x.trim()).filter(Boolean);c.flow=[...document.querySelectorAll('[data-flow-row]')].map(row=>({title:row.querySelector('[data-flow-field="title"]')?.value.trim()||'활동',desc:row.querySelector('[data-flow-field="desc"]')?.value.trim()||'',question:row.querySelector('[data-flow-field="question"]')?.value.trim()||'',point:row.querySelector('[data-flow-field="point"]')?.value.trim()||''}));c.today=document.getElementById('ceToday').value;c.home=document.getElementById('ceHome').value;c.extension=document.getElementById('ceExtension')?.value||'';c.family=document.getElementById('ceFamily')?.value||'';c.status=document.getElementById('ceStatus').value}
function refreshCollectionEditor(){const c=ui.editorCollection;openDrawer(c.id?c.name:'자료모음 등록',c.id?`${c.id} · 실제 교사용 결과 구성 기준`:'새 추천 자료모음을 구성합니다.',collectionEditor('__current')+`<div class="actions" style="margin-top:16px"><button class="btn" data-save-collection="draft">저장</button><button class="btn" data-collection-live-preview>미리보기</button><button class="btn v2-control" data-save-collection="review">다단계 검수·승인 요청 (2차)</button></div>`)}

function keywordMonthRange(month){
  const [year,monthNumber]=month.split('-').map(Number);
  const lastDay=new Date(year,monthNumber,0).getDate();
  return {start:`${month}-01`,end:`${month}-${lastDay}`};
}

function monthlyExposureRows(keywords,month,status){
  const monthNumber=Number(month.split('-')[1]);
  return keywords.filter(keyword=>keyword.enabled&&keyword.month===monthNumber)
    .sort((a,b)=>a.order-b.order)
    .map((keyword,index)=>({source:'monthly',id:keyword.id,order:index+1,...keywordMonthRange(month),status}));
}

function keywordExposureRows(source){
  return db.exposure.keywords.filter(entry=>entry.source===source)
    .sort((a,b)=>a.order-b.order)
    .map(entry=>({entry,keyword:getKeyword(entry.source,entry.id)}))
    .filter(({keyword})=>keyword);
}

function renderExposure(){
  ui.tab=ui.tab||'keywords';
  const season=ui.tab==='season';
  const collections=ui.tab==='collections';
  return `${pageHead('콘텐츠 운영','메인 노출 관리','1차 교사용 메인은 월별 일반 키워드로 편성합니다.',`<button class="btn" data-main-preview>${ui.tab==='keywords'?'1차 교사용 메인 미리보기':phaseTwoLabel('교사용 메인 미리보기')}</button><button class="btn primary" data-save-exposure>편성 저장</button>`)}
    ${tabs([['keywords','월별 일반 키워드 편성'],['season','시즌·이슈 키워드 편성',true],['collections','추천 자료모음 편성',true]],ui.tab)}
    ${collections?renderCollectionExposure():renderKeywordExposure(season?'season':'monthly')}`;
}

function renderKeywordExposure(source){
  const season=source==='season';
  const plan=db.exposure;
  const rows=keywordExposureRows(source);
  const month=Number(plan.month.split('-')[1]);
  const candidates=(season?db.season:db.monthly)
    .filter(keyword=>keyword.enabled&&(season||keyword.month===month)&&!rows.some(row=>row.keyword.id===keyword.id))
    .sort((a,b)=>(a.order||0)-(b.order||0));
  const monthControls=season?'':`${filterGroup('적용 연월',`<input class="input" type="month" id="exMonth" value="${plan.month}">`)}
    <button class="btn small" data-load-month-keywords>월별 키워드 불러오기</button>`;
  return `<div class="grid layout-2">
    <article class="card">
      <div class="filter">${monthControls}<span class="filter-spacer"></span><span class="filter-summary">편성 ${rows.length}개</span></div>
      <div class="card-body">
        <div class="flow-list">${rows.map(({entry,keyword},index)=>`<div class="flow-item">
          <span class="flow-num">${index+1}</span>
          <div><b>${esc(keyword.display)}</b><span>${entry.start} ~ ${entry.end} · ${keyword.enabled?entry.status:'미사용'}</span></div>
          <div class="row-actions">
            <button class="icon-btn" data-ex-order="up" data-id="${entry.id}" data-source="${source}" aria-label="위로">↑</button>
            <button class="icon-btn" data-ex-order="down" data-id="${entry.id}" data-source="${source}" aria-label="아래로">↓</button>
            <button class="text-btn" data-ex-remove="${entry.id}" data-source="${source}">제외</button>
          </div>
        </div>`).join('')||empty('편성된 키워드 없음','후보 목록에서 키워드를 추가해 주세요.')}</div>
      </div>
    </article>
    <aside class="card">
      <div class="card-head"><div><h2>노출 후보 키워드</h2><p>${season?'사용 상태인 시즌·이슈 키워드':`${month}월에 등록된 사용 상태의 일반 키워드`}</p></div></div>
      <div class="card-body"><div class="flow-list">${candidates.map(keyword=>`<div class="flow-item">
        <span class="flow-num">+</span>
        <div><b>${esc(keyword.display)}</b><span>${season?`${keyword.start} ~ ${keyword.end}`:`${keyword.month}월 · ${esc(keyword.theme)}`}</span></div>
        <button class="btn small" data-ex-add="${keyword.id}" data-source="${source}">추가</button>
      </div>`).join('')||empty('추가 후보 없음','추가할 수 있는 키워드가 없습니다.')}</div></div>
    </aside>
  </div>`;
}
function renderCollectionExposure(){const x=db.exposure.collections;const fixed=x.fixed.map(getCollection).filter(Boolean),candidates=db.collections.filter(c=>c.status==='공개'&&!x.fixed.includes(c.id));const shortage=x.randomCount>x.random.length;return `<div class="grid layout-2"><article class="card"><div class="card-head"><div><h2>노출 정책</h2><p>고정과 랜덤 후보를 조합해 세션 단위로 편성합니다.</p></div></div><div class="card-body"><div class="form-grid"><div class="field"><label>노출 방식</label><select id="exMode"><option>${x.mode}</option><option>고정 노출</option><option>랜덤 노출</option><option>최신 등록순</option></select></div><div class="field v2-field"><label>연령별 맞춤 노출 (2차)</label><select id="exAge">${['전체',...AGE_OPTIONS].map(o=>`<option ${(x.age==='전체'?'전체':normAge(x.age))===o?'selected':''}>${o}</option>`).join('')}</select></div><div class="field"><label>노출 시작일</label><input type="date" id="exStart" value="${x.start}"></div><div class="field"><label>노출 종료일</label><input type="date" id="exEnd" value="${x.end}"></div><div class="field"><label>전체 노출 개수</label><input type="number" id="exTotal" min="1" value="${x.total}"></div><div class="field"><label>고정 / 랜덤 개수</label><div style="display:flex;gap:6px"><input type="number" id="exFixedCount" min="0" value="${x.fixedCount}"><input type="number" id="exRandomCount" min="0" value="${x.randomCount}"></div></div></div>${shortage?`<div class="notice warn" style="margin-top:12px"><span>!</span><div><b>랜덤 후보 부족</b> 필요한 ${x.randomCount}개보다 후보가 적습니다. 중복으로 채우지 않습니다.</div></div>`:''}<div class="subcard" style="margin-top:12px"><div class="subcard-title"><h3 style="margin:0">고정 노출 ${fixed.length}개</h3><button class="btn small" data-add-fixed>자료모음 선택</button></div><div class="flow-list">${fixed.map((c,i)=>`<div class="flow-item"><span class="flow-num">${i+1}</span><div><b>${c.thumb} ${esc(c.name)}</b><span>${c.age} · ${c.month}월</span></div><button class="text-btn" data-remove-fixed="${c.id}">제외</button></div>`).join('')||empty('고정 자료모음 없음','선택 버튼으로 추가해 주세요.')}</div></div><div class="subcard" style="margin-top:12px"><h3>랜덤 후보 ${x.random.length}개</h3><div class="chips">${x.random.map(id=>{const c=getCollection(id);return c?`<span class="chip">${c.thumb} ${esc(c.name)} <button data-remove-random="${id}">×</button></span>`:''}).join('')}</div></div></div></article><aside class="card"><div class="card-head"><div><h2>랜덤 노출 후보</h2><p>공개 상태·기간 조건을 만족한 자료모음</p></div><button class="btn small" data-random-test>랜덤 테스트</button></div><div class="card-body"><div class="flow-list">${candidates.map(c=>`<div class="flow-item"><span class="flow-num">${c.thumb}</span><div><b>${esc(c.name)}</b><span>${c.age} · ${c.month}월 · 활용 ${number(c.uses)}</span></div><button class="btn small" data-add-random="${c.id}" ${x.random.includes(c.id)?'disabled':''}>${x.random.includes(c.id)?'포함':'후보 추가'}</button></div>`).join('')||empty('후보 없음','공개 자료모음을 먼저 등록해 주세요.')}</div></div></aside></div>`}

function memberFiltered(){const q=(ui.filters.memberQ||'').toLowerCase(),kids=ui.filters.memberKids||'전체',ai=ui.filters.memberAI||'전체',free=ui.filters.memberFree||'전체',firstFrom=ui.filters.memberFirstFrom||'',lastTo=ui.filters.memberLastTo||'',purchaseFrom=ui.filters.memberPurchaseFrom||'';return db.members.filter(m=>(!q||`${m.no} ${m.id} ${m.name}`.toLowerCase().includes(q))&&(kids==='전체'||m.kidsMembership===kids)&&(ai==='전체'||m.aiStatus===ai)&&(free==='전체'||freeStatus(m)===free)&&(!firstFrom||(m.firstUse&&m.firstUse>=firstFrom))&&(!lastTo||(m.lastUse&&m.lastUse<=lastTo))&&(!purchaseFrom||(m.purchaseDate&&m.purchaseDate>=purchaseFrom)))}
function renderMembers(){const list=memberFiltered(),p=paginate(list);return `${pageHead('회원 및 이용권 운영','회원 AI 이용 관리','회원별 AI 이용 현황과 무료 이용·AI 이용권 상태를 확인합니다.',`<button class="btn" data-export="members">이용 내역 내려받기</button>`)}
  <div class="notice"><span>ⓘ</span><div><b>회원 정보 안내</b> 키드키즈 멤버십과 AI 이용권은 각각 표시되며 회원 기본정보와 결제정보는 이 화면에서 수정할 수 없습니다.</div></div>
  <article class="card"><div class="filter">${filterGroup('회원 검색',`<input class="input search" data-filter="memberQ" value="${esc(ui.filters.memberQ||'')}" placeholder="회원번호, 계정, 이름">`)}${filterGroup('키드키즈 멤버십',`<select class="select" data-filter="memberKids"><option>전체</option>${['일반회원','정회원','멀티회원'].map(x=>`<option ${ui.filters.memberKids===x?'selected':''}>${x}</option>`).join('')}</select>`)}${filterGroup('AI 이용권',`<select class="select" data-filter="memberAI"><option>전체</option>${['미구매','이용중','만료'].map(x=>`<option ${ui.filters.memberAI===x?'selected':''}>${x}</option>`).join('')}</select>`)}${filterGroup('무료 이용',`<select class="select" data-filter="memberFree"><option>전체</option>${['미사용','사용중','소진'].map(x=>`<option ${ui.filters.memberFree===x?'selected':''}>${x}</option>`).join('')}</select>`)}${filterGroup('최초 이용일 이후',`<input class="input" type="date" data-filter="memberFirstFrom" value="${ui.filters.memberFirstFrom||''}">`)}${filterGroup('최근 이용일 이전',`<input class="input" type="date" data-filter="memberLastTo" value="${ui.filters.memberLastTo||''}">`)}${filterGroup('이용권 구매일 이후',`<input class="input" type="date" data-filter="memberPurchaseFrom" value="${ui.filters.memberPurchaseFrom||''}">`)}<button class="btn small" data-search-apply>검색</button><button class="btn small" data-reset-filter>초기화</button><span class="filter-spacer"></span><span class="filter-summary">${list.length}명</span></div>
  <div class="table-wrap"><table class="table"><thead><tr><th>회원번호 / 계정</th><th>회원명</th><th>키드키즈 멤버십</th><th>AI 이용권</th><th>무료 이용</th><th>추가 지급</th><th>유료 이용</th><th>누적 이용</th><th>구매·만료</th><th>최초·최근 이용</th><th>상세</th></tr></thead><tbody>${p.rows.length?p.rows.map(m=>`<tr><td class="cell-title"><b>${m.no}</b><span>${m.id}</span></td><td>${m.name}<br><span class="tag">${m.caseLabel}</span></td><td>${tag(m.kidsMembership)}</td><td>${tag(m.aiStatus)}<br><span style="font-size:10px">${m.aiProduct||'미구매'}</span></td><td><span class="usage-count ${freeStatus(m)==='소진'?'used':''}">${m.freeUsed}/${m.freeBase}회</span><br>${tag(freeStatus(m))}</td><td>${m.freeExtra?`+${m.freeExtra}회`:'-'}</td><td>${m.paidUses}회</td><td>${m.freeUsed+m.paidUses}회</td><td>${m.purchaseDate||'-'}<br>${m.expiryDate||'-'}</td><td>${m.firstUse||'-'}<br>${m.lastUse||'-'}</td><td><button class="btn small" data-member-detail="${m.no}">상세 보기</button></td></tr>`).join(''):`<tr><td colspan="11">${empty('검색 결과가 없습니다.','회원 검색 조건을 변경해 주세요.')}</td></tr>`}</tbody></table></div>${pager(p)}</article>`}

function memberHistory(m,type){if(type==='usage')return db.requests.filter(r=>r.memberNo===m.no).map(r=>`<tr><td>${r.id}</td><td>${r.date}</td><td class="cell-title"><b>${esc(r.query)}</b><span>${r.age} · ${r.month}월</span></td><td>${r.kidsMembership}</td><td>${r.aiStatus}</td><td>${tag(r.charge)}</td><td>${r.step}</td><td>${tag(r.result)}</td><td>${r.deduct}</td></tr>`).join('')||`<tr><td colspan="9">${empty('AI 이용 이력 없음','아직 AI 기능을 이용하지 않았습니다.')}</td></tr>`;if(type==='purchase')return db.passes.filter(p=>p.memberNo===m.no).map(p=>`<tr><td>${p.order}</td><td>${p.product}</td><td>${p.kidsMembership}</td><td>${p.purchase}</td><td>${p.price?number(p.price)+'원':'확인 전'}</td><td>${p.start||'-'} ~ ${p.expiry||'-'}</td><td>${tag(p.payStatus)}</td><td>${tag(p.passStatus)}</td><td>${p.refund?'환불':'-'}</td></tr>`).join('')||`<tr><td colspan="9">${empty('구매 이력 없음','AI 이용권 구매 내역이 없습니다.')}</td></tr>`;return db.ledger.filter(l=>l.memberNo===m.no).map(l=>`<tr><td>${l.date}</td><td>${tag(l.type)}</td><td>${l.amount>0?'+':''}${l.amount}</td><td>${l.before}</td><td>${l.after}</td><td>${l.request||'-'}</td><td>${esc(l.reason)}</td><td>${l.admin}</td></tr>`).join('')||`<tr><td colspan="8">${empty('지급·차감 이력 없음','관리 처리 이력이 없습니다.')}</td></tr>`}
function openMemberDetail(no){const m=db.members.find(x=>x.no===no);if(!m)return;document.getElementById('drawerWrap').dataset.member=no;const tab=ui.memberTab||'usage';const headers=tab==='usage'?['이용번호','이용일시','검색어·조건','당시 키드키즈','당시 AI 이용권','구분','최종 단계','결과','차감']:tab==='purchase'?['주문번호','상품명','당시 키드키즈','구매일','결제금액','이용 기간','결제','이용권','환불']:['처리일시','처리 구분','변동','처리 전','처리 후','관련 이용번호','처리 사유','처리자'];openDrawer(`${m.name} · ${m.id}`,`${m.no} · 회원 기본정보는 조회만 할 수 있습니다.`, `<div class="member-head"><div class="member-profile"><b>${m.name} (${m.id})</b><span>${m.no} · ${m.kidsMembership} · AI 이용권 ${m.aiStatus}<br>${m.aiProduct||'이용권 미구매'} ${m.purchaseDate?`· 구매 ${m.purchaseDate}`:''} ${m.expiryDate?`· 만료 ${m.expiryDate}`:''}</span></div><div class="summary-box"><span>누적 AI 이용</span><b>${m.freeUsed+m.paidUses}회</b></div><div class="summary-box"><span>무료 기본 / 추가</span><b>${m.freeBase} / +${m.freeExtra}</b></div><div class="summary-box"><span>무료 사용 / 잔여</span><b>${m.freeUsed} / ${freeRemain(m)}</b></div><div class="summary-box"><span>유료 이용</span><b>${m.paidUses}회</b></div></div><div class="actions" style="margin-bottom:12px"><button class="btn" data-member-action="grant" data-member-no="${m.no}">무료 추가 지급</button><button class="btn" data-member-action="restore" data-member-no="${m.no}">오류 차감 복구</button><button class="btn v2-control" data-member-action="revoke" data-member-no="${m.no}">이용권 수동 회수 (2차)</button><button class="btn" data-export-member="${m.no}">이용 내역 내려받기</button></div>${tabs([['usage','AI 이용 이력'],['purchase','AI 이용권 구매 이력'],['ledger','지급·차감 이력']],tab,'member')}<div class="table-wrap"><table class="table"><thead><tr>${headers.map(h=>`<th>${h}</th>`).join('')}</tr></thead><tbody>${memberHistory(m,tab)}</tbody></table></div>`)}
function memberActionModal(type,no){const m=db.members.find(x=>x.no===no),labels={grant:'무료 이용권 추가 지급',restore:'오류 차감 복구',revoke:'잘못 지급된 이용권 회수'};openModal(labels[type],`${m.name} · 잔여 ${freeRemain(m)}회 · 잔여 횟수는 직접 수정할 수 없습니다.`,`<form id="memberActionForm" data-action="${type}" data-member="${no}"><div class="form-grid"><div class="field"><label>변동 횟수 <em>*</em></label><input type="number" name="amount" min="1" value="1"></div><div class="field"><label>관련 이용번호</label><input name="request" placeholder="예: REQ-00999"></div><div class="field full"><label>처리 사유 <em>*</em></label><textarea name="reason" placeholder="지급·복구 사유를 입력하세요."></textarea></div></div></form>`,`<button class="btn" data-close-modal>취소</button><button class="btn primary" data-confirm-member-action>처리 저장</button>`)}

function renderPasses(){const q=(ui.filters.passQ||'').toLowerCase(),status=ui.filters.passStatus||'전체';const list=db.passes.filter(p=>(!q||`${p.order} ${p.memberId} ${p.name}`.toLowerCase().includes(q))&&(status==='전체'||p.passStatus===status)),p=paginate(list);const buyers=new Set(db.passes.filter(x=>x.payStatus==='결제완료').map(x=>x.memberNo)),active=new Set(db.passes.filter(x=>x.passStatus==='이용중').map(x=>x.memberNo)),expired=db.passes.filter(x=>x.passStatus==='만료'),repeat=new Set(db.passes.filter(x=>x.repeat).map(x=>x.memberNo));return `${pageHead('회원 및 이용권 운영','AI 이용권 관리','AI 이용권 구매 내역과 현재 이용 상태를 확인합니다.',`<button class="btn" data-export="passes">구매 내역 내려받기</button>`)}<div class="notice warn"><span>ⓘ</span><div><b>운영 안내</b> 아직 확정되지 않은 상품 가격과 이용 조건은 ‘확인 전’으로 표시됩니다.</div></div><section class="grid metric-grid">${metric('누적 구매 회원',buyers.size,'중복 회원 제외','♙')}${metric('현재 이용중',active.size,'기간형·횟수형 합계','●','','var(--green-s)')}${metric('만료 건수',expired.length,'구매 이력 기준','⌛')}${metric('재구매 회원',repeat.size,'재구매 주문 기준','↻')}${metric('취소·환불',db.passes.filter(x=>x.refund).length,'환불완료 포함','×','','var(--red-s)')}</section><article class="card"><div class="filter">${filterGroup('주문·회원 검색',`<input class="input search" data-filter="passQ" value="${esc(ui.filters.passQ||'')}" placeholder="주문번호, 회원 계정, 이름">`)}${filterGroup('이용권 상태',`<select class="select" data-filter="passStatus"><option>전체</option>${['이용중','만료','취소'].map(x=>`<option ${ui.filters.passStatus===x?'selected':''}>${x}</option>`).join('')}</select>`)}<button class="btn small" data-search-apply>검색</button><button class="btn small" data-reset-filter>초기화</button><span class="filter-spacer"></span><span class="filter-summary">${list.length}건</span></div><div class="table-wrap"><table class="table"><thead><tr><th>주문번호</th><th>회원 계정 / 이름</th><th>키드키즈 멤버십</th><th>AI 이용권 상품</th><th>구매일</th><th>구매금액</th><th>이용 기간</th><th>이용권</th><th>결제</th><th>관리</th></tr></thead><tbody>${p.rows.map(x=>`<tr><td>${x.order}</td><td class="cell-title"><b>${x.memberId}</b><span>${x.name}</span></td><td>${x.kidsMembership}</td><td>${x.product} ${x.repeat?tag('재구매'):''}</td><td>${x.purchase}</td><td>${x.price?number(x.price)+'원':'확인 전'}</td><td>${x.start||'-'}<br>${x.expiry||'-'}</td><td>${tag(x.passStatus)}</td><td>${tag(x.payStatus)}</td><td><button class="btn small" data-member-detail="${x.memberNo}">회원 상세</button></td></tr>`).join('')}</tbody></table></div>${pager(p)}</article>`}

function renderSearch(){
  ui.tab=ui.tab||'feedback';
  if(ui.tab==='test'&&!ui.searchResult&&!ui.filters.testKeyword){
    const [example]=qualityExampleSearchTests(db);
    ui.searchResult={...example.result,eval:'',opinion:''};
  }
  const exampleNotice=ui.tab==='feedback'&&db.qualityExampleFeedbacks.length
    ? '<div class="notice"><span>ⓘ</span><div>목록과 집계에 확인용 예시 평가가 포함되어 있습니다. 예시 평가는 평가번호에 ‘예시’로 표시됩니다.</div></div>'
    : '';
  const content=ui.tab==='test'?renderSearchTest():ui.tab==='history'?renderTestHistory():ui.tab==='feedback'?renderFeedbacks():renderErrors();
  return `${pageHead('검색 및 성과 분석','AI 추천 품질 관리','추천 결과 확인, 사용자 평가, 오류와 이용권 복구를 함께 관리합니다.',ui.tab==='history'?`<button class="btn" data-export="search">확인 이력 내려받기</button>`:'')}
  ${tabs([['feedback','사용자 결과 평가'],['errors','추천 오류'],['test','추천 결과 확인',true],['history','확인 이력',true]],ui.tab)}
  ${exampleNotice}${content}`;
}
function renderSearchTest(){const r=ui.searchResult;return `<div class="test-layout"><article class="card"><div class="card-head"><div><h2>추천 결과 확인 조건</h2><p>운영 확인용 예시 결과를 사용합니다.</p></div></div><div class="card-body"><form id="searchTestForm"><div class="form-grid"><div class="field"><label>연령</label><select name="age">${AGE_OPTIONS.map(x=>`<option ${normAge((r&&r.age)||ui.filters.testAge)===x?'selected':''}>${x}</option>`).join('')}</select></div><div class="field"><label>월·생활주제</label><select name="month"><option value="9">9월 · 가을</option><option value="11">11월 · 환경과 생활</option><option value="12">12월 · 겨울</option></select></div><div class="field full"><label>검색어</label><input name="keyword" value="${esc(ui.filters.testKeyword||'가을캠핑')}"></div><div class="field full"><label>상세 요청 내용</label><textarea name="natural">${esc(ui.filters.testNatural||'3~5세 아이들과 캠핑 사진을 보고 가을 자연물을 관찰하고 싶어요.')}</textarea></div><div class="field"><label>놀이 방향</label><select name="direction"><option>자연물 탐구</option><option>미술 표현</option><option>역할 놀이</option></select></div><div class="field"><label>추천 방식</label><select name="model"><option>추천 방식 A</option><option>추천 방식 B</option></select></div></div></form><button class="btn primary" style="width:100%;margin-top:13px" data-run-search-test>추천 결과 확인</button></div></article><article class="card"><div class="card-head"><div><h2>추천 결과</h2><p>${r?'운영 확인용 예시 결과입니다.':'조건을 입력하고 추천 결과를 확인해 주세요.'}</p></div>${r?tag('예시'):''}</div><div class="card-body">${r?searchResultHtml(r):empty('추천 결과 대기','확인 후 추천 조건과 자료 적합도를 살펴볼 수 있습니다.')}</div></article></div>`}
function searchResultHtml(r){const recs=(r.recommended||[]).map(getCollection).filter(Boolean),flow=r.flow||[];return `<div class="notice warn"><span>ⓘ</span><div><b>운영 확인용 예시 결과</b> 실제 서비스 연결 전 사용할 수 있도록 준비된 예시입니다.</div></div><div class="result-meta"><div><span>처리 시간</span><b>${r.time}ms</b></div><div><span>추천 방식</span><b>${r.model}</b></div><div><span>추천 자료</span><b>${r.materials.length}종</b></div><div><span>관련 검색어</span><b>${r.expanded.length}개</b></div></div><div class="subcard"><h3>입력 내용과 적용 조건</h3><div class="chips">${Object.entries(r.parsed).map(x=>`<span class="chip">${x[0]}: ${esc(x[1])}</span>`).join('')}</div><p class="help">주요 검색어: ${esc(r.extracted.join(', '))} · 관련 검색어: ${esc(r.expanded.join(', '))}</p></div><div class="subcard" style="margin-top:10px"><h3>추천 자료 목록</h3><div class="linked-list">${r.materials.map(m=>`<div class="linked-item"><span>${m.thumb}</span><div><b>${m.name}</b><span>자료번호 ${m.id} · ${m.type} · ${m.match}</span></div><span class="score">${m.score}</span></div>`).join('')}</div></div><div class="grid layout-2" style="margin-top:10px"><div class="subcard"><h3>추천 자료모음 · 놀이 영역</h3>${recs.map(c=>`<div class="rank-row"><b>${c.thumb} ${esc(c.name)}</b><span>${esc(c.areas.join(' · '))}</span></div>`).join('')||'<p class="help">추천 자료모음 없음</p>'}</div><div class="subcard"><h3>최종 놀이 흐름</h3>${flow.map((x,i)=>`<div class="rank-row"><span class="rank-no">${i+1}</span><b>${esc(x)}</b></div>`).join('')||'<p class="help">생성 결과 없음</p>'}</div></div><div class="subcard v2-block" style="margin-top:10px"><h3>추천 결과 상세 평가 (2차)</h3><div class="eval"><button class="eval-btn v2-control ${r.eval==='적합'?'active':''}" data-eval="적합">적합 (2차)</button><button class="eval-btn v2-control ${r.eval==='애매'?'active':''}" data-eval="애매">애매 (2차)</button><button class="eval-btn v2-control ${r.eval==='부적합'?'active':''}" data-eval="부적합">부적합 (2차)</button></div><div class="field v2-field" style="margin-top:9px"><label>평가 의견 (2차)</label><textarea id="testOpinion" placeholder="추천 결과에 대한 의견을 입력하세요.">${esc(r.opinion||'')}</textarea></div><button class="btn v2-control" style="margin-top:9px" data-save-search-test>평가 저장 (2차)</button></div>`}
function renderTestHistory(){const p=paginate(db.searchTests);return `<article class="card"><div class="filter"><span class="filter-summary">저장된 확인 이력 ${db.searchTests.length}건</span><span class="filter-spacer"></span><button class="btn small v2-control" data-compare-tests ${ui.selected.size===2?'':'disabled'}>확인 결과 비교 (2차)</button></div><div class="table-wrap"><table class="table"><thead><tr><th><input type="checkbox" data-check-all></th><th>확인번호</th><th>저장일</th><th>입력 검색어</th><th>연령·월</th><th>추천 방식</th><th>결과 수</th><th>평가</th><th>의견</th><th>관리</th></tr></thead><tbody>${p.rows.length?p.rows.map(t=>`<tr><td><input type="checkbox" data-select-id="${t.id}" ${ui.selected.has(t.id)?'checked':''}></td><td>${t.id}</td><td>${t.date}</td><td>${esc(t.keyword)}</td><td>${t.age} · ${t.month}월</td><td>${t.model}</td><td>${t.resultCount}</td><td>${tag(t.eval||'미평가')}</td><td>${esc(t.opinion||'-')}</td><td><button class="btn small" data-test-detail="${t.id}">상세</button></td></tr>`).join(''):`<tr><td colspan="10">${empty('저장된 확인 이력이 없습니다.','추천 결과를 확인해 주세요.')}</td></tr>`}</tbody></table></div>${pager(p)}</article>`}
function renderErrors(){const status=ui.filters.errorStatus||'전체',list=db.errors.filter(e=>status==='전체'||e.status===status),p=paginate(list);return `<article class="card"><div class="filter">${filterGroup('처리 상태',`<select class="select" data-filter="errorStatus"><option>전체</option><option ${status==='확인중'?'selected':''}>확인중</option><option ${status==='처리완료'?'selected':''}>처리완료</option></select>`)}<button class="btn small" data-search-apply>검색</button><button class="btn small" data-reset-filter>초기화</button><span class="filter-spacer"></span><span class="filter-summary">오류 ${list.length}건</span></div><div class="table-wrap"><table class="table"><thead><tr><th>발생일시</th><th>이용번호 / 회원</th><th>검색어</th><th>발생 단계</th><th>오류 내용</th><th>무료·유료</th><th>차감</th><th>복구</th><th>상태</th><th>처리</th></tr></thead><tbody>${p.rows.map(e=>`<tr><td>${e.date}</td><td class="cell-title"><b>${e.request}</b><span>${e.memberId}</span></td><td>${esc(e.query)}</td><td>${e.stage}</td><td>${e.type}<br><span style="font-size:10px">${e.detail}</span></td><td>${tag(e.charge)}</td><td>${e.deducted?'차감':'미차감'}</td><td>${e.recovered?tag('복구완료'):'-'}</td><td>${tag(e.status)}</td><td><button class="btn small" data-error-process="${e.request}" ${e.status==='처리완료'?'disabled':''}>처리</button></td></tr>`).join('')}</tbody></table></div>${pager(p)}</article>`}

function renderFeedbacks(){const all=feedbacks(),q=(ui.filters.feedbackQ||'').toLowerCase(),sentiment=ui.filters.feedbackSentiment||'전체',status=ui.filters.feedbackStatus||'전체';const list=all.filter(f=>(!q||`${f.feedbackId} ${f.memberId} ${f.requestId} ${f.resultId} ${f.query}`.toLowerCase().includes(q))&&(sentiment==='전체'||f.sentiment===sentiment)&&(status==='전체'||f.reviewStatus===status)),p=paginate(list);const positive=all.filter(f=>f.sentiment==='positive').length,negative=all.filter(f=>f.sentiment==='negative').length,pending=all.filter(f=>f.reviewStatus==='미검토').length,recovered=all.filter(f=>f.recovered).length;const reasonCounts={};all.filter(f=>f.sentiment==='negative').forEach(f=>(f.reasons||[]).forEach(r=>reasonCounts[r]=(reasonCounts[r]||0)+1));const topReason=Object.entries(reasonCounts).sort((a,b)=>b[1]-a[1])[0];return `<div class="notice warn"><span>ⓘ</span><div><b>사용자 평가 안내</b> 교사용 화면에서 등록한 평가가 이 목록에 표시됩니다. 부정 평가는 자동으로 이용권을 복구하지 않으며 운영자가 내용을 확인한 뒤 처리합니다.</div></div><section class="grid metric-grid">${metric('전체 평가',all.length,'추천 결과별 1건','▤')}${metric('긍정 평가',positive,pct(positive,all.length),'👍','','var(--green-s)')}${metric('부정 평가',negative,topReason?`최다 사유: ${topReason[0]}`:'접수 없음','👎','','var(--red-s)')}${metric('미검토',pending,'운영자 확인 필요','!','','var(--orange-s)')}${metric('이용권 복구',recovered,'처리 이력 기록 완료','↻')}</section><article class="card"><div class="filter">${filterGroup('평가 검색',`<input class="input search" data-filter="feedbackQ" value="${esc(ui.filters.feedbackQ||'')}" placeholder="평가번호, 회원 계정, 이용번호">`)}${filterGroup('평가',`<select class="select" data-filter="feedbackSentiment"><option value="전체">전체</option><option value="positive" ${sentiment==='positive'?'selected':''}>긍정</option><option value="negative" ${sentiment==='negative'?'selected':''}>부정</option></select>`)}${filterGroup('검토 상태',`<select class="select" data-filter="feedbackStatus"><option>전체</option>${['미검토','정상 결과','품질 개선 필요','오류 확인'].map(x=>`<option ${status===x?'selected':''}>${x}</option>`).join('')}</select>`)}<button class="btn small" data-search-apply>검색</button><button class="btn small" data-reset-filter>초기화</button><button class="btn small" data-export="feedbacks">목록 내려받기</button><span class="filter-spacer"></span><span class="filter-summary">${list.length}건</span></div><div class="table-wrap"><table class="table"><thead><tr><th>평가일시</th><th>평가번호 / 결과번호</th><th>회원 계정 / 이용번호</th><th>검색어·조건</th><th>이용 상태</th><th>평가</th><th>부정 사유·의견</th><th>검토</th><th>복구</th><th>관리</th></tr></thead><tbody>${p.rows.length?p.rows.map(f=>`<tr><td>${f.updatedAt||f.createdAt}<br><span style="font-size:10px">${f.updatedAt?'수정됨':'최초 등록'}</span></td><td class="cell-title"><b>${f.feedbackId}</b><span>${f.resultId}</span></td><td class="cell-title"><b>${f.memberId}</b><span>${f.requestId}</span></td><td class="cell-title"><b>${esc(f.query||'-')}</b><span>${esc(Object.values(f.conditions||{}).filter(Boolean).join(' · '))}</span></td><td>${f.kidsMembership}<br>${f.aiPassStatus} · ${f.chargeType}<br>${f.deducted?'차감':'미차감'}</td><td>${tag(f.sentiment==='positive'?'긍정':'부정')}</td><td>${esc((f.reasons||[]).join(', ')||'-')}<br><span style="font-size:10px">${esc(f.comment||'추가 의견 없음')}</span></td><td>${tag(f.reviewStatus||'미검토')}</td><td>${f.recovered?tag('복구완료'):'-'}</td><td><button class="btn small" data-feedback-detail="${f.feedbackId}">결과·검토</button></td></tr>`).join(''):`<tr><td colspan="10">${empty('접수된 사용자 평가가 없습니다.','교사용 3단계에서 결과 평가를 등록하면 이 목록에 표시됩니다.')}</td></tr>`}</tbody></table></div>${pager(p)}</article>`}
function openFeedbackDetail(id){const f=feedbacks().find(x=>x.feedbackId===id);if(!f)return;const result=f.resultSnapshot||{},flow=(result.flow||[]).map((x,i)=>`${i+1}. ${x.title||x.stepName||x.label||'활동'} — ${x.desc||x.description||''}`).join('\n'),conditions=Object.values(f.conditions||{}).filter(Boolean).join(' · ');openModal('사용자 결과 평가 검토',`${f.feedbackId} · ${f.resultId} · 사용자에게 제공된 결과`, `<div class="form-grid"><div class="field"><label>회원 계정 / 이용번호</label><input value="${esc(f.memberId)} · ${esc(f.requestId)}" readonly></div><div class="field"><label>추천 방식</label><input value="${esc(f.model)}" readonly></div><div class="field full"><label>검색어 및 검색 조건</label><textarea readonly>${esc(f.query)}\n${esc(conditions||'-')}</textarea></div><div class="field full"><label>사용자 평가</label><textarea readonly>${f.sentiment==='positive'?'도움이 됐어요':'아쉬워요'}\n${esc((f.reasons||[]).join('\n'))}${f.comment?'\n추가 의견: '+esc(f.comment):''}</textarea></div><div class="field full"><label>사용자에게 제공된 결과</label><textarea readonly style="min-height:150px">제목: ${esc(result.title||'-')}\n연령·월: ${esc(result.age||'')} · ${esc(result.month||'')}\n놀이 방향: ${esc(result.direction||'')}\n${esc(flow||'상세 내용 없음')}</textarea></div></div><form id="feedbackReviewForm" data-feedback-id="${f.feedbackId}" style="margin-top:14px"><div class="form-grid"><div class="field"><label>검토 구분 <em>*</em></label><select name="status"><option ${f.reviewStatus==='미검토'?'selected':''}>미검토</option><option ${f.reviewStatus==='정상 결과'?'selected':''}>정상 결과</option><option ${f.reviewStatus==='품질 개선 필요'?'selected':''}>품질 개선 필요</option><option ${f.reviewStatus==='오류 확인'?'selected':''}>오류 확인</option></select></div><div class="field"><label>차감·복구</label><input value="${f.deducted?'이용권 차감됨':'미차감'} · ${f.recovered?'복구 완료':'미복구'}" readonly></div><div class="field full"><label>검토 및 처리 사유 <em>*</em></label><textarea name="memo" placeholder="정상 판단, 개선 필요 내용 또는 오류·복구 근거를 입력하세요.">${esc(f.reviewMemo||'')}</textarea></div></div><label style="display:flex;gap:7px;align-items:center;margin-top:10px;font-size:12px"><input type="checkbox" name="recover" ${f.deducted&&!f.recovered?'':'disabled'}> 오류 확인 후 이용권 1회 복구</label></form>`, `<button class="btn" data-close-modal>취소</button><button class="btn primary" data-confirm-feedback-review>검토 저장</button>`,true)}
function confirmFeedbackReview(){
  const form=document.getElementById('feedbackReviewForm');
  const values=formData('feedbackReviewForm');
  const store=loadFeedbackStore();
  const feedbackId=form?.dataset.feedbackId;
  const example=db.qualityExampleFeedbacks.find(item=>item.feedbackId===feedbackId);
  const feedback=example||store.feedbacks.find(item=>item.feedbackId===feedbackId);
  const memo=values.memo?.trim();
  if(!feedback||!memo){toast('관리자 검토 및 처리 사유를 입력해 주세요.',true);return}
  const recover=values.recover==='on';
  if(recover&&values.status!=='오류 확인'){
    toast('이용권 복구는 검토 구분이 ‘오류 확인’일 때만 가능합니다.',true);return;
  }
  const before=clone(feedback);
  if(recover){
    if(feedback.recovered||db.ledger.some(entry=>entry.request===feedback.requestId&&entry.type==='복구')){
      toast('이미 복구된 결과입니다.',true);return;
    }
    if(!feedback.deducted){toast('차감된 이용권이 없습니다.',true);return}
    if(!example){
      const member=db.members.find(item=>item.no===feedback.memberNo||item.id===feedback.memberId);
      if(!member){toast('연결된 회원을 찾을 수 없어 복구할 수 없습니다.',true);return}
      const remainBefore=freeRemain(member);
      const ledgerId='LG-FB-'+String(Date.now()).slice(-7);
      member.freeExtra+=1;
      db.ledger.unshift({id:ledgerId,memberNo:member.no,date:now(),type:'복구',amount:1,before:remainBefore,after:remainBefore+1,request:feedback.requestId,reason:memo,admin:ADMIN});
      feedback.recoveryLedgerId=ledgerId;
    }
    feedback.recovered=true;
    feedback.recoveredAt=now();
  }
  Object.assign(feedback,{reviewStatus:values.status,reviewMemo:memo,reviewedAt:now(),reviewedBy:ADMIN});
  if(!example)persistFeedbackStore(store);
  audit(feedback.feedbackId,example?'예시 평가 검토':'사용자 결과 피드백 검토',before,feedback,memo);
  closeModal();
  render();
  toast(recover?(example?'예시 평가에 복구 완료를 기록했습니다.':'검토와 이용권 복구를 저장했습니다.'):'피드백 검토 상태를 저장했습니다.');
}

function rangeFilterRequests(){const days={'오늘':0,'어제':1,'7일':7,'30일':30,'이번 달':31}[ui.statsRange]??30;if(days===0)return db.requests.filter(r=>r.date.startsWith(TODAY));if(days===1)return db.requests.filter(r=>r.date.startsWith('2026-11-23'));return db.requests}
function statsCommon(){const rs=rangeFilterRequests(),members=new Set(rs.map(r=>r.memberNo)),success=rs.filter(r=>r.result==='정상 완료'),failed=rs.filter(r=>r.result==='실패'),free=rs.filter(r=>r.charge==='무료'),paid=rs.filter(r=>r.charge==='유료');return{rs,members:members.size,success:success.length,failed:failed.length,free:free.length,paid:paid.length,rate:pct(success.length,rs.length),avg:members.size?(rs.length/members.size).toFixed(1):'집계 불가'}}
function statsRangeBar(){return `<div class="filter" style="border:1px solid var(--line);border-radius:9px;background:#fff;margin-bottom:13px"><div class="stats-nav" style="margin:0">${['오늘','어제','7일','30일','이번 달','직접 선택'].map(x=>`<button class="stats-btn ${ui.statsRange===x?'active':''}" data-stats-range="${x}">${x}</button>`).join('')}</div><span class="filter-spacer"></span><span class="filter-summary">조회 기간 기준 · 중복 회원 제외</span></div>`}
function renderStats(){ui.statsTab=ui.statsTab||'usage';const items=[['usage','AI 이용'],['membership','멤버십별'],['conversion','구매·전환'],['keywords','검색 키워드'],['collections','자료모음 성과']];return `${pageHead('검색 및 성과 분석','서비스 이용 통계','서비스 이용·회원·노출 현황을 여러 관점에서 확인합니다.',`<button class="btn" data-export="stats">현재 통계 내려받기</button>`)}${statsRangeBar()}<div class="stats-nav">${items.map(x=>`<button class="stats-btn ${ui.statsTab===x[0]?'active':''}" data-stats-tab="${x[0]}">${x[1]}</button>`).join('')}<button class="stats-btn v2-control ${ui.statsTab==='funnel'?'active':''}" data-stats-tab="funnel">단계별 이용·이탈 상세 (2차)</button><button class="stats-btn v2-control ${ui.statsTab==='cost'?'active':''}" data-stats-tab="cost">AI 사용량·운영비 상세 (2차)</button></div>${renderStatsPanel()}`}
function renderStatsPanel(){const s=statsCommon();if(ui.statsTab==='usage')return `<section class="grid metric-grid">${metric('AI 이용 회원',s.members,'중복 회원 제외','♙')}${metric('이용 건수',s.rs.length,'무료·유료 합계','▤')}${metric('정상 완료',s.success,s.rate,'✓','','var(--green-s)')}${metric('실패',s.failed,'오류 내역과 함께 확인','!','','var(--red-s)')}${metric('회원당 평균',s.avg+'회','이용 건수 ÷ 이용 회원','÷')}</section><article class="card"><div class="card-head"><div><h2>AI 이용 내역</h2><p>최근 이용 기준</p></div></div><div class="table-wrap"><table class="table"><thead><tr><th>이용번호</th><th>회원 계정</th><th>일시</th><th>검색어</th><th>무료·유료</th><th>최종 단계</th><th>결과</th></tr></thead><tbody>${s.rs.slice(0,20).map(r=>`<tr><td>${r.id}</td><td>${r.memberId}</td><td>${r.date}</td><td>${r.query}</td><td>${tag(r.charge)}</td><td>${r.step}</td><td>${tag(r.result)}</td></tr>`).join('')}</tbody></table></div></article>`;
  if(ui.statsTab==='membership'){const groups=['일반회원','정회원','멀티회원'];return `<article class="card"><div class="card-head"><div><h2>키드키즈 멤버십별 AI 이용</h2><p>AI 이용 당시 회원 유형 기준 · 정회원+멀티회원 합산 확인 가능</p></div></div><div class="table-wrap"><table class="table"><thead><tr><th>멤버십</th><th>AI 이용 회원</th><th>AI 이용 건수</th><th>회원당 평균</th><th>무료 시작</th><th>3회 소진</th><th>소진율</th><th>소진 후 미구매</th><th>이용권 구매</th><th>구매 전환율</th><th>현재 이용중</th></tr></thead><tbody>${[...groups,'정회원+멀티회원'].map(g=>{const gs=g.includes('+')?groups.slice(1):[g],req=s.rs.filter(r=>gs.includes(r.kidsMembership)),ids=new Set(req.map(r=>r.memberNo)),members=db.members.filter(m=>gs.includes(m.kidsMembership)),started=members.filter(m=>m.freeUsed>0),ex=started.filter(m=>freeStatus(m)==='소진'),buyers=members.filter(m=>m.purchaseDate),active=members.filter(m=>m.aiStatus==='이용중');return `<tr><td><b>${g}</b></td><td>${ids.size}</td><td>${req.length}</td><td>${ids.size?(req.length/ids.size).toFixed(1):'집계 불가'}</td><td>${started.length}</td><td>${ex.length}</td><td>${pct(ex.length,started.length)}</td><td>${ex.filter(m=>m.aiStatus==='미구매').length}</td><td>${buyers.length}</td><td>${pct(buyers.length,ids.size)}</td><td>${active.length}</td></tr>`}).join('')}</tbody></table></div></article>`}
  if(ui.statsTab==='conversion'){const used=new Set(s.rs.map(r=>r.memberNo)),buyers=new Set(db.passes.filter(p=>p.payStatus==='결제완료').map(p=>p.memberNo)),ex=db.members.filter(m=>freeStatus(m)==='소진'),afterBuy=ex.filter(m=>buyers.has(m.no)),notBuy=ex.filter(m=>!buyers.has(m.no));return `<section class="grid metric-grid">${metric('이용권 구매 회원',buyers.size,pct(buyers.size,used.size)+' 전환','◈')}${metric('무료 소진 후 구매',afterBuy.length,pct(afterBuy.length,ex.length),'✓','','var(--green-s)')}${metric('소진 후 미구매',notBuy.length,'전환 대상','!','','var(--red-s)')}${metric('만료 회원',new Set(db.passes.filter(p=>p.passStatus==='만료').map(p=>p.memberNo)).size,'기간형 이용권','⌛')}${metric('재구매 회원',new Set(db.passes.filter(p=>p.repeat).map(p=>p.memberNo)).size,'재구매 주문 기준','↻')}</section><div class="notice warn"><span>ⓘ</span><div><b>구매금액 확인 전</b> 상품 가격과 환불 기준이 확정되면 구매금액 통계가 표시됩니다.</div></div>`}
  if(ui.statsTab==='keywords'){const counts={};s.rs.forEach(r=>{const x=counts[r.query]||(counts[r.query]={requests:0,members:new Set(),complete:0,none:0});x.requests++;x.members.add(r.memberNo);if(r.result==='정상 완료')x.complete++;if(r.result==='실패')x.none++});return `<article class="card"><div class="table-wrap"><table class="table"><thead><tr><th>검색 키워드</th><th>검색 건수</th><th>검색 회원</th><th>추천 노출</th><th>추천 클릭</th><th>클릭률</th><th>결과 없음</th><th>최종 완료</th></tr></thead><tbody>${Object.entries(counts).sort((a,b)=>b[1].requests-a[1].requests).map(([k,v],i)=>{const views=Math.max(v.requests*20,100-i*7),clicks=Math.max(v.requests*5,10-i);return `<tr><td><b>${esc(k)}</b></td><td>${v.requests}</td><td>${v.members.size}</td><td>${views}</td><td>${clicks}</td><td>${pct(clicks,views)}</td><td>${v.none}</td><td>${v.complete}</td></tr>`}).join('')}</tbody></table></div></article>`}
  if(ui.statsTab==='collections')return `<article class="card"><div class="table-wrap"><table class="table"><thead><tr><th>관리번호</th><th>자료모음명</th><th>제작 유형</th><th>노출 방식</th><th>노출 수</th><th>클릭 수</th><th>클릭률</th><th>상세 조회</th><th>수업계획 추가</th><th>내려받기</th></tr></thead><tbody>${db.collections.map((c,i)=>{const fixed=db.exposure.collections.fixed.includes(c.id),random=db.exposure.collections.random.includes(c.id),impressions=c.views*2,clicks=c.views;return `<tr><td>${c.id}</td><td>${c.name}</td><td>${c.type}</td><td>${fixed?'고정':random?'랜덤 후보':'미편성'}</td><td>${number(impressions)}</td><td>${number(clicks)}</td><td>${pct(clicks,impressions)}</td><td>${number(c.views)}</td><td>${number(c.uses)}</td><td>${number(Math.round(c.uses*.7))}</td></tr>`}).join('')}</tbody></table></div></article>`;
  if(ui.statsTab==='funnel'){const total=Math.max(s.members,1),steps=[['조건 확인',total,100],['놀이 방향 선택',Math.max(0,total-1),88],['놀이 흐름 확인',Math.max(0,total-2),62],['최종 수업계획 추가',Math.max(0,total-3),51]];return `<div class="notice"><span>ⓘ</span><div><b>예시 수치</b> 단계별 진입·완료율은 운영 확인용 예시값이며 실제 이용 데이터와 다를 수 있습니다.</div></div><div class="grid layout-2"><article class="card"><div class="card-head"><div><h2>교사용 실제 단계별 이용·이탈</h2><p>조건 확인 → 놀이 방향 선택 → 놀이 흐름 확인 기준(자료모음 구성은 내부 처리)</p></div></div><div class="card-body flow-list">${steps.map((x,i)=>`<div class="flow-item"><span class="flow-num">${i+1}</span><div><b>${x[0]}</b><span>진입 ${x[1]}명 · 완료율 ${x[2]}%</span></div><span class="tag ${i>1?'orange':'blue'}">이탈 ${i?100-x[2]:0}%</span></div>`).join('')}</div></article><aside class="card"><div class="card-head"><div><h2>무료 소진·구매 흐름</h2></div></div><div class="card-body rank-list"><div class="rank-row"><span class="rank-no">1</span><b>무료 소진 안내 진입</b><span>${db.members.filter(m=>freeStatus(m)==='소진').length}</span></div><div class="rank-row"><span class="rank-no">2</span><b>추가 이용 시도</b><span>${db.members.filter(m=>freeStatus(m)==='소진'&&m.aiStatus==='미구매').length}</span></div><div class="rank-row"><span class="rank-no">3</span><b>구매 완료</b><span>${new Set(db.passes.filter(p=>p.payStatus==='결제완료').map(p=>p.memberNo)).size}</span></div></div></aside></div>`}
  const calls=s.rs.reduce((a,r)=>a+1,0),input=s.rs.reduce((a,r)=>a+r.inputTokens,0),output=s.rs.reduce((a,r)=>a+r.outputTokens,0),cost=s.rs.reduce((a,r)=>a+r.cost,0),success=s.success;return `<div class="notice warn"><span>ⓘ</span><div><b>운영비 확인 전</b> 이용량과 운영비 기준이 확정되면 상세 수치가 표시됩니다.</div></div><section class="grid metric-grid">${metric('AI 처리 건수',calls,'회원 이용과 구분','✦')}${metric('성공 / 실패',`${s.success} / ${s.failed}`,'이용 결과 기준','✓')}${metric('요청 내용량',number(input),'운영 참고값','I')}${metric('결과 내용량',number(output),'운영 참고값','O')}${metric('예상 운영비','$'+cost.toFixed(3),`완료 1건당 ${success?'$'+(cost/success).toFixed(3):'집계 불가'}`,'$','','var(--orange-s)')}</section><article class="card"><div class="table-wrap"><table class="table"><thead><tr><th>추천 방식</th><th>단계</th><th>처리</th><th>성공</th><th>실패</th><th>평균 처리시간</th><th>요청 내용량</th><th>결과 내용량</th><th>예상 운영비</th></tr></thead><tbody><tr><td>추천 방식 A</td><td>검색·놀이 흐름</td><td>${calls}</td><td>${s.success}</td><td>${s.failed}</td><td>${calls?Math.round(s.rs.reduce((a,r)=>a+r.latency,0)/calls):'집계 불가'}ms</td><td>${number(input)}</td><td>${number(output)}</td><td>$${cost.toFixed(3)}</td></tr></tbody></table></div></article>`}

function renderSettings(){ui.tab=ui.tab||'policy';return `${pageHead('운영','운영 설정·변경 이력','무료 이용·차감 정책을 확인하고 주요 관리자 작업을 살펴봅니다.',`<button class="btn" data-reset-demo>예시 정보 초기화</button><button class="btn" data-export="audits">변경 이력 내려받기</button>`)}${tabs([['policy','무료 이용 및 차감 정책'],['audit','관리자 변경 이력']],ui.tab)}${ui.tab==='policy'?renderPolicy():renderAudit()}`}
function renderPolicy(){const p=db.policy;return `<div class="grid layout-2"><article class="card"><div class="card-head"><div><h2>무료 이용 정책</h2><p>기본 무료 제공 횟수와 세부 적용 기준을 확인하고 조정합니다.</p></div></div><div class="card-body"><div class="form-grid"><div class="field v2-field"><label>기본 무료 제공 횟수 (2차)</label><input id="polBase" type="number" min="0" value="${p.freeBase}"><span class="help">회원에게 기본으로 제공할 횟수</span></div><div class="field v2-field"><label>대상 회원 유형 (2차)</label><select id="polTarget"><option>${p.target}</option><option>일반회원</option><option>정회원·멀티회원</option></select></div><div class="field v2-field"><label>지급 시점 (2차)</label><select id="polGrant"><option>${p.grantTime}</option><option>회원 가입 시</option><option>최초 AI 이용 시</option></select></div><div class="field v2-field"><label>지급 주기 (2차)</label><select id="polCycle"><option>${p.cycle}</option><option>월 1회</option><option>연 1회</option></select></div><div class="field v2-field"><label>변경 적용일 (2차)</label><input id="polDate" type="date" value="${p.applyDate}"></div><div class="field v2-field"><label>적용 대상 (2차)</label><select id="polApply"><option>${p.applyTarget}</option><option>전체 회원</option><option>신규 지급 회원</option></select></div></div><button class="btn v2-control" style="margin-top:13px" data-save-policy>무료 이용 정책 저장 (2차)</button></div></article><aside class="card"><div class="card-head"><div><h2>차감·복구 정책</h2><p>같은 이용 건이 중복 차감되지 않도록 관리합니다.</p></div></div><div class="card-body"><div class="policy-row"><div><b>중복 차감 방지</b><p>같은 이용 건은 한 번만 차감합니다.</p></div><span>${tag(p.preventDuplicate?'적용':'미적용')}</span><button class="toggle ${p.preventDuplicate?'on':''} v2-control" data-policy-toggle="preventDuplicate" title="설정 변경 (2차)"></button></div><div class="policy-row"><div><b>오류 발생 시 자동 복구</b><p>추천 결과 생성에 실패하면 차감 내역을 복구합니다.</p></div><span>${tag(p.autoRestore?'적용':'미적용')}</span><button class="toggle ${p.autoRestore?'on':''} v2-control" data-policy-toggle="autoRestore" title="설정 변경 (2차)"></button></div><p class="v2-text" style="margin:12px 0 0">차감·복구 설정 변경 (2차)</p></div></aside></div><article class="card" style="margin-top:14px"><div class="card-head"><div><h2>이용 단계별 차감 정책</h2><p>각 이용 단계에 적용되는 차감 기준입니다.</p></div><span class="v2-text">정책 편집 (2차)</span></div><div class="card-body">${[['condition','검색 및 조건 입력'],['recommend','AI 추천 결과 제공'],['final','최종 결과 완료'],['research','재검색 및 재생성'],['reopen','기존 결과 재열람'],['operatorCollection','운영자 제작 자료모음 열람'],['systemError','오류 및 생성 실패']].map(x=>`<div class="policy-row"><div><b>${x[1]}</b><p>${x[0]==='systemError'?'오류 발생 시 복구 기준 적용':'현재 정책 적용 상태'}</p></div><span>${tag(p.actions[x[0]]?'차감':'미차감')}</span><button class="toggle ${p.actions[x[0]]?'on':''} v2-control" data-policy-action="${x[0]}" title="정책 편집 (2차)"></button></div>`).join('')}</div></article>`}
function renderAudit(){const q=(ui.filters.auditQ||'').toLowerCase(),list=db.audits.filter(a=>!q||`${a.admin} ${a.target} ${a.type} ${a.reason}`.toLowerCase().includes(q)),p=paginate(list);return `<article class="card"><div class="filter">${filterGroup('이력 검색',`<input class="input search" data-filter="auditQ" value="${esc(ui.filters.auditQ||'')}" placeholder="관리자, 변경 대상, 사유">`)}<button class="btn small" data-search-apply>검색</button><button class="btn small" data-reset-filter>초기화</button><span class="filter-spacer"></span><span class="filter-summary">${list.length}건</span></div><div class="table-wrap"><table class="table"><thead><tr><th>변경일시</th><th>관리자</th><th>변경 대상</th><th>변경 유형</th><th>변경 전</th><th>변경 후</th><th>처리 사유</th><th>상세</th></tr></thead><tbody>${p.rows.map(a=>`<tr><td>${a.date}</td><td>${a.admin}</td><td>${esc(a.target)}</td><td>${tag(a.type)}</td><td>${esc(String(a.before).slice(0,45))}</td><td>${esc(String(a.after).slice(0,45))}</td><td>${esc(a.reason)}</td><td><button class="btn small" data-audit-detail="${a.id}">상세</button></td></tr>`).join('')}</tbody></table></div>${pager(p)}</article>`}

const RENDERERS={dashboard:renderDashboard,keywords:renderKeywords,collections:renderCollections,exposure:renderExposure,members:renderMembers,passes:renderPasses,search:renderSearch,stats:renderStats,settings:renderSettings};
function render(){renderNav();main.innerHTML=(RENDERERS[ui.view]||renderDashboard)();main.focus({preventScroll:true})}

function formData(id){const form=document.getElementById(id);return form?Object.fromEntries(new FormData(form).entries()):{}}
function saveKeyword(){const f=document.getElementById('keywordForm'),v=formData('keywordForm');if(!v.display.trim()||!v.query.trim()){toast('노출 키워드명과 실제 검색어는 필수입니다.',true);return}const type=f.dataset.keywordType,arr=type==='season'?db.season:db.monthly,id=f.dataset.id;const duplicate=arr.some(x=>x.id!==id&&x.display.trim().toLowerCase()===v.display.trim().toLowerCase()&&(type==='season'||x.month===Number(v.month)));if(duplicate){toast('동일 월 또는 동일 유형에 같은 키워드가 이미 등록되어 있습니다.',true);return}const old=arr.find(x=>x.id===id),collectionIds=v.collection?[v.collection]:[];const item=type==='season'?{...(old||{}),id:old?.id||uid('SK',arr),display:v.display.trim(),query:v.query.trim(),related:v.related.trim(),age:v.age,start:v.start,end:v.end,status:new Date(v.start)>new Date()?'예약':'노출중',enabled:v.enabled==='true',collectionIds,updated:TODAY,editor:ADMIN}:{...(old||{}),id:old?.id||uid('MK',arr),month:Number(v.month),display:v.display.trim(),query:v.query.trim(),age:v.age,theme:v.theme.trim(),related:v.related.trim(),collectionIds,order:Number(v.order)||arr.filter(x=>x.month===Number(v.month)).length+1,enabled:v.enabled==='true',updated:TODAY,editor:ADMIN};if(old)Object.assign(old,item);else arr.push(item);audit(item.id,old?'키워드 수정':'키워드 등록',old||'신규',item,'운영 키워드 관리');closeModal();render();toast('키워드를 저장했습니다.')}
function deleteKeyword(id){const arr=ui.tab==='season'?db.season:db.monthly,item=arr.find(x=>x.id===id);if(!item)return;const linked=db.exposure.keywords.some(e=>e.id===id);openModal('키워드 삭제',linked?'현재 메인 편성에 포함된 키워드입니다.':'삭제 후 복구할 수 없습니다.',`<div class="notice error"><span>!</span><div><b>${esc(item.display)}</b> 키워드를 삭제하시겠어요? ${linked?'메인 편성에서도 함께 제외됩니다.':''}</div></div><div class="field"><label>삭제 사유 <em>*</em></label><textarea id="deleteReason"></textarea></div>`,`<button class="btn" data-close-modal>취소</button><button class="btn danger" data-confirm-keyword-delete="${id}">삭제</button>`)}
function confirmKeywordDelete(id){const reason=document.getElementById('deleteReason').value.trim();if(!reason){toast('삭제 사유를 입력해 주세요.',true);return}let idx=db.monthly.findIndex(x=>x.id===id),arr=db.monthly;if(idx<0){arr=db.season;idx=arr.findIndex(x=>x.id===id)}if(idx<0)return;const item=arr[idx];arr.splice(idx,1);db.exposure.keywords=db.exposure.keywords.filter(e=>e.id!==id);audit(id,'키워드 삭제',item,'삭제',reason);closeModal();render();toast('키워드를 삭제했습니다.')}
function bulkKeywords(action){const arr=ui.tab==='season'?db.season:db.monthly,items=arr.filter(x=>ui.selected.has(x.id));if(action==='duplicate'&&items.length===1){const x=clone(items[0]);x.id=uid(ui.tab==='season'?'SK':'MK',arr);x.display+=' (복사본)';x.enabled=false;x.updated=TODAY;x.editor=ADMIN;arr.push(x);audit(x.id,'키워드 복제','-',x,'운영 복제');ui.selected.clear();render();toast('키워드를 복제했습니다.');return}items.forEach(x=>x.enabled=action==='enable');audit(`키워드 ${items.length}건`,'일괄 상태 변경','혼합',action==='enable'?'사용':'미사용','목록 일괄 처리');ui.selected.clear();render();toast(`${items.length}개 키워드 상태를 변경했습니다.`)}
function moveKeyword(source,id,dir){const arr=source==='season'?db.season:db.monthly,item=arr.find(x=>x.id===id);if(!item)return;const group=source==='season'?arr:arr.filter(x=>x.month===item.month);group.sort((a,b)=>(a.order||0)-(b.order||0));const i=group.indexOf(item),j=dir==='up'?i-1:i+1;if(j<0||j>=group.length)return;const tmp=group[i].order;group[i].order=group[j].order;group[j].order=tmp;audit(id,'노출 순서 변경',i+1,j+1,'목록 순서 조정');render()}
function goSearchTest(keyword){ui.filters={testKeyword:keyword,testNatural:''};ui.view='search';ui.tab='test';ui.searchResult=null;closeModal();render()}

function collectionPreview(id,mark=''){const c=getCollection(id);if(!c)return;openModal('교사용 결과 미리보기',`${c.id} · ${c.status} · 실제 STEP 03 결과 구성`,previewCollection(c,mark),`<button class="btn" data-close-modal>닫기</button>`,true)}
function cloneCollection(id){const c=getCollection(id);if(!c)return;const n=clone(c);n.id='PKG-'+String(Math.max(...db.collections.map(x=>Number(x.id.split('-')[1])||0))+1);n.name+=' (복사본)';n.status='비공개';n.main=false;n.views=0;n.uses=0;n.created=TODAY;n.updated=TODAY;n.owner=ADMIN;db.collections.unshift(n);audit(n.id,'자료모음 복제',id,n,'운영 복제');render();toast('자료모음을 복제했습니다.')}
function deleteCollection(id){const c=getCollection(id);if(!c)return;const inExposure=db.exposure.collections.fixed.includes(id)||db.exposure.collections.random.includes(id);openModal('자료모음 삭제',inExposure?'메인 편성에서 먼저 제외되며 삭제 이력이 저장됩니다.':'삭제 후 복구할 수 없습니다.',`<div class="notice error"><span>!</span><div><b>${esc(c.name)}</b> 자료모음을 삭제하시겠어요?</div></div><div class="field"><label>삭제 사유 <em>*</em></label><textarea id="deleteReason"></textarea></div>`,`<button class="btn" data-close-modal>취소</button><button class="btn danger" data-confirm-collection-delete="${id}">삭제</button>`)}
function changeCollectionStatus(id,status){const c=getCollection(id);if(!c)return;const blocked=status==='공개'&&c.validity!=='정상';openModal(`자료모음 ${status}`,blocked?'연결 자료 유효성 오류로 공개할 수 없습니다.':`${c.id} · ${c.name}`,blocked?`<div class="notice error"><span>!</span><div><b>${esc(c.validity)}</b> 비공개·삭제된 콘텐츠 연결을 먼저 해제하거나 교체해 주세요.</div></div>`:`<div class="notice ${status==='비공개'?'warn':''}"><span>ⓘ</span><div><b>${status} 처리</b> ${status==='비공개'?'교사용 추천과 메인 노출에서 즉시 제외됩니다.':'검수 완료된 자료모음을 교사용 서비스에 공개합니다.'}</div></div><div class="field"><label>처리 사유 <em>*</em></label><textarea id="statusReason"></textarea></div>`,blocked?`<button class="btn" data-close-modal>확인</button>`:`<button class="btn" data-close-modal>취소</button><button class="btn ${status==='비공개'?'danger':'primary'}" data-confirm-collection-status="${id}" data-next-status="${status}">${status}</button>`)}
function confirmCollectionStatus(id,status){const c=getCollection(id),reason=document.getElementById('statusReason')?.value.trim();if(!c||!reason){toast('처리 사유를 입력해 주세요.',true);return}const before=c.status;c.status=status;c.updated=TODAY;c.owner=ADMIN;if(status==='비공개'){c.main=false;db.exposure.collections.fixed=db.exposure.collections.fixed.filter(x=>x!==id);db.exposure.collections.random=db.exposure.collections.random.filter(x=>x!==id)}audit(id,`자료모음 ${status}`,before,status,reason);closeModal();render();toast(`자료모음을 ${status} 처리했습니다.`)}
function confirmCollectionDelete(id){const reason=document.getElementById('deleteReason').value.trim();if(!reason){toast('삭제 사유를 입력해 주세요.',true);return}const i=db.collections.findIndex(x=>x.id===id);if(i<0)return;const c=db.collections[i];db.collections.splice(i,1);db.exposure.collections.fixed=db.exposure.collections.fixed.filter(x=>x!==id);db.exposure.collections.random=db.exposure.collections.random.filter(x=>x!==id);db.monthly.forEach(k=>k.collectionIds=k.collectionIds.filter(x=>x!==id));db.season.forEach(k=>k.collectionIds=k.collectionIds.filter(x=>x!==id));audit(id,'자료모음 삭제',c,'삭제',reason);closeModal();render();toast('자료모음을 삭제했습니다.')}
function readCollectionEditor(mode){const c=ui.editorCollection;if(!c)return null;syncCollectionEditor();const name=c.name.trim(),intro=c.intro.trim();if(!name||!intro){toast('자료모음명과 소개 문구는 필수입니다.',true);return null}if(!c.flow.length){toast('놀이 구성 단계를 한 개 이상 등록해 주세요.',true);return null}c.name=name;c.intro=intro;c.status=mode==='review'?'검수대기':c.status;c.validity=c.materials.some(id=>!db.contentCatalog.find(x=>x.id===id)?.active)?'연결자료 오류':'정상';if(c.status==='공개'&&c.validity!=='정상'){toast('비공개 콘텐츠가 연결되어 있어 공개할 수 없습니다.',true);return null}return c}
function saveCollection(mode){const c=readCollectionEditor(mode);if(!c)return;const old=getCollection(c.id),before=old?clone(old):'신규';if(old)Object.assign(old,c,{updated:TODAY,owner:ADMIN});else{c.id='PKG-'+String(Math.max(...db.collections.map(x=>Number(x.id.split('-')[1])||0))+1);Object.assign(c,{main:false,views:0,uses:0,created:TODAY,updated:TODAY,owner:ADMIN});db.collections.unshift(c)}if(c.status!=='공개'){c.main=false;db.exposure.collections.fixed=db.exposure.collections.fixed.filter(x=>x!==c.id);db.exposure.collections.random=db.exposure.collections.random.filter(x=>x!==c.id)}audit(c.id,old?'자료모음 수정':'자료모음 등록',before,c,mode==='review'?'검수 요청':'임시 저장');closeDrawer();render();toast(mode==='review'?'검수 대기열에 등록했습니다.':'자료모음을 저장했습니다.')}
function openContentSearch(){const c=ui.editorCollection,q='';openModal('기존 자료 찾기','키드키즈에 등록된 자료를 찾아 현재 자료모음에 연결합니다.',`<div class="filter" style="padding:0 0 12px;border:0">${filterGroup('자료 검색',`<input class="input search" id="contentSearchQ" placeholder="자료명 또는 자료번호">`)}${filterGroup('자료 유형',`<select class="select" id="contentSearchType"><option>전체</option>${['활동계획안','활동지','컷도안','영상','동요','클립자료'].map(x=>`<option>${x}</option>`).join('')}</select>`)}<button class="btn small" data-run-content-search>검색</button></div><div id="contentSearchResults">${contentSearchResults('', '전체',c)}</div>`,`<button class="btn" data-close-modal>완료</button>`,true)}
function contentSearchResults(q,type,c){const list=db.contentCatalog.filter(x=>(!q||`${x.name} ${x.id}`.toLowerCase().includes(q.toLowerCase()))&&(type==='전체'||x.type===type));return `<div class="table-wrap"><table class="table"><thead><tr><th>미리보기</th><th>자료번호</th><th>자료명</th><th>유형</th><th>대상 연령</th><th>사용 상태</th><th>연결</th></tr></thead><tbody>${list.map(x=>`<tr><td><span class="thumb">${x.thumb}</span></td><td>${x.id}</td><td>${x.name}</td><td>${x.type}</td><td>${x.age}</td><td>${tag(x.active?'사용 가능':'비공개')}</td><td><button class="btn small" data-link-content="${x.id}" ${c.materials.includes(x.id)?'disabled':''}>${c.materials.includes(x.id)?'연결됨':'연결'}</button></td></tr>`).join('')}</tbody></table></div>`}

function saveExposure(){
  if(ui.tab==='collections'){
    const settings=db.exposure.collections;
    const before=clone(settings);
    const total=Number(document.getElementById('exTotal').value);
    const fixedCount=Number(document.getElementById('exFixedCount').value);
    const randomCount=Number(document.getElementById('exRandomCount').value);
    if(total!==fixedCount+randomCount){toast('전체 노출 개수는 고정+랜덤 개수와 같아야 합니다.',true);return}
    Object.assign(settings,{
      mode:document.getElementById('exMode').value,age:document.getElementById('exAge').value,
      start:document.getElementById('exStart').value,end:document.getElementById('exEnd').value,total,fixedCount,randomCount
    });
    audit('메인 추천 자료모음','편성 저장',before,settings,'메인 노출 운영');
  }else{
    const season=ui.tab==='season';
    const rows=keywordExposureRows(season?'season':'monthly').map(({entry})=>entry);
    audit(season?'시즌·이슈 키워드':'월별 일반 키워드','편성 저장','편집 전',rows,'메인 노출 운영');
  }
  render();
  toast('메인 편성을 저장했습니다.');
}
function mainPreview(includePhaseTwo=false){
  const month=Number(db.exposure.month.split('-')[1]);
  const monthly=keywordExposureRows('monthly').filter(({keyword})=>keyword.enabled&&keyword.month===month);
  const season=includePhaseTwo?keywordExposureRows('season').filter(({keyword})=>keyword.enabled):[];
  const chips=[...monthly,...season].map(({keyword})=>`<span class="preview-keyword">${esc(keyword.display)}</span>`).join('');
  let collections='';
  if(includePhaseTwo){
    const settings=db.exposure.collections;
    const fixed=settings.fixed.map(getCollection).filter(Boolean);
    const random=settings.random.map(getCollection).filter(c=>c&&c.status==='공개'&&!settings.fixed.includes(c.id))
      .sort(()=>.5-Math.random()).slice(0,settings.randomCount);
    const cards=[...fixed,...random].slice(0,settings.total).map(collection=>`<div class="preview-card">
      <span class="preview-mark">${settings.fixed.includes(collection.id)?'고정':'랜덤'}</span>
      <b>${collection.thumb} ${esc(collection.name)}</b><p>${esc(collection.intro)}</p>
    </div>`).join('');
    collections=`<div class="preview-grid">${cards||empty('노출 자료모음 없음','편성 조건을 확인해 주세요.')}</div>`;
  }
  openModal(includePhaseTwo?'교사용 메인 미리보기 (2차)':'1차 교사용 메인 미리보기',
    includePhaseTwo?'시즌·이슈 키워드와 추천 자료모음이 포함된 편성입니다.':'월별 일반 키워드 편성입니다.',
    `<div class="preview-frame">
      <div class="preview-head"><span>${db.exposure.month} 추천 편성</span><b>선생님, 어떤 놀이를 준비할까요?</b><span>연령과 월을 선택하고 추천 키워드를 확인해 보세요.</span></div>
      ${chips?`<div class="preview-keywords">${chips}</div>`:empty('편성된 키워드 없음','사용할 키워드를 먼저 추가해 주세요.')}
      ${collections}
    </div>`,`<button class="btn" data-close-modal>닫기</button>`,true);
}
function chooseFixed(){const candidates=db.collections.filter(c=>c.status==='공개'&&!db.exposure.collections.fixed.includes(c.id));openModal('고정 노출 자료모음 선택','공개 상태 자료모음만 선택할 수 있습니다.',`<div class="flow-list">${candidates.map(c=>`<div class="flow-item"><span class="flow-num">${c.thumb}</span><div><b>${esc(c.name)}</b><span>${c.id} · 활용 ${number(c.uses)}</span></div><button class="btn small" data-confirm-add-fixed="${c.id}">추가</button></div>`).join('')||empty('추가 후보 없음','모든 공개 자료모음이 이미 고정 편성되었습니다.')}</div>`,`<button class="btn" data-close-modal>닫기</button>`)}

function performMemberAction(){const f=document.getElementById('memberActionForm'),v=formData('memberActionForm'),m=db.members.find(x=>x.no===f.dataset.member),amount=Number(v.amount);if(!amount||!v.reason.trim()){toast('변동 횟수와 처리 사유는 필수입니다.',true);return}const before=freeRemain(m),type=f.dataset.action;let delta=type==='revoke'?-amount:amount;if(type==='restore'&&v.request&&!db.requests.some(r=>r.id===v.request&&r.memberNo===m.no)){toast('해당 회원의 이용번호를 확인해 주세요.',true);return}if(type==='revoke'&&m.freeExtra<amount){toast('기본 무료 3회는 회수할 수 없습니다. 추가 지급·복구된 잔여 횟수만 회수할 수 있습니다.',true);return}if(type==='grant'||type==='restore')m.freeExtra+=amount;else m.freeExtra-=amount;const after=freeRemain(m),labels={grant:'추가 지급',restore:'복구',revoke:'회수'};db.ledger.unshift({id:'LG-'+String(Date.now()).slice(-7),memberNo:m.no,date:now(),type:labels[type],amount:delta,before,after,request:v.request||'',reason:v.reason.trim(),admin:ADMIN});audit(m.no,`무료 이용권 ${labels[type]}`,before,after,v.reason.trim());closeModal();ui.memberTab='ledger';openMemberDetail(m.no);toast(`${labels[type]} 처리를 저장했습니다.`)}

function runSearchTest(){const v=formData('searchTestForm'),catalog=db.contentCatalog.filter(x=>x.active).slice(0,4),recs=db.collections.filter(c=>c.status==='공개'&&(c.month===Number(v.month)||c.keywords.some(k=>k.includes(v.keyword)))).slice(0,2);ui.filters.testKeyword=v.keyword;ui.filters.testNatural=v.natural;ui.filters.testAge=v.age;ui.searchResult={id:'TMP-'+Date.now(),date:now(),keyword:v.keyword,age:v.age,month:Number(v.month),model:v.model,time:1380,parsed:{연령:v.age,월:`${v.month}월`,키워드:v.keyword,'자연어 입력':v.natural,'놀이 방향':v.direction},extracted:[v.keyword,'관찰','놀이'],expanded:[v.keyword+' 활동','관련 자연물'],materials:catalog.map((x,i)=>({...x,score:(.94-i*.08).toFixed(2),match:i<2?'직접 일치':i===2?'연계':'확장'})),recommended:recs.map(c=>c.id),flow:(recs[0]?.flow||[]).map(x=>x.title),eval:'',opinion:''};render()}
function saveSearchTest(){const r=ui.searchResult;if(!r||!r.eval){toast('적합·애매·부적합 평가를 선택해 주세요.',true);return}r.opinion=document.getElementById('testOpinion').value.trim();db.searchTests.unshift({id:'TEST-'+String(Date.now()).slice(-7),date:r.date,keyword:r.keyword,age:r.age,month:r.month,model:r.model,resultCount:r.materials.length,eval:r.eval,opinion:r.opinion,result:clone(r)});audit('AI 검색 테스트','평가 저장','-',r.eval,r.opinion||'검색 품질 평가');persist();ui.tab='history';ui.searchResult=null;render();toast('테스트 평가를 저장했습니다.')}
function openResetDemo(){openModal('예시 정보 초기화','이 화면에서 등록하거나 수정한 내용을 처음 상태로 되돌립니다.',`<div class="notice error"><span>!</span><div><b>초기화 후 복구할 수 없습니다.</b> 키워드·자료모음·노출 편성·이용권 처리·평가·변경 이력이 모두 처음 상태로 돌아갑니다.</div></div><div class="field"><label>확인을 위해 ‘초기화’를 입력해 주세요.</label><input id="resetConfirm" autocomplete="off"></div>`,`<button class="btn" data-close-modal>취소</button><button class="btn danger" data-confirm-reset-demo>초기화</button>`)}
function resetDemo(){if(document.getElementById('resetConfirm')?.value.trim()!=='초기화'){toast('‘초기화’를 정확히 입력해 주세요.',true);return}db=normalizeDisplayData(seedDB());fillQualityExamples(db);persist();localStorage.removeItem(FEEDBACK_KEY);ui.view='dashboard';ui.tab='';ui.filters={};ui.searchResult=null;ui.page=1;ui.selected.clear();closeModal();render();toast('예시 정보와 사용자 평가를 처음 상태로 되돌렸습니다.')}
function processError(request){const e=db.errors.find(x=>x.request===request);if(!e)return;openModal('오류 처리',`${e.request} · ${e.memberId} · ${e.type}`,`<div class="notice error"><span>!</span><div><b>${e.stage}</b> ${esc(e.detail)}</div></div><form id="errorForm" data-request="${request}"><div class="field"><label>처리 상태</label><select name="status"><option>처리완료</option><option>확인중</option></select></div><div class="field" style="margin-top:10px"><label>처리 내역 <em>*</em></label><textarea name="detail"></textarea></div><label style="display:flex;gap:7px;align-items:center;margin-top:10px;font-size:12px"><input type="checkbox" name="recover" ${e.deducted&&!e.recovered?'':'disabled'}> 차감 1회 복구</label></form>`,`<button class="btn" data-close-modal>취소</button><button class="btn primary" data-confirm-error>처리 저장</button>`)}
function confirmError(){const f=document.getElementById('errorForm'),v=formData('errorForm'),e=db.errors.find(x=>x.request===f.dataset.request);if(!v.detail.trim()){toast('처리 내역을 입력해 주세요.',true);return}const before=clone(e);e.status=v.status;e.detail=v.detail.trim();if(v.recover==='on'&&!e.recovered){e.recovered=true;const m=db.members.find(x=>x.id===e.memberId);if(m){const b=freeRemain(m);m.freeExtra+=1;db.ledger.unshift({id:'LG-'+String(Date.now()).slice(-7),memberNo:m.no,date:now(),type:'복구',amount:1,before:b,after:b+1,request:e.request,reason:v.detail.trim(),admin:ADMIN})}}audit(e.request,'오류 처리',before,e,v.detail.trim());closeModal();render();toast('오류 처리를 저장했습니다.')}

function exportData(type){
  if(type==='keywords')downloadCSV('keywords.csv',(ui.tab==='season'?db.season:db.monthly).map(x=>({관리번호:x.id,노출명:x.display,검색어:x.query,상태:x.enabled?'사용':'미사용',수정일:x.updated})));
  else if(type==='collections')downloadCSV('collections.csv',db.collections.map(c=>({관리번호:c.id,자료모음명:c.name,제작유형:c.type,연령:c.age,월:c.month,자료수:c.materials.length,상태:c.status,조회:c.views,활용:c.uses,연결상태:c.validity})));
  else if(type==='members')downloadCSV('member-ai-usage.csv',db.members.map(m=>({회원번호:m.no,회원계정:m.id,회원명:m.name,키드키즈멤버십:m.kidsMembership,AI이용권:m.aiStatus,무료사용:`${m.freeUsed}/${m.freeBase}`,추가지급:m.freeExtra,무료잔여:freeRemain(m),유료이용:m.paidUses,최근이용:m.lastUse})));
  else if(type==='passes')downloadCSV('ai-pass-orders.csv',db.passes.map(p=>({주문번호:p.order,회원계정:p.memberId,회원명:p.name,키드키즈멤버십:p.kidsMembership,상품명:p.product,구매일:p.purchase,금액:p.price||'확인 전',시작일:p.start,만료일:p.expiry,이용권상태:p.passStatus,결제상태:p.payStatus})));
  else if(type==='search')downloadCSV('search-tests.csv',db.searchTests.map(t=>({확인번호:t.id,일시:t.date,검색어:t.keyword,연령:t.age,월:t.month,추천방식:t.model,결과수:t.resultCount,평가:t.eval,의견:t.opinion})));
  else if(type==='feedbacks')downloadCSV('user-result-feedback.csv',feedbacks().map(f=>({평가번호:f.feedbackId,회원계정:f.memberId,이용번호:f.requestId,결과번호:f.resultId,검색어:f.query,검색조건:Object.values(f.conditions||{}).filter(Boolean).join(' · '),추천방식:f.model,키드키즈멤버십:f.kidsMembership,AI이용권:f.aiPassStatus,이용구분:f.chargeType,차감여부:f.deducted?'차감':'미차감',평가:f.sentiment==='positive'?'긍정':'부정',부정사유:(f.reasons||[]).join('|'),추가의견:f.comment,평가일시:f.createdAt,수정일시:f.updatedAt,검토상태:f.reviewStatus,검토사유:f.reviewMemo,복구여부:f.recovered?'복구':'미복구'})));
  else if(type==='audits')downloadCSV('admin-audit.csv',db.audits.map(a=>({일시:a.date,관리자:a.admin,대상:a.target,유형:a.type,변경전:a.before,변경후:a.after,사유:a.reason})));
  else if(type==='stats')downloadCSV('service-stats.csv',rangeFilterRequests().map(r=>({이용번호:r.id,회원계정:r.memberId,일시:r.date,검색어:r.query,멤버십:r.kidsMembership,이용구분:r.charge,단계:r.step,결과:r.result,추천방식:r.model})));
  else if(type==='dashboard'){const s=dashboardStats();downloadCSV('dashboard-metrics.csv',Object.entries(s).map(([k,v])=>({지표:k,값:v})))}
}

document.addEventListener('input',e=>{const k=e.target.dataset.filter;if(k)ui.filters[k]=e.target.value});
document.addEventListener('change',e=>{const k=e.target.dataset.filter;if(k)ui.filters[k]=e.target.value;if(e.target.matches('[data-page-size]')){ui.pageSize=Number(e.target.value);ui.page=1;render()}});
document.addEventListener('click',e=>{
  const view=e.target.closest('[data-view]');if(view){const next=view.dataset.nextTab||'';if(view.dataset.view==='stats')ui.statsTab=next||'usage';else ui.tab=next;navigate(view.dataset.view);return}
  if(e.target.closest('[data-close-modal]')){closeModal();if(ui.editorCollection&&document.getElementById('drawerWrap').classList.contains('open')&&document.getElementById('ceName'))refreshCollectionEditor();return}
  if(e.target.closest('[data-close-drawer]')){closeDrawer();return}
  const tab=e.target.closest('[data-tab]');if(tab){if(tab.dataset.tabScope==='member'){ui.memberTab=tab.dataset.tab;openMemberDetail(document.getElementById('drawerWrap').dataset.member)}else{ui.tab=tab.dataset.tab;ui.page=1;ui.selected.clear();render()}return}
  const month=e.target.closest('[data-month]');if(month){ui.month=Number(month.dataset.month);ui.page=1;ui.selected.clear();render();return}
  const page=e.target.closest('[data-page]');if(page){ui.page=Number(page.dataset.page);render();return}
  if(e.target.closest('[data-search-apply]')){ui.page=1;ui.selected.clear();render();return}
  if(e.target.closest('[data-reset-filter]')){ui.filters={};ui.page=1;ui.selected.clear();render();return}
  const one=e.target.closest('[data-select-id]');if(one){one.checked?ui.selected.add(one.dataset.selectId):ui.selected.delete(one.dataset.selectId);render();return}
  if(e.target.closest('[data-check-all]')){const checks=[...document.querySelectorAll('[data-select-id]')],on=e.target.checked;checks.forEach(c=>on?ui.selected.add(c.dataset.selectId):ui.selected.delete(c.dataset.selectId));render();return}
  const metricRoute=e.target.closest('[data-metric-route]');if(metricRoute){const [v,f]=metricRoute.dataset.metricRoute.split(':');ui.filters={};if(v==='members'){if(f==='exhausted')ui.filters.memberFree='소진';if(f==='noPurchase'){ui.filters.memberFree='소진';ui.filters.memberAI='미구매'}if(f==='active')ui.filters.memberAI='이용중'}if(v==='search'){ui.tab='errors'}if(v==='stats')ui.statsTab=f;navigate(v);return}
  const exp=e.target.closest('[data-export]');if(exp){exportData(exp.dataset.export);return}

  const ke=e.target.closest('[data-keyword-edit]');if(ke){openKeywordEditor(ke.dataset.keywordEdit);return}
  const kd=e.target.closest('[data-keyword-delete]');if(kd){deleteKeyword(kd.dataset.keywordDelete);return}
  const ckd=e.target.closest('[data-confirm-keyword-delete]');if(ckd){confirmKeywordDelete(ckd.dataset.confirmKeywordDelete);return}
  if(e.target.closest('[data-save-keyword]')){saveKeyword();return}
  const bk=e.target.closest('[data-bulk-keyword]');if(bk){bulkKeywords(bk.dataset.bulkKeyword);return}
  const mo=e.target.closest('[data-order]');if(mo){moveKeyword(mo.dataset.source,mo.dataset.id,mo.dataset.order);return}
  const st=e.target.closest('[data-search-test]');if(st){goSearchTest(st.dataset.searchTest);return}
  if(e.target.closest('[data-search-test-form]')){const q=document.querySelector('#keywordForm [name=query]')?.value||'';goSearchTest(q);return}

  const cp=e.target.closest('[data-collection-preview]');if(cp){collectionPreview(cp.dataset.collectionPreview);return}
  const ce=e.target.closest('[data-collection-edit]');if(ce){openCollectionEditor(ce.dataset.collectionEdit);return}
  const cs=e.target.closest('[data-collection-status]');if(cs){changeCollectionStatus(cs.dataset.collectionStatus,cs.dataset.nextStatus);return}
  const ccs=e.target.closest('[data-confirm-collection-status]');if(ccs){confirmCollectionStatus(ccs.dataset.confirmCollectionStatus,ccs.dataset.nextStatus);return}
  const cc=e.target.closest('[data-collection-clone]');if(cc){cloneCollection(cc.dataset.collectionClone);return}
  const cd=e.target.closest('[data-collection-delete]');if(cd){deleteCollection(cd.dataset.collectionDelete);return}
  const ccd=e.target.closest('[data-confirm-collection-delete]');if(ccd){confirmCollectionDelete(ccd.dataset.confirmCollectionDelete);return}
  const sc=e.target.closest('[data-save-collection]');if(sc){saveCollection(sc.dataset.saveCollection);return}
  if(e.target.closest('[data-collection-live-preview]')){syncCollectionEditor();openModal('편집 내용 미리보기','아직 저장되지 않은 현재 편집 상태입니다.',previewCollection(ui.editorCollection,'미저장'),`<button class="btn" data-close-modal>닫기</button>`,true);return}
  if(e.target.closest('[data-add-flow]')){syncCollectionEditor();ui.editorCollection.flow.push({title:`활동 ${ui.editorCollection.flow.length+1}`,desc:'활동 설명을 입력해 주세요.',question:'',point:''});refreshCollectionEditor();return}
  const rf=e.target.closest('[data-remove-flow]');if(rf){syncCollectionEditor();ui.editorCollection.flow.splice(Number(rf.dataset.removeFlow),1);refreshCollectionEditor();return}
  if(e.target.closest('[data-open-content-search]')){syncCollectionEditor();openContentSearch();return}
  if(e.target.closest('[data-run-content-search]')){document.getElementById('contentSearchResults').innerHTML=contentSearchResults(document.getElementById('contentSearchQ').value,document.getElementById('contentSearchType').value,ui.editorCollection);return}
  const lc=e.target.closest('[data-link-content]');if(lc){if(!ui.editorCollection.materials.includes(lc.dataset.linkContent))ui.editorCollection.materials.push(lc.dataset.linkContent);document.getElementById('contentSearchResults').innerHTML=contentSearchResults(document.getElementById('contentSearchQ').value,document.getElementById('contentSearchType').value,ui.editorCollection);toast('자료를 연결했습니다.');return}
  const mp=e.target.closest('[data-material-preview]');if(mp){const m=db.contentCatalog.find(x=>x.id===mp.dataset.materialPreview);if(m)openModal('연결 자료 미리보기',`자료번호 ${m.id} · 키드키즈 등록 자료`,`<div class="preview-frame"><div class="preview-head"><span>${m.type}</span><b>${m.thumb} ${esc(m.name)}</b><span>${m.age} · ${m.active?'현재 사용 가능':'비공개 자료'}</span></div></div>`,`<button class="btn" data-close-modal>닫기</button>`);return}
  const morder=e.target.closest('[data-material-order]');if(morder){syncCollectionEditor();const arr=ui.editorCollection.materials,i=arr.indexOf(morder.dataset.materialId),j=morder.dataset.materialOrder==='up'?i-1:i+1;if(i>=0&&j>=0&&j<arr.length)[arr[i],arr[j]]=[arr[j],arr[i]];refreshCollectionEditor();return}
  const uc=e.target.closest('[data-unlink-content]');if(uc){syncCollectionEditor();ui.editorCollection.materials=ui.editorCollection.materials.filter(x=>x!==uc.dataset.unlinkContent);refreshCollectionEditor();return}

  if(e.target.closest('[data-save-exposure]')){saveExposure();return}
  if(e.target.closest('[data-main-preview]')){mainPreview(ui.tab!=='keywords');return}
  if(e.target.closest('[data-load-month-keywords]')){
    const month=document.getElementById('exMonth').value;
    if(!month){toast('적용 연월을 선택해 주세요.',true);return}
    const before=keywordExposureRows('monthly').map(({entry})=>entry);
    const monthly=monthlyExposureRows(db.monthly,month,'예약');
    db.exposure.month=month;
    db.exposure.keywords=[...monthly,...db.exposure.keywords.filter(entry=>entry.source!=='monthly')];
    audit('월별 일반 키워드','월별 키워드 불러오기',before,monthly,month);
    render();
    toast('월별 키워드를 불러왔습니다.');
    return;
  }
  const ea=e.target.closest('[data-ex-add]');
  if(ea){
    const {source,exAdd:id}=ea.dataset;
    const keyword=getKeyword(source,id);
    const rows=keywordExposureRows(source);
    if(!keyword?.enabled||rows.some(({entry})=>entry.id===id))return;
    const dates=source==='season'?{start:keyword.start,end:keyword.end}:keywordMonthRange(db.exposure.month);
    const order=(rows[rows.length-1]?.entry.order||0)+1;
    db.exposure.keywords.push({source,id,order,...dates,status:'예약'});
    persist();
    render();
    return;
  }
  const er=e.target.closest('[data-ex-remove]');
  if(er){
    db.exposure.keywords=db.exposure.keywords.filter(entry=>entry.id!==er.dataset.exRemove||entry.source!==er.dataset.source);
    persist();
    render();
    return;
  }
  const eo=e.target.closest('[data-ex-order]');
  if(eo){
    const rows=keywordExposureRows(eo.dataset.source);
    const index=rows.findIndex(({entry})=>entry.id===eo.dataset.id);
    const next=index+(eo.dataset.exOrder==='up'?-1:1);
    if(index<0||next<0||next>=rows.length)return;
    [rows[index],rows[next]]=[rows[next],rows[index]];
    rows.forEach(({entry},i)=>entry.order=i+1);
    persist();
    render();
    return;
  }
  if(e.target.closest('[data-add-fixed]')){chooseFixed();return}
  const af=e.target.closest('[data-confirm-add-fixed]');if(af){db.exposure.collections.fixed.push(af.dataset.confirmAddFixed);db.exposure.collections.random=db.exposure.collections.random.filter(x=>x!==af.dataset.confirmAddFixed);persist();closeModal();render();return}
  const rfix=e.target.closest('[data-remove-fixed]');if(rfix){db.exposure.collections.fixed=db.exposure.collections.fixed.filter(x=>x!==rfix.dataset.removeFixed);persist();render();return}
  const ar=e.target.closest('[data-add-random]');if(ar){if(!db.exposure.collections.random.includes(ar.dataset.addRandom))db.exposure.collections.random.push(ar.dataset.addRandom);persist();render();return}
  const rr=e.target.closest('[data-remove-random]');if(rr){db.exposure.collections.random=db.exposure.collections.random.filter(x=>x!==rr.dataset.removeRandom);persist();render();return}
  if(e.target.closest('[data-random-test]')){mainPreview(true);return}

  const md=e.target.closest('[data-member-detail]');if(md){ui.memberTab='usage';openMemberDetail(md.dataset.memberDetail);return}
  const ma=e.target.closest('[data-member-action]');if(ma){memberActionModal(ma.dataset.memberAction,ma.dataset.memberNo);return}
  if(e.target.closest('[data-confirm-member-action]')){performMemberAction();return}
  const em=e.target.closest('[data-export-member]');if(em){const no=em.dataset.exportMember;downloadCSV(`member-${no}-usage.csv`,db.requests.filter(r=>r.memberNo===no));return}

  if(e.target.closest('[data-run-search-test]')){runSearchTest();return}
  const ev=e.target.closest('[data-eval]');if(ev){ui.searchResult.eval=ev.dataset.eval;document.querySelectorAll('[data-eval]').forEach(b=>b.classList.toggle('active',b===ev));return}
  if(e.target.closest('[data-save-search-test]')){saveSearchTest();return}
  const td=e.target.closest('[data-test-detail]');if(td){const t=db.searchTests.find(x=>x.id===td.dataset.testDetail);if(t){ui.searchResult=clone(t.result);openModal('추천 결과 확인 상세',`${t.id} · ${t.date} · 저장 당시 결과 · 결과 비교와 상세 평가는 2차`,searchResultHtml(ui.searchResult),`<button class="btn" data-close-modal>닫기</button>`,true)}return}
  if(e.target.closest('[data-compare-tests]')){const arr=db.searchTests.filter(x=>ui.selected.has(x.id));openModal('검색 테스트 결과 비교',`${arr.length}개 결과`,arr.map(x=>`<div class="subcard"><h3>${x.id} · ${x.keyword} ${tag(x.eval||'미평가')}</h3><p>모델 ${x.model} · 결과 ${x.resultCount}종 · ${esc(x.opinion||'의견 없음')}</p></div>`).join(''),`<button class="btn" data-close-modal>닫기</button>`,true);return}
  const fd=e.target.closest('[data-feedback-detail]');if(fd){openFeedbackDetail(fd.dataset.feedbackDetail);return}
  if(e.target.closest('[data-confirm-feedback-review]')){confirmFeedbackReview();return}
  const ep=e.target.closest('[data-error-process]');if(ep){processError(ep.dataset.errorProcess);return}
  if(e.target.closest('[data-confirm-error]')){confirmError();return}

  const stb=e.target.closest('[data-stats-tab]');if(stb){ui.statsTab=stb.dataset.statsTab;render();return}
  const sr=e.target.closest('[data-stats-range]');if(sr){ui.statsRange=sr.dataset.statsRange;if(ui.statsRange==='직접 선택'){toast('현재 화면에서는 최근 30일 기준으로 표시합니다.')}render();return}

  if(e.target.closest('[data-reset-demo]')){openResetDemo();return}
  if(e.target.closest('[data-confirm-reset-demo]')){resetDemo();return}
  const pt=e.target.closest('[data-policy-toggle]');if(pt){const k=pt.dataset.policyToggle,before=db.policy[k];db.policy[k]=!before;audit('운영 정책',k,before,db.policy[k],'정책 토글 변경');render();return}
  const pa=e.target.closest('[data-policy-action]');if(pa){const k=pa.dataset.policyAction,before=db.policy.actions[k];db.policy.actions[k]=!before;audit('차감 정책',k,before,db.policy.actions[k],'정책 검토 상태 변경');render();return}
  if(e.target.closest('[data-save-policy]')){const before=clone(db.policy);Object.assign(db.policy,{freeBase:Math.max(0,Number(document.getElementById('polBase').value)||0),target:document.getElementById('polTarget').value,grantTime:document.getElementById('polGrant').value,cycle:document.getElementById('polCycle').value,applyDate:document.getElementById('polDate').value,applyTarget:document.getElementById('polApply').value});audit('무료 이용 정책','정책 저장',before,db.policy,'운영 정책 변경');render();toast('정책을 저장했습니다.');return}
  const ad=e.target.closest('[data-audit-detail]');if(ad){const a=db.audits.find(x=>x.id===ad.dataset.auditDetail);if(a)openModal('관리자 변경 이력 상세',`${a.id} · ${a.date}`,`<div class="form-grid"><div class="field"><label>관리자</label><input value="${esc(a.admin)}" readonly></div><div class="field"><label>변경 대상</label><input value="${esc(a.target)}" readonly></div><div class="field full"><label>변경 전</label><textarea readonly>${esc(a.before)}</textarea></div><div class="field full"><label>변경 후</label><textarea readonly>${esc(a.after)}</textarea></div><div class="field full"><label>처리 사유</label><textarea readonly>${esc(a.reason)}</textarea></div></div>`,`<button class="btn" data-close-modal>닫기</button>`);return}
});

document.getElementById('modalWrap').addEventListener('click',e=>{if(e.target.id==='modalWrap')closeModal()});
document.getElementById('drawerWrap').addEventListener('click',e=>{if(e.target.id==='drawerWrap')closeDrawer()});
document.addEventListener('keydown',e=>{if(e.key==='Escape'){closeModal();closeDrawer()}});
window.addEventListener('storage',e=>{if(e.key===FEEDBACK_KEY){render();if(ui.view==='search'&&ui.tab==='feedback')toast('교사용 화면의 새 피드백을 반영했습니다.')}});

render();
