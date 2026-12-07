(function(){
  var icon=function(name){
    var paths={
      back:'<path d="M15 18l-6-6 6-6"/>',
      users:'<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/>',
      clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
      file:'<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6M8 13h8M8 17h6"/>',
      calendar:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 10h18"/>',
      pen:'<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L8 18l-4 1 1-4z"/>',
      cart:'<circle cx="9" cy="20" r="1"/><circle cx="19" cy="20" r="1"/><path d="M3 4h2l2.5 11h10l2-8H6"/>',
      heart:'<path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8l1.1 1.1L12 21l7.8-7.5 1.1-1.1a5.5 5.5 0 0 0-.1-7.8z"/>',
      target:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4"/><path d="M12 8V4"/>',
      book:'<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20V4H6.5A2.5 2.5 0 0 0 4 6.5z"/><path d="M4 6.5v13M12 4v13"/>',
      folder:'<path d="M3 6a2 2 0 0 1 2-2h5l2 2h7a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>',
      message:'<path d="M21 15a4 4 0 0 1-4 4H8l-5 3 1.5-5A8 8 0 1 1 21 15z"/>',
      image:'<rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="9" cy="10" r="2"/><path d="M21 16l-5-5-9 8"/>',
      bolt:'<path d="M13 2L4 14h7l-1 8 9-12h-7z"/>'
    };
    return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+(paths[name]||'')+'</svg>';
  };

  function markup(){return ''+
  '<div class="kd">'+
    '<div class="kd-shell">'+
      '<nav class="kd-breadcrumb" aria-label="현재 위치">'+
        '<button type="button" onclick="showArchive()">'+icon('back')+' 콘텐츠마켓</button><span>›</span><span id="kdCrumb">수업도구</span><span>›</span><span id="kdCrumb2">콘텐츠 상세</span>'+
      '</nav>'+
      '<div class="kd-layout">'+
        '<main class="kd-maincol">'+
          '<section class="kd-hero kd-card" aria-label="표지와 미리보기">'+
            '<div class="kd-cover-new" id="kdCover">'+
              '<img src="image/content-detail-safe-walk.png" alt="안전한 등원길을 걷는 어린이 일러스트">'+
              '<span id="kdC1" hidden></span><span class="kd-cover-shade"></span>'+
              '<div class="kd-cover-badges"><span>UP</span><span>AI 생성</span></div>'+
              '<div class="kd-cover-copy"><small id="kdCoverCat">수업도구 · PPT</small><strong id="kdCoverTitle">안전한 등원길 게임</strong></div>'+
            '</div>'+
            '<div class="kd-preview">'+
              '<div class="kd-preview-head"><strong>미리보기</strong><span>6종 중 3종</span></div>'+
              '<div class="kd-preview-grid">'+
                '<button class="kd-preview-item is-active" type="button"><span class="kd-preview-thumb"><img src="image/content-detail-safe-walk.png" alt="씨앗 관찰 일지 미리보기"></span><span>수업 자료 미리보기</span></button>'+
                '<button class="kd-preview-item" type="button"><span class="kd-preview-thumb is-card">'+icon('file')+'</span><span>관련 카드 12종</span></button>'+
                '<button class="kd-preview-item" type="button"><span class="kd-preview-thumb is-photo">'+icon('image')+'</span><span>수업 사진 자료</span></button>'+
              '</div>'+
            '</div>'+
          '</section>'+

          '<nav class="kd-tabs-new" aria-label="상세 메뉴">'+
            '<a class="is-active" href="#kd-intro">수업 소개</a><a href="#kd-flow">수업 흐름</a><a href="#kd-mats">포함 자료 6</a><a href="#kd-review">후기 27</a>'+
          '</nav>'+

          '<section class="kd-teacher-card kd-card" aria-labelledby="kd-teacher-h">'+
            '<h2 id="kd-teacher-h" hidden>선생님 소개</h2>'+
            '<div class="kd-teacher-top">'+
              '<span class="kd-avatar kd-av">김</span>'+
              '<div class="kd-teacher-copy"><div class="kd-teacher-name"><strong><span class="kd-tn">김도윤</span> 선생님</strong><span class="kd-level">열매 등급 · Lv.4</span></div><span>부산 해운대어린이집 · 7년차</span></div>'+
              '<div class="kd-teacher-actions"><button type="button" class="primary" data-kd-follow>팔로우</button><button type="button" data-kd-message>✉ 문의하기</button></div>'+
            '</div>'+
            '<div class="kd-stats">'+
              '<div class="kd-stat">'+icon('file')+'<span class="kd-stat-copy"><strong>32</strong><span>등록 자료</span></span></div>'+
              '<div class="kd-stat">'+icon('heart')+'<span class="kd-stat-copy"><strong>1.2천</strong><span>누적 좋아요</span></span></div>'+
              '<div class="kd-stat"><span style="color:#f5b400;font-size:23px">☆</span><span class="kd-stat-copy"><strong>4.8</strong><span>평균 평점</span></span></div>'+
              '<div class="kd-stat">'+icon('users')+'<span class="kd-stat-copy"><strong>1.1만</strong><span>누적 이용</span></span></div>'+
            '</div>'+
          '</section>'+

          '<section class="kd-section kd-card">'+
            '<h2 class="kd-section-title">'+icon('target')+' 수업 한눈에 보기</h2>'+
            '<div class="kd-glance">'+
              '<div class="kd-glance-item"><span class="kd-glance-icon">🌱</span><span class="kd-glance-copy"><span>주제</span><strong>안전한 등원길</strong></span></div>'+
              '<div class="kd-glance-item"><span class="kd-glance-icon">🌱</span><span class="kd-glance-copy"><span>주요 영역</span><strong>일상생활 · 신체운동</strong></span></div>'+
              '<div class="kd-glance-item"><span class="kd-glance-icon">▥</span><span class="kd-glance-copy"><span>연령/시기</span><strong>7세(6세 가능) · 3~4월</strong></span></div>'+
            '</div>'+
          '</section>'+

          '<section class="kd-section kd-card" id="kd-intro" aria-labelledby="kd-intro-h">'+
            '<h2 class="kd-section-title" id="kd-intro-h">'+icon('book')+' 수업 소개</h2>'+
            '<p>아이들이 등원길에서 만날 수 있는 다양한 상황을 놀이로 경험하며, 안전한 등·하원 습관을 자연스럽게 익히는 수업이에요.</p>'+
            '<div class="kd-intro-callout"><strong>◎ 이런 수업을 할 수 있어요</strong><ul><li>실제 등원길 상황을 게임으로 체험하며 안전 규칙을 익혀요.</li><li>횡단보도 신호등, 차량 주변에서 지켜야 할 약속을 알아요.</li><li>역할놀이와 카드 게임으로 즐겁게 반복해요.</li></ul><span class="kd-intro-road"></span></div>'+
            '<div id="kd-flow" style="scroll-margin-top:125px;margin-top:14px"><h3 class="kd-section-title"><span class="purple">◎</span> 수업 목표</h3><div class="kd-goals"><div class="kd-goal"><span>🛡️</span><strong>안전 규칙을 이해하고 실천해요</strong></div><div class="kd-goal"><span>🧑‍🤝‍🧑</span><strong>등·하원 시 지켜야 할 약속을 말해요</strong></div><div class="kd-goal"><span>💗</span><strong>나와 친구의 안전을 소중히 여겨요</strong></div></div></div>'+
            '<div id="kd-mats" style="scroll-margin-top:125px;margin-top:16px"><h3 class="kd-section-title">'+icon('folder')+' 포함 자료 6종</h3><div class="kd-materials">'+
              '<div class="kd-mat"><em>PPT</em><strong>수업 PPT</strong><span>총 20p</span></div><div class="kd-mat"><em>PDF</em><strong>활동지</strong><span>2종</span></div><div class="kd-mat"><em>JPG</em><strong>그림·도안</strong><span>3종</span></div><div class="kd-mat"><em>TXT</em><strong>교사 지도안</strong><span>1종</span></div><div class="kd-mat"><em>MP4</em><strong>시연 영상</strong><span>1종</span></div><div class="kd-mat"><em>ZIP</em><strong>추가자료</strong><span>2종</span></div>'+
            '</div></div>'+
          '</section>'+

          '<section class="kd-section kd-card" id="kd-review" aria-labelledby="kd-review-h">'+
            '<h2 class="kd-section-title" id="kd-review-h">'+icon('message')+' 선생님 후기 (27)</h2>'+
            '<div class="kd-review-summary"><div class="kd-rating-main"><strong>4.5</strong><span class="kd-stars">★★★★<span style="color:#dce5ed">★</span></span></div><div class="kd-bars"><div class="kd-bar-row"><span>5점</span><span class="kd-bar"><i style="width:65%"></i></span><b>65%</b></div><div class="kd-bar-row"><span>4점</span><span class="kd-bar"><i style="width:24%"></i></span><b>24%</b></div><div class="kd-bar-row"><span>3점</span><span class="kd-bar"><i style="width:7%"></i></span><b>7%</b></div><div class="kd-bar-row"><span>2점</span><span class="kd-bar"><i style="width:2%"></i></span><b>2%</b></div><div class="kd-bar-row"><span>1점</span><span class="kd-bar"><i style="width:2%"></i></span><b>2%</b></div></div><button type="button" class="kd-write" data-kd-review>후기 쓰기</button></div>'+
            '<div class="kd-review-list"><article class="kd-review-item"><div class="kd-review-meta"><span class="stars">★★★★★</span><b>김○ 선생님</b><span>7세반</span><span>2026.05.24</span></div><p>아이들이 실제로 경험하는 상황이라 몰입도가 높았어요! 게임 형식이라 반응하기에도 좋아요.</p></article><article class="kd-review-item"><div class="kd-review-meta"><span class="stars">★★★★<span style="color:#dce5ed">★</span></span><b>박○ 선생님</b><span>6세반</span><span>2026.04.18</span></div><p>자료 구성이 알차고 바로 수업에 활용할 수 있어 만족해요.</p></article></div>'+
          '</section>'+

          '<section class="kd-section kd-card" aria-labelledby="kd-more-h"><div class="kd-more-head"><h2 id="kd-more-h">✨ 이 선생님의 다른 자료도 함께 보세요</h2><button type="button">전체보기</button></div><div class="kd-more-grid"><div class="kd-more-item"><div class="kd-more-art">이름표 꾸미기<br>도안 12종 🌷</div><span>무료</span></div><div class="kd-more-item"><div class="kd-more-art">봄 나뭇잎<br>탐색 놀이 🍃</div><span>40P</span></div><div class="kd-more-item"><div class="kd-more-art">빗방울<br>움직임 관찰 🐳</div><span>50P</span></div><div class="kd-more-item"><div class="kd-more-art">곤충 몸 구조<br>탐구 자료 🐞</div><span>60P</span></div></div></section>'+
        '</main>'+

        '<aside class="kd-buy-panel kd-card" aria-label="구매 정보">'+
          '<div><span class="kd-buy-eyebrow" id="kdCat">수업도구 · PPT</span><h1 id="kdTitle">안전한 등원길 게임</h1></div>'+
          '<div class="kd-buy-rating"><b>★</b><strong>4.5</strong><a href="#kd-review">후기 27건</a></div>'+
          '<p class="kd-buy-desc">등·하원길 안전 지킴이!<br>놀이로 배우는 교통안전 수업 패키지예요.</p>'+
          '<div class="kd-buy-meta"><div class="kd-buy-meta-item">'+icon('users')+'<span class="kd-buy-meta-copy"><span>연령</span><strong>7세 (6세 가능)</strong></span></div><div class="kd-buy-meta-item">'+icon('clock')+'<span class="kd-buy-meta-copy"><span>소요시간</span><strong>40분 · 4단계</strong></span></div><div class="kd-buy-meta-item">'+icon('file')+'<span class="kd-buy-meta-copy"><span>자료구성</span><strong>6종</strong></span></div><div class="kd-buy-meta-item">'+icon('calendar')+'<span class="kd-buy-meta-copy"><span>시기</span><strong>3~4월</strong></span></div></div>'+
          '<div class="kd-buy-teacher"><span class="kd-avatar kd-av">김</span><strong><span class="kd-tn">김도윤</span> 선생님</strong><span class="kd-level">열매 Lv.4</span></div>'+
          '<div class="kd-buy-price"><strong>'+icon('bolt')+' <span id="kdPrice">70P</span></strong><span id="kdBal">보유 1,240P</span></div>'+
          '<button type="button" class="kd-primary-action" onclick="openModal(kdCur.title)">'+icon('pen')+' 내 수업으로 담기</button>'+
          '<div class="kd-secondary-actions"><button type="button" id="kdCartBtn" onclick="mkAddCart(kdCur.title);kdSyncCart()">'+icon('cart')+' <span id="kdCartTxt">장바구니</span></button><button type="button" data-kd-favorite>'+icon('heart')+' 찜하기</button></div>'+
          '<div class="kd-purchase-notes"><span>구매한 자료는 마이보관함에서 바로 사용 가능</span><span>교실 수업일 경우 가정연계 자료로도 활용 가능</span><span>AI로 구성된 수업 흐름과 지도팁 제공</span></div>'+
        '</aside>'+
      '</div>'+
    '</div>'+
    '<div class="kd-mobile-buy"><button type="button" aria-label="찜하기" data-kd-favorite>♡</button><button type="button" class="kd-primary-action" onclick="openModal(kdCur.title)"><span id="kdPrice2">70P</span> · 내 수업으로 담기</button></div>'+
  '</div>';
  }

  function install(){
    var view=document.getElementById('view-content-detail');
    if(!view)return;
    var oldTop=view.querySelector('.arch-topbar');
    view.innerHTML=(oldTop?oldTop.outerHTML:'')+markup();

    view.querySelectorAll('.kd-preview-item').forEach(function(btn){btn.addEventListener('click',function(){view.querySelectorAll('.kd-preview-item').forEach(function(x){x.classList.remove('is-active');});btn.classList.add('is-active');});});
    view.querySelectorAll('.kd-tabs-new a').forEach(function(tab){tab.addEventListener('click',function(){view.querySelectorAll('.kd-tabs-new a').forEach(function(x){x.classList.remove('is-active');});tab.classList.add('is-active');});});
    view.querySelectorAll('[data-kd-follow]').forEach(function(btn){btn.addEventListener('click',function(){var on=btn.classList.toggle('is-on');btn.textContent=on?'팔로잉':'팔로우';if(typeof mkToast==='function')mkToast(on?'선생님을 팔로우했어요':'팔로우를 취소했어요');});});
    view.querySelectorAll('[data-kd-favorite]').forEach(function(btn){btn.addEventListener('click',function(){var on=btn.classList.toggle('is-on');if(btn.textContent.trim().indexOf('찜')>=0)btn.lastChild.textContent=on?' 찜했어요':' 찜하기';if(typeof mkToast==='function')mkToast(on?'찜한 자료에 추가했어요':'찜한 자료에서 뺐어요');});});
    var msg=view.querySelector('[data-kd-message]');if(msg)msg.addEventListener('click',function(){if(typeof mkToast==='function')mkToast('문의 작성창을 준비 중이에요');});
    var review=view.querySelector('[data-kd-review]');if(review)review.addEventListener('click',function(){if(typeof mkToast==='function')mkToast('구매 후 후기를 작성할 수 있어요');});
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',install);else install();
})();
