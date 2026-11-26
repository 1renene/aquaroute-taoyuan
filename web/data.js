// 桃園水文化與觀光景點資料庫（整合官方觀光導覽網概念資料）
const SPOTS = [
  {
    id: 'shimen-dam',
    name: '石門水庫大壩',
    subtitle: '大漢溪上游・桃園生命之源',
    category: 'water',
    categoryLabel: '💧 水域主軸（源頭）',
    emoji: '🏔️',
    lat: 24.8115,
    lng: 121.2465,
    stayMinutes: 90,
    eventUrl: 'https://travel.tycg.gov.tw/zh-tw/travel/attraction/326',
    eventUrlLabel: '桃園觀光導覽網｜石門水庫賞楓攻略',
    indoor: false,
    badgeId: 'dam-explorer',
    storyStep: '① 源頭蓄水：桃園所有埤塘與自來水的起點',
    science: {
      kid: {
        title: '水庫就像超級大水壺！',
        content: '石門水庫把山上流下來的雨水「存起來」，這樣不管有沒有下雨，桃園的小朋友每天打開水龍頭就有乾淨的水可以用！冬天還有機會看到超漂亮的紅色楓葉喔🍁。'
      },
      adult: {
        title: '複合型土石壩與北部水資源調度',
        content: '石門水庫於 1964 年完工，總蓄水量約 2 億立方公尺，兼具灌溉、給水、發電、防洪與觀光五大功能。透過桃園大圳與石門大圳兩大動脈，將大漢溪水源輸送至桃園台地各埤塘。'
      }
    },
    quiz: {
      question: '桃園台地上千口埤塘的水源，主要是透過哪兩條大圳從石門水庫引水？',
      options: ['桃園大圳與石門大圳', '濁水溪大圳與嘉南大圳', '瑠公圳與八堡圳'],
      answer: 0
    }
  },
  {
    id: 'bade-pond',
    name: '八德埤塘自然生態公園',
    subtitle: '千塘之鄉的生態綠洲',
    category: 'water',
    categoryLabel: '💧 水域主軸（埤塘）',
    emoji: '🦆',
    lat: 24.9398,
    lng: 121.3075,
    stayMinutes: 60,
    indoor: false,
    badgeId: 'pond-explorer',
    storyStep: '② 千塘蓄流：台地地形造就的「大地的調色盤」',
    science: {
      kid: {
        title: '為什麼桃園有這麼多「大池塘」？',
        content: '因為桃園以前地面坡度斜斜的，雨水很容易流光光！聰明的祖先就挖出好多大池塘（埤塘）來裝雨水，現在這些池塘變成鴨子、翠鳥和小魚的家啦！'
      },
      adult: {
        title: '台地紅土礫石層與多孔隙生態棲地',
        content: '桃園台地因河川襲奪導致集水面積小，先民利用不透水的紅土層開鑿埤塘蓄水灌溉，全盛時期多達上萬口。如今保留的生態公園更成為都會區重要滯洪池與鳥類棲息地。'
      }
    },
    quiz: {
      question: '先民在桃園開鑿大量「埤塘」，最主要的原因是什麼？',
      options: ['為了在池塘裡面賽龍舟', '台地坡度大且缺大河，需蓄水灌溉農田', '為了開採地下水資源'],
      answer: 1
    }
  },
  {
    id: 'qingpu-pond',
    name: '青塘園生態公園',
    subtitle: '桃園大圳 6-8 號池・水岸美學',
    category: 'water',
    categoryLabel: '💧 水域主軸（埤塘）',
    emoji: '🌉',
    lat: 25.0022,
    lng: 121.2041,
    stayMinutes: 60,
    indoor: false,
    badgeId: 'pond-explorer',
    storyStep: '② 千塘蓄流：埤塘與現代美術館的水岸共生',
    science: {
      kid: {
        title: '埤塘變身成超美的公園！',
        content: '青塘園以前是幫農夫種田的大水池，現在變成有白色斜張橋和兒童美術館的公園！夏天還可以來找找青蛙跟水生植物喔。'
      },
      adult: {
        title: '從農業水利設施轉型都市海綿城市',
        content: '青塘園原為桃園大圳 6-8 號灌溉埤塘，經生態工法改造後，保留了調節防洪、微氣候降溫等功能，並結合桃園市立兒童美術館，展現都市水岸再生典範。'
      }
    },
    quiz: {
      question: '青塘園原本是桃園大圳編號幾號的灌溉埤塘？',
      options: ['6-8 號池', '1-1 號池', '99 號池'],
      answer: 0
    }
  },
  {
    id: 'laojie-river',
    name: '老街溪河川教育中心',
    subtitle: '中壢母親之河・開蓋重生故事',
    category: 'water',
    categoryLabel: '💧 水域主軸（河川）',
    emoji: '🏞️',
    lat: 24.9518,
    lng: 121.2175,
    stayMinutes: 75,
    indoor: true,
    badgeId: 'river-watcher',
    storyStep: '③ 河川穿城：從「加蓋臭水溝」重見天日的奇蹟',
    science: {
      kid: {
        title: '這條河以前曾被「蓋上大蓋子」喔！',
        content: '老街溪以前變得很髒、很臭，大人就用大水泥板把它蓋起來當停車場。後來大家一起把蓋子掀開、把水變乾淨，現在有超好玩的溜滑梯跟小魚回來了！'
      },
      adult: {
        title: '全台灣首座河川教育中心與都市開蓋整治',
        content: '中壢老街溪歷經 20 年加蓋時期，2011 年起拆除加蓋並建置礫間淨水設施與污水下水道，成功使嚴重污染河段比率歸零，教育中心內保留了歷史影像與礫間淨化地下觀察廊道。'
      }
    },
    quiz: {
      question: '老街溪河川教育中心內，可以親眼看到哪一種「不用化學藥劑」的淨水設施？',
      options: ['礫間接觸氧化淨水', '煮沸蒸餾系統', '漂白水過濾槽'],
      answer: 0
    }
  },
  {
    id: 'xucuogang',
    name: '許厝港濕地',
    subtitle: '國家級重要濕地・候鳥五星級飯店',
    category: 'water',
    categoryLabel: '💧 水域主軸（海岸濕地）',
    emoji: '🦩',
    lat: 25.0752,
    lng: 121.1895,
    stayMinutes: 60,
    eventUrl: 'https://travel.tycg.gov.tw/zh-tw/travel/attraction/1175',
    eventUrlLabel: '桃園觀光導覽網｜許厝港濕地即時賞鳥',
    indoor: false,
    badgeId: 'reef-guardian',
    storyStep: '④ 河海交會：老街溪出海口的候鳥驛站',
    science: {
      kid: {
        title: '冬天小鳥飛來桃園吃自助餐！',
        content: '許厝港是河流和大海碰面的地方，泥巴裡有好多小螃蟹跟貝類！每年冬天都有黑面琵鷺從好遠的北方飛來這裡休息吃大餐喔。'
      },
      adult: {
        title: '感潮河口濕地與東亞澳候鳥遷徙線',
        content: '位於老街溪與雙溪口溪出海口，面積達 961 公頃。因潮汐帶來豐富底棲生物，成為黑面琵鷺、唐白鷺等珍稀水鳥度冬與過境的關鍵棲地，並設有即時賞鳥影像系統。'
      }
    },
    quiz: {
      question: '許厝港濕地在哪個季節最適合觀察遠道而來的過冬候鳥？',
      options: ['秋冬至早春', '酷熱的盛夏正午', '颱風登陸當天'],
      answer: 0
    }
  },
  {
    id: 'guanxin-reef',
    name: '觀新藻礁保護區',
    subtitle: '世界級千年生物礁・潮間帶教室',
    category: 'water',
    categoryLabel: '💧 水域主軸（海岸藻礁）',
    emoji: '🪸',
    lat: 25.0163,
    lng: 121.0558,
    stayMinutes: 90,
    indoor: false,
    needsTide: true,
    badgeId: 'reef-guardian',
    storyStep: '⑤ 匯入大海：7600 年才長出幾公尺的生態奇蹟',
    science: {
      kid: {
        title: '石頭其實是「海藻蓋的城堡」！',
        content: '藻礁不是普通的石頭，而是「殼狀珊瑚藻」一點一點累積幾千年蓋出來的城堡！退潮的時候，裡面躲著好多彈塗魚、寄居蟹跟小螃蟹，記得不能踩壞它喔。'
      },
      adult: {
        title: '全球罕見的植物造礁生態系',
        content: '不同於動物性的珊瑚礁，桃園藻礁由無節珊瑚藻鈣化堆積而成，每年僅長厚 0.1~0.2 公分。觀新藻礁野生動物保護區面積約 315 公頃，必須於「乾潮前後 2 小時」方能觀察完整潮間帶。'
      }
    },
    quiz: {
      question: '想要安全又清楚地觀察觀新藻礁潮間帶生物，應該挑什麼時候前往？',
      options: ['乾潮前後兩小時', '滿潮海水最高的時候', '半夜漲潮時'],
      answer: 0
    }
  },
  {
    id: 'yongan-conch',
    name: '永安海螺文化體驗園區',
    subtitle: '新屋海客文化・雨天絕佳室內備案',
    category: 'heritage',
    categoryLabel: '🏛️ 古蹟文化',
    emoji: '🐚',
    lat: 24.9839,
    lng: 121.0156,
    stayMinutes: 60,
    indoor: true,
    badgeId: 'culture-walker',
    storyStep: '支線探索：吹海螺牽罟的海洋客家智慧',
    science: {
      kid: {
        title: '為什麼房子長得像一顆大貝殼？',
        content: '以前的客家阿公去海邊捕魚時，會「嗚～嗚～」吹海螺叫大家一起幫忙拉漁網！這個館把海螺變成超大建築，裡面還有互動遊戲可以玩喔！'
      },
      adult: {
        title: '全台唯一海洋客家文化地標',
        content: '建築外型取自客家「吹海螺（噴嘟）」意象，結合「牽罟」、「石滬」與「藻礁」等桃園沿海特色漁業文史展覽，並鄰近新屋綠色隧道自行車道。'
      }
    },
    quiz: {
      question: '早期新屋客家漁民「吹海螺（噴嘟）」主要是為了什麼？',
      options: ['召喚村莊居民一起協力「牽罟」捕魚', '練習音樂比賽', '驅趕海鷗'],
      answer: 0
    }
  },
  {
    id: 'daxi-street',
    name: '大溪老街＆大漢溪渡船頭',
    subtitle: '因水而興的百年河港老城',
    category: 'heritage',
    categoryLabel: '🏛️ 古蹟文化',
    emoji: '🏮',
    lat: 24.8835,
    lng: 121.2873,
    stayMinutes: 90,
    indoor: false,
    badgeId: 'culture-walker',
    storyStep: '支線探索：大漢溪帆船水運帶動的繁華老街',
    science: {
      kid: {
        title: '大溪老街以前竟然有大帆船停靠！',
        content: '一百多年前，大漢溪水很深，載著茶葉和樟腦的大帆船可以從大溪直接開到台北淡水河！老街上漂亮的牌樓就是當時商人們蓋的喔。'
      },
      adult: {
        title: '大漢溪水運興衰與巴洛克牌樓文化',
        content: '清代至日治初期，大溪為大漢溪內河航運終點，透過「水路」將山區茶葉、樟腦運往艋舺與淡水。直到石門水庫興建與桃園大圳截流後，水運才逐漸走入歷史。'
      }
    },
    quiz: {
      question: '早期大溪老街能夠如此繁榮，主要是依靠哪一條河流的帆船水運？',
      options: ['大漢溪', '老街溪', '南崁溪'],
      answer: 0
    }
  },
  {
    id: 'shanyi-robot',
    name: '祥儀機器人夢工廠',
    subtitle: '桃園觀光工廠・科技與雨天首選',
    category: 'factory',
    categoryLabel: '🏭 觀光工廠',
    emoji: '🤖',
    lat: 24.9749,
    lng: 121.3182,
    stayMinutes: 90,
    indoor: true,
    badgeId: 'maker-inspector',
    storyStep: '支線探索：桃園工業大城的科技轉型體驗',
    science: {
      kid: {
        title: '水資源監測也可以靠機器人幫忙！',
        content: '桃園有好多厲害的工廠！在這裡可以看到會跳舞、踢足球的機器人，而且現在桃園的河流和空氣，也都是靠聰明的 AI 機器人幫忙守護喔！'
      },
      adult: {
        title: '從傳統齒輪馬達到智慧城市 AI 應用',
        content: '桃園擁有全台最密集的觀光工廠聚落。本館展示精密齒輪、機器人技術，呼應桃園市政府運用 AI 感測器監控南崁溪水質與工業排煙的智慧治理精神。'
      }
    },
    quiz: {
      question: '桃園市政府目前如何運用科技守護河川水質？',
      options: ['設置 AI 水色與水質連續自動監測站', '派潛水員 24 小時在河底看', '用網子撈起來看'],
      answer: 0
    }
  },
  {
    id: 'daxi-flower-fest',
    name: '【11月當期】大溪月眉花彩節',
    subtitle: '休耕農田大地畫布・官方當期同步活動',
    category: 'seasonal',
    categoryLabel: '🌸 當期季節活動',
    emoji: '🌻',
    lat: 24.8926,
    lng: 121.2948,
    stayMinutes: 90,
    eventUrl: 'https://travel.tycg.gov.tw/zh-tw/event/news',
    eventUrlLabel: '桃園觀光導覽網｜大溪月眉花彩節活動詳情',
    indoor: false,
    badgeId: 'season-chaser',
    storyStep: '季節限定：二期稻作休耕與水圳輪灌的農村美學',
    science: {
      kid: {
        title: '為什麼稻田在秋天會變成彩色花海？',
        content: '農夫伯伯收割完稻米後，讓土地休息一下，撒上波斯菊跟百日草的種子，不僅讓土地變健康，還變成超漂亮的彩色地毯喔！'
      },
      adult: {
        title: '農田休耕綠肥與大漢溪水圳輪灌制度',
        content: '配合桃園農田水利休耕期，大溪月眉休閒農業區將約 11 公頃農田種植景觀綠肥花卉，結合鳳飛飛與陀螺等在地文化意象，是每年 11 月桃園觀光導覽網主推盛事。'
      }
    },
    quiz: {
      question: '桃園花彩節的花海通常利用農田的什麼時期種植？',
      options: ['二期稻作收割後的休耕期', '梅雨季淹水期', '插秧剛種下去的時候'],
      answer: 0
    }
  },
  {
    id: 'hengshan-art',
    name: '橫山書法藝術館',
    subtitle: '桃園大圳 5-8 號池・硯台與墨池美學',
    category: 'heritage',
    categoryLabel: '🏛️ 古蹟文化',
    emoji: '🖌️',
    lat: 25.0210,
    lng: 121.2184,
    stayMinutes: 75,
    eventUrl: 'https://travel.tycg.gov.tw/zh-tw/travel/attraction/1555',
    eventUrlLabel: '桃園觀光導覽網｜橫山書法藝術館',
    indoor: true,
    badgeId: 'culture-walker',
    storyStep: '支線探索：將灌溉埤塘化為「墨池」的建築奇想',
    science: {
      kid: {
        title: '池塘變成超大的「研墨水盤」！',
        content: '古人寫毛筆字需要硯台和墨水，設計師把這座美術館蓋在埤塘旁邊，讓整個大池塘看起來就像裝滿墨水的大硯台，下雨天也不會淋濕喔！'
      },
      adult: {
        title: '台灣首座官方書法主題藝術館與埤塘地景融合',
        content: '建築師潘天壹以公園為「硯台」、桃園大圳 5-8 號埤塘為「墨池」，打造出獲得全球建築獎肯定的水岸文化地標，也是極佳的雨天室內備案。'
      }
    },
    quiz: {
      question: '橫山書法藝術館在建築設計上，將旁邊的桃園大圳 5-8 號埤塘比喻成什麼？',
      options: ['墨池', '游泳池', '魚塭'],
      answer: 0
    }
  },
  {
    id: 'litengfang-house',
    name: '李騰芳古宅',
    subtitle: '國定古蹟・月眉水圳旁的舉人第',
    category: 'heritage',
    categoryLabel: '🏛️ 古蹟文化',
    emoji: '🏯',
    lat: 24.8908,
    lng: 121.2957,
    stayMinutes: 60,
    eventUrl: 'https://travel.tycg.gov.tw/zh-tw/travel/attraction/322',
    eventUrlLabel: '桃園觀光導覽網｜李騰芳古宅',
    indoor: true,
    badgeId: 'culture-walker',
    storyStep: '支線探索：大漢溪水運興盛下的客家舉人宅邸',
    science: {
      kid: {
        title: '古代考上「大官」的人住的房子！',
        content: '李騰芳是大溪超厲害的讀書人（舉人），以前他們家靠大漢溪運米賺錢，房子前面還有半圓形的「風水池」，可以消防救火又能養魚喔！'
      },
      adult: {
        title: '詔安客家二進四護龍建築與半月池水利智慧',
        content: '建於清咸豐年間，宅前設有「半月池」（風水池），在傳統聚落中兼具調節微氣候、蓄水消防與農作灌溉之實用功能。'
      }
    },
    quiz: {
      question: '傳統古宅門前的「半月池」除了風水意義外，還有什麼實用功能？',
      options: ['蓄水消防與調節微氣候', '停放帆船', '用來洗衣服'],
      answer: 0
    }
  },
  {
    id: 'choco-republic',
    name: '77 巧克力共和國',
    subtitle: '八德觀光工廠・親子 DIY 雨天首選',
    category: 'factory',
    categoryLabel: '🏭 觀光工廠',
    emoji: '🍫',
    lat: 24.9429,
    lng: 121.2915,
    stayMinutes: 90,
    eventUrl: 'https://travel.tycg.gov.tw/zh-tw/travel/attraction/811',
    eventUrlLabel: '桃園觀光導覽網｜巧克力共和國',
    indoor: true,
    badgeId: 'maker-inspector',
    storyStep: '支線探索：桃園食品工業與水資源潔淨製程',
    science: {
      kid: {
        title: '做巧克力也需要超乾淨的水！',
        content: '大家愛吃的 77 乳加巧克力就是在桃園八德做出來的！在這裡可以自己 DIY 做巧克力，還能認識可可樹需要很多雨水才能長大喔！'
      },
      adult: {
        title: '東南亞首座巧克力博物館與水足跡科普',
        content: '生產 1 公斤巧克力約需消耗 17,000 公升「虛擬水（水足跡）」，透過觀光工廠體驗能讓親子更珍惜全球水資源。'
      }
    },
    quiz: {
      question: '你知道生產 1 公斤的巧克力，大約需要消耗多少「水足跡」嗎？',
      options: ['約 17,000 公升', '只要 1 杯水', '完全不需要水'],
      answer: 0
    }
  },
  {
    id: 'xiaowulai-skywalk',
    name: '小烏來天空步道',
    subtitle: '宇內溪瀑布・石門水庫上游支流',
    category: 'water',
    categoryLabel: '💧 水域主軸（溪流瀑布）',
    emoji: '🌊',
    lat: 24.7906,
    lng: 121.3752,
    stayMinutes: 75,
    eventUrl: 'https://travel.tycg.gov.tw/zh-tw/travel/attraction/559',
    eventUrlLabel: '桃園觀光導覽網｜小烏來天空步道',
    indoor: false,
    badgeId: 'dam-explorer',
    storyStep: '① 源頭蓄水：大漢溪上游宇內溪的峽谷瀑布',
    science: {
      kid: {
        title: '站在透明玻璃上看大瀑布！',
        content: '小烏來的溪水會一路流進石門水庫裡喔！站在透明玻璃步道上往下看，可以看到 70 公尺高的瀑布嘩啦啦沖下來，超級涼快！'
      },
      adult: {
        title: '大漢溪上游集水區與差異侵蝕瀑布地形',
        content: '小烏來瀑布位於大漢溪支流宇內溪下游，為石門水庫重要集水區來源之一。因岩層軟硬差異侵蝕形成三段式瀑布，夏季並開放宇內溪合法戲水區。'
      }
    },
    quiz: {
      question: '小烏來宇內溪的溪水，最終會匯入桃園哪一座重要水庫？',
      options: ['石門水庫', '翡翠水庫', '曾文水庫'],
      answer: 0
    }
  },
  {
    id: 'hutoushan-park',
    name: '虎頭山環保公園',
    subtitle: '舊掩埋場華麗轉身・俯瞰南崁溪流域',
    category: 'water',
    categoryLabel: '💧 水域主軸（環境復育）',
    emoji: '🌿',
    lat: 24.9976,
    lng: 121.3250,
    stayMinutes: 60,
    eventUrl: 'https://travel.tycg.gov.tw/zh-tw/travel/attraction/305',
    eventUrlLabel: '桃園觀光導覽網｜虎頭山環保公園',
    indoor: false,
    badgeId: 'ecology-restorer',
    storyStep: '③ 河川穿城：從昔日垃圾山變身守護南崁溪的綠地',
    science: {
      kid: {
        title: '垃圾山竟然變成了超美公園！',
        content: '這裡以前是桃園堆垃圾的地方，大家怕髒水滲進旁邊的南崁溪，就幫它蓋上厚厚的土、種上草和樹，現在變成可以看夕陽跟星星的公園喔！'
      },
      adult: {
        title: '掩埋場復育與「桃園垃圾零裸露」環境永續示範',
        content: '前身為桃園市垃圾掩埋場，經封場覆土與綠美化後轉型為太陽能與風力發電環保公園，可遠眺南崁溪流域，呼應桃園 2026 年推動「掩埋場零裸露」的永續目標。'
      }
    },
    quiz: {
      question: '虎頭山環保公園在轉型成綠美化公園之前，原本是什麼設施？',
      options: ['垃圾掩埋場', '大型百貨公司', '高爾夫球場'],
      answer: 0
    }
  },
  {
    id: 'yongan-harbor',
    name: '永安漁港觀光漁市',
    subtitle: '全台唯一客家漁港・夕陽與海味',
    category: 'water',
    categoryLabel: '💧 水域主軸（海岸漁港）',
    emoji: '🐟',
    lat: 24.9877,
    lng: 121.0158,
    stayMinutes: 75,
    eventUrl: 'https://travel.tycg.gov.tw/zh-tw/travel/attraction/329',
    eventUrlLabel: '桃園觀光導覽網｜永安漁港',
    indoor: true,
    badgeId: 'reef-guardian',
    storyStep: '⑤ 匯入大海：社子溪出海口的客家漁業聚落',
    science: {
      kid: {
        title: '會講客家話的漁港在這裡！',
        content: '大部分漁港的漁夫都講台語，但新屋永安漁港是全台灣唯一以客家人為主的漁港喔！傍晚在觀海橋上看夕陽，還能去買好吃的炸海鮮！'
      },
      adult: {
        title: '社子溪口客家漁業文化與生態永續',
        content: '位於社子溪出海口，與鄰近的新屋百年石滬、觀新藻礁共同構成桃園獨有的「海客生態走廊」，漁市室內空間亦可作為雨天美食與採買中繼站。'
      }
    },
    quiz: {
      question: '永安漁港在族群文化上有什麼全台灣獨一無二的特色？',
      options: ['全台唯一的客家漁港', '全台海拔最高的漁港', '只捕淡水魚的漁港'],
      answer: 0
    }
  },
  // 🍜 美食市集・夜市・傳統市場
  {
    id: 'shimen-fish-street',
    name: '石門活魚街（午餐推薦）',
    subtitle: '佳安文化路・水庫鮮魚多吃經典料理',
    category: 'food',
    categoryLabel: '🍜 美食市集',
    mealType: 'lunch',
    emoji: '🍲',
    lat: 24.8306,
    lng: 121.2222,
    stayMinutes: 60,
    eventUrl: 'https://travel.tycg.gov.tw/zh-tw/shop/consume',
    eventUrlLabel: '桃園觀光導覽網｜石門活魚美食指南',
    indoor: true,
    badgeId: 'dam-explorer',
    storyStep: '美食補給：石門水庫蓄養出的在地活魚飲食文化',
    science: {
      kid: {
        title: '水庫裡的大魚變成一桌好菜！',
        content: '石門水庫的水質很乾淨，養出來的草魚、鰱魚特別肥美！一條大魚可以做成糖醋、清蒸、魚頭湯十幾種吃法，超適合全家一起吃午餐！'
      },
      adult: {
        title: '水庫生態漁業與桃園活魚多吃文化',
        content: '自 1960 年代石門水庫完工後，因水庫水質清澈且魚群自然繁衍，造就了龍潭佳安文化路一帶著名的「石門活魚」產業聚落。'
      }
    },
    quiz: {
      question: '桃園龍潭「石門活魚」飲食文化是伴隨哪一座水利建設而興起？',
      options: ['石門水庫', '日月潭', '曾文水庫'],
      answer: 0
    }
  },
  {
    id: 'zhongzhen-market',
    name: '特色小吃：米干',
    subtitle: '忠貞市場・滇緬多元族群美食與水米文化',
    category: 'food',
    categoryLabel: '🍜 美食市集',
    mealType: 'lunch',
    emoji: '🍜',
    lat: 24.9295,
    lng: 121.2529,
    stayMinutes: 60,
    eventUrl: 'https://travel.tycg.gov.tw/zh-tw/travel/attraction/1164',
    eventUrlLabel: '桃園觀光導覽網｜忠貞新村文化園區',
    indoor: true,
    badgeId: 'food-memory',
    storyStep: '美食補給：桃園大圳灌溉稻米與滇緬孤軍飲食的跨文化融合',
    science: {
      kid: {
        title: '用純米和水做出來的超Q「米干」！',
        content: '忠貞市場藏著好多雲南和緬甸來的美味料理！招牌「米干」是用桃園在地的在來米磨成米漿、放在蒸籠上蒸出來的，配上半熟蛋超好吃！'
      },
      adult: {
        title: '桃園多元族群飲食代表與在來米水磨工藝',
        content: '中壢平鎮交界的忠貞市場為全台滇緬文化重鎮，以桃園在地稻米水磨製漿蒸製米干，展現桃園多元族群共融的城市特色。'
      }
    },
    quiz: {
      question: '忠貞市場最著名的傳統美食「米干」，主要是用什麼原料製作？',
      options: ['在來米磨漿蒸製', '小麥麵粉揉製', '地瓜粉'],
      answer: 0
    }
  },
  {
    id: 'zhongli-nightmarket',
    name: '中壢觀光夜市（新明夜市）',
    subtitle: '老街溪畔・南桃園人氣夜市美食聚落',
    category: 'food',
    categoryLabel: '🍜 美食市集',
    mealType: 'dinner',
    emoji: '🏮',
    lat: 24.9603,
    lng: 121.2158,
    stayMinutes: 75,
    eventUrl: 'https://travel.tycg.gov.tw/zh-tw/travel/attraction/341',
    eventUrlLabel: '桃園觀光導覽網｜中壢觀光夜市',
    indoor: false,
    badgeId: 'river-watcher',
    storyStep: '晚餐補給：老街溪水岸旁最熱鬧的庶民夜生活',
    science: {
      kid: {
        title: '逛完老街溪，順便來夜市吃晚餐！',
        content: '中壢夜市就在老街溪旁邊！以前河水臭臭的時候大家都不敢靠近，現在河岸變漂亮了，吃完地瓜球跟麻辣臭豆腐還可以去河邊散步喔！'
      },
      adult: {
        title: '緊鄰老街溪水岸廊道的南桃園夜市商圈',
        content: '全長約 700 公尺，匯集數百攤小吃與親子遊戲攤位，與老街溪水岸步道僅一步之遙，展現河川整治後帶動周邊商圈活化的成果。'
      }
    },
    quiz: {
      question: '中壢觀光夜市緊鄰哪一條經過開蓋整治的桃園重要河川？',
      options: ['老街溪', '大漢溪', '淡水河'],
      answer: 0
    }
  },
  {
    id: 'taoyuan-nightmarket',
    name: '桃園觀光夜市',
    subtitle: '北桃園經典夜市・蚵仔煎與排骨酥聚落',
    category: 'food',
    categoryLabel: '🍜 美食市集',
    mealType: 'dinner',
    emoji: '🍢',
    lat: 25.0042,
    lng: 121.3053,
    stayMinutes: 75,
    eventUrl: 'https://travel.tycg.gov.tw/zh-tw/travel/attraction/340',
    eventUrlLabel: '桃園觀光導覽網｜桃園觀光夜市',
    indoor: false,
    badgeId: 'culture-walker',
    storyStep: '晚餐補給：北桃園舊城區與南崁溪生活圈的夜晚味蕾',
    science: {
      kid: {
        title: '北桃園最經典的美食一條街！',
        content: '白天在虎頭山或桃園舊城區玩累了，晚上來這裡有熱騰騰的藥燉排骨、蚵仔煎和古早味豆花，吃飽飽回家！'
      },
      adult: {
        title: '北埔路傳統夜市商圈與城市夜經濟',
        content: '位於桃園區北埔路與正康二街一帶，鄰近虎頭山與南崁溪水岸自行車道，是北桃園居民與遊客晚餐宵夜的首選聚落。'
      }
    },
    quiz: {
      question: '桃園觀光夜市主要位於桃園區的哪一條街道一帶？',
      options: ['北埔路與正康二街', '中山東路', '復興路山區'],
      answer: 0
    }
  },
  {
    id: 'xingren-nightmarket',
    name: '八德興仁花園夜市',
    subtitle: '北台灣最大花園夜市・親子遊樂與美食',
    category: 'food',
    categoryLabel: '🍜 美食市集',
    mealType: 'dinner',
    emoji: '🎡',
    lat: 24.9308,
    lng: 121.2832,
    stayMinutes: 75,
    eventUrl: 'https://travel.tycg.gov.tw/zh-tw/travel/attraction/1172',
    eventUrlLabel: '桃園觀光導覽網｜八德興仁花園夜市',
    indoor: false,
    badgeId: 'pond-explorer',
    storyStep: '晚餐補給：鄰近八德埤塘與巧克力共和國的親子夜市',
    science: {
      kid: {
        title: '有遮雨棚又可以玩碰碰車的夜市！',
        content: '八德興仁夜市一半是吃美食、一半是像遊樂園一樣的遊戲區！白天去八德埤塘看鴨子，晚上來這裡吃晚餐剛剛好！'
      },
      adult: {
        title: '分區規劃的現代化親子花園夜市',
        content: '分為「美食天地」與「歡樂王國」，動線寬敞且具垃圾分類與環保減塑示範，距離八德埤塘生態公園僅約 5 分鐘車程。'
      }
    },
    quiz: {
      question: '八德興仁花園夜市距離下列哪一個水域生態景點最近？',
      options: ['八德埤塘自然生態公園', '觀新藻礁保護區', '小烏來天空步道'],
      answer: 0
    }
  },
  // 🚲 自行車廊道＆河濱公園
  {
    id: 'xinwu-green-tunnel',
    name: '新屋綠色走廊（濱海自行車道）',
    subtitle: '林蔭海風鐵馬道・串聯永安漁港與藻礁',
    category: 'water',
    categoryLabel: '💧 水域主軸（單車廊道）',
    emoji: '🚲',
    lat: 24.9742,
    lng: 121.0085,
    stayMinutes: 60,
    eventUrl: 'https://travel.tycg.gov.tw/zh-tw/travel/attraction/328',
    eventUrlLabel: '桃園觀光導覽網｜新屋綠色走廊',
    indoor: false,
    badgeId: 'reef-guardian',
    storyStep: '⑤ 匯入大海：沿著海岸防風林騎行探索海客聚落',
    science: {
      kid: {
        title: '在海邊的森林隧道裡面騎腳踏車！',
        content: '新屋綠色走廊兩旁有滿滿的木麻黃樹遮太陽，騎車完全不會曬到暈！左邊是森林、右邊就是大海，騎累了還可以去永安漁港吃東西喔！'
      },
      adult: {
        title: '海岸防風林生態與低碳單車廊道',
        content: '全長約 4 公里的林蔭自行車專用道，種植木麻黃與黃槿作為海岸防風定沙林，平緩好騎，是桃園濱海親子單車旅遊的黃金路線。'
      }
    },
    quiz: {
      question: '新屋綠色走廊兩旁種植的木麻黃與黃槿，在海岸環境中主要扮演什麼角色？',
      options: ['防風定沙保護海岸聚落', '提供猴子居住', '用來蓋高樓大廈'],
      answer: 0
    }
  },
  {
    id: 'sankeng-riverside',
    name: '三坑自然生態公園＆大漢溪鐵馬道',
    subtitle: '石門大圳源頭・湖光山色河濱公園',
    category: 'water',
    categoryLabel: '💧 水域主軸（河濱公園）',
    emoji: '🌳',
    lat: 24.8415,
    lng: 121.2535,
    stayMinutes: 60,
    eventUrl: 'https://travel.tycg.gov.tw/zh-tw/travel/attraction/1129',
    eventUrlLabel: '桃園觀光導覽網｜三坑自然生態公園',
    indoor: false,
    badgeId: 'ecology-restorer',
    storyStep: '① 源頭蓄水：大漢溪畔的湧泉生態池與自行車起點',
    science: {
      kid: {
        title: '大漢溪旁邊的秘密戲水草地！',
        content: '三坑公園以前是大漢溪採砂石的地方，現在變成有清澈湖水和大草坪的公園！沿著水圳騎腳踏車還可以一路騎到大溪老街喔！'
      },
      adult: {
        title: '砂石場復育生態池與大漢溪水圳綠廊',
        content: '位於石門水庫下游大漢溪畔，引進天然湧泉形成生態湖泊，並串聯三坑老街與大溪月眉的河濱自行車道，是極佳的單車中繼站。'
      }
    },
    quiz: {
      question: '三坑自然生態公園的湖水主要來自哪裡？',
      options: ['天然湧泉與大漢溪水系', '海水倒灌', '人工自來水管'],
      answer: 0
    }
  },
  {
    id: 'nankan-riverside',
    name: '南崁溪水岸自行車道（光明河濱公園）',
    subtitle: '貫穿北桃園的親水綠帶・AI 監測守護之河',
    category: 'water',
    categoryLabel: '💧 水域主軸（河濱公園）',
    emoji: '🚴',
    lat: 25.0485,
    lng: 121.2885,
    stayMinutes: 60,
    eventUrl: 'https://travel.tycg.gov.tw/zh-tw/travel/attraction/1583',
    eventUrlLabel: '桃園觀光導覽網｜南崁溪水岸公園',
    indoor: false,
    badgeId: 'river-watcher',
    storyStep: '③ 河川穿城：串聯龜山、桃園、蘆竹的 22 公里水岸綠廊',
    science: {
      kid: {
        title: '騎著腳踏車沿著「變乾淨的河流」旅行！',
        content: '南崁溪以前有很多工廠廢水，現在環保局用 AI 幫它天天做健康檢查，水變清澈了！旁邊的河濱公園超好騎車，還有很多水鳥喔！'
      },
      adult: {
        title: '南崁溪流域整治與水岸自行車路網',
        content: '南崁溪水岸自行車道全長逾 20 公里，串聯光明河濱公園與多座景觀橋，見證桃園從工業污染走向 AI 智慧監測與水質復甦的成果。'
      }
    },
    quiz: {
      question: '桃園市政府近年如何守護南崁溪水質，讓河岸能安全發展親水自行車道？',
      options: ['推動污水下水道接管與 AI 水質監測', '把整條河蓋起來', '用香水噴灑河面'],
      answer: 0
    }
  }
];

