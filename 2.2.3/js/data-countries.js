/* 大统领2：春秋纪元 — 22 国数据（自动生成，2026-12）
 * 完全架空；数值沿用 v1.0 以保持平衡。
 */
export const COUNTRIES = {
  "rome": {
    "id": "rome",
    "name": "罗马",
    "base": "罗马",
    "formal": "罗马帝国",
    "adj": "罗马",
    "color": "#4d7fc4",
    "accent": "#b8d0f0",
    "region": "西域",
    "capital": "罗马",
    "capitalTile": 818,
    "polity": "monarchy",
    "government": "君主制",
    "leaderTitle": "国王",
    "democratic": false,
    "electionCycle": 5,
    "imperialThreshold": 60,
    "bloc": "west",
    "difficulty": 2,
    "tags": [
      "帝国",
      "军团",
      "地中海",
      "法统"
    ],
    "population": 260,
    "gdp": 21000,
    "development": 88,
    "industry": 76,
    "army": 68,
    "navy": 100,
    "air": 96,
    "ideology": "monarchist",
    "blurb": "罗马是西域的君主制国家，以帝国、军团、地中海立足。",
    "history": "罗马自台伯河畔的城邦起家，以军团、道路与法典把西海沿岸纳入同一秩序。长夏战争后，旧元老院权威衰落，图拉真以“重建永恒之城”为名集权。如今罗马仍是西陆最强的帝国，却面临边疆过长、军团干政与东方商路转移的三重压力。",
    "leader": {
      "name": "图拉真",
      "age": 54,
      "gender": "男",
      "title": "国王",
      "traits": [
        "pragmatic",
        "organizer"
      ],
      "bio": "图拉真于2035年就任罗马国王，主张帝国优先。"
    },
    "generals": [
      {
        "name": "日耳曼尼库斯",
        "age": 40,
        "gender": "男",
        "traits": [
          "defensive",
          "organizer"
        ],
        "skill": 3,
        "attack": 2,
        "defense": 3,
        "logistics": 3,
        "bio": "罗马的前线指挥官，擅长依托地形防御。"
      },
      {
        "name": "阿格里帕",
        "age": 51,
        "gender": "男",
        "traits": [
          "logistician",
          "organizer"
        ],
        "skill": 4,
        "attack": 4,
        "defense": 3,
        "logistics": 4,
        "bio": "罗马的机动指挥官，擅长组织长途补给。"
      }
    ],
    "minister": {
      "name": "塞涅卡",
      "age": 44,
      "gender": "男",
      "traits": [
        "technocrat",
        "reformer"
      ],
      "title": "相国",
      "bio": "长期主持罗马的财政与行政事务，是领袖最依赖的技术官僚。"
    },
    "parties": [
      {
        "key": "republican",
        "name": "共和党",
        "ideology": "conservative",
        "groups": [
          "middle",
          "bureaucrats"
        ],
        "color": "#c9a24a",
        "support": 18,
        "leader": "宋子安"
      },
      {
        "key": "liberal",
        "name": "自由党",
        "ideology": "liberal",
        "groups": [
          "capitalists",
          "middle"
        ],
        "color": "#5b8fd6",
        "support": 14,
        "leader": "范蠡"
      },
      {
        "key": "labor",
        "name": "工人党",
        "ideology": "socdem",
        "groups": [
          "workers",
          "peasants"
        ],
        "color": "#c8443c",
        "support": 12,
        "leader": "陈涉"
      },
      {
        "key": "royalist",
        "name": "保王党",
        "ideology": "monarchist",
        "groups": [
          "landowners",
          "army"
        ],
        "color": "#8a6fb0",
        "support": 46,
        "leader": "石碏"
      },
      {
        "key": "science",
        "name": "科学联合会",
        "ideology": "technocrat",
        "groups": [
          "intellectuals",
          "bureaucrats"
        ],
        "color": "#4fa6a0",
        "support": 10,
        "leader": "甘德"
      }
    ],
    "laws": {
      "constitution": "monarchy",
      "elections": "none",
      "citizenship": "subject",
      "religion": "state",
      "bureaucracy": "noble",
      "army": "volunteer",
      "education": "elite",
      "healthcare": "charity",
      "welfare": "poor",
      "economy": "market",
      "trade": "protected",
      "land": "private",
      "speech": "strict",
      "foreign": "sovereign"
    },
    "spirits": [
      {
        "id": "imperial_court",
        "name": "帝国朝廷",
        "desc": "中央集权与旧贵族共治，政令统一但派系林立。",
        "effects": {
          "stability": 4,
          "legitimacy": 6,
          "politicalPower": 0.12
        }
      },
      {
        "id": "standing_army",
        "name": "常备军团",
        "desc": "职业军队与军工体系支撑远距离投送。",
        "effects": {
          "armyAttack": 0.08,
          "armyDefense": 0.06,
          "warSupport": 5
        }
      },
      {
        "id": "grand_canal",
        "name": "漕运网络",
        "desc": "粮道与驿站把核心区连成一体。",
        "effects": {
          "taxMult": 0.08,
          "supply": 0.08,
          "infrastructure": 4
        }
      }
    ],
    "uniqueFocus": [
      {
        "name": "修驰道",
        "desc": "把驿道与铁路修到边疆。",
        "effects": {
          "infrastructure": 5,
          "supply": 0.06
        }
      },
      {
        "name": "整军制",
        "desc": "统一军团编制与后勤。",
        "effects": {
          "armyAttack": 0.05,
          "armyDefense": 0.05
        }
      },
      {
        "name": "定法典",
        "desc": "以统一法典整合旧疆。",
        "effects": {
          "stability": 4,
          "legitimacy": 4
        }
      },
      {
        "name": "开西市",
        "desc": "扩大与西海的商路。",
        "effects": {
          "tradeCapacity": 0.12,
          "taxMult": 0.05
        }
      }
    ],
    "cities": [
      "罗马",
      "奥斯提亚",
      "卡普阿",
      "拉文纳",
      "米兰",
      "叙拉古"
    ],
    "startTechs": [
      "ind_0a",
      "mil_0a",
      "mil_1b",
      "sci_0a",
      "sci_0b"
    ],
    "relations": {
      "jin": -55,
      "chu": 0,
      "qi": 20,
      "yan": -40,
      "qin": 30,
      "ba": 0,
      "wu": 0,
      "dai": 40,
      "song": 10,
      "cai": 0,
      "chen": 0,
      "shu": 0,
      "lu": 0,
      "yue": 35,
      "huang": 0,
      "wei": 0,
      "zheng": 0,
      "yu": 0,
      "ju": 40,
      "xue": 45,
      "he": 35
    }
  },
  "jin": {
    "id": "jin",
    "name": "晋国",
    "base": "晋",
    "formal": "晋人民共和国",
    "adj": "晋",
    "color": "#c8443c",
    "accent": "#f0b8a8",
    "region": "中原",
    "capital": "绛",
    "capitalTile": 736,
    "polity": "council",
    "government": "委员会共和制",
    "leaderTitle": "主席",
    "democratic": true,
    "electionCycle": 5,
    "imperialThreshold": 60,
    "bloc": "royal",
    "difficulty": 3,
    "tags": [
      "霸主",
      "卿族",
      "煤铁",
      "大陆"
    ],
    "population": 620,
    "gdp": 18500,
    "development": 70,
    "industry": 91,
    "army": 86,
    "navy": 62,
    "air": 78,
    "ideology": "socialist",
    "blurb": "晋国是中原的委员会共和制国家，以霸主、卿族、煤铁立足。",
    "history": "晋国扼守河东煤铁与中原通道，是春秋大陆工业化的最早受益者。六卿后裔转化为六大工业委员会，名义上仍奉周室，实际上以“人民共和国”的形式运行。姬重耳继任主席后，试图用共同市场与铁路网把分裂的诸侯重新编成一张网。",
    "leader": {
      "name": "姬重耳",
      "age": 57,
      "gender": "男",
      "title": "主席",
      "traits": [
        "pragmatic",
        "orator"
      ],
      "bio": "姬重耳于2035年就任晋国主席，主张霸主优先。"
    },
    "generals": [
      {
        "name": "先轸",
        "age": 47,
        "gender": "男",
        "traits": [
          "defensive",
          "organizer"
        ],
        "skill": 4,
        "attack": 3,
        "defense": 4,
        "logistics": 4,
        "bio": "晋国的前线指挥官，擅长依托地形防御。"
      },
      {
        "name": "赵衰",
        "age": 58,
        "gender": "男",
        "traits": [
          "logistician",
          "organizer"
        ],
        "skill": 5,
        "attack": 5,
        "defense": 4,
        "logistics": 5,
        "bio": "晋国的机动指挥官，擅长组织长途补给。"
      }
    ],
    "minister": {
      "name": "狐偃",
      "age": 45,
      "gender": "男",
      "traits": [
        "technocrat",
        "incorruptible"
      ],
      "title": "委员会秘书长",
      "bio": "长期主持晋国的财政与行政事务，是领袖最依赖的技术官僚。"
    },
    "parties": [
      {
        "key": "republican",
        "name": "共和党",
        "ideology": "conservative",
        "groups": [
          "middle",
          "bureaucrats"
        ],
        "color": "#c9a24a",
        "support": 14,
        "leader": "周世昌"
      },
      {
        "key": "liberal",
        "name": "自由党",
        "ideology": "liberal",
        "groups": [
          "capitalists",
          "middle"
        ],
        "color": "#5b8fd6",
        "support": 10,
        "leader": "管仲"
      },
      {
        "key": "labor",
        "name": "工人党",
        "ideology": "socdem",
        "groups": [
          "workers",
          "peasants"
        ],
        "color": "#c8443c",
        "support": 46,
        "leader": "吴广"
      },
      {
        "key": "royalist",
        "name": "保王党",
        "ideology": "monarchist",
        "groups": [
          "landowners",
          "army"
        ],
        "color": "#8a6fb0",
        "support": 10,
        "leader": "姬旦"
      },
      {
        "key": "science",
        "name": "科学联合会",
        "ideology": "technocrat",
        "groups": [
          "intellectuals",
          "bureaucrats"
        ],
        "color": "#4fa6a0",
        "support": 20,
        "leader": "石申"
      }
    ],
    "laws": {
      "constitution": "council",
      "elections": "qualified",
      "citizenship": "universal",
      "religion": "atheist",
      "bureaucracy": "party",
      "army": "conscript",
      "education": "universal",
      "healthcare": "universal",
      "welfare": "social",
      "economy": "planned",
      "trade": "protected",
      "land": "collective",
      "speech": "licensed",
      "foreign": "sovereign"
    },
    "spirits": [
      {
        "id": "collective_leadership",
        "name": "集体领导",
        "desc": "委员会制保证派系平衡，但责任分散。",
        "effects": {
          "stability": 4,
          "politicalPower": 0.16
        }
      },
      {
        "id": "planned_economy",
        "name": "计划体系",
        "desc": "重工业优先，消费品长期紧张。",
        "effects": {
          "factoryOutput": 0.1,
          "constructionSpeed": 0.1,
          "sol": -3
        }
      },
      {
        "id": "mass_mobilization",
        "name": "群众动员",
        "desc": "基层动员能力强，军队耐力高。",
        "effects": {
          "armyDefense": 0.1,
          "warSupport": 6,
          "manpower": 0.1
        }
      }
    ],
    "uniqueFocus": [
      {
        "name": "第一个五年计划",
        "desc": "集中资源建设重工业。",
        "effects": {
          "factoryOutput": 0.1,
          "constructionSpeed": 0.1
        }
      },
      {
        "name": "扫盲运动",
        "desc": "在全国推广基础教育。",
        "effects": {
          "education": 6,
          "researchSpeed": 0.06
        }
      },
      {
        "name": "集体农庄",
        "desc": "整合土地与农机。",
        "effects": {
          "farmOutput": 0.1,
          "sol": -2
        }
      },
      {
        "name": "国防动员",
        "desc": "建立全民预备役。",
        "effects": {
          "armyDefense": 0.08,
          "manpower": 0.12
        }
      }
    ],
    "cities": [
      "绛",
      "曲沃",
      "平阳",
      "安邑",
      "晋阳",
      "上党"
    ],
    "startTechs": [
      "ind_0a",
      "ind_1a",
      "mil_0a",
      "sci_0a"
    ],
    "relations": {
      "rome": -55,
      "chu": 30,
      "qi": -25,
      "yan": 25,
      "qin": 0,
      "ba": 0,
      "wu": -10,
      "dai": 0,
      "song": 24,
      "cai": 4,
      "chen": 4,
      "shu": 0,
      "lu": 0,
      "yue": 0,
      "huang": 0,
      "wei": 0,
      "zheng": 4,
      "yu": 0,
      "ju": -35,
      "xue": 0,
      "he": -15
    }
  },
  "chu": {
    "id": "chu",
    "name": "楚国",
    "base": "楚",
    "formal": "楚帝国",
    "adj": "楚",
    "color": "#d08a3e",
    "accent": "#f5d8b0",
    "region": "荆楚",
    "capital": "郢",
    "capitalTile": 1583,
    "polity": "monarchy",
    "government": "君主制",
    "leaderTitle": "国王",
    "democratic": false,
    "electionCycle": 5,
    "imperialThreshold": 60,
    "bloc": "south",
    "difficulty": 4,
    "tags": [
      "帝国",
      "江河",
      "人口",
      "南陆"
    ],
    "population": 780,
    "gdp": 3200,
    "development": 48,
    "industry": 42,
    "army": 55,
    "navy": 18,
    "air": 22,
    "ideology": "monarchist",
    "blurb": "楚国是荆楚的君主制国家，以帝国、江河、人口立足。",
    "history": "楚国以江汉平原为腹地，控制南方粮仓与长江水道。长夏战争中，楚军最先越过旧礼制边界，熊侣因此称帝。帝国拥有庞大的人口与纵深，却被地方封君、水患和南北发展差距拖住脚步。",
    "leader": {
      "name": "熊侣",
      "age": 49,
      "gender": "男",
      "title": "国王",
      "traits": [
        "pragmatic",
        "organizer"
      ],
      "bio": "熊侣于2035年就任楚国国王，主张帝国优先。"
    },
    "generals": [
      {
        "name": "子玉",
        "age": 54,
        "gender": "男",
        "traits": [
          "defensive",
          "organizer"
        ],
        "skill": 5,
        "attack": 4,
        "defense": 5,
        "logistics": 5,
        "bio": "楚国的前线指挥官，擅长依托地形防御。"
      },
      {
        "name": "屈完",
        "age": 43,
        "gender": "男",
        "traits": [
          "logistician",
          "organizer"
        ],
        "skill": 3,
        "attack": 2,
        "defense": 5,
        "logistics": 3,
        "bio": "楚国的机动指挥官，擅长组织长途补给。"
      }
    ],
    "minister": {
      "name": "孙叔敖",
      "age": 46,
      "gender": "男",
      "traits": [
        "technocrat",
        "reformer"
      ],
      "title": "相国",
      "bio": "长期主持楚国的财政与行政事务，是领袖最依赖的技术官僚。"
    },
    "parties": [
      {
        "key": "republican",
        "name": "共和党",
        "ideology": "conservative",
        "groups": [
          "middle",
          "bureaucrats"
        ],
        "color": "#c9a24a",
        "support": 18,
        "leader": "李子衡"
      },
      {
        "key": "liberal",
        "name": "自由党",
        "ideology": "liberal",
        "groups": [
          "capitalists",
          "middle"
        ],
        "color": "#5b8fd6",
        "support": 14,
        "leader": "鲍叔牙"
      },
      {
        "key": "labor",
        "name": "工人党",
        "ideology": "socdem",
        "groups": [
          "workers",
          "peasants"
        ],
        "color": "#c8443c",
        "support": 12,
        "leader": "墨翟"
      },
      {
        "key": "royalist",
        "name": "保王党",
        "ideology": "monarchist",
        "groups": [
          "landowners",
          "army"
        ],
        "color": "#8a6fb0",
        "support": 46,
        "leader": "召公"
      },
      {
        "key": "science",
        "name": "科学联合会",
        "ideology": "technocrat",
        "groups": [
          "intellectuals",
          "bureaucrats"
        ],
        "color": "#4fa6a0",
        "support": 10,
        "leader": "扁鹊"
      }
    ],
    "laws": {
      "constitution": "monarchy",
      "elections": "none",
      "citizenship": "subject",
      "religion": "state",
      "bureaucracy": "noble",
      "army": "volunteer",
      "education": "elite",
      "healthcare": "charity",
      "welfare": "poor",
      "economy": "market",
      "trade": "protected",
      "land": "private",
      "speech": "strict",
      "foreign": "sovereign"
    },
    "spirits": [
      {
        "id": "imperial_court",
        "name": "帝国朝廷",
        "desc": "中央集权与旧贵族共治，政令统一但派系林立。",
        "effects": {
          "stability": 4,
          "legitimacy": 6,
          "politicalPower": 0.12
        }
      },
      {
        "id": "standing_army",
        "name": "常备军团",
        "desc": "职业军队与军工体系支撑远距离投送。",
        "effects": {
          "armyAttack": 0.08,
          "armyDefense": 0.06,
          "warSupport": 5
        }
      },
      {
        "id": "grand_canal",
        "name": "漕运网络",
        "desc": "粮道与驿站把核心区连成一体。",
        "effects": {
          "taxMult": 0.08,
          "supply": 0.08,
          "infrastructure": 4
        }
      }
    ],
    "uniqueFocus": [
      {
        "name": "修驰道",
        "desc": "把驿道与铁路修到边疆。",
        "effects": {
          "infrastructure": 5,
          "supply": 0.06
        }
      },
      {
        "name": "整军制",
        "desc": "统一军团编制与后勤。",
        "effects": {
          "armyAttack": 0.05,
          "armyDefense": 0.05
        }
      },
      {
        "name": "定法典",
        "desc": "以统一法典整合旧疆。",
        "effects": {
          "stability": 4,
          "legitimacy": 4
        }
      },
      {
        "name": "开西市",
        "desc": "扩大与西海的商路。",
        "effects": {
          "tradeCapacity": 0.12,
          "taxMult": 0.05
        }
      }
    ],
    "cities": [
      "郢",
      "鄢",
      "陈",
      "寿春",
      "江陵",
      "长沙"
    ],
    "startTechs": [
      "ind_0a",
      "ind_0b",
      "sci_0a"
    ],
    "relations": {
      "rome": 10,
      "jin": 30,
      "qi": 0,
      "yan": 0,
      "qin": 25,
      "ba": 0,
      "wu": 0,
      "dai": 0,
      "song": 15,
      "cai": 10,
      "chen": 10,
      "shu": 0,
      "lu": 0,
      "yue": 0,
      "huang": 9,
      "wei": 0,
      "zheng": 0,
      "yu": 0,
      "ju": 0,
      "xue": 0,
      "he": 8
    }
  },
  "qi": {
    "id": "qi",
    "name": "齐国",
    "base": "齐",
    "formal": "齐联邦",
    "adj": "齐",
    "color": "#4f9a7a",
    "accent": "#b8e0d0",
    "region": "齐鲁",
    "capital": "临淄",
    "capitalTile": 1425,
    "polity": "parliamentary",
    "government": "议会制",
    "leaderTitle": "总理",
    "democratic": true,
    "electionCycle": 5,
    "imperialThreshold": 60,
    "bloc": "royal",
    "difficulty": 2,
    "tags": [
      "商业",
      "议会",
      "海盐",
      "联盟"
    ],
    "population": 980,
    "gdp": 5000,
    "development": 58,
    "industry": 55,
    "army": 70,
    "navy": 35,
    "air": 45,
    "ideology": "liberal",
    "blurb": "齐国是齐鲁的议会制国家，以商业、议会、海盐立足。",
    "history": "齐国以海盐、铁器与商港致富，是最早建立议会的诸侯。姜氏王室退居象征地位，管氏、鲍氏与新兴商会轮流组阁。临淄的交易所决定着大陆东部的粮价与运费，也让齐国在列强之间保持危险的繁荣。",
    "leader": {
      "name": "姜小白",
      "age": 52,
      "gender": "男",
      "title": "总理",
      "traits": [
        "pragmatic",
        "orator"
      ],
      "bio": "姜小白于2035年就任齐国总理，主张商业优先。"
    },
    "generals": [
      {
        "name": "鲍叔牙",
        "age": 61,
        "gender": "女",
        "traits": [
          "defensive",
          "organizer"
        ],
        "skill": 3,
        "attack": 5,
        "defense": 3,
        "logistics": 3,
        "bio": "齐国的前线指挥官，擅长依托地形防御。"
      },
      {
        "name": "隰朋",
        "age": 50,
        "gender": "男",
        "traits": [
          "logistician",
          "organizer"
        ],
        "skill": 4,
        "attack": 3,
        "defense": 3,
        "logistics": 4,
        "bio": "齐国的机动指挥官，擅长组织长途补给。"
      }
    ],
    "minister": {
      "name": "管仲",
      "age": 47,
      "gender": "女",
      "traits": [
        "technocrat",
        "incorruptible"
      ],
      "title": "内阁秘书长",
      "bio": "长期主持齐国的财政与行政事务，是领袖最依赖的技术官僚。"
    },
    "parties": [
      {
        "key": "republican",
        "name": "共和党",
        "ideology": "conservative",
        "groups": [
          "middle",
          "bureaucrats"
        ],
        "color": "#c9a24a",
        "support": 24,
        "leader": "陈公亮"
      },
      {
        "key": "liberal",
        "name": "自由党",
        "ideology": "liberal",
        "groups": [
          "capitalists",
          "middle"
        ],
        "color": "#5b8fd6",
        "support": 30,
        "leader": "陶朱"
      },
      {
        "key": "labor",
        "name": "工人党",
        "ideology": "socdem",
        "groups": [
          "workers",
          "peasants"
        ],
        "color": "#c8443c",
        "support": 22,
        "leader": "公输"
      },
      {
        "key": "royalist",
        "name": "保王党",
        "ideology": "monarchist",
        "groups": [
          "landowners",
          "army"
        ],
        "color": "#8a6fb0",
        "support": 10,
        "leader": "祭足"
      },
      {
        "key": "science",
        "name": "科学联合会",
        "ideology": "technocrat",
        "groups": [
          "intellectuals",
          "bureaucrats"
        ],
        "color": "#4fa6a0",
        "support": 14,
        "leader": "公输班"
      }
    ],
    "laws": {
      "constitution": "parliamentary",
      "elections": "proportional",
      "citizenship": "civic",
      "religion": "secular",
      "bureaucracy": "merit",
      "army": "volunteer",
      "education": "public",
      "healthcare": "insurance",
      "welfare": "social",
      "economy": "social",
      "trade": "free",
      "land": "market",
      "speech": "free",
      "foreign": "collective"
    },
    "spirits": [
      {
        "id": "parliament",
        "name": "议会传统",
        "desc": "派系妥协形成政策连续性，但决策慢。",
        "effects": {
          "politicalPower": 0.15,
          "stability": 3
        }
      },
      {
        "id": "merchant_guilds",
        "name": "商团网络",
        "desc": "商会与港口把贸易变成国家力量。",
        "effects": {
          "tradeCapacity": 0.2,
          "taxMult": 0.06
        }
      },
      {
        "id": "civic_navy",
        "name": "公民海军",
        "desc": "以商船队与近海舰队保卫航线。",
        "effects": {
          "navyAttack": 0.1,
          "tradeCapacity": 0.08
        }
      }
    ],
    "uniqueFocus": [
      {
        "name": "拓商路",
        "desc": "与海外港口签订新航线。",
        "effects": {
          "tradeCapacity": 0.15,
          "taxMult": 0.05
        }
      },
      {
        "name": "建舰队",
        "desc": "扩充近海护航舰队。",
        "effects": {
          "navyAttack": 0.08,
          "tradeCapacity": 0.05
        }
      },
      {
        "name": "议会改革",
        "desc": "扩大选举与地方自治。",
        "effects": {
          "legitimacy": 5,
          "politicalPower": 0.08
        }
      },
      {
        "name": "产业补贴",
        "desc": "扶持精密制造与船舶工业。",
        "effects": {
          "factoryOutput": 0.07,
          "constructionSpeed": 0.06
        }
      }
    ],
    "cities": [
      "临淄",
      "即墨",
      "莒",
      "谭",
      "高唐",
      "琅琊"
    ],
    "startTechs": [
      "ind_0a",
      "sci_0b",
      "sci_1a"
    ],
    "relations": {
      "rome": 20,
      "jin": -25,
      "chu": 10,
      "yan": 15,
      "qin": 0,
      "ba": 0,
      "wu": 10,
      "dai": 0,
      "song": 0,
      "cai": 0,
      "chen": 0,
      "shu": 0,
      "lu": 4,
      "yue": 0,
      "huang": 0,
      "wei": 0,
      "zheng": 0,
      "yu": 0,
      "ju": 14,
      "xue": 4,
      "he": 5
    }
  },
  "yan": {
    "id": "yan",
    "name": "燕国",
    "base": "燕",
    "formal": "燕帝国",
    "adj": "燕",
    "color": "#4f8a6d",
    "accent": "#b8d8c8",
    "region": "燕代",
    "capital": "蓟",
    "capitalTile": 442,
    "polity": "monarchy",
    "government": "君主制",
    "leaderTitle": "国王",
    "democratic": false,
    "electionCycle": 5,
    "imperialThreshold": 60,
    "bloc": "royal",
    "difficulty": 4,
    "tags": [
      "北疆",
      "陆军",
      "资源",
      "纵深"
    ],
    "population": 110,
    "gdp": 1700,
    "development": 64,
    "industry": 66,
    "army": 44,
    "navy": 30,
    "air": 50,
    "ideology": "nationalist",
    "blurb": "燕国是燕代的君主制国家，以北疆、陆军、资源立足。",
    "history": "燕国据燕山与辽水之间，是中原与北境之间的门户。长夏战争后，燕军以“先守后攻”著称，姬职称帝并迁都蓟城。帝国资源丰富、战略纵深巨大，但冬季漫长、人口稀薄，任何远征都必须先算清补给。",
    "leader": {
      "name": "姬职",
      "age": 46,
      "gender": "男",
      "title": "国王",
      "traits": [
        "pragmatic",
        "organizer"
      ],
      "bio": "姬职于2035年就任燕国国王，主张北疆优先。"
    },
    "generals": [
      {
        "name": "乐毅",
        "age": 46,
        "gender": "男",
        "traits": [
          "defensive",
          "organizer"
        ],
        "skill": 4,
        "attack": 2,
        "defense": 4,
        "logistics": 4,
        "bio": "燕国的前线指挥官，擅长依托地形防御。"
      },
      {
        "name": "秦开",
        "age": 57,
        "gender": "男",
        "traits": [
          "logistician",
          "organizer"
        ],
        "skill": 5,
        "attack": 4,
        "defense": 4,
        "logistics": 5,
        "bio": "燕国的机动指挥官，擅长组织长途补给。"
      }
    ],
    "minister": {
      "name": "郭隗",
      "age": 48,
      "gender": "男",
      "traits": [
        "technocrat",
        "reformer"
      ],
      "title": "相国",
      "bio": "长期主持燕国的财政与行政事务，是领袖最依赖的技术官僚。"
    },
    "parties": [
      {
        "key": "republican",
        "name": "共和党",
        "ideology": "conservative",
        "groups": [
          "middle",
          "bureaucrats"
        ],
        "color": "#c9a24a",
        "support": 18,
        "leader": "宋子安"
      },
      {
        "key": "liberal",
        "name": "自由党",
        "ideology": "liberal",
        "groups": [
          "capitalists",
          "middle"
        ],
        "color": "#5b8fd6",
        "support": 14,
        "leader": "范蠡"
      },
      {
        "key": "labor",
        "name": "工人党",
        "ideology": "socdem",
        "groups": [
          "workers",
          "peasants"
        ],
        "color": "#c8443c",
        "support": 12,
        "leader": "陈涉"
      },
      {
        "key": "royalist",
        "name": "保王党",
        "ideology": "monarchist",
        "groups": [
          "landowners",
          "army"
        ],
        "color": "#8a6fb0",
        "support": 46,
        "leader": "石碏"
      },
      {
        "key": "science",
        "name": "科学联合会",
        "ideology": "technocrat",
        "groups": [
          "intellectuals",
          "bureaucrats"
        ],
        "color": "#4fa6a0",
        "support": 10,
        "leader": "甘德"
      }
    ],
    "laws": {
      "constitution": "monarchy",
      "elections": "none",
      "citizenship": "subject",
      "religion": "state",
      "bureaucracy": "noble",
      "army": "volunteer",
      "education": "elite",
      "healthcare": "charity",
      "welfare": "poor",
      "economy": "market",
      "trade": "protected",
      "land": "private",
      "speech": "strict",
      "foreign": "sovereign"
    },
    "spirits": [
      {
        "id": "imperial_court",
        "name": "帝国朝廷",
        "desc": "中央集权与旧贵族共治，政令统一但派系林立。",
        "effects": {
          "stability": 4,
          "legitimacy": 6,
          "politicalPower": 0.12
        }
      },
      {
        "id": "standing_army",
        "name": "常备军团",
        "desc": "职业军队与军工体系支撑远距离投送。",
        "effects": {
          "armyAttack": 0.08,
          "armyDefense": 0.06,
          "warSupport": 5
        }
      },
      {
        "id": "grand_canal",
        "name": "漕运网络",
        "desc": "粮道与驿站把核心区连成一体。",
        "effects": {
          "taxMult": 0.08,
          "supply": 0.08,
          "infrastructure": 4
        }
      }
    ],
    "uniqueFocus": [
      {
        "name": "修驰道",
        "desc": "把驿道与铁路修到边疆。",
        "effects": {
          "infrastructure": 5,
          "supply": 0.06
        }
      },
      {
        "name": "整军制",
        "desc": "统一军团编制与后勤。",
        "effects": {
          "armyAttack": 0.05,
          "armyDefense": 0.05
        }
      },
      {
        "name": "定法典",
        "desc": "以统一法典整合旧疆。",
        "effects": {
          "stability": 4,
          "legitimacy": 4
        }
      },
      {
        "name": "开西市",
        "desc": "扩大与西海的商路。",
        "effects": {
          "tradeCapacity": 0.12,
          "taxMult": 0.05
        }
      }
    ],
    "cities": [
      "蓟",
      "下都",
      "渔阳",
      "辽东",
      "辽西",
      "右北平"
    ],
    "startTechs": [
      "ind_0a",
      "mil_0a",
      "mil_0b"
    ],
    "relations": {
      "rome": -40,
      "jin": 25,
      "chu": 0,
      "qi": 15,
      "qin": -45,
      "ba": 0,
      "wu": 0,
      "dai": 4,
      "song": 0,
      "cai": 0,
      "chen": 0,
      "shu": 0,
      "lu": -35,
      "yue": 0,
      "huang": 0,
      "wei": 0,
      "zheng": 0,
      "yu": -15,
      "ju": -25,
      "xue": -30,
      "he": 0
    }
  },
  "qin": {
    "id": "qin",
    "name": "秦国",
    "base": "秦",
    "formal": "秦帝国",
    "adj": "秦",
    "color": "#8a3a32",
    "accent": "#e0b0a0",
    "region": "关中",
    "capital": "咸阳",
    "capitalTile": 599,
    "polity": "monarchy",
    "government": "君主制",
    "leaderTitle": "国王",
    "democratic": false,
    "electionCycle": 5,
    "imperialThreshold": 60,
    "bloc": "royal",
    "difficulty": 3,
    "tags": [
      "关中",
      "军功",
      "变法",
      "集权"
    ],
    "population": 380,
    "gdp": 12000,
    "development": 86,
    "industry": 72,
    "army": 48,
    "navy": 40,
    "air": 55,
    "ideology": "nationalist",
    "blurb": "秦国是关中的君主制国家，以关中、军功、变法立足。",
    "history": "秦国据关中之固，以军功爵与郡县制起家。咸阳的变法把贵族封邑变成国家工厂，也把整个社会编入战争机器。嬴政称帝后，秦军向东控制函谷、向南经营巴蜀，但严苛的徭役与继承问题正在消耗帝国的耐力。",
    "leader": {
      "name": "嬴政",
      "age": 43,
      "gender": "男",
      "title": "国王",
      "traits": [
        "pragmatic",
        "orator"
      ],
      "bio": "嬴政于2035年就任秦国国王，主张关中优先。"
    },
    "generals": [
      {
        "name": "白起",
        "age": 53,
        "gender": "男",
        "traits": [
          "defensive",
          "organizer"
        ],
        "skill": 5,
        "attack": 3,
        "defense": 5,
        "logistics": 5,
        "bio": "秦国的前线指挥官，擅长依托地形防御。"
      },
      {
        "name": "王翦",
        "age": 42,
        "gender": "男",
        "traits": [
          "logistician",
          "organizer"
        ],
        "skill": 3,
        "attack": 5,
        "defense": 5,
        "logistics": 3,
        "bio": "秦国的机动指挥官，擅长组织长途补给。"
      }
    ],
    "minister": {
      "name": "李斯",
      "age": 49,
      "gender": "男",
      "traits": [
        "technocrat",
        "incorruptible"
      ],
      "title": "相国",
      "bio": "长期主持秦国的财政与行政事务，是领袖最依赖的技术官僚。"
    },
    "parties": [
      {
        "key": "republican",
        "name": "共和党",
        "ideology": "conservative",
        "groups": [
          "middle",
          "bureaucrats"
        ],
        "color": "#c9a24a",
        "support": 18,
        "leader": "周世昌"
      },
      {
        "key": "liberal",
        "name": "自由党",
        "ideology": "liberal",
        "groups": [
          "capitalists",
          "middle"
        ],
        "color": "#5b8fd6",
        "support": 14,
        "leader": "管仲"
      },
      {
        "key": "labor",
        "name": "工人党",
        "ideology": "socdem",
        "groups": [
          "workers",
          "peasants"
        ],
        "color": "#c8443c",
        "support": 12,
        "leader": "吴广"
      },
      {
        "key": "royalist",
        "name": "保王党",
        "ideology": "monarchist",
        "groups": [
          "landowners",
          "army"
        ],
        "color": "#8a6fb0",
        "support": 46,
        "leader": "姬旦"
      },
      {
        "key": "science",
        "name": "科学联合会",
        "ideology": "technocrat",
        "groups": [
          "intellectuals",
          "bureaucrats"
        ],
        "color": "#4fa6a0",
        "support": 10,
        "leader": "石申"
      }
    ],
    "laws": {
      "constitution": "monarchy",
      "elections": "none",
      "citizenship": "subject",
      "religion": "state",
      "bureaucracy": "noble",
      "army": "volunteer",
      "education": "elite",
      "healthcare": "charity",
      "welfare": "poor",
      "economy": "market",
      "trade": "protected",
      "land": "private",
      "speech": "strict",
      "foreign": "sovereign"
    },
    "spirits": [
      {
        "id": "imperial_court",
        "name": "帝国朝廷",
        "desc": "中央集权与旧贵族共治，政令统一但派系林立。",
        "effects": {
          "stability": 4,
          "legitimacy": 6,
          "politicalPower": 0.12
        }
      },
      {
        "id": "standing_army",
        "name": "常备军团",
        "desc": "职业军队与军工体系支撑远距离投送。",
        "effects": {
          "armyAttack": 0.08,
          "armyDefense": 0.06,
          "warSupport": 5
        }
      },
      {
        "id": "grand_canal",
        "name": "漕运网络",
        "desc": "粮道与驿站把核心区连成一体。",
        "effects": {
          "taxMult": 0.08,
          "supply": 0.08,
          "infrastructure": 4
        }
      }
    ],
    "uniqueFocus": [
      {
        "name": "修驰道",
        "desc": "把驿道与铁路修到边疆。",
        "effects": {
          "infrastructure": 5,
          "supply": 0.06
        }
      },
      {
        "name": "整军制",
        "desc": "统一军团编制与后勤。",
        "effects": {
          "armyAttack": 0.05,
          "armyDefense": 0.05
        }
      },
      {
        "name": "定法典",
        "desc": "以统一法典整合旧疆。",
        "effects": {
          "stability": 4,
          "legitimacy": 4
        }
      },
      {
        "name": "开西市",
        "desc": "扩大与西海的商路。",
        "effects": {
          "tradeCapacity": 0.12,
          "taxMult": 0.05
        }
      }
    ],
    "cities": [
      "咸阳",
      "雍",
      "栎阳",
      "洛阳",
      "汉中",
      "陇西"
    ],
    "startTechs": [
      "ind_0a",
      "ind_1a",
      "sci_0b",
      "sci_1a"
    ],
    "relations": {
      "rome": 30,
      "jin": -15,
      "chu": 25,
      "qi": 0,
      "yan": -45,
      "ba": 0,
      "wu": 0,
      "dai": 0,
      "song": 0,
      "cai": 20,
      "chen": 0,
      "shu": 0,
      "lu": 15,
      "yue": 0,
      "huang": 0,
      "wei": 25,
      "zheng": 0,
      "yu": 0,
      "ju": 0,
      "xue": 10,
      "he": 15
    }
  },
  "ba": {
    "id": "ba",
    "name": "巴国",
    "base": "巴",
    "formal": "巴王国",
    "adj": "巴",
    "color": "#5fa65a",
    "accent": "#c8e8b8",
    "region": "巴蜀",
    "capital": "江州",
    "capitalTile": 1637,
    "polity": "monarchy",
    "government": "君主制",
    "leaderTitle": "国王",
    "democratic": false,
    "electionCycle": 5,
    "imperialThreshold": 60,
    "bloc": "mountain",
    "difficulty": 3,
    "tags": [
      "山地",
      "盐井",
      "江河",
      "区域"
    ],
    "population": 230,
    "gdp": 2200,
    "development": 62,
    "industry": 45,
    "army": 34,
    "navy": 16,
    "air": 20,
    "ideology": "conservative",
    "blurb": "巴国是巴蜀的君主制国家，以山地、盐井、江河立足。",
    "history": "巴国沿长江上游与山地分布，以盐井、船队和山地步兵立国。巴蔓子以“断头留城”的旧誓凝聚各部，但现代议会与古老部落议事会并存，让江州的政策常常慢半拍。巴国是蜀国东出与楚国西进之间的缓冲。",
    "leader": {
      "name": "巴蔓子",
      "age": 55,
      "gender": "男",
      "title": "国王",
      "traits": [
        "pragmatic",
        "organizer"
      ],
      "bio": "巴蔓子于2035年就任巴国国王，主张山地优先。"
    },
    "generals": [
      {
        "name": "廪君",
        "age": 60,
        "gender": "男",
        "traits": [
          "defensive",
          "organizer"
        ],
        "skill": 3,
        "attack": 4,
        "defense": 3,
        "logistics": 3,
        "bio": "巴国的前线指挥官，擅长依托地形防御。"
      }
    ],
    "minister": {
      "name": "务相",
      "age": 50,
      "gender": "男",
      "traits": [
        "technocrat",
        "reformer"
      ],
      "title": "相国",
      "bio": "长期主持巴国的财政与行政事务，是领袖最依赖的技术官僚。"
    },
    "parties": [
      {
        "key": "republican",
        "name": "共和党",
        "ideology": "conservative",
        "groups": [
          "middle",
          "bureaucrats"
        ],
        "color": "#c9a24a",
        "support": 18,
        "leader": "李子衡"
      },
      {
        "key": "liberal",
        "name": "自由党",
        "ideology": "liberal",
        "groups": [
          "capitalists",
          "middle"
        ],
        "color": "#5b8fd6",
        "support": 14,
        "leader": "鲍叔牙"
      },
      {
        "key": "labor",
        "name": "工人党",
        "ideology": "socdem",
        "groups": [
          "workers",
          "peasants"
        ],
        "color": "#c8443c",
        "support": 12,
        "leader": "墨翟"
      },
      {
        "key": "royalist",
        "name": "保王党",
        "ideology": "monarchist",
        "groups": [
          "landowners",
          "army"
        ],
        "color": "#8a6fb0",
        "support": 46,
        "leader": "召公"
      },
      {
        "key": "science",
        "name": "科学联合会",
        "ideology": "technocrat",
        "groups": [
          "intellectuals",
          "bureaucrats"
        ],
        "color": "#4fa6a0",
        "support": 10,
        "leader": "扁鹊"
      }
    ],
    "laws": {
      "constitution": "monarchy",
      "elections": "none",
      "citizenship": "subject",
      "religion": "state",
      "bureaucracy": "noble",
      "army": "volunteer",
      "education": "elite",
      "healthcare": "charity",
      "welfare": "poor",
      "economy": "market",
      "trade": "protected",
      "land": "private",
      "speech": "strict",
      "foreign": "sovereign"
    },
    "spirits": [
      {
        "id": "royal_legitimacy",
        "name": "宗法王权",
        "desc": "王室与封君共享秩序，稳定但改革阻力大。",
        "effects": {
          "stability": 5,
          "legitimacy": 5
        }
      },
      {
        "id": "local_garrison",
        "name": "封邑军",
        "desc": "地方贵族提供兵员，防御尚可、远征乏力。",
        "effects": {
          "armyDefense": 0.09,
          "warSupport": 3
        }
      },
      {
        "id": "agrarian_tax",
        "name": "井田旧制",
        "desc": "农业税基稳定，工业化速度偏慢。",
        "effects": {
          "taxMult": 0.06,
          "factoryOutput": -0.03,
          "sol": 2
        }
      }
    ],
    "uniqueFocus": [
      {
        "name": "修水利",
        "desc": "治理大河与灌渠。",
        "effects": {
          "farmOutput": 0.08,
          "sol": 2
        }
      },
      {
        "name": "扩封邑",
        "desc": "用土地换取贵族支持。",
        "effects": {
          "stability": 4,
          "taxMult": 0.05
        }
      },
      {
        "name": "练乡勇",
        "desc": "建立地方防御体系。",
        "effects": {
          "armyDefense": 0.08,
          "manpower": 0.06
        }
      },
      {
        "name": "兴学宫",
        "desc": "培养新的官僚与技术人才。",
        "effects": {
          "education": 4,
          "researchSpeed": 0.06
        }
      }
    ],
    "cities": [
      "江州",
      "垫江",
      "阆中",
      "枳",
      "朐忍",
      "宕渠"
    ],
    "startTechs": [
      "ind_0a",
      "ind_0b",
      "sci_0a"
    ],
    "relations": {
      "rome": 15,
      "jin": 25,
      "chu": 10,
      "qi": 0,
      "yan": 0,
      "qin": 15,
      "wu": 0,
      "dai": 0,
      "song": 0,
      "cai": 0,
      "chen": 0,
      "shu": 24,
      "lu": 0,
      "yue": 0,
      "huang": 0,
      "wei": 0,
      "zheng": 0,
      "yu": 0,
      "ju": 0,
      "xue": 0,
      "he": 5
    }
  },
  "wu": {
    "id": "wu",
    "name": "吴国",
    "base": "吴",
    "formal": "吴王国",
    "adj": "吴",
    "color": "#4fa6a0",
    "accent": "#b8e0dc",
    "region": "吴越",
    "capital": "姑苏",
    "capitalTile": 1610,
    "polity": "monarchy",
    "government": "君主制",
    "leaderTitle": "国王",
    "democratic": false,
    "electionCycle": 5,
    "imperialThreshold": 60,
    "bloc": "south",
    "difficulty": 4,
    "tags": [
      "水军",
      "商港",
      "运河",
      "海洋"
    ],
    "population": 320,
    "gdp": 2600,
    "development": 68,
    "industry": 58,
    "army": 30,
    "navy": 28,
    "air": 24,
    "ideology": "nationalist",
    "blurb": "吴国是吴越的君主制国家，以水军、商港、运河立足。",
    "history": "吴国以太湖平原与长江口为核心，靠水军、运河和海外贸易崛起。阖闾任用孙武整顿军制，使吴军成为东部最快的一支力量。但吴国的繁荣依赖海上航线，一旦大陆封锁或越国北上，姑苏的粮价就会先于前线崩掉。",
    "leader": {
      "name": "阖闾",
      "age": 51,
      "gender": "男",
      "title": "国王",
      "traits": [
        "pragmatic",
        "orator"
      ],
      "bio": "阖闾于2035年就任吴国国王，主张水军优先。"
    },
    "generals": [
      {
        "name": "孙武",
        "age": 45,
        "gender": "男",
        "traits": [
          "defensive",
          "organizer"
        ],
        "skill": 4,
        "attack": 5,
        "defense": 4,
        "logistics": 4,
        "bio": "吴国的前线指挥官，擅长依托地形防御。"
      }
    ],
    "minister": {
      "name": "伍子胥",
      "age": 51,
      "gender": "男",
      "traits": [
        "technocrat",
        "incorruptible"
      ],
      "title": "相国",
      "bio": "长期主持吴国的财政与行政事务，是领袖最依赖的技术官僚。"
    },
    "parties": [
      {
        "key": "republican",
        "name": "共和党",
        "ideology": "conservative",
        "groups": [
          "middle",
          "bureaucrats"
        ],
        "color": "#c9a24a",
        "support": 18,
        "leader": "陈公亮"
      },
      {
        "key": "liberal",
        "name": "自由党",
        "ideology": "liberal",
        "groups": [
          "capitalists",
          "middle"
        ],
        "color": "#5b8fd6",
        "support": 14,
        "leader": "陶朱"
      },
      {
        "key": "labor",
        "name": "工人党",
        "ideology": "socdem",
        "groups": [
          "workers",
          "peasants"
        ],
        "color": "#c8443c",
        "support": 12,
        "leader": "公输"
      },
      {
        "key": "royalist",
        "name": "保王党",
        "ideology": "monarchist",
        "groups": [
          "landowners",
          "army"
        ],
        "color": "#8a6fb0",
        "support": 46,
        "leader": "祭足"
      },
      {
        "key": "science",
        "name": "科学联合会",
        "ideology": "technocrat",
        "groups": [
          "intellectuals",
          "bureaucrats"
        ],
        "color": "#4fa6a0",
        "support": 10,
        "leader": "公输班"
      }
    ],
    "laws": {
      "constitution": "monarchy",
      "elections": "none",
      "citizenship": "subject",
      "religion": "state",
      "bureaucracy": "noble",
      "army": "volunteer",
      "education": "elite",
      "healthcare": "charity",
      "welfare": "poor",
      "economy": "market",
      "trade": "protected",
      "land": "private",
      "speech": "strict",
      "foreign": "sovereign"
    },
    "spirits": [
      {
        "id": "royal_legitimacy",
        "name": "宗法王权",
        "desc": "王室与封君共享秩序，稳定但改革阻力大。",
        "effects": {
          "stability": 5,
          "legitimacy": 5
        }
      },
      {
        "id": "local_garrison",
        "name": "封邑军",
        "desc": "地方贵族提供兵员，防御尚可、远征乏力。",
        "effects": {
          "armyDefense": 0.09,
          "warSupport": 3
        }
      },
      {
        "id": "agrarian_tax",
        "name": "井田旧制",
        "desc": "农业税基稳定，工业化速度偏慢。",
        "effects": {
          "taxMult": 0.06,
          "factoryOutput": -0.03,
          "sol": 2
        }
      }
    ],
    "uniqueFocus": [
      {
        "name": "修水利",
        "desc": "治理大河与灌渠。",
        "effects": {
          "farmOutput": 0.08,
          "sol": 2
        }
      },
      {
        "name": "扩封邑",
        "desc": "用土地换取贵族支持。",
        "effects": {
          "stability": 4,
          "taxMult": 0.05
        }
      },
      {
        "name": "练乡勇",
        "desc": "建立地方防御体系。",
        "effects": {
          "armyDefense": 0.08,
          "manpower": 0.06
        }
      },
      {
        "name": "兴学宫",
        "desc": "培养新的官僚与技术人才。",
        "effects": {
          "education": 4,
          "researchSpeed": 0.06
        }
      }
    ],
    "cities": [
      "姑苏",
      "吴",
      "延陵",
      "毗陵",
      "嘉兴",
      "松江"
    ],
    "startTechs": [
      "ind_0a",
      "ind_1b",
      "sci_0b"
    ],
    "relations": {
      "rome": 20,
      "jin": -10,
      "chu": 0,
      "qi": 10,
      "yan": 0,
      "qin": 0,
      "ba": 0,
      "dai": 0,
      "song": 0,
      "cai": 0,
      "chen": 0,
      "shu": 0,
      "lu": 0,
      "yue": 14,
      "huang": 0,
      "wei": 0,
      "zheng": 0,
      "yu": 0,
      "ju": 15,
      "xue": 0,
      "he": 12
    }
  },
  "dai": {
    "id": "dai",
    "name": "代国",
    "base": "代",
    "formal": "代军政府",
    "adj": "代",
    "color": "#6f8ab0",
    "accent": "#c8d8e8",
    "region": "燕代",
    "capital": "代城",
    "capitalTile": 297,
    "polity": "military",
    "government": "军政府",
    "leaderTitle": "大元帅",
    "democratic": false,
    "electionCycle": 5,
    "imperialThreshold": 60,
    "bloc": "royal",
    "difficulty": 4,
    "tags": [
      "军政府",
      "北疆",
      "骑兵",
      "资源"
    ],
    "population": 40,
    "gdp": 1900,
    "development": 89,
    "industry": 55,
    "army": 10,
    "navy": 18,
    "air": 20,
    "ideology": "nationalist",
    "blurb": "代国是燕代的军政府国家，以军政府、北疆、骑兵立足。",
    "history": "代国由北疆边军与牧场联盟演变而来，赵嘉以“大元帅”身份终止了文官政府。代城控制着通往草原的商道与铁矿，军队精悍却缺乏工业纵深。军政府用外部威胁维持内部团结，任何停战都可能变成下一次政变的导火索。",
    "leader": {
      "name": "赵嘉",
      "age": 48,
      "gender": "男",
      "title": "大元帅",
      "traits": [
        "pragmatic",
        "organizer"
      ],
      "bio": "赵嘉于2035年就任代国大元帅，主张军政府优先。"
    },
    "generals": [
      {
        "name": "赵葱",
        "age": 52,
        "gender": "男",
        "traits": [
          "defensive",
          "organizer"
        ],
        "skill": 5,
        "attack": 2,
        "defense": 5,
        "logistics": 5,
        "bio": "代国的前线指挥官，擅长依托地形防御。"
      }
    ],
    "minister": {
      "name": "代相",
      "age": 52,
      "gender": "男",
      "traits": [
        "technocrat",
        "reformer"
      ],
      "title": "内阁秘书长",
      "bio": "长期主持代国的财政与行政事务，是领袖最依赖的技术官僚。"
    },
    "parties": [
      {
        "key": "republican",
        "name": "共和党",
        "ideology": "conservative",
        "groups": [
          "middle",
          "bureaucrats"
        ],
        "color": "#c9a24a",
        "support": 30,
        "leader": "宋子安"
      },
      {
        "key": "liberal",
        "name": "自由党",
        "ideology": "liberal",
        "groups": [
          "capitalists",
          "middle"
        ],
        "color": "#5b8fd6",
        "support": 18,
        "leader": "范蠡"
      },
      {
        "key": "labor",
        "name": "工人党",
        "ideology": "socdem",
        "groups": [
          "workers",
          "peasants"
        ],
        "color": "#c8443c",
        "support": 16,
        "leader": "陈涉"
      },
      {
        "key": "royalist",
        "name": "保王党",
        "ideology": "monarchist",
        "groups": [
          "landowners",
          "army"
        ],
        "color": "#8a6fb0",
        "support": 20,
        "leader": "石碏"
      },
      {
        "key": "science",
        "name": "科学联合会",
        "ideology": "technocrat",
        "groups": [
          "intellectuals",
          "bureaucrats"
        ],
        "color": "#4fa6a0",
        "support": 16,
        "leader": "甘德"
      }
    ],
    "laws": {
      "constitution": "military_junta",
      "elections": "none",
      "citizenship": "national",
      "religion": "state",
      "bureaucracy": "party",
      "army": "conscript",
      "education": "public",
      "healthcare": "insurance",
      "welfare": "poor",
      "economy": "intervention",
      "trade": "protected",
      "land": "private",
      "speech": "strict",
      "foreign": "sovereign"
    },
    "spirits": [
      {
        "id": "junta",
        "name": "军政府",
        "desc": "命令链条短，镇压能力强，合法性低。",
        "effects": {
          "stability": 5,
          "legitimacy": -5,
          "armyAttack": 0.08
        }
      },
      {
        "id": "frontier_army",
        "name": "边军传统",
        "desc": "长期边境战争磨出精悍部队。",
        "effects": {
          "armyDefense": 0.12,
          "warSupport": 5
        }
      },
      {
        "id": "war_economy",
        "name": "战时经济",
        "desc": "军工优先，民用产业受挤压。",
        "effects": {
          "armsOutput": 0.15,
          "factoryOutput": 0.04,
          "sol": -4
        }
      }
    ],
    "uniqueFocus": [
      {
        "name": "军需自给",
        "desc": "扩建兵工厂与油料储备。",
        "effects": {
          "armsOutput": 0.15,
          "supply": 0.08
        }
      },
      {
        "name": "边境要塞",
        "desc": "在边境修筑永备工事。",
        "effects": {
          "armyDefense": 0.12,
          "fort": 0.1
        }
      },
      {
        "name": "强行征兵",
        "desc": "扩大常备军规模。",
        "effects": {
          "manpower": 0.15,
          "warSupport": 5,
          "sol": -3
        }
      },
      {
        "name": "战时管制",
        "desc": "把经济纳入军需轨道。",
        "effects": {
          "factoryOutput": 0.08,
          "stability": 3
        }
      }
    ],
    "cities": [
      "代城",
      "平城",
      "马邑",
      "雁门",
      "云中",
      "五原"
    ],
    "startTechs": [
      "ind_0a",
      "ind_1a",
      "sci_0b"
    ],
    "relations": {
      "rome": 40,
      "jin": -5,
      "chu": 0,
      "qi": 0,
      "yan": 4,
      "qin": 0,
      "ba": 0,
      "wu": 0,
      "song": 0,
      "cai": 0,
      "chen": 0,
      "shu": 0,
      "lu": 0,
      "yue": 0,
      "huang": 0,
      "wei": 15,
      "zheng": 0,
      "yu": 0,
      "ju": 15,
      "xue": 20,
      "he": 10
    }
  },
  "song": {
    "id": "song",
    "name": "宋国",
    "base": "宋",
    "formal": "宋共和国",
    "adj": "宋",
    "color": "#c9a24a",
    "accent": "#f0e0b0",
    "region": "中原",
    "capital": "商丘",
    "capitalTile": 1249,
    "polity": "presidential",
    "government": "总统制",
    "leaderTitle": "总统",
    "democratic": true,
    "electionCycle": 5,
    "imperialThreshold": 60,
    "bloc": "royal",
    "difficulty": 3,
    "tags": [
      "商都",
      "共和",
      "粮仓",
      "中立"
    ],
    "population": 48,
    "gdp": 1100,
    "development": 70,
    "industry": 45,
    "army": 30,
    "navy": 12,
    "air": 28,
    "ideology": "conservative",
    "blurb": "宋国是中原的总统制国家，以商都、共和、粮仓立足。",
    "history": "宋国是中原旧商道上的商业共和国，以粮食、漆器与金融立足。子兹甫以“仁义总统”形象连任，试图把宋国变成诸侯之间的调停者。可宋国无险可守，任何一次大战都会把商丘变成前线。",
    "leader": {
      "name": "子兹甫",
      "age": 56,
      "gender": "男",
      "title": "总统",
      "traits": [
        "pragmatic",
        "orator"
      ],
      "bio": "子兹甫于2035年就任宋国总统，主张商都优先。"
    },
    "generals": [
      {
        "name": "华元",
        "age": 59,
        "gender": "男",
        "traits": [
          "defensive",
          "organizer"
        ],
        "skill": 3,
        "attack": 3,
        "defense": 3,
        "logistics": 3,
        "bio": "宋国的前线指挥官，擅长依托地形防御。"
      }
    ],
    "minister": {
      "name": "目夷",
      "age": 53,
      "gender": "男",
      "traits": [
        "technocrat",
        "incorruptible"
      ],
      "title": "内阁秘书长",
      "bio": "长期主持宋国的财政与行政事务，是领袖最依赖的技术官僚。"
    },
    "parties": [
      {
        "key": "republican",
        "name": "共和党",
        "ideology": "conservative",
        "groups": [
          "middle",
          "bureaucrats"
        ],
        "color": "#c9a24a",
        "support": 34,
        "leader": "周世昌"
      },
      {
        "key": "liberal",
        "name": "自由党",
        "ideology": "liberal",
        "groups": [
          "capitalists",
          "middle"
        ],
        "color": "#5b8fd6",
        "support": 25,
        "leader": "管仲"
      },
      {
        "key": "labor",
        "name": "工人党",
        "ideology": "socdem",
        "groups": [
          "workers",
          "peasants"
        ],
        "color": "#c8443c",
        "support": 20,
        "leader": "吴广"
      },
      {
        "key": "royalist",
        "name": "保王党",
        "ideology": "monarchist",
        "groups": [
          "landowners",
          "army"
        ],
        "color": "#8a6fb0",
        "support": 9,
        "leader": "姬旦"
      },
      {
        "key": "science",
        "name": "科学联合会",
        "ideology": "technocrat",
        "groups": [
          "intellectuals",
          "bureaucrats"
        ],
        "color": "#4fa6a0",
        "support": 12,
        "leader": "石申"
      }
    ],
    "laws": {
      "constitution": "presidential",
      "elections": "universal",
      "citizenship": "civic",
      "religion": "secular",
      "bureaucracy": "merit",
      "army": "volunteer",
      "education": "public",
      "healthcare": "insurance",
      "welfare": "social",
      "economy": "social",
      "trade": "free",
      "land": "market",
      "speech": "free",
      "foreign": "non_aligned"
    },
    "spirits": [
      {
        "id": "republican_charter",
        "name": "共和宪章",
        "desc": "民选政府拥有程序合法性，但易受民粹冲击。",
        "effects": {
          "legitimacy": 5,
          "politicalPower": 0.1
        }
      },
      {
        "id": "open_market",
        "name": "开放市场",
        "desc": "资本与人才流入，贫富差距扩大。",
        "effects": {
          "tradeCapacity": 0.18,
          "factoryOutput": 0.05,
          "sol": -1
        }
      },
      {
        "id": "civic_tech",
        "name": "公民科技",
        "desc": "大学与实验室支撑产业升级。",
        "effects": {
          "researchSpeed": 0.1,
          "education": 4
        }
      }
    ],
    "uniqueFocus": [
      {
        "name": "公共教育",
        "desc": "把义务教育扩展到乡村。",
        "effects": {
          "education": 5,
          "researchSpeed": 0.07
        }
      },
      {
        "name": "招商计划",
        "desc": "以税收优惠吸引外资。",
        "effects": {
          "tradeCapacity": 0.12,
          "factoryOutput": 0.05
        }
      },
      {
        "name": "社会保障",
        "desc": "建立养老与医保体系。",
        "effects": {
          "sol": 4,
          "stability": 3
        }
      },
      {
        "name": "科技园区",
        "desc": "把大学与军工结合。",
        "effects": {
          "researchSpeed": 0.1,
          "factoryOutput": 0.04
        }
      }
    ],
    "cities": [
      "商丘",
      "睢阳",
      "彭城",
      "陶",
      "相城",
      "砀"
    ],
    "startTechs": [
      "ind_0a",
      "ind_1b",
      "sci_0a"
    ],
    "relations": {
      "rome": 10,
      "jin": 24,
      "chu": 15,
      "qi": 0,
      "yan": 5,
      "qin": 0,
      "ba": 0,
      "wu": 0,
      "dai": 0,
      "cai": 14,
      "chen": 4,
      "shu": 0,
      "lu": 0,
      "yue": 0,
      "huang": 0,
      "wei": 0,
      "zheng": -1,
      "yu": 0,
      "ju": 0,
      "xue": 0,
      "he": 5
    }
  },
  "cai": {
    "id": "cai",
    "name": "蔡国",
    "base": "蔡",
    "formal": "蔡王国",
    "adj": "蔡",
    "color": "#8a6fb0",
    "accent": "#d8c8f0",
    "region": "中原",
    "capital": "蔡城",
    "capitalTile": 1407,
    "polity": "monarchy",
    "government": "君主制",
    "leaderTitle": "国王",
    "democratic": false,
    "electionCycle": 5,
    "imperialThreshold": 60,
    "bloc": "royal",
    "difficulty": 4,
    "tags": [
      "王权",
      "礼制",
      "农业",
      "缓冲"
    ],
    "population": 120,
    "gdp": 900,
    "development": 60,
    "industry": 35,
    "army": 24,
    "navy": 12,
    "air": 14,
    "ideology": "monarchist",
    "blurb": "蔡国是中原的君主制国家，以王权、礼制、农业立足。",
    "history": "蔡国是中原最古老的姬姓王国之一，以礼制、水利和精耕农业维持体面。姬献舞试图在楚、晋、齐之间保持等距，但蔡国太小，任何大国的过境请求都等同于最后通牒。王都的礼乐越完整，前线的选择就越少。",
    "leader": {
      "name": "姬献舞",
      "age": 44,
      "gender": "男",
      "title": "国王",
      "traits": [
        "pragmatic",
        "organizer"
      ],
      "bio": "姬献舞于2035年就任蔡国国王，主张王权优先。"
    },
    "generals": [
      {
        "name": "蔡仲",
        "age": 44,
        "gender": "男",
        "traits": [
          "defensive",
          "organizer"
        ],
        "skill": 4,
        "attack": 4,
        "defense": 4,
        "logistics": 4,
        "bio": "蔡国的前线指挥官，擅长依托地形防御。"
      }
    ],
    "minister": {
      "name": "蔡季",
      "age": 54,
      "gender": "男",
      "traits": [
        "technocrat",
        "reformer"
      ],
      "title": "相国",
      "bio": "长期主持蔡国的财政与行政事务，是领袖最依赖的技术官僚。"
    },
    "parties": [
      {
        "key": "republican",
        "name": "共和党",
        "ideology": "conservative",
        "groups": [
          "middle",
          "bureaucrats"
        ],
        "color": "#c9a24a",
        "support": 18,
        "leader": "李子衡"
      },
      {
        "key": "liberal",
        "name": "自由党",
        "ideology": "liberal",
        "groups": [
          "capitalists",
          "middle"
        ],
        "color": "#5b8fd6",
        "support": 14,
        "leader": "鲍叔牙"
      },
      {
        "key": "labor",
        "name": "工人党",
        "ideology": "socdem",
        "groups": [
          "workers",
          "peasants"
        ],
        "color": "#c8443c",
        "support": 12,
        "leader": "墨翟"
      },
      {
        "key": "royalist",
        "name": "保王党",
        "ideology": "monarchist",
        "groups": [
          "landowners",
          "army"
        ],
        "color": "#8a6fb0",
        "support": 46,
        "leader": "召公"
      },
      {
        "key": "science",
        "name": "科学联合会",
        "ideology": "technocrat",
        "groups": [
          "intellectuals",
          "bureaucrats"
        ],
        "color": "#4fa6a0",
        "support": 10,
        "leader": "扁鹊"
      }
    ],
    "laws": {
      "constitution": "monarchy",
      "elections": "none",
      "citizenship": "subject",
      "religion": "state",
      "bureaucracy": "noble",
      "army": "volunteer",
      "education": "elite",
      "healthcare": "charity",
      "welfare": "poor",
      "economy": "market",
      "trade": "protected",
      "land": "private",
      "speech": "strict",
      "foreign": "sovereign"
    },
    "spirits": [
      {
        "id": "royal_legitimacy",
        "name": "宗法王权",
        "desc": "王室与封君共享秩序，稳定但改革阻力大。",
        "effects": {
          "stability": 5,
          "legitimacy": 5
        }
      },
      {
        "id": "local_garrison",
        "name": "封邑军",
        "desc": "地方贵族提供兵员，防御尚可、远征乏力。",
        "effects": {
          "armyDefense": 0.09,
          "warSupport": 3
        }
      },
      {
        "id": "agrarian_tax",
        "name": "井田旧制",
        "desc": "农业税基稳定，工业化速度偏慢。",
        "effects": {
          "taxMult": 0.06,
          "factoryOutput": -0.03,
          "sol": 2
        }
      }
    ],
    "uniqueFocus": [
      {
        "name": "修水利",
        "desc": "治理大河与灌渠。",
        "effects": {
          "farmOutput": 0.08,
          "sol": 2
        }
      },
      {
        "name": "扩封邑",
        "desc": "用土地换取贵族支持。",
        "effects": {
          "stability": 4,
          "taxMult": 0.05
        }
      },
      {
        "name": "练乡勇",
        "desc": "建立地方防御体系。",
        "effects": {
          "armyDefense": 0.08,
          "manpower": 0.06
        }
      },
      {
        "name": "兴学宫",
        "desc": "培养新的官僚与技术人才。",
        "effects": {
          "education": 4,
          "researchSpeed": 0.06
        }
      }
    ],
    "cities": [
      "蔡城",
      "新蔡",
      "上蔡",
      "下蔡",
      "汝阳",
      "项城"
    ],
    "startTechs": [
      "ind_0a",
      "ind_1b",
      "sci_0a"
    ],
    "relations": {
      "rome": 0,
      "jin": 4,
      "chu": 10,
      "qi": 0,
      "yan": 0,
      "qin": 20,
      "ba": 0,
      "wu": 0,
      "dai": 0,
      "song": 14,
      "chen": 4,
      "shu": 0,
      "lu": 0,
      "yue": 0,
      "huang": 0,
      "wei": 0,
      "zheng": 9,
      "yu": 0,
      "ju": 0,
      "xue": 5,
      "he": 5
    }
  },
  "chen": {
    "id": "chen",
    "name": "陈国",
    "base": "陈",
    "formal": "陈王国",
    "adj": "陈",
    "color": "#8a6a4a",
    "accent": "#d8c0a0",
    "region": "中原",
    "capital": "宛丘",
    "capitalTile": 1706,
    "polity": "monarchy",
    "government": "君主制",
    "leaderTitle": "国王",
    "democratic": false,
    "electionCycle": 5,
    "imperialThreshold": 60,
    "bloc": "royal",
    "difficulty": 4,
    "tags": [
      "王权",
      "水利",
      "人口",
      "脆弱"
    ],
    "population": 180,
    "gdp": 700,
    "development": 40,
    "industry": 28,
    "army": 20,
    "navy": 4,
    "air": 6,
    "ideology": "monarchist",
    "blurb": "陈国是中原的君主制国家，以王权、水利、人口立足。",
    "history": "陈国位于黄淮之间，湖泊、水网与人口密集的平原构成它的全部财富。妫平国以调制水患和维持王室礼仪赢得声望，却压不住贵族争田与楚国渗透。陈国的军队足以守城，却不足以决定自己的命运。",
    "leader": {
      "name": "妫平国",
      "age": 50,
      "gender": "男",
      "title": "国王",
      "traits": [
        "pragmatic",
        "orator"
      ],
      "bio": "妫平国于2035年就任陈国国王，主张王权优先。"
    },
    "generals": [
      {
        "name": "夏徵舒",
        "age": 51,
        "gender": "男",
        "traits": [
          "defensive",
          "organizer"
        ],
        "skill": 5,
        "attack": 5,
        "defense": 5,
        "logistics": 5,
        "bio": "陈国的前线指挥官，擅长依托地形防御。"
      }
    ],
    "minister": {
      "name": "孔宁",
      "age": 55,
      "gender": "男",
      "traits": [
        "technocrat",
        "incorruptible"
      ],
      "title": "相国",
      "bio": "长期主持陈国的财政与行政事务，是领袖最依赖的技术官僚。"
    },
    "parties": [
      {
        "key": "republican",
        "name": "共和党",
        "ideology": "conservative",
        "groups": [
          "middle",
          "bureaucrats"
        ],
        "color": "#c9a24a",
        "support": 18,
        "leader": "陈公亮"
      },
      {
        "key": "liberal",
        "name": "自由党",
        "ideology": "liberal",
        "groups": [
          "capitalists",
          "middle"
        ],
        "color": "#5b8fd6",
        "support": 14,
        "leader": "陶朱"
      },
      {
        "key": "labor",
        "name": "工人党",
        "ideology": "socdem",
        "groups": [
          "workers",
          "peasants"
        ],
        "color": "#c8443c",
        "support": 12,
        "leader": "公输"
      },
      {
        "key": "royalist",
        "name": "保王党",
        "ideology": "monarchist",
        "groups": [
          "landowners",
          "army"
        ],
        "color": "#8a6fb0",
        "support": 46,
        "leader": "祭足"
      },
      {
        "key": "science",
        "name": "科学联合会",
        "ideology": "technocrat",
        "groups": [
          "intellectuals",
          "bureaucrats"
        ],
        "color": "#4fa6a0",
        "support": 10,
        "leader": "公输班"
      }
    ],
    "laws": {
      "constitution": "monarchy",
      "elections": "none",
      "citizenship": "subject",
      "religion": "state",
      "bureaucracy": "noble",
      "army": "volunteer",
      "education": "elite",
      "healthcare": "charity",
      "welfare": "poor",
      "economy": "market",
      "trade": "protected",
      "land": "private",
      "speech": "strict",
      "foreign": "sovereign"
    },
    "spirits": [
      {
        "id": "royal_legitimacy",
        "name": "宗法王权",
        "desc": "王室与封君共享秩序，稳定但改革阻力大。",
        "effects": {
          "stability": 5,
          "legitimacy": 5
        }
      },
      {
        "id": "local_garrison",
        "name": "封邑军",
        "desc": "地方贵族提供兵员，防御尚可、远征乏力。",
        "effects": {
          "armyDefense": 0.09,
          "warSupport": 3
        }
      },
      {
        "id": "agrarian_tax",
        "name": "井田旧制",
        "desc": "农业税基稳定，工业化速度偏慢。",
        "effects": {
          "taxMult": 0.06,
          "factoryOutput": -0.03,
          "sol": 2
        }
      }
    ],
    "uniqueFocus": [
      {
        "name": "修水利",
        "desc": "治理大河与灌渠。",
        "effects": {
          "farmOutput": 0.08,
          "sol": 2
        }
      },
      {
        "name": "扩封邑",
        "desc": "用土地换取贵族支持。",
        "effects": {
          "stability": 4,
          "taxMult": 0.05
        }
      },
      {
        "name": "练乡勇",
        "desc": "建立地方防御体系。",
        "effects": {
          "armyDefense": 0.08,
          "manpower": 0.06
        }
      },
      {
        "name": "兴学宫",
        "desc": "培养新的官僚与技术人才。",
        "effects": {
          "education": 4,
          "researchSpeed": 0.06
        }
      }
    ],
    "cities": [
      "宛丘",
      "陈城",
      "项",
      "阳夏",
      "苦",
      "柘"
    ],
    "startTechs": [
      "ind_0a",
      "ind_0b"
    ],
    "relations": {
      "rome": 0,
      "jin": 29,
      "chu": 5,
      "qi": 0,
      "yan": 0,
      "qin": 10,
      "ba": 0,
      "wu": 0,
      "dai": 0,
      "song": 4,
      "cai": 4,
      "shu": 0,
      "lu": 0,
      "yue": 0,
      "huang": 5,
      "wei": 0,
      "zheng": 4,
      "yu": 0,
      "ju": 0,
      "xue": 0,
      "he": 3
    }
  },
  "shu": {
    "id": "shu",
    "name": "蜀国",
    "base": "蜀",
    "formal": "蜀王国",
    "adj": "蜀",
    "color": "#7d8f56",
    "accent": "#c8d8a8",
    "region": "巴蜀",
    "capital": "成都",
    "capitalTile": 1629,
    "polity": "monarchy",
    "government": "君主制",
    "leaderTitle": "国王",
    "democratic": false,
    "electionCycle": 5,
    "imperialThreshold": 60,
    "bloc": "mountain",
    "difficulty": 3,
    "tags": [
      "天府",
      "水利",
      "山地",
      "富庶"
    ],
    "population": 110,
    "gdp": 900,
    "development": 60,
    "industry": 38,
    "army": 22,
    "navy": 8,
    "air": 10,
    "ideology": "conservative",
    "blurb": "蜀国是巴蜀的君主制国家，以天府、水利、山地立足。",
    "history": "蜀国据成都平原，以都江堰水利、井盐和蜀锦著称。杜宇王朝把祭祀与治水结合在一起，形成独特的“神权+官僚”体制。蜀地易守难攻、财赋充足，但出川通道有限，任何争霸都必须先修路。",
    "leader": {
      "name": "杜宇",
      "age": 58,
      "gender": "男",
      "title": "国王",
      "traits": [
        "pragmatic",
        "organizer"
      ],
      "bio": "杜宇于2035年就任蜀国国王，主张天府优先。"
    },
    "generals": [
      {
        "name": "鳖灵",
        "age": 58,
        "gender": "男",
        "traits": [
          "defensive",
          "organizer"
        ],
        "skill": 3,
        "attack": 2,
        "defense": 3,
        "logistics": 3,
        "bio": "蜀国的前线指挥官，擅长依托地形防御。"
      }
    ],
    "minister": {
      "name": "开明",
      "age": 44,
      "gender": "男",
      "traits": [
        "technocrat",
        "reformer"
      ],
      "title": "相国",
      "bio": "长期主持蜀国的财政与行政事务，是领袖最依赖的技术官僚。"
    },
    "parties": [
      {
        "key": "republican",
        "name": "共和党",
        "ideology": "conservative",
        "groups": [
          "middle",
          "bureaucrats"
        ],
        "color": "#c9a24a",
        "support": 18,
        "leader": "宋子安"
      },
      {
        "key": "liberal",
        "name": "自由党",
        "ideology": "liberal",
        "groups": [
          "capitalists",
          "middle"
        ],
        "color": "#5b8fd6",
        "support": 14,
        "leader": "范蠡"
      },
      {
        "key": "labor",
        "name": "工人党",
        "ideology": "socdem",
        "groups": [
          "workers",
          "peasants"
        ],
        "color": "#c8443c",
        "support": 12,
        "leader": "陈涉"
      },
      {
        "key": "royalist",
        "name": "保王党",
        "ideology": "monarchist",
        "groups": [
          "landowners",
          "army"
        ],
        "color": "#8a6fb0",
        "support": 46,
        "leader": "石碏"
      },
      {
        "key": "science",
        "name": "科学联合会",
        "ideology": "technocrat",
        "groups": [
          "intellectuals",
          "bureaucrats"
        ],
        "color": "#4fa6a0",
        "support": 10,
        "leader": "甘德"
      }
    ],
    "laws": {
      "constitution": "monarchy",
      "elections": "none",
      "citizenship": "subject",
      "religion": "state",
      "bureaucracy": "noble",
      "army": "volunteer",
      "education": "elite",
      "healthcare": "charity",
      "welfare": "poor",
      "economy": "market",
      "trade": "protected",
      "land": "private",
      "speech": "strict",
      "foreign": "sovereign"
    },
    "spirits": [
      {
        "id": "royal_legitimacy",
        "name": "宗法王权",
        "desc": "王室与封君共享秩序，稳定但改革阻力大。",
        "effects": {
          "stability": 5,
          "legitimacy": 5
        }
      },
      {
        "id": "local_garrison",
        "name": "封邑军",
        "desc": "地方贵族提供兵员，防御尚可、远征乏力。",
        "effects": {
          "armyDefense": 0.09,
          "warSupport": 3
        }
      },
      {
        "id": "agrarian_tax",
        "name": "井田旧制",
        "desc": "农业税基稳定，工业化速度偏慢。",
        "effects": {
          "taxMult": 0.06,
          "factoryOutput": -0.03,
          "sol": 2
        }
      }
    ],
    "uniqueFocus": [
      {
        "name": "修水利",
        "desc": "治理大河与灌渠。",
        "effects": {
          "farmOutput": 0.08,
          "sol": 2
        }
      },
      {
        "name": "扩封邑",
        "desc": "用土地换取贵族支持。",
        "effects": {
          "stability": 4,
          "taxMult": 0.05
        }
      },
      {
        "name": "练乡勇",
        "desc": "建立地方防御体系。",
        "effects": {
          "armyDefense": 0.08,
          "manpower": 0.06
        }
      },
      {
        "name": "兴学宫",
        "desc": "培养新的官僚与技术人才。",
        "effects": {
          "education": 4,
          "researchSpeed": 0.06
        }
      }
    ],
    "cities": [
      "成都",
      "郫",
      "临邛",
      "广都",
      "绵竹",
      "巴郡"
    ],
    "startTechs": [
      "ind_0a",
      "ind_1b",
      "sci_0a"
    ],
    "relations": {
      "rome": 10,
      "jin": 15,
      "chu": 5,
      "qi": 0,
      "yan": 0,
      "qin": 5,
      "ba": 24,
      "wu": 0,
      "dai": 0,
      "song": 0,
      "cai": 0,
      "chen": 0,
      "lu": 0,
      "yue": 0,
      "huang": 0,
      "wei": 0,
      "zheng": 0,
      "yu": 0,
      "ju": 0,
      "xue": 0,
      "he": 0
    }
  },
  "lu": {
    "id": "lu",
    "name": "鲁国",
    "base": "鲁",
    "formal": "鲁共和国",
    "adj": "鲁",
    "color": "#b58a4a",
    "accent": "#e8d0a8",
    "region": "齐鲁",
    "capital": "曲阜",
    "capitalTile": 664,
    "polity": "presidential",
    "government": "总统制",
    "leaderTitle": "总统",
    "democratic": true,
    "electionCycle": 5,
    "imperialThreshold": 60,
    "bloc": "royal",
    "difficulty": 4,
    "tags": [
      "礼乐",
      "共和",
      "农业",
      "文化"
    ],
    "population": 75,
    "gdp": 1300,
    "development": 72,
    "industry": 60,
    "army": 38,
    "navy": 10,
    "air": 22,
    "ideology": "socdem",
    "blurb": "鲁国是齐鲁的总统制国家，以礼乐、共和、农业立足。",
    "history": "鲁国以礼乐、史官和农耕传统自居，是周室文化最后的重镇。姬同以文人总统身份执政，靠教育与中立贸易维持国家。鲁国没有出海口，也没有足以自保的军力，只能在齐、晋与宋之间反复签下安全协定。",
    "leader": {
      "name": "姬同",
      "age": 47,
      "gender": "男",
      "title": "总统",
      "traits": [
        "pragmatic",
        "orator"
      ],
      "bio": "姬同于2035年就任鲁国总统，主张礼乐优先。"
    },
    "generals": [
      {
        "name": "曹刿",
        "age": 43,
        "gender": "男",
        "traits": [
          "defensive",
          "organizer"
        ],
        "skill": 4,
        "attack": 3,
        "defense": 4,
        "logistics": 4,
        "bio": "鲁国的前线指挥官，擅长依托地形防御。"
      }
    ],
    "minister": {
      "name": "季友",
      "age": 45,
      "gender": "男",
      "traits": [
        "technocrat",
        "incorruptible"
      ],
      "title": "内阁秘书长",
      "bio": "长期主持鲁国的财政与行政事务，是领袖最依赖的技术官僚。"
    },
    "parties": [
      {
        "key": "republican",
        "name": "共和党",
        "ideology": "conservative",
        "groups": [
          "middle",
          "bureaucrats"
        ],
        "color": "#c9a24a",
        "support": 34,
        "leader": "周世昌"
      },
      {
        "key": "liberal",
        "name": "自由党",
        "ideology": "liberal",
        "groups": [
          "capitalists",
          "middle"
        ],
        "color": "#5b8fd6",
        "support": 25,
        "leader": "管仲"
      },
      {
        "key": "labor",
        "name": "工人党",
        "ideology": "socdem",
        "groups": [
          "workers",
          "peasants"
        ],
        "color": "#c8443c",
        "support": 20,
        "leader": "吴广"
      },
      {
        "key": "royalist",
        "name": "保王党",
        "ideology": "monarchist",
        "groups": [
          "landowners",
          "army"
        ],
        "color": "#8a6fb0",
        "support": 9,
        "leader": "姬旦"
      },
      {
        "key": "science",
        "name": "科学联合会",
        "ideology": "technocrat",
        "groups": [
          "intellectuals",
          "bureaucrats"
        ],
        "color": "#4fa6a0",
        "support": 12,
        "leader": "石申"
      }
    ],
    "laws": {
      "constitution": "presidential",
      "elections": "universal",
      "citizenship": "civic",
      "religion": "secular",
      "bureaucracy": "merit",
      "army": "volunteer",
      "education": "public",
      "healthcare": "insurance",
      "welfare": "social",
      "economy": "social",
      "trade": "free",
      "land": "market",
      "speech": "free",
      "foreign": "non_aligned"
    },
    "spirits": [
      {
        "id": "republican_charter",
        "name": "共和宪章",
        "desc": "民选政府拥有程序合法性，但易受民粹冲击。",
        "effects": {
          "legitimacy": 5,
          "politicalPower": 0.1
        }
      },
      {
        "id": "open_market",
        "name": "开放市场",
        "desc": "资本与人才流入，贫富差距扩大。",
        "effects": {
          "tradeCapacity": 0.18,
          "factoryOutput": 0.05,
          "sol": -1
        }
      },
      {
        "id": "civic_tech",
        "name": "公民科技",
        "desc": "大学与实验室支撑产业升级。",
        "effects": {
          "researchSpeed": 0.1,
          "education": 4
        }
      }
    ],
    "uniqueFocus": [
      {
        "name": "公共教育",
        "desc": "把义务教育扩展到乡村。",
        "effects": {
          "education": 5,
          "researchSpeed": 0.07
        }
      },
      {
        "name": "招商计划",
        "desc": "以税收优惠吸引外资。",
        "effects": {
          "tradeCapacity": 0.12,
          "factoryOutput": 0.05
        }
      },
      {
        "name": "社会保障",
        "desc": "建立养老与医保体系。",
        "effects": {
          "sol": 4,
          "stability": 3
        }
      },
      {
        "name": "科技园区",
        "desc": "把大学与军工结合。",
        "effects": {
          "researchSpeed": 0.1,
          "factoryOutput": 0.04
        }
      }
    ],
    "cities": [
      "曲阜",
      "奄",
      "郈",
      "费",
      "郕",
      "薛"
    ],
    "startTechs": [
      "ind_0a",
      "mil_0a",
      "mil_0b"
    ],
    "relations": {
      "rome": 20,
      "jin": 0,
      "chu": 0,
      "qi": 4,
      "yan": -35,
      "qin": 15,
      "ba": 0,
      "wu": 0,
      "dai": 0,
      "song": 0,
      "cai": 0,
      "chen": 0,
      "shu": 0,
      "yue": 0,
      "huang": 0,
      "wei": 10,
      "zheng": 0,
      "yu": 0,
      "ju": 4,
      "xue": 14,
      "he": 5
    }
  },
  "yue": {
    "id": "yue",
    "name": "越国",
    "base": "越",
    "formal": "越王国",
    "adj": "越",
    "color": "#3f8a6a",
    "accent": "#b0e0c8",
    "region": "吴越",
    "capital": "会稽",
    "capitalTile": 1907,
    "polity": "monarchy",
    "government": "君主制",
    "leaderTitle": "国王",
    "democratic": false,
    "electionCycle": 5,
    "imperialThreshold": 60,
    "bloc": "south",
    "difficulty": 4,
    "tags": [
      "山地",
      "水军",
      "复仇",
      "海洋"
    ],
    "population": 42,
    "gdp": 1800,
    "development": 87,
    "industry": 55,
    "army": 12,
    "navy": 30,
    "air": 28,
    "ideology": "nationalist",
    "blurb": "越国是吴越的君主制国家，以山地、水军、复仇立足。",
    "history": "越国以会稽山地与东海岛屿为根基，长期在吴国的阴影下积蓄力量。勾践以“十年生聚”为口号，把盐、铁、造船和间谍网编成一套缓慢却致命的机器。越军善于山地与水网作战，但国都距海太近，最怕封锁。",
    "leader": {
      "name": "勾践",
      "age": 45,
      "gender": "男",
      "title": "国王",
      "traits": [
        "pragmatic",
        "organizer"
      ],
      "bio": "勾践于2035年就任越国国王，主张山地优先。"
    },
    "generals": [
      {
        "name": "灵姑浮",
        "age": 50,
        "gender": "女",
        "traits": [
          "defensive",
          "organizer"
        ],
        "skill": 5,
        "attack": 4,
        "defense": 5,
        "logistics": 5,
        "bio": "越国的前线指挥官，擅长依托地形防御。"
      }
    ],
    "minister": {
      "name": "范蠡",
      "age": 46,
      "gender": "女",
      "traits": [
        "technocrat",
        "reformer"
      ],
      "title": "相国",
      "bio": "长期主持越国的财政与行政事务，是领袖最依赖的技术官僚。"
    },
    "parties": [
      {
        "key": "republican",
        "name": "共和党",
        "ideology": "conservative",
        "groups": [
          "middle",
          "bureaucrats"
        ],
        "color": "#c9a24a",
        "support": 18,
        "leader": "李子衡"
      },
      {
        "key": "liberal",
        "name": "自由党",
        "ideology": "liberal",
        "groups": [
          "capitalists",
          "middle"
        ],
        "color": "#5b8fd6",
        "support": 14,
        "leader": "鲍叔牙"
      },
      {
        "key": "labor",
        "name": "工人党",
        "ideology": "socdem",
        "groups": [
          "workers",
          "peasants"
        ],
        "color": "#c8443c",
        "support": 12,
        "leader": "墨翟"
      },
      {
        "key": "royalist",
        "name": "保王党",
        "ideology": "monarchist",
        "groups": [
          "landowners",
          "army"
        ],
        "color": "#8a6fb0",
        "support": 46,
        "leader": "召公"
      },
      {
        "key": "science",
        "name": "科学联合会",
        "ideology": "technocrat",
        "groups": [
          "intellectuals",
          "bureaucrats"
        ],
        "color": "#4fa6a0",
        "support": 10,
        "leader": "扁鹊"
      }
    ],
    "laws": {
      "constitution": "monarchy",
      "elections": "none",
      "citizenship": "subject",
      "religion": "state",
      "bureaucracy": "noble",
      "army": "volunteer",
      "education": "elite",
      "healthcare": "charity",
      "welfare": "poor",
      "economy": "market",
      "trade": "protected",
      "land": "private",
      "speech": "strict",
      "foreign": "sovereign"
    },
    "spirits": [
      {
        "id": "royal_legitimacy",
        "name": "宗法王权",
        "desc": "王室与封君共享秩序，稳定但改革阻力大。",
        "effects": {
          "stability": 5,
          "legitimacy": 5
        }
      },
      {
        "id": "local_garrison",
        "name": "封邑军",
        "desc": "地方贵族提供兵员，防御尚可、远征乏力。",
        "effects": {
          "armyDefense": 0.09,
          "warSupport": 3
        }
      },
      {
        "id": "agrarian_tax",
        "name": "井田旧制",
        "desc": "农业税基稳定，工业化速度偏慢。",
        "effects": {
          "taxMult": 0.06,
          "factoryOutput": -0.03,
          "sol": 2
        }
      }
    ],
    "uniqueFocus": [
      {
        "name": "修水利",
        "desc": "治理大河与灌渠。",
        "effects": {
          "farmOutput": 0.08,
          "sol": 2
        }
      },
      {
        "name": "扩封邑",
        "desc": "用土地换取贵族支持。",
        "effects": {
          "stability": 4,
          "taxMult": 0.05
        }
      },
      {
        "name": "练乡勇",
        "desc": "建立地方防御体系。",
        "effects": {
          "armyDefense": 0.08,
          "manpower": 0.06
        }
      },
      {
        "name": "兴学宫",
        "desc": "培养新的官僚与技术人才。",
        "effects": {
          "education": 4,
          "researchSpeed": 0.06
        }
      }
    ],
    "cities": [
      "会稽",
      "诸暨",
      "余姚",
      "甬东",
      "姑蔑",
      "琅琊"
    ],
    "startTechs": [
      "ind_0a",
      "ind_1a",
      "sci_0b"
    ],
    "relations": {
      "rome": 35,
      "jin": -10,
      "chu": 0,
      "qi": 0,
      "yan": 0,
      "qin": 0,
      "ba": 0,
      "wu": 14,
      "dai": 0,
      "song": 0,
      "cai": 0,
      "chen": 0,
      "shu": 0,
      "lu": 0,
      "huang": 0,
      "wei": 0,
      "zheng": 0,
      "yu": 0,
      "ju": 25,
      "xue": 25,
      "he": 10
    }
  },
  "huang": {
    "id": "huang",
    "name": "黄国",
    "base": "黄",
    "formal": "黄人民共和国",
    "adj": "黄",
    "color": "#d6a84f",
    "accent": "#f4dfae",
    "region": "荆楚",
    "capital": "黄城",
    "capitalTile": 1940,
    "polity": "council",
    "government": "委员会共和制",
    "leaderTitle": "主席",
    "democratic": true,
    "electionCycle": 5,
    "imperialThreshold": 60,
    "bloc": "south",
    "difficulty": 4,
    "tags": [
      "水网",
      "委员会",
      "粮仓",
      "缓冲"
    ],
    "population": 65,
    "gdp": 800,
    "development": 66,
    "industry": 50,
    "army": 18,
    "navy": 14,
    "air": 16,
    "ideology": "socialist",
    "blurb": "黄国是荆楚的委员会共和制国家，以水网、委员会、粮仓立足。",
    "history": "黄国位于淮河上游，是楚、晋之间的水网小邦。黄歇以“委员会共和国”的名义把地方议事会与中央计划结合，靠水利和粮食出口维持独立。黄国没有大军，却掌握着几条关键运河，因此总能在大国之间卖出价钱。",
    "leader": {
      "name": "黄歇",
      "age": 53,
      "gender": "男",
      "title": "主席",
      "traits": [
        "pragmatic",
        "orator"
      ],
      "bio": "黄歇于2035年就任黄国主席，主张水网优先。"
    },
    "generals": [
      {
        "name": "黄齐",
        "age": 57,
        "gender": "男",
        "traits": [
          "defensive",
          "organizer"
        ],
        "skill": 3,
        "attack": 5,
        "defense": 3,
        "logistics": 3,
        "bio": "黄国的前线指挥官，擅长依托地形防御。"
      }
    ],
    "minister": {
      "name": "黄尹",
      "age": 47,
      "gender": "男",
      "traits": [
        "technocrat",
        "incorruptible"
      ],
      "title": "委员会秘书长",
      "bio": "长期主持黄国的财政与行政事务，是领袖最依赖的技术官僚。"
    },
    "parties": [
      {
        "key": "republican",
        "name": "共和党",
        "ideology": "conservative",
        "groups": [
          "middle",
          "bureaucrats"
        ],
        "color": "#c9a24a",
        "support": 14,
        "leader": "陈公亮"
      },
      {
        "key": "liberal",
        "name": "自由党",
        "ideology": "liberal",
        "groups": [
          "capitalists",
          "middle"
        ],
        "color": "#5b8fd6",
        "support": 10,
        "leader": "陶朱"
      },
      {
        "key": "labor",
        "name": "工人党",
        "ideology": "socdem",
        "groups": [
          "workers",
          "peasants"
        ],
        "color": "#c8443c",
        "support": 46,
        "leader": "公输"
      },
      {
        "key": "royalist",
        "name": "保王党",
        "ideology": "monarchist",
        "groups": [
          "landowners",
          "army"
        ],
        "color": "#8a6fb0",
        "support": 10,
        "leader": "祭足"
      },
      {
        "key": "science",
        "name": "科学联合会",
        "ideology": "technocrat",
        "groups": [
          "intellectuals",
          "bureaucrats"
        ],
        "color": "#4fa6a0",
        "support": 20,
        "leader": "公输班"
      }
    ],
    "laws": {
      "constitution": "council",
      "elections": "qualified",
      "citizenship": "universal",
      "religion": "atheist",
      "bureaucracy": "party",
      "army": "conscript",
      "education": "universal",
      "healthcare": "universal",
      "welfare": "social",
      "economy": "planned",
      "trade": "protected",
      "land": "collective",
      "speech": "licensed",
      "foreign": "sovereign"
    },
    "spirits": [
      {
        "id": "collective_leadership",
        "name": "集体领导",
        "desc": "委员会制保证派系平衡，但责任分散。",
        "effects": {
          "stability": 4,
          "politicalPower": 0.16
        }
      },
      {
        "id": "planned_economy",
        "name": "计划体系",
        "desc": "重工业优先，消费品长期紧张。",
        "effects": {
          "factoryOutput": 0.1,
          "constructionSpeed": 0.1,
          "sol": -3
        }
      },
      {
        "id": "mass_mobilization",
        "name": "群众动员",
        "desc": "基层动员能力强，军队耐力高。",
        "effects": {
          "armyDefense": 0.1,
          "warSupport": 6,
          "manpower": 0.1
        }
      }
    ],
    "uniqueFocus": [
      {
        "name": "第一个五年计划",
        "desc": "集中资源建设重工业。",
        "effects": {
          "factoryOutput": 0.1,
          "constructionSpeed": 0.1
        }
      },
      {
        "name": "扫盲运动",
        "desc": "在全国推广基础教育。",
        "effects": {
          "education": 6,
          "researchSpeed": 0.06
        }
      },
      {
        "name": "集体农庄",
        "desc": "整合土地与农机。",
        "effects": {
          "farmOutput": 0.1,
          "sol": -2
        }
      },
      {
        "name": "国防动员",
        "desc": "建立全民预备役。",
        "effects": {
          "armyDefense": 0.08,
          "manpower": 0.12
        }
      }
    ],
    "cities": [
      "黄城",
      "弋阳",
      "期思",
      "弦",
      "息",
      "光州"
    ],
    "startTechs": [
      "ind_0a",
      "ind_1a",
      "sci_0b"
    ],
    "relations": {
      "rome": 15,
      "jin": 10,
      "chu": 9,
      "qi": 0,
      "yan": 0,
      "qin": 15,
      "ba": 0,
      "wu": 0,
      "dai": 0,
      "song": 0,
      "cai": 0,
      "chen": 5,
      "shu": 0,
      "lu": 0,
      "yue": 0,
      "wei": 0,
      "zheng": 0,
      "yu": 0,
      "ju": 0,
      "xue": 0,
      "he": 5
    }
  },
  "wei": {
    "id": "wei",
    "name": "卫国",
    "base": "卫",
    "formal": "卫王国",
    "adj": "卫",
    "color": "#6f8ab0",
    "accent": "#c8d8e8",
    "region": "河东",
    "capital": "朝歌",
    "capitalTile": 312,
    "polity": "monarchy",
    "government": "君主制",
    "leaderTitle": "国王",
    "democratic": false,
    "electionCycle": 5,
    "imperialThreshold": 60,
    "bloc": "royal",
    "difficulty": 5,
    "tags": [
      "王权",
      "商路",
      "小邦",
      "生存"
    ],
    "population": 32,
    "gdp": 1900,
    "development": 91,
    "industry": 65,
    "army": 14,
    "navy": 22,
    "air": 24,
    "ideology": "monarchist",
    "blurb": "卫国是河东的君主制国家，以王权、商路、小邦立足。",
    "history": "卫国是殷商故地与周室封建的交汇处，朝歌的商路与旧宫让它在文化上耀眼，在军事上脆弱。姬和以灵活的外交和有限的常备军维持国家，先后向晋、齐、楚送出质子。卫国的生存之道，是让所有大国都觉得自己还有用处。",
    "leader": {
      "name": "姬和",
      "age": 49,
      "gender": "男",
      "title": "国王",
      "traits": [
        "pragmatic",
        "organizer"
      ],
      "bio": "姬和于2035年就任卫国国王，主张王权优先。"
    },
    "generals": [
      {
        "name": "孙良夫",
        "age": 42,
        "gender": "男",
        "traits": [
          "defensive",
          "organizer"
        ],
        "skill": 4,
        "attack": 2,
        "defense": 4,
        "logistics": 4,
        "bio": "卫国的前线指挥官，擅长依托地形防御。"
      }
    ],
    "minister": {
      "name": "石碏",
      "age": 48,
      "gender": "男",
      "traits": [
        "technocrat",
        "reformer"
      ],
      "title": "相国",
      "bio": "长期主持卫国的财政与行政事务，是领袖最依赖的技术官僚。"
    },
    "parties": [
      {
        "key": "republican",
        "name": "共和党",
        "ideology": "conservative",
        "groups": [
          "middle",
          "bureaucrats"
        ],
        "color": "#c9a24a",
        "support": 18,
        "leader": "宋子安"
      },
      {
        "key": "liberal",
        "name": "自由党",
        "ideology": "liberal",
        "groups": [
          "capitalists",
          "middle"
        ],
        "color": "#5b8fd6",
        "support": 14,
        "leader": "范蠡"
      },
      {
        "key": "labor",
        "name": "工人党",
        "ideology": "socdem",
        "groups": [
          "workers",
          "peasants"
        ],
        "color": "#c8443c",
        "support": 12,
        "leader": "陈涉"
      },
      {
        "key": "royalist",
        "name": "保王党",
        "ideology": "monarchist",
        "groups": [
          "landowners",
          "army"
        ],
        "color": "#8a6fb0",
        "support": 46,
        "leader": "石碏"
      },
      {
        "key": "science",
        "name": "科学联合会",
        "ideology": "technocrat",
        "groups": [
          "intellectuals",
          "bureaucrats"
        ],
        "color": "#4fa6a0",
        "support": 10,
        "leader": "甘德"
      }
    ],
    "laws": {
      "constitution": "monarchy",
      "elections": "none",
      "citizenship": "subject",
      "religion": "state",
      "bureaucracy": "noble",
      "army": "volunteer",
      "education": "elite",
      "healthcare": "charity",
      "welfare": "poor",
      "economy": "market",
      "trade": "protected",
      "land": "private",
      "speech": "strict",
      "foreign": "sovereign"
    },
    "spirits": [
      {
        "id": "royal_legitimacy",
        "name": "宗法王权",
        "desc": "王室与封君共享秩序，稳定但改革阻力大。",
        "effects": {
          "stability": 5,
          "legitimacy": 5
        }
      },
      {
        "id": "local_garrison",
        "name": "封邑军",
        "desc": "地方贵族提供兵员，防御尚可、远征乏力。",
        "effects": {
          "armyDefense": 0.09,
          "warSupport": 3
        }
      },
      {
        "id": "agrarian_tax",
        "name": "井田旧制",
        "desc": "农业税基稳定，工业化速度偏慢。",
        "effects": {
          "taxMult": 0.06,
          "factoryOutput": -0.03,
          "sol": 2
        }
      }
    ],
    "uniqueFocus": [
      {
        "name": "修水利",
        "desc": "治理大河与灌渠。",
        "effects": {
          "farmOutput": 0.08,
          "sol": 2
        }
      },
      {
        "name": "扩封邑",
        "desc": "用土地换取贵族支持。",
        "effects": {
          "stability": 4,
          "taxMult": 0.05
        }
      },
      {
        "name": "练乡勇",
        "desc": "建立地方防御体系。",
        "effects": {
          "armyDefense": 0.08,
          "manpower": 0.06
        }
      },
      {
        "name": "兴学宫",
        "desc": "培养新的官僚与技术人才。",
        "effects": {
          "education": 4,
          "researchSpeed": 0.06
        }
      }
    ],
    "cities": [
      "朝歌",
      "楚丘",
      "帝丘",
      "濮阳",
      "戚",
      "漕"
    ],
    "startTechs": [
      "ind_0a",
      "ind_1b",
      "sci_0b",
      "sci_1a"
    ],
    "relations": {
      "rome": 20,
      "jin": 0,
      "chu": 0,
      "qi": 0,
      "yan": -20,
      "qin": 25,
      "ba": 0,
      "wu": 0,
      "dai": 0,
      "song": 0,
      "cai": 0,
      "chen": 0,
      "shu": 0,
      "lu": 10,
      "yue": 0,
      "huang": 0,
      "zheng": 0,
      "yu": 4,
      "ju": 0,
      "xue": 15,
      "he": 5
    }
  },
  "zheng": {
    "id": "zheng",
    "name": "郑国",
    "base": "郑",
    "formal": "郑联邦",
    "adj": "郑",
    "color": "#b05a8a",
    "accent": "#e8c0d8",
    "region": "中原",
    "capital": "新郑",
    "capitalTile": 1129,
    "polity": "parliamentary",
    "government": "议会制",
    "leaderTitle": "总理",
    "democratic": true,
    "electionCycle": 5,
    "imperialThreshold": 60,
    "bloc": "royal",
    "difficulty": 4,
    "tags": [
      "商路",
      "议会",
      "枢纽",
      "情报"
    ],
    "population": 28,
    "gdp": 300,
    "development": 58,
    "industry": 30,
    "army": 12,
    "navy": 4,
    "air": 6,
    "ideology": "liberal",
    "blurb": "郑国是中原的议会制国家，以商路、议会、枢纽立足。",
    "history": "郑国扼中原十字路口，以商路、关税和情报网络立国。姬寤生把议会、商会与间谍机构合成一台精密机器，靠“先谈判、后站队”在列强间周旋。郑国军队不多，但新郑的银行与电报局比军营更有威力。",
    "leader": {
      "name": "姬寤生",
      "age": 46,
      "gender": "男",
      "title": "总理",
      "traits": [
        "pragmatic",
        "orator"
      ],
      "bio": "姬寤生于2035年就任郑国总理，主张商路优先。"
    },
    "generals": [
      {
        "name": "颍考叔",
        "age": 49,
        "gender": "男",
        "traits": [
          "defensive",
          "organizer"
        ],
        "skill": 5,
        "attack": 3,
        "defense": 5,
        "logistics": 5,
        "bio": "郑国的前线指挥官，擅长依托地形防御。"
      }
    ],
    "minister": {
      "name": "祭足",
      "age": 49,
      "gender": "男",
      "traits": [
        "technocrat",
        "incorruptible"
      ],
      "title": "内阁秘书长",
      "bio": "长期主持郑国的财政与行政事务，是领袖最依赖的技术官僚。"
    },
    "parties": [
      {
        "key": "republican",
        "name": "共和党",
        "ideology": "conservative",
        "groups": [
          "middle",
          "bureaucrats"
        ],
        "color": "#c9a24a",
        "support": 24,
        "leader": "周世昌"
      },
      {
        "key": "liberal",
        "name": "自由党",
        "ideology": "liberal",
        "groups": [
          "capitalists",
          "middle"
        ],
        "color": "#5b8fd6",
        "support": 30,
        "leader": "管仲"
      },
      {
        "key": "labor",
        "name": "工人党",
        "ideology": "socdem",
        "groups": [
          "workers",
          "peasants"
        ],
        "color": "#c8443c",
        "support": 22,
        "leader": "吴广"
      },
      {
        "key": "royalist",
        "name": "保王党",
        "ideology": "monarchist",
        "groups": [
          "landowners",
          "army"
        ],
        "color": "#8a6fb0",
        "support": 10,
        "leader": "姬旦"
      },
      {
        "key": "science",
        "name": "科学联合会",
        "ideology": "technocrat",
        "groups": [
          "intellectuals",
          "bureaucrats"
        ],
        "color": "#4fa6a0",
        "support": 14,
        "leader": "石申"
      }
    ],
    "laws": {
      "constitution": "parliamentary",
      "elections": "proportional",
      "citizenship": "civic",
      "religion": "secular",
      "bureaucracy": "merit",
      "army": "volunteer",
      "education": "public",
      "healthcare": "insurance",
      "welfare": "social",
      "economy": "social",
      "trade": "free",
      "land": "market",
      "speech": "free",
      "foreign": "collective"
    },
    "spirits": [
      {
        "id": "parliament",
        "name": "议会传统",
        "desc": "派系妥协形成政策连续性，但决策慢。",
        "effects": {
          "politicalPower": 0.15,
          "stability": 3
        }
      },
      {
        "id": "merchant_guilds",
        "name": "商团网络",
        "desc": "商会与港口把贸易变成国家力量。",
        "effects": {
          "tradeCapacity": 0.2,
          "taxMult": 0.06
        }
      },
      {
        "id": "civic_navy",
        "name": "公民海军",
        "desc": "以商船队与近海舰队保卫航线。",
        "effects": {
          "navyAttack": 0.1,
          "tradeCapacity": 0.08
        }
      }
    ],
    "uniqueFocus": [
      {
        "name": "拓商路",
        "desc": "与海外港口签订新航线。",
        "effects": {
          "tradeCapacity": 0.15,
          "taxMult": 0.05
        }
      },
      {
        "name": "建舰队",
        "desc": "扩充近海护航舰队。",
        "effects": {
          "navyAttack": 0.08,
          "tradeCapacity": 0.05
        }
      },
      {
        "name": "议会改革",
        "desc": "扩大选举与地方自治。",
        "effects": {
          "legitimacy": 5,
          "politicalPower": 0.08
        }
      },
      {
        "name": "产业补贴",
        "desc": "扶持精密制造与船舶工业。",
        "effects": {
          "factoryOutput": 0.07,
          "constructionSpeed": 0.06
        }
      }
    ],
    "cities": [
      "新郑",
      "郑",
      "京",
      "制",
      "颍谷",
      "虎牢"
    ],
    "startTechs": [
      "ind_0a",
      "sci_0b"
    ],
    "relations": {
      "rome": 10,
      "jin": 14,
      "chu": 0,
      "qi": 0,
      "yan": 0,
      "qin": 15,
      "ba": 0,
      "wu": 0,
      "dai": 0,
      "song": -1,
      "cai": 9,
      "chen": 4,
      "shu": 0,
      "lu": 0,
      "yue": 0,
      "huang": 0,
      "wei": 0,
      "yu": 5,
      "ju": 0,
      "xue": 0,
      "he": 5
    }
  },
  "yu": {
    "id": "yu",
    "name": "虞国",
    "base": "虞",
    "formal": "虞王国",
    "adj": "虞",
    "color": "#6b9a5a",
    "accent": "#c8e0b0",
    "region": "河东",
    "capital": "虞城",
    "capitalTile": 849,
    "polity": "monarchy",
    "government": "君主制",
    "leaderTitle": "国王",
    "democratic": false,
    "electionCycle": 5,
    "imperialThreshold": 60,
    "bloc": "royal",
    "difficulty": 5,
    "tags": [
      "山地",
      "关隘",
      "资源",
      "缓冲"
    ],
    "population": 85,
    "gdp": 800,
    "development": 55,
    "industry": 40,
    "army": 28,
    "navy": 0,
    "air": 12,
    "ideology": "conservative",
    "blurb": "虞国是河东的君主制国家，以山地、关隘、资源立足。",
    "history": "虞国据中条山与黄河渡口，是晋国南下的第一道门槛。虞叔以关隘税和盐池维持一支小而精的军队，却始终担心“假道伐虢”的旧事重演。虞国的外交只有一条原则：绝不让同一个大国连续两次借道。",
    "leader": {
      "name": "虞叔",
      "age": 52,
      "gender": "男",
      "title": "国王",
      "traits": [
        "pragmatic",
        "organizer"
      ],
      "bio": "虞叔于2035年就任虞国国王，主张山地优先。"
    },
    "generals": [
      {
        "name": "虞阏父",
        "age": 56,
        "gender": "男",
        "traits": [
          "defensive",
          "organizer"
        ],
        "skill": 3,
        "attack": 4,
        "defense": 3,
        "logistics": 3,
        "bio": "虞国的前线指挥官，擅长依托地形防御。"
      }
    ],
    "minister": {
      "name": "宫之奇",
      "age": 50,
      "gender": "男",
      "traits": [
        "technocrat",
        "reformer"
      ],
      "title": "相国",
      "bio": "长期主持虞国的财政与行政事务，是领袖最依赖的技术官僚。"
    },
    "parties": [
      {
        "key": "republican",
        "name": "共和党",
        "ideology": "conservative",
        "groups": [
          "middle",
          "bureaucrats"
        ],
        "color": "#c9a24a",
        "support": 18,
        "leader": "李子衡"
      },
      {
        "key": "liberal",
        "name": "自由党",
        "ideology": "liberal",
        "groups": [
          "capitalists",
          "middle"
        ],
        "color": "#5b8fd6",
        "support": 14,
        "leader": "鲍叔牙"
      },
      {
        "key": "labor",
        "name": "工人党",
        "ideology": "socdem",
        "groups": [
          "workers",
          "peasants"
        ],
        "color": "#c8443c",
        "support": 12,
        "leader": "墨翟"
      },
      {
        "key": "royalist",
        "name": "保王党",
        "ideology": "monarchist",
        "groups": [
          "landowners",
          "army"
        ],
        "color": "#8a6fb0",
        "support": 46,
        "leader": "召公"
      },
      {
        "key": "science",
        "name": "科学联合会",
        "ideology": "technocrat",
        "groups": [
          "intellectuals",
          "bureaucrats"
        ],
        "color": "#4fa6a0",
        "support": 10,
        "leader": "扁鹊"
      }
    ],
    "laws": {
      "constitution": "monarchy",
      "elections": "none",
      "citizenship": "subject",
      "religion": "state",
      "bureaucracy": "noble",
      "army": "volunteer",
      "education": "elite",
      "healthcare": "charity",
      "welfare": "poor",
      "economy": "market",
      "trade": "protected",
      "land": "private",
      "speech": "strict",
      "foreign": "sovereign"
    },
    "spirits": [
      {
        "id": "royal_legitimacy",
        "name": "宗法王权",
        "desc": "王室与封君共享秩序，稳定但改革阻力大。",
        "effects": {
          "stability": 5,
          "legitimacy": 5
        }
      },
      {
        "id": "local_garrison",
        "name": "封邑军",
        "desc": "地方贵族提供兵员，防御尚可、远征乏力。",
        "effects": {
          "armyDefense": 0.09,
          "warSupport": 3
        }
      },
      {
        "id": "agrarian_tax",
        "name": "井田旧制",
        "desc": "农业税基稳定，工业化速度偏慢。",
        "effects": {
          "taxMult": 0.06,
          "factoryOutput": -0.03,
          "sol": 2
        }
      }
    ],
    "uniqueFocus": [
      {
        "name": "修水利",
        "desc": "治理大河与灌渠。",
        "effects": {
          "farmOutput": 0.08,
          "sol": 2
        }
      },
      {
        "name": "扩封邑",
        "desc": "用土地换取贵族支持。",
        "effects": {
          "stability": 4,
          "taxMult": 0.05
        }
      },
      {
        "name": "练乡勇",
        "desc": "建立地方防御体系。",
        "effects": {
          "armyDefense": 0.08,
          "manpower": 0.06
        }
      },
      {
        "name": "兴学宫",
        "desc": "培养新的官僚与技术人才。",
        "effects": {
          "education": 4,
          "researchSpeed": 0.06
        }
      }
    ],
    "cities": [
      "虞城",
      "下阳",
      "颠軨",
      "茅津",
      "盐池",
      "垣曲"
    ],
    "startTechs": [
      "ind_0a",
      "ind_1a",
      "sci_0a"
    ],
    "relations": {
      "rome": 0,
      "jin": 20,
      "chu": 0,
      "qi": 10,
      "yan": -15,
      "qin": 5,
      "ba": 0,
      "wu": 0,
      "dai": 0,
      "song": 10,
      "cai": 0,
      "chen": 0,
      "shu": 0,
      "lu": 0,
      "yue": 0,
      "huang": 0,
      "wei": 4,
      "zheng": 0,
      "ju": 0,
      "xue": 0,
      "he": 5
    }
  },
  "ju": {
    "id": "ju",
    "name": "莒国",
    "base": "莒",
    "formal": "莒王国",
    "adj": "莒",
    "color": "#d96b7a",
    "accent": "#f5c8d0",
    "region": "齐鲁",
    "capital": "莒城",
    "capitalTile": 923,
    "polity": "monarchy",
    "government": "君主制",
    "leaderTitle": "国王",
    "democratic": false,
    "electionCycle": 5,
    "imperialThreshold": 60,
    "bloc": "royal",
    "difficulty": 4,
    "tags": [
      "东夷",
      "山地",
      "港口",
      "独立"
    ],
    "population": 96,
    "gdp": 4200,
    "development": 89,
    "industry": 84,
    "army": 24,
    "navy": 52,
    "air": 60,
    "ideology": "monarchist",
    "blurb": "莒国是齐鲁的君主制国家，以东夷、山地、港口立足。",
    "history": "莒国位于齐、鲁、楚之间，以东夷旧俗、山地堡垒和海口贸易保持独立。莒兹丕公把地方祭祀与商业行会结合，形成一种松散却顽强的共同体。莒国没有争霸的野心，却因地形与港口成为任何东进计划都绕不开的钉子。",
    "leader": {
      "name": "莒兹丕公",
      "age": 55,
      "gender": "男",
      "title": "国王",
      "traits": [
        "pragmatic",
        "orator"
      ],
      "bio": "莒兹丕公于2035年就任莒国国王，主张东夷优先。"
    },
    "generals": [
      {
        "name": "莒庆",
        "age": 41,
        "gender": "男",
        "traits": [
          "defensive",
          "organizer"
        ],
        "skill": 4,
        "attack": 5,
        "defense": 4,
        "logistics": 4,
        "bio": "莒国的前线指挥官，擅长依托地形防御。"
      }
    ],
    "minister": {
      "name": "莒仆",
      "age": 51,
      "gender": "男",
      "traits": [
        "technocrat",
        "incorruptible"
      ],
      "title": "相国",
      "bio": "长期主持莒国的财政与行政事务，是领袖最依赖的技术官僚。"
    },
    "parties": [
      {
        "key": "republican",
        "name": "共和党",
        "ideology": "conservative",
        "groups": [
          "middle",
          "bureaucrats"
        ],
        "color": "#c9a24a",
        "support": 18,
        "leader": "陈公亮"
      },
      {
        "key": "liberal",
        "name": "自由党",
        "ideology": "liberal",
        "groups": [
          "capitalists",
          "middle"
        ],
        "color": "#5b8fd6",
        "support": 14,
        "leader": "陶朱"
      },
      {
        "key": "labor",
        "name": "工人党",
        "ideology": "socdem",
        "groups": [
          "workers",
          "peasants"
        ],
        "color": "#c8443c",
        "support": 12,
        "leader": "公输"
      },
      {
        "key": "royalist",
        "name": "保王党",
        "ideology": "monarchist",
        "groups": [
          "landowners",
          "army"
        ],
        "color": "#8a6fb0",
        "support": 46,
        "leader": "祭足"
      },
      {
        "key": "science",
        "name": "科学联合会",
        "ideology": "technocrat",
        "groups": [
          "intellectuals",
          "bureaucrats"
        ],
        "color": "#4fa6a0",
        "support": 10,
        "leader": "公输班"
      }
    ],
    "laws": {
      "constitution": "monarchy",
      "elections": "none",
      "citizenship": "subject",
      "religion": "state",
      "bureaucracy": "noble",
      "army": "volunteer",
      "education": "elite",
      "healthcare": "charity",
      "welfare": "poor",
      "economy": "market",
      "trade": "protected",
      "land": "private",
      "speech": "strict",
      "foreign": "sovereign"
    },
    "spirits": [
      {
        "id": "royal_legitimacy",
        "name": "宗法王权",
        "desc": "王室与封君共享秩序，稳定但改革阻力大。",
        "effects": {
          "stability": 5,
          "legitimacy": 5
        }
      },
      {
        "id": "local_garrison",
        "name": "封邑军",
        "desc": "地方贵族提供兵员，防御尚可、远征乏力。",
        "effects": {
          "armyDefense": 0.09,
          "warSupport": 3
        }
      },
      {
        "id": "agrarian_tax",
        "name": "井田旧制",
        "desc": "农业税基稳定，工业化速度偏慢。",
        "effects": {
          "taxMult": 0.06,
          "factoryOutput": -0.03,
          "sol": 2
        }
      }
    ],
    "uniqueFocus": [
      {
        "name": "修水利",
        "desc": "治理大河与灌渠。",
        "effects": {
          "farmOutput": 0.08,
          "sol": 2
        }
      },
      {
        "name": "扩封邑",
        "desc": "用土地换取贵族支持。",
        "effects": {
          "stability": 4,
          "taxMult": 0.05
        }
      },
      {
        "name": "练乡勇",
        "desc": "建立地方防御体系。",
        "effects": {
          "armyDefense": 0.08,
          "manpower": 0.06
        }
      },
      {
        "name": "兴学宫",
        "desc": "培养新的官僚与技术人才。",
        "effects": {
          "education": 4,
          "researchSpeed": 0.06
        }
      }
    ],
    "cities": [
      "莒城",
      "渠丘",
      "郓",
      "密",
      "向",
      "海曲"
    ],
    "startTechs": [
      "ind_0a",
      "ind_1a",
      "sci_0a",
      "sci_1b"
    ],
    "relations": {
      "rome": 40,
      "jin": -35,
      "chu": 0,
      "qi": 14,
      "yan": 0,
      "qin": 0,
      "ba": 0,
      "wu": 15,
      "dai": 0,
      "song": 0,
      "cai": 0,
      "chen": 0,
      "shu": 0,
      "lu": 4,
      "yue": 25,
      "huang": 0,
      "wei": 0,
      "zheng": 0,
      "yu": 0,
      "xue": 24,
      "he": 10
    }
  },
  "xue": {
    "id": "xue",
    "name": "薛国",
    "base": "薛",
    "formal": "薛王国",
    "adj": "薛",
    "color": "#9a7a5a",
    "accent": "#d8c0a8",
    "region": "齐鲁",
    "capital": "薛城",
    "capitalTile": 595,
    "polity": "monarchy",
    "government": "君主制",
    "leaderTitle": "国王",
    "democratic": false,
    "electionCycle": 5,
    "imperialThreshold": 60,
    "bloc": "royal",
    "difficulty": 5,
    "tags": [
      "小邦",
      "商路",
      "工艺",
      "中立"
    ],
    "population": 52,
    "gdp": 2800,
    "development": 85,
    "industry": 60,
    "army": 16,
    "navy": 58,
    "air": 52,
    "ideology": "monarchist",
    "blurb": "薛国是齐鲁的君主制国家，以小邦、商路、工艺立足。",
    "history": "薛国是鲁南的小型商业邦国，以冶铁、漆器和中立关税立足。薛登以“小国不做选择”为国策，向所有邻国开放商路，同时把军费压到最低。薛国真正的城墙不是砖石，而是各大国都不愿先动手的默契。",
    "leader": {
      "name": "薛登",
      "age": 51,
      "gender": "男",
      "title": "国王",
      "traits": [
        "pragmatic",
        "organizer"
      ],
      "bio": "薛登于2035年就任薛国国王，主张小邦优先。"
    },
    "generals": [
      {
        "name": "薛直",
        "age": 48,
        "gender": "男",
        "traits": [
          "defensive",
          "organizer"
        ],
        "skill": 5,
        "attack": 2,
        "defense": 5,
        "logistics": 5,
        "bio": "薛国的前线指挥官，擅长依托地形防御。"
      }
    ],
    "minister": {
      "name": "薛相",
      "age": 52,
      "gender": "男",
      "traits": [
        "technocrat",
        "reformer"
      ],
      "title": "相国",
      "bio": "长期主持薛国的财政与行政事务，是领袖最依赖的技术官僚。"
    },
    "parties": [
      {
        "key": "republican",
        "name": "共和党",
        "ideology": "conservative",
        "groups": [
          "middle",
          "bureaucrats"
        ],
        "color": "#c9a24a",
        "support": 18,
        "leader": "宋子安"
      },
      {
        "key": "liberal",
        "name": "自由党",
        "ideology": "liberal",
        "groups": [
          "capitalists",
          "middle"
        ],
        "color": "#5b8fd6",
        "support": 14,
        "leader": "范蠡"
      },
      {
        "key": "labor",
        "name": "工人党",
        "ideology": "socdem",
        "groups": [
          "workers",
          "peasants"
        ],
        "color": "#c8443c",
        "support": 12,
        "leader": "陈涉"
      },
      {
        "key": "royalist",
        "name": "保王党",
        "ideology": "monarchist",
        "groups": [
          "landowners",
          "army"
        ],
        "color": "#8a6fb0",
        "support": 46,
        "leader": "石碏"
      },
      {
        "key": "science",
        "name": "科学联合会",
        "ideology": "technocrat",
        "groups": [
          "intellectuals",
          "bureaucrats"
        ],
        "color": "#4fa6a0",
        "support": 10,
        "leader": "甘德"
      }
    ],
    "laws": {
      "constitution": "monarchy",
      "elections": "none",
      "citizenship": "subject",
      "religion": "state",
      "bureaucracy": "noble",
      "army": "volunteer",
      "education": "elite",
      "healthcare": "charity",
      "welfare": "poor",
      "economy": "market",
      "trade": "protected",
      "land": "private",
      "speech": "strict",
      "foreign": "sovereign"
    },
    "spirits": [
      {
        "id": "royal_legitimacy",
        "name": "宗法王权",
        "desc": "王室与封君共享秩序，稳定但改革阻力大。",
        "effects": {
          "stability": 5,
          "legitimacy": 5
        }
      },
      {
        "id": "local_garrison",
        "name": "封邑军",
        "desc": "地方贵族提供兵员，防御尚可、远征乏力。",
        "effects": {
          "armyDefense": 0.09,
          "warSupport": 3
        }
      },
      {
        "id": "agrarian_tax",
        "name": "井田旧制",
        "desc": "农业税基稳定，工业化速度偏慢。",
        "effects": {
          "taxMult": 0.06,
          "factoryOutput": -0.03,
          "sol": 2
        }
      }
    ],
    "uniqueFocus": [
      {
        "name": "修水利",
        "desc": "治理大河与灌渠。",
        "effects": {
          "farmOutput": 0.08,
          "sol": 2
        }
      },
      {
        "name": "扩封邑",
        "desc": "用土地换取贵族支持。",
        "effects": {
          "stability": 4,
          "taxMult": 0.05
        }
      },
      {
        "name": "练乡勇",
        "desc": "建立地方防御体系。",
        "effects": {
          "armyDefense": 0.08,
          "manpower": 0.06
        }
      },
      {
        "name": "兴学宫",
        "desc": "培养新的官僚与技术人才。",
        "effects": {
          "education": 4,
          "researchSpeed": 0.06
        }
      }
    ],
    "cities": [
      "薛城",
      "邳",
      "滕",
      "戚",
      "留",
      "沛"
    ],
    "startTechs": [
      "ind_0a",
      "mil_0b",
      "sci_0b"
    ],
    "relations": {
      "rome": 45,
      "jin": -20,
      "chu": 0,
      "qi": 4,
      "yan": -30,
      "qin": 10,
      "ba": 0,
      "wu": 0,
      "dai": 30,
      "song": 0,
      "cai": 0,
      "chen": 0,
      "shu": 0,
      "lu": 4,
      "yue": 25,
      "huang": 0,
      "wei": 0,
      "zheng": 0,
      "yu": 0,
      "ju": 24,
      "he": 20
    }
  },
  "he": {
    "id": "he",
    "name": "赫国",
    "base": "大赫",
    "formal": "大赫共和国",
    "adj": "赫",
    "color": "#d6a84f",
    "accent": "#f4dfae",
    "region": "东海",
    "capital": "永城",
    "capitalTile": 1033,
    "polity": "presidential",
    "government": "总统制",
    "leaderTitle": "总统",
    "democratic": true,
    "electionCycle": 5,
    "imperialThreshold": 60,
    "bloc": "neutral",
    "difficulty": 2,
    "tags": [
      "贸易",
      "金融",
      "科技",
      "中立"
    ],
    "population": 28,
    "gdp": 1150,
    "development": 82,
    "industry": 58,
    "army": 8,
    "navy": 18,
    "air": 20,
    "ideology": "liberal",
    "blurb": "赫国是东海的总统制国家，以贸易、金融、科技立足。",
    "history": "赫国是东海沿岸的海洋共和邦，靠自由港、金融与精密制造在诸侯之间立足。永城曾是周室东巡的行在，如今是大陆最繁忙的结算中心。永琅接任总统后，提出“以商立国、以技守国”，但赫国没有纵深，也没有资源，任何一次大战都可能把繁荣变成人质。",
    "leader": {
      "name": "永琅",
      "age": 48,
      "gender": "男",
      "title": "总统",
      "traits": [
        "pragmatic",
        "orator"
      ],
      "bio": "永琅于2035年就任赫国总统，主张贸易优先。"
    },
    "generals": [
      {
        "name": "周砚",
        "age": 55,
        "gender": "女",
        "traits": [
          "defensive",
          "organizer"
        ],
        "skill": 3,
        "attack": 3,
        "defense": 3,
        "logistics": 3,
        "bio": "赫国的前线指挥官，擅长依托地形防御。"
      },
      {
        "name": "林晚",
        "age": 44,
        "gender": "男",
        "traits": [
          "logistician",
          "organizer"
        ],
        "skill": 4,
        "attack": 5,
        "defense": 3,
        "logistics": 4,
        "bio": "赫国的机动指挥官，擅长组织长途补给。"
      }
    ],
    "minister": {
      "name": "顾清",
      "age": 53,
      "gender": "女",
      "traits": [
        "technocrat",
        "incorruptible"
      ],
      "title": "内阁秘书长",
      "bio": "长期主持赫国的财政与行政事务，是领袖最依赖的技术官僚。"
    },
    "parties": [
      {
        "key": "republican",
        "name": "共和党",
        "ideology": "conservative",
        "groups": [
          "middle",
          "bureaucrats"
        ],
        "color": "#c9a24a",
        "support": 34,
        "leader": "周世昌"
      },
      {
        "key": "liberal",
        "name": "自由党",
        "ideology": "liberal",
        "groups": [
          "capitalists",
          "middle"
        ],
        "color": "#5b8fd6",
        "support": 25,
        "leader": "管仲"
      },
      {
        "key": "labor",
        "name": "工人党",
        "ideology": "socdem",
        "groups": [
          "workers",
          "peasants"
        ],
        "color": "#c8443c",
        "support": 20,
        "leader": "吴广"
      },
      {
        "key": "royalist",
        "name": "保王党",
        "ideology": "monarchist",
        "groups": [
          "landowners",
          "army"
        ],
        "color": "#8a6fb0",
        "support": 9,
        "leader": "姬旦"
      },
      {
        "key": "science",
        "name": "科学联合会",
        "ideology": "technocrat",
        "groups": [
          "intellectuals",
          "bureaucrats"
        ],
        "color": "#4fa6a0",
        "support": 12,
        "leader": "石申"
      }
    ],
    "laws": {
      "constitution": "presidential",
      "elections": "universal",
      "citizenship": "civic",
      "religion": "secular",
      "bureaucracy": "merit",
      "army": "volunteer",
      "education": "public",
      "healthcare": "insurance",
      "welfare": "social",
      "economy": "social",
      "trade": "free",
      "land": "market",
      "speech": "free",
      "foreign": "non_aligned"
    },
    "spirits": [
      {
        "id": "republican_charter",
        "name": "共和宪章",
        "desc": "民选政府拥有程序合法性，但易受民粹冲击。",
        "effects": {
          "legitimacy": 5,
          "politicalPower": 0.1
        }
      },
      {
        "id": "open_market",
        "name": "开放市场",
        "desc": "资本与人才流入，贫富差距扩大。",
        "effects": {
          "tradeCapacity": 0.18,
          "factoryOutput": 0.05,
          "sol": -1
        }
      },
      {
        "id": "civic_tech",
        "name": "公民科技",
        "desc": "大学与实验室支撑产业升级。",
        "effects": {
          "researchSpeed": 0.1,
          "education": 4
        }
      }
    ],
    "uniqueFocus": [
      {
        "name": "公共教育",
        "desc": "把义务教育扩展到乡村。",
        "effects": {
          "education": 5,
          "researchSpeed": 0.07
        }
      },
      {
        "name": "招商计划",
        "desc": "以税收优惠吸引外资。",
        "effects": {
          "tradeCapacity": 0.12,
          "factoryOutput": 0.05
        }
      },
      {
        "name": "社会保障",
        "desc": "建立养老与医保体系。",
        "effects": {
          "sol": 4,
          "stability": 3
        }
      },
      {
        "name": "科技园区",
        "desc": "把大学与军工结合。",
        "effects": {
          "researchSpeed": 0.1,
          "factoryOutput": 0.04
        }
      }
    ],
    "cities": [
      "永城",
      "青屿",
      "白沙",
      "北岬",
      "新岚",
      "东港"
    ],
    "startTechs": [
      "ind_0a",
      "sci_0b"
    ],
    "relations": {
      "rome": 35,
      "jin": -15,
      "chu": 0,
      "qi": 5,
      "yan": 0,
      "qin": 15,
      "ba": 0,
      "wu": 12,
      "dai": 0,
      "song": 0,
      "cai": 0,
      "chen": 0,
      "shu": 0,
      "lu": 0,
      "yue": 0,
      "huang": 0,
      "wei": 0,
      "zheng": 0,
      "yu": 0,
      "ju": 10,
      "xue": 20
    }
  }
};