// 🍜 13 區特色餐飲補充資料（來源：13.md；與既有資料去重）
function makeFoodSpot({ id, name, district, address, subtitle, lat, lng, mealType = 'lunch', mealSlots = [], stayMinutes = 60, hours, highlight, emoji = '🍜', indoor = true }) {
  return {
    id, name, subtitle: `${district}・${subtitle}`, category: 'food', categoryLabel: '🍜 美食市集',
    mealType, mealSlots, emoji, lat, lng, stayMinutes, indoor, address, openingHours: hours,
    eventUrl: 'https://travel.tycg.gov.tw/zh-tw/travel', eventUrlLabel: '桃園觀光導覽網｜在地美食資訊',
    badgeId: 'food-memory', storyStep: `美食補給：${district}的在地飲食與水文化旅程`,
    science: {
      kid: { title: `${name}小吃探險`, content: `${highlight}。可以把這一站安排在水文化景點之間，補充體力再繼續旅行！` },
      adult: { title: `${district}${name}｜桃園地方飲食節點`, content: `${highlight}地址：${address}。建議時段：${hours}，適合停留約 ${stayMinutes} 分鐘。` }
    },
    quiz: { question: `${name}位於桃園哪個行政區？`, options: [district, '其他桃園行政區', '桃園市以外'], answer: 0 }
  };
}

SPOTS.push(
  makeFoodSpot({ id: 'yonghe-market', name: '永和市場周邊（林記蚵仔粥／排隊燒肉飯）', district: '桃園區', address: '桃園市桃園區永樂街94號', subtitle: '舊城台味早午餐聚落', lat: 24.9996, lng: 121.3108, stayMinutes: 45, hours: '07:00–13:30', highlight: '蚵仔粥、現炸燒肉與蒸蛋組成桃園舊城區的人氣早午餐。' }),
  makeFoodSpot({ id: 'tina-bade', name: 'TINA廚房－八德店', district: '八德區', address: '桃園市八德區興豐路1315號', subtitle: '八德埤塘景觀餐廳', lat: 24.9289, lng: 121.3184, stayMinutes: 90, hours: '11:00–20:00', highlight: '坐落八德埤塘自然生態公園旁，提供有機蔬食自助吧與排餐。', mealSlots: ['lunch', 'dinner'], emoji: '🥗' }),
  makeFoodSpot({ id: 'lao-abo-dougan', name: '大溪老街＆老阿伯現滷豆干', district: '大溪區', address: '桃園市大溪區和平路／中正路37號', subtitle: '百年老街豆干小吃', lat: 24.8831, lng: 121.2870, stayMinutes: 90, hours: '10:00–18:00', highlight: '現滷豆干、黃金蛋與老街小吃，適合和大溪水運文化一起探索。', mealSlots: ['lunch', 'dinner'], emoji: '🍢' }),
  makeFoodSpot({ id: 'yinzao-jiao', name: '隱灶腳百年老厝餐館', district: '大溪區', address: '桃園市大溪區中央路36-1號', subtitle: '百年老宅客家台菜', lat: 24.8841, lng: 121.2857, stayMinutes: 90, hours: '11:00–14:30', highlight: '百年三合院老宅中的客家與台式合菜，適合多人聚餐。', emoji: '🍲' }),
  makeFoodSpot({ id: 'nanyuan-live-fish', name: '南園活魚老店／小橋流水餐廳', district: '龍潭區', address: '桃園市龍潭區佳安西路5-5號／文化路1095號', subtitle: '石門水庫活魚多吃', lat: 24.8331, lng: 121.2206, stayMinutes: 90, hours: '11:00–14:00', highlight: '糖醋魚、砂鍋魚頭與蒜泥魚片，延伸石門水庫的漁業飲食文化。', emoji: '🐟' }),
  makeFoodSpot({ id: 'jinshidai-bakery', name: '金時代專業烘焙', district: '龜山區', address: '桃園市龜山區中興路一段17號', subtitle: '龜山後街人氣麵包', lat: 25.0008, lng: 121.3371, stayMinutes: 30, hours: '10:00–17:30', highlight: '香頌法國麵包與毛毛蟲麵包適合當作旅途中點心。', emoji: '🥐' }),
  makeFoodSpot({ id: 'wushi-soup', name: '吳氏湯包', district: '龜山區', address: '桃園市龜山區文化七路93號', subtitle: '長庚生活圈人氣早餐', lat: 25.0492, lng: 121.3892, stayMinutes: 45, hours: '05:00–12:30', highlight: '現蒸湯包搭配韭菜醬油，是適合早晨出發的補給站。', emoji: '🥟' }),
  makeFoodSpot({ id: 'yijingxuan', name: '逸靜軒經典料理', district: '蘆竹區', address: '桃園市蘆竹區南上路10號', subtitle: '南崁江浙台菜聚餐', lat: 25.0431, lng: 121.2925, stayMinutes: 90, hours: '11:30–14:00', highlight: '適合家庭聚餐與接待親友的精緻江浙、台菜料理。', emoji: '🍽️' }),
  makeFoodSpot({ id: 'second-floor-taimao', name: 'Second Floor 貳樓桃園台茂店', district: '蘆竹區', address: '桃園市蘆竹區南崁路一段112號1樓', subtitle: '台茂商圈早午餐與義式料理', lat: 25.0532, lng: 121.2924, stayMinutes: 90, hours: '11:00–22:00', highlight: '位於台茂購物中心，停車方便並提供多元早午餐與義式餐點。', mealSlots: ['lunch', 'dinner'], emoji: '🍝' }),
  makeFoodSpot({ id: 'zhuwei-fishing-port', name: '竹圍漁港美食區', district: '大園區', address: '桃園市大園區漁港路451巷43號', subtitle: '現撈海產與生魚片', lat: 25.1162, lng: 121.2446, mealType: 'dinner', mealSlots: ['lunch', 'dinner'], stayMinutes: 90, hours: '11:00–19:00', highlight: '可購買現撈漁獲與厚切生魚片，搭配海岸與機場周邊行程。', emoji: '🦐' }),
  makeFoodSpot({ id: 'haoke-canteen', name: '好客食堂', district: '觀音區', address: '桃園市觀音區學府路350巷120號1樓', subtitle: '崙坪文化地景園區客家菜', lat: 25.0058, lng: 121.1302, stayMinutes: 90, hours: '11:00–20:00', highlight: '草地景觀、客家料理與停車空間，適合搭配觀音賞蓮與濱海行程。', mealSlots: ['lunch', 'dinner'], emoji: '🥢' }),
  makeFoodSpot({ id: 'shuilai-qingshe', name: '水來青舍', district: '觀音區', address: '桃園市觀音區新華路二段389巷50-1號', subtitle: '古宅無菜單蔬食料理', lat: 25.0184, lng: 121.1118, stayMinutes: 90, hours: '11:00–15:00', highlight: '古宅氛圍與精緻中式蔬食套餐，適合安排成慢遊用餐站。', emoji: '🥬' }),
  makeFoodSpot({ id: 'jianye-goose', name: '新屋建業鵝肉美食館', district: '新屋區', address: '桃園市新屋區中山西路一段280巷111號', subtitle: '神農獎自產自銷鵝肉', lat: 24.9744, lng: 121.0731, stayMinutes: 90, hours: '11:00–14:00', highlight: '鮮嫩鵝肉與平價合菜，是新屋海岸線的午餐選擇。', emoji: '🪿' }),
  makeFoodSpot({ id: 'dayangmei-goose', name: '大楊梅鵝莊楊梅創始店', district: '楊梅區', address: '桃園市楊梅區大平街42號', subtitle: '客家鵝肉與家常菜', lat: 24.9077, lng: 121.1457, stayMinutes: 90, hours: '11:00–14:00', highlight: '土鵝肉、客家燜筍與薑絲大腸，展現楊梅客家飲食特色。', emoji: '🪿' }),
  makeFoodSpot({ id: 'fugang-old-street-food', name: '富岡老街小吃', district: '楊梅區', address: '桃園市楊梅區富岡里中正路63號／58號', subtitle: '鐵道老街客家小吃', lat: 24.9344, lng: 121.0821, stayMinutes: 60, hours: '11:00–14:00', highlight: '客家粄條、湯圓與黑白切，適合鐵道旅行與單車漫遊補給。', emoji: '🍜' }),
  makeFoodSpot({ id: 'jiaobanshan-mountain-food', name: '角板山老店家小吃', district: '復興區', address: '桃園市復興區中正路7號', subtitle: '山產料理與部落風味', lat: 24.8160, lng: 121.3516, mealType: 'dinner', mealSlots: ['lunch', 'dinner'], stayMinutes: 75, hours: '11:00–15:30', highlight: '溪蝦、山豬肉、竹筒飯與香菇湯，適合角板山與山區行程。', emoji: '🍖' }),
  makeFoodSpot({ id: 'senlin-riverside-cafe', name: '森鄰水岸景觀咖啡館', district: '復興區', address: '桃園市復興區澤仁里溪口台2號', subtitle: '大漢溪谷景觀咖啡與下午茶', lat: 24.8384, lng: 121.3618, mealType: 'dinner', mealSlots: ['lunch', 'dinner'], stayMinutes: 90, hours: '10:00–19:00', highlight: '可眺望大漢溪與新溪口吊橋，提供排餐、火鍋與下午茶。', emoji: '☕' })
);