export const COUNTRY_LIST = Object.values(COUNTRIES);
export const COUNTRY_MAP = COUNTRIES;

export function getCountry(id) { return COUNTRIES[id] || null; }

export const CHARACTERS = [];
for (const c of COUNTRY_LIST) {
  const base = { country: c.id, countryName: c.name, color: c.color };
  CHARACTERS.push({ ...base, role: 'leader', title: c.leaderTitle, ...c.leader });
  for (const g of c.generals) CHARACTERS.push({ ...base, role: 'general', title: '将军', ...g });
  CHARACTERS.push({ ...base, role: 'minister', ...c.minister });
}
export function getCharactersOf(countryId, role = null) {
  return CHARACTERS.filter(c => c.country === countryId && (!role || c.role === role));
}

export const ADVISORS = [
  { id: 'guan_zhong', name: '管仲', title: '财政顾问', group: 'capitalists', desc: '通货积财，富国强兵。', effects: { taxMult: 0.08, tradeCapacity: 0.08 }, cost: 35 },
  { id: 'fan_li', name: '范蠡', title: '贸易顾问', group: 'capitalists', desc: '候时转物，逐什一之利。', effects: { tradeCapacity: 0.12, taxMult: 0.05 }, cost: 30 },
  { id: 'sun_wu', name: '孙武', title: '军事顾问', group: 'army', desc: '知彼知己，百战不殆。', effects: { armyAttack: 0.08, armyDefense: 0.05 }, cost: 40 },
  { id: 'wu_zixu', name: '伍子胥', title: '动员顾问', group: 'army', desc: '以水师与要塞困敌。', effects: { warSupport: 5, navyAttack: 0.06 }, cost: 35 },
  { id: 'li_kui', name: '李悝', title: '行政顾问', group: 'bureaucrats', desc: '尽地力之教，平籴备荒。', effects: { farmOutput: 0.07, stability: 3 }, cost: 30 },
  { id: 'wu_qi', name: '吴起', title: '军制顾问', group: 'army', desc: '治百官，亲万民，实府库。', effects: { armyDefense: 0.08, manpower: 0.06 }, cost: 35 },
  { id: 'shang_yang', name: '商鞅', title: '变法顾问', group: 'bureaucrats', desc: '不法古，不修今。', effects: { constructionSpeed: 0.08, taxMult: 0.06, stability: -2 }, cost: 40 },
  { id: 'su_qin', name: '苏秦', title: '外交顾问', group: 'intellectuals', desc: '合纵连横，以口舌为刀兵。', effects: { relationsAll: 4, politicalPower: 0.08 }, cost: 30 },
  { id: 'zhang_yi', name: '张仪', title: '情报顾问', group: 'intellectuals', desc: '连横破纵，专攻敌国枢要。', effects: { spyPower: 0.12, politicalPower: 0.06 }, cost: 30 },
  { id: 'qu_yuan', name: '屈原', title: '文化顾问', group: 'intellectuals', desc: '举贤授能，以文教凝聚民心。', effects: { education: 4, legitimacy: 3 }, cost: 25 },
  { id: 'lian_po', name: '廉颇', title: '防御顾问', group: 'army', desc: '坚壁清野，持重待敌。', effects: { armyDefense: 0.1, supply: 0.05 }, cost: 30 },
  { id: 'lin_xiangru', name: '蔺相如', title: '礼制顾问', group: 'bureaucrats', desc: '完璧归赵，以礼折冲。', effects: { legitimacy: 4, relationsAll: 3 }, cost: 25 },
  { id: 'li_si', name: '李斯', title: '制度顾问', group: 'bureaucrats', desc: '书同文，车同轨。', effects: { stability: 3, infrastructure: 4 }, cost: 35 },
  { id: 'meng_tian', name: '蒙恬', title: '边军顾问', group: 'army', desc: '却匈奴七百余里，筑长城以守。', effects: { armyDefense: 0.07, fort: 0.08 }, cost: 30 },
  { id: 'zou_ji', name: '邹忌', title: '舆论顾问', group: 'middle', desc: '讽齐王纳谏，广开言路。', effects: { legitimacy: 3, stability: 3 }, cost: 20 }
];