// 24 個策展站點的官方連結。網址只採用 Open API 回傳的 TYWebsite 或 Links.Link，
// 沒有確定頁面的站點保留 null，介面不會把名稱拼成搜尋網址。
const CURATED_SPOT_IDS = [
  'shimen-dam', 'xiaowulai-skywalk', 'sankeng-riverside', 'bade-pond', 'qingpu-pond',
  'laojie-river', 'hutoushan-park', 'nankan-riverside', 'xucuogang', 'guanxin-reef',
  'yongan-harbor', 'xinwu-green-tunnel', 'daxi-street', 'litengfang-house', 'hengshan-art',
  'yongan-conch', 'shanyi-robot', 'choco-republic', 'daxi-flower-fest', 'shimen-fish-street',
  'zhongzhen-market', 'zhongli-nightmarket', 'taoyuan-nightmarket', 'xingren-nightmarket'
];

const CURATED_OFFICIAL_URLS = {
  'shimen-dam': { url: 'https://travel.tycg.gov.tw/zh-tw/travel/attraction/351', label: '桃園觀光導覽網｜石門水庫' },
  'xiaowulai-skywalk': { url: 'https://skywalk.tycg.gov.tw/index.aspx?openExternalBrowser=1', label: '小烏來天空步道｜官方網站' },
  'sankeng-riverside': { url: 'https://travel.tycg.gov.tw/zh-tw/travel/attraction/1002', label: '桃園觀光導覽網｜三坑自然生態公園' },
  'bade-pond': { url: 'https://badepond.blogspot.com/', label: '八德埤塘自然生態公園｜官方網站' },
  'qingpu-pond': { url: 'https://travel.tycg.gov.tw/zh-tw/travel/attraction/506', label: '桃園觀光導覽網｜青塘園' },
  'laojie-river': { url: 'https://ljriver.org.tw/index.php', label: '老街溪河川教育中心｜官方網站' },
  'hutoushan-park': { url: 'https://travel.tycg.gov.tw/zh-tw/travel/attraction/971', label: '桃園觀光導覽網｜虎頭山環保公園' },
  'nankan-riverside': { url: 'https://travel.tycg.gov.tw/zh-tw/travel/attraction/1265', label: '桃園觀光導覽網｜南崁溪水岸自行車道' },
  'xucuogang': { url: 'https://travel.tycg.gov.tw/zh-tw/travel/attraction/961', label: '桃園觀光導覽網｜許厝港濕地' },
  'guanxin-reef': { url: 'http://algal-reef.tycg.gov.tw/', label: '觀新藻礁｜官方網站' },
  'yongan-harbor': { url: 'https://travel.tycg.gov.tw/zh-tw/travel/attraction/314', label: '桃園觀光導覽網｜永安漁港' },
  'xinwu-green-tunnel': { url: 'https://travel.tycg.gov.tw/zh-tw/travel/attraction/311', label: '桃園觀光導覽網｜新屋綠色走廊' },
  'daxi-street': { url: 'https://travel.tycg.gov.tw/zh-tw/travel/attraction/414', label: '桃園觀光導覽網｜大溪老街' },
  'litengfang-house': { url: 'http://wem.tycg.gov.tw/index.jsp', label: '李騰芳古宅｜官方網站' },
  'hengshan-art': { url: 'https://tmofa.tycg.gov.tw/', label: '橫山書法藝術館｜官方網站' },
  'yongan-conch': { url: 'https://www.hakka.tycg.gov.tw/cp.aspx?n=15952', label: '永安海螺文化體驗園區｜官方網站' },
  'shanyi-robot': { url: 'http://robot.shayangye.com/', label: '祥儀機器人夢工廠｜官方網站' },
  'choco-republic': { url: 'https://www.republicofchocolate.com.tw/', label: '77 巧克力共和國｜官方網站' }
};

SPOTS.forEach(spot => {
  const official = CURATED_OFFICIAL_URLS[spot.id];
  spot.isCurated = CURATED_SPOT_IDS.includes(spot.id);
  spot.officialUrl = official?.url || null;
  spot.officialUrlLabel = official?.label || (spot.isCurated ? '在桃園觀光導覽網搜尋' : null);
  // 清除舊版通用 eventUrl，避免任何舊渲染路徑繞過 officialUrl 規則。
  spot.eventUrl = spot.officialUrl;
  spot.eventUrlLabel = spot.officialUrlLabel;
});

// 水路主架構欄位。以集中式補值保留舊分享碼與官方 API 動態景點的相容性。
const WATER_ROUTE_META = {
  'shimen-dam': { chapter: 'source', flowOrder: 10, waterRole: '把大漢溪的雨水收進桃園的生命水庫。', waterSensitive: { tide: false, rain: true, season: true }, indoorAlt: 'hengshan-art' },
  'xiaowulai-skywalk': { chapter: 'source', flowOrder: 20, waterRole: '從山谷瀑布看見大漢溪上游的集水地景。', waterSensitive: { tide: false, rain: true, season: true }, indoorAlt: 'shimen-fish-street' },
  'bade-pond': { chapter: 'branch', flowOrder: 30, waterRole: '桃園先民把坡地雨水留成千塘灌溉網。', waterSensitive: { tide: false, rain: true, season: true }, indoorAlt: 'hengshan-art' },
  'qingpu-pond': { chapter: 'branch', flowOrder: 40, waterRole: '灌溉埤塘轉身成為城市的海綿與公共客廳。', waterSensitive: { tide: false, rain: true, season: true }, indoorAlt: 'hengshan-art' },
  'sankeng-riverside': { chapter: 'branch', flowOrder: 45, waterRole: '湧泉、生態池與河濱自行車道串起山城水岸。', waterSensitive: { tide: false, rain: true, season: true }, indoorAlt: 'shimen-fish-street' },
  'laojie-river': { chapter: 'through', flowOrder: 50, waterRole: '從被加蓋的臭水溝，重新成為穿城的公共河川。', waterSensitive: { tide: false, rain: true, season: false }, indoorAlt: 'laojie-river' },
  'nankan-riverside': { chapter: 'through', flowOrder: 60, waterRole: '沿著北桃園水岸，看見工業城市的河川復育。', waterSensitive: { tide: false, rain: true, season: false }, indoorAlt: 'shanyi-robot' },
  'hutoushan-park': { chapter: 'through', flowOrder: 62, waterRole: '從環境復育的山丘眺望南崁溪流域，理解城市如何照顧水。', waterSensitive: { tide: false, rain: true, season: true }, indoorAlt: 'shanyi-robot' },
  'yongan-harbor': { chapter: 'through', flowOrder: 65, waterRole: '在海岸聚落讀懂漁港、潮流與生活的關係。', waterSensitive: { tide: true, rain: true, season: true }, indoorAlt: 'yongan-conch' },
  'xucuogang': { chapter: 'sea', flowOrder: 70, waterRole: '河流把養分帶到河口，成為候鳥的潮間帶旅館。', waterSensitive: { tide: true, rain: true, season: true }, indoorAlt: 'yongan-conch' },
  'xinwu-green-tunnel': { chapter: 'sea', flowOrder: 80, waterRole: '沿著海岸水圳與林帶，慢慢走進藻礁生活圈。', waterSensitive: { tide: true, rain: true, season: true }, indoorAlt: 'yongan-conch' },
  'guanxin-reef': { chapter: 'sea', flowOrder: 90, waterRole: '乾潮時露出的千年藻礁，讓水的旅程匯入大海。', waterSensitive: { tide: true, rain: true, season: true }, indoorAlt: 'yongan-conch' }
};

const CHAPTERS = [
  { id: 'source', label: '源頭', sublabel: '蓄水成為起點', emoji: '🏔️', color: '#1E5AA8' },
  { id: 'branch', label: '分流', sublabel: '埤塘留住雨水', emoji: '🪷', color: '#0E7490' },
  { id: 'through', label: '貫穿', sublabel: '河川走進城市', emoji: '🌿', color: '#13A89E' },
  { id: 'sea', label: '匯海', sublabel: '潮間帶接住河流', emoji: '🪸', color: '#5CBF8A' }
];

SPOTS.forEach(spot => {
  const meta = WATER_ROUTE_META[spot.id];
  spot.chapter = meta?.chapter || null;
  spot.flowOrder = meta?.flowOrder ?? null;
  spot.waterRole = meta?.waterRole || (spot.category === 'water' ? '沿著水的路徑，補上一段桃園生活故事。' : null);
  spot.waterSensitive = meta?.waterSensitive || { tide: Boolean(spot.needsTide), rain: Boolean(!spot.indoor), season: spot.category === 'seasonal' };
  spot.indoorAlt = meta?.indoorAlt || null;
});

// 三張水議題卡：把景點背後的公共討論放回水路脈絡，並保留可查證來源。
const WATER_ISSUES = [
  {
    id: 'reef-future', title: '藻礁與海岸未來', kicker: '匯海｜觀新藻礁',
    relatedPoiIds: ['guanxin-reef', 'xucuogang'],
    perspectives: [
      { label: '保育觀點', text: '藻礁是長時間累積的生態棲地，應以乾潮觀察與低干擾遊憩為優先。', sources: [{ label: '桃園觀光導覽網｜觀新藻礁生態系野生動物保護區', url: 'https://travel.tycg.gov.tw/zh-tw/travel/attraction/1454' }] }
    ]
  },
  {
    id: 'pond-city', title: '埤塘要留給誰？', kicker: '分流｜青塘園・八德埤塘',
    relatedPoiIds: ['bade-pond', 'qingpu-pond'],
    perspectives: [
      { label: '水利與公共空間', text: '埤塘同時是灌溉、生態與日常休憩的水體，設計公園時仍需保留水的調節功能。', sources: [
        { label: '桃園觀光導覽網｜八德埤塘自然生態公園', url: 'https://travel.tycg.gov.tw/zh-tw/travel/attraction/505' },
        { label: '桃園觀光導覽網｜青塘園', url: 'https://travel.tycg.gov.tw/zh-tw/travel/attraction/506' }
      ] }
    ]
  },
  {
    id: 'river-recovery', title: '河川如何回到城市？', kicker: '貫穿｜老街溪・南崁溪',
    relatedPoiIds: ['laojie-river', 'nankan-riverside'],
    perspectives: [
      { label: '治理與親水', text: '污水接管、礫間淨化與河岸步道，讓河川整治從工程完工走向長期管理與日常使用。', sources: [
        { label: '老街溪河川教育中心｜官方網站', url: 'https://ljriver.org.tw/index.php' },
        { label: '桃園觀光導覽網｜南崁溪水岸自行車道', url: 'https://travel.tycg.gov.tw/zh-tw/travel/attraction/1265' }
      ] }
    ]
  }
];

// 水路故事線座標串聯（石門水庫 -> 八德埤塘 -> 老街溪 -> 青塘園 -> 許厝港 -> 觀新藻礁）
const STORYLINE_COORDS = [
  [24.8115, 121.2465], // 石門水庫｜源頭
  [24.9398, 121.3075], // 八德埤塘｜分流
  [25.0022, 121.2041], // 青塘園｜分流
  [24.9518, 121.2175], // 老街溪｜貫穿
  [25.0485, 121.2885], // 南崁溪｜貫穿
  [25.0752, 121.1895], // 許厝港濕地｜匯海
  [25.0163, 121.0558]  // 觀新藻礁｜匯海
];

// 桃園水路印記徽章定義：依水路、生態、文化與生活分類收集。
const BADGE_GROUPS = [
  { id: 'water-route', icon: '💧', name: '水路主線', description: '從源頭、埤塘到河海的水路故事' },
  { id: 'ecology', icon: '🌿', name: '生態守望', description: '認識復育公園、溪流與濕地棲地' },
  { id: 'culture', icon: '🏛️', name: '水岸文化', description: '沿著水路遇見聚落、工藝與地方記憶' },
  { id: 'life', icon: '🍜', name: '水路滋味', description: '收集和水、米、漁港有關的在地飲食' },
  { id: 'season', icon: '🌸', name: '四季現場', description: '跟著官方活動走進當季桃園' }
];

const BADGES = [
  { id: 'dam-explorer', group: 'water-route', icon: '🏔️', name: '源頭巡禮者', desc: '完成石門水庫與上游水源科普挑戰' },
  { id: 'pond-explorer', group: 'water-route', icon: '🦆', name: '埤塘探險家', desc: '探索桃園千塘文化並答題' },
  { id: 'river-watcher', group: 'water-route', icon: '🏞️', name: '河川觀察員', desc: '認識老街溪與南崁溪的復育故事' },
  { id: 'reef-guardian', group: 'water-route', icon: '🪸', name: '海岸守護者', desc: '守護許厝港濕地與千年藻礁' },
  { id: 'ecology-restorer', group: 'ecology', icon: '🌱', name: '復育行動家', desc: '認識虎頭山、三坑等生態復育現場' },
  { id: 'culture-walker', group: 'culture', icon: '🏛️', name: '水岸行旅者', desc: '探索桃園聚落、古蹟與地方工藝' },
  { id: 'maker-inspector', group: 'culture', icon: '🏭', name: '水路創意家', desc: '走進觀光工廠，看見地方產業轉型' },
  { id: 'food-memory', group: 'life', icon: '🍜', name: '水路味覺家', desc: '收集活魚、米干與水岸小吃記憶' },
  { id: 'season-chaser', group: 'season', icon: '🌸', name: '四季現場者', desc: '參與官方當期季節活動科普' }
];
