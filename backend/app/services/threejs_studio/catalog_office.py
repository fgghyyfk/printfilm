"""办公室 Q 版小剧场 3D 底座目录：橘子兽角色体系、办公实景主题、推荐组合与 4 幕搞笑示范剧本。"""

from __future__ import annotations

from typing import Any

OFFICE_THEMES: list[dict[str, str]] = [
    {"id": "office_warm", "name": "海盐蓝工位", "primary": "#38bdf8", "secondary": "#fb923c"},
]

# 内置 Q 版办公室角色卡（供前端导演面板与 AI 规划共用）
OFFICE_CHARACTER_ARCHETYPES: list[dict[str, str]] = [
    {
        "id": "tangerine_hippo",
        "name": "橘子兽（打工人主角）",
        "desc": "奶黄绒面圆胖身材 + 暖橘鼻吻 + 焦糖短裤 + 头顶歪戴小橘子 + 灵魂翻白眼",
        "default_voice": "edge:zh-CN-YunxiNeural",
    },
    {
        "id": "boss_bear",
        "name": "王总熊（画饼老板）",
        "desc": "焦糖棕熊 + 深蓝西装红领带 + 金丝圆框眼镜 + 经典反差画饼台词",
        "default_voice": "edge:zh-CN-YunjianNeural",
    },
    {
        "id": "colleague_cat",
        "name": "摸鱼猫（工位同事）",
        "desc": "奶油橘猫 + 天蓝卫衣 + 头戴大耳机 + 摸鱼情报员",
        "default_voice": "edge:zh-CN-XiaoxiaoNeural",
    },
    {
        "id": "intern_bunny",
        "name": "卷王兔（实习新人）",
        "desc": "软萌奶白长耳兔 + 黑框眼镜 + 黄色工牌 + 干劲满满",
        "default_voice": "edge:zh-CN-XiaoyiNeural",
    },
]

_NO_MASCOT = {"enabled": False, "mode": "none"}

OFFICE_BASES: list[dict[str, Any]] = [
    {
        "id": "cartoon_office",
        "category": "flow",
        "style_group": "cartoon",
        "name": "Q版办公室小剧场底座",
        "tag": "3D 角色演戏 / 翻白眼 / 多机位",
        "description": "自带橘子兽、老板熊、摸鱼猫、实习兔 4 大软陶 Q 版角色与格子间/会议室/老板室实景，支持翻白眼、敲键盘、拍桌、多音色对话与自定义 .glb 替身。",
        "default_theme": "office_warm",
        "thumbnail": "/static/threejs-studio/thumbnails/cartoon_office.jpg",
        "sample_scene": {
            "id": "sample_office",
            "base": "cartoon_office",
            "theme": "office_warm",
            "stepLabel": "办公室小剧场",
            "title": "周五五点半，老板走过来了",
            "subtitle": "",
            "duration": 6.5,
            "kpis": [],
            "subtitles": [
                {
                    "speaker": "orange",
                    "voice_id": "edge:zh-CN-YunxiNeural",
                    "text": "距离周五下班只剩[[五分钟]]，只要我不抬头，老板就看不见我。",
                }
            ],
            "config": {
                "roomPreset": "cubicle",
                "cameraMode": "wide",
                "wallSign": "",
                "screenTitle": "",
                "activeSpeaker": "orange",
                "actors": [
                    {
                        "id": "orange",
                        "name": "小橘",
                        "archetype": "tangerine_hippo",
                        "position": "left",
                        "expression": "eye_roll",
                        "action": "typing",
                        "accessory": "badge",
                        "bubble": "千万别叫我…",
                    },
                    {
                        "id": "boss",
                        "name": "王总",
                        "archetype": "boss_bear",
                        "position": "right",
                        "expression": "happy",
                        "action": "sip_coffee",
                        "accessory": "coffee",
                        "bubble": "",
                    },
                ],
                "mascot": dict(_NO_MASCOT),
            },
        },
    },
]

OFFICE_COMBOS: list[dict[str, Any]] = [
    {
        "id": "cartoon_office_story",
        "style_group": "cartoon",
        "name": "办公室 Q 版喜剧流",
        "desc": "工位摸鱼 → 老板突袭 → 会议室反转 → 准点下班",
        "base_ids": ["cartoon_office", "cartoon_office", "cartoon_office", "cartoon_office"],
    },
]

OFFICE_PRESETS: list[dict[str, Any]] = [
    {
        "id": "cartoon_office_dont_engrave_9x16",
        "name": "王总，先别刻名 · 9:16 抖音/小红书竖屏宣发版",
        "summary": "原生 1080×1920 竖屏构图 · IndexTTS 2.5 戏感配音 + ACE-Step 1.5 皮克斯实录 BGM + 4 位全彩 3D 角色口型联动",
        "group": "cartoon",
        "spec": {
            "series": "王总，先别刻名（9:16 喜剧短剧）",
            "theme": "office_warm",
            "aspect": "9:16",
            "resolution": "1080p",
            "fps": 24,
            "bpm": 120,
            "hudMode": "story_clean",
            "scenes": [
                {
                    "id": "dy9x16_s1",
                    "base": "cartoon_office",
                    "theme": "office_warm",
                    "stepLabel": "01 / 03 · 17:55 打工人觉醒",
                    "title": "为了三天带薪假，加班查账！",
                    "subtitle": "",
                    "duration": 5.0,
                    "kpis": [],
                    "subtitles": [
                        {
                            "speaker": "orange",
                            "voice_id": "local:witty_bro",
                            "text": "五点五十五了王总，为了三天带薪假，我决定[[加班查账]]！",
                        }
                    ],
                    "config": {
                        "roomPreset": "cubicle",
                        "cameraMode": "ots_right",
                        "activeSpeaker": "orange",
                        "enableComicFx": True,
                        "enableAutoRig": True,
                        "actors": [
                            {"id": "orange", "name": "小橘", "archetype": "tangerine_hippo", "glbUrl": "/static/threejs-studio/models/tangerine_hippo_hi.glb", "position": "left", "expression": "eye_roll", "action": "point", "speaking": True},
                            {"id": "boss", "name": "王总", "archetype": "boss_bear", "glbUrl": "/static/threejs-studio/models/boss_bear_hi.glb", "position": "right", "expression": "happy", "action": "idle"},
                        ],
                        "mascot": dict(_NO_MASCOT),
                    },
                },
                {
                    "id": "dy9x16_s2",
                    "base": "cartoon_office",
                    "theme": "office_warm",
                    "stepLabel": "02 / 03 · 会议室查账",
                    "title": "大屏橙柱正好一万",
                    "subtitle": "",
                    "duration": 5.0,
                    "kpis": [],
                    "subtitles": [
                        {
                            "speaker": "cat",
                            "voice_id": "local:lamer_narrator",
                            "text": "查到了！大屏那根冲天橙柱正好一万，王总[[买的啥呀]]？",
                        }
                    ],
                    "config": {
                        "roomPreset": "meeting",
                        "cameraMode": "wide",
                        "activeSpeaker": "cat",
                        "enableComicFx": True,
                        "enableAutoRig": True,
                        "actors": [
                            {"id": "bunny", "name": "实习兔", "archetype": "intern_bunny", "glbUrl": "/static/threejs-studio/models/intern_bunny_hi.glb", "expression": "shock", "action": "idle"},
                            {"id": "orange", "name": "小橘", "archetype": "tangerine_hippo", "glbUrl": "/static/threejs-studio/models/tangerine_hippo_hi.glb", "expression": "eye_roll", "action": "idle"},
                            {"id": "boss", "name": "王总", "archetype": "boss_bear", "glbUrl": "/static/threejs-studio/models/boss_bear_hi.glb", "expression": "happy", "action": "idle"},
                            {"id": "cat", "name": "摸鱼橘猫", "archetype": "colleague_cat", "glbUrl": "/static/threejs-studio/models/colleague_cat_hi.glb", "expression": "smug", "action": "point", "speaking": True},
                        ],
                        "mascot": dict(_NO_MASCOT),
                    },
                },
                {
                    "id": "dy9x16_s3",
                    "base": "cartoon_office",
                    "theme": "office_warm",
                    "stepLabel": "03 / 03 · 终极反转",
                    "title": "王总，先别刻名！",
                    "subtitle": "",
                    "duration": 5.2,
                    "kpis": [],
                    "subtitles": [
                        {
                            "speaker": "bunny",
                            "voice_id": "local:chibi_lamer",
                            "text": "纯铜省钱标兵奖杯还没刻名？[[退了正好省一万]]，我明天休假！",
                        }
                    ],
                    "config": {
                        "roomPreset": "boss_room",
                        "cameraMode": "low_angle_boss",
                        "activeSpeaker": "bunny",
                        "enableComicFx": True,
                        "enableAutoRig": True,
                        "actors": [
                            {"id": "bunny", "name": "实习兔", "archetype": "intern_bunny", "glbUrl": "/static/threejs-studio/models/intern_bunny_hi.glb", "expression": "happy", "action": "celebrate", "speaking": True},
                            {"id": "orange", "name": "小橘", "archetype": "tangerine_hippo", "glbUrl": "/static/threejs-studio/models/tangerine_hippo_hi.glb", "expression": "eye_roll", "action": "idle"},
                            {"id": "boss", "name": "王总", "archetype": "boss_bear", "glbUrl": "/static/threejs-studio/models/boss_bear_hi.glb", "expression": "shock", "action": "idle"},
                            {"id": "cat", "name": "摸鱼橘猫", "archetype": "colleague_cat", "glbUrl": "/static/threejs-studio/models/colleague_cat_hi.glb", "expression": "smug", "action": "idle"},
                        ],
                        "mascot": dict(_NO_MASCOT),
                    },
                },
            ],
        },
    },
    {
        "id": "cartoon_office_dont_engrave",
        "name": "王总，先别刻名（6 镜跨三场景爆款短剧）",
        "summary": "工位间 → 会议室 → 老板室 · 全员 4 位 Hunyuan3D 全彩高模 + 4 种独立配音 + 省一万带薪休三天神反转",
        "group": "cartoon",
        "spec": {
            "series": "王总，先别刻名",
            "theme": "office_warm",
            "aspect": "16:9",
            "fps": 24,
            "bpm": 116,
            "hudMode": "story_clean",
            "scenes": [
                {
                    "id": "ep01_s1",
                    "base": "cartoon_office",
                    "theme": "office_warm",
                    "stepLabel": "01 / 06 · 17:55 突击悬赏",
                    "title": "谁省一万，带薪休三天！",
                    "subtitle": "",
                    "duration": 4.8,
                    "kpis": [],
                    "subtitles": [
                        {
                            "speaker": "boss",
                            "voice_id": "edge:zh-CN-YunyangNeural",
                            "text": "谁替公司省一万，立刻[[带薪休三天]]，现在就批！",
                        }
                    ],
                    "config": {
                        "roomPreset": "cubicle",
                        "cameraMode": "wide",
                        "activeSpeaker": "boss",
                        "enableComicFx": True,
                        "actors": [
                            {"id": "bunny", "name": "实习兔", "archetype": "intern_bunny", "glbUrl": "/static/threejs-studio/models/intern_bunny_hi.glb", "expression": "happy", "action": "idle"},
                            {"id": "orange", "name": "小橘", "archetype": "tangerine_hippo", "glbUrl": "/static/threejs-studio/models/tangerine_hippo_hi.glb", "expression": "shock", "action": "typing"},
                            {"id": "boss", "name": "王总", "archetype": "boss_bear", "glbUrl": "/static/threejs-studio/models/boss_bear_hi.glb", "expression": "happy", "action": "point", "speaking": True, "bubble": "带薪休三天！"},
                            {"id": "cat", "name": "摸鱼橘猫", "archetype": "colleague_cat", "glbUrl": "/static/threejs-studio/models/colleague_cat_hi.glb", "expression": "smug", "action": "sip_coffee"},
                        ],
                        "mascot": dict(_NO_MASCOT),
                    },
                },
                {
                    "id": "ep01_s2",
                    "base": "cartoon_office",
                    "theme": "office_warm",
                    "stepLabel": "02 / 06 · 打工人觉醒",
                    "title": "为了三天假，加班查账！",
                    "subtitle": "",
                    "duration": 5.3,
                    "kpis": [],
                    "subtitles": [
                        {
                            "speaker": "orange",
                            "voice_id": "edge:zh-CN-YunxiNeural",
                            "text": "五点五十五了王总，为了三天假，我决定[[加班查账]]！",
                        }
                    ],
                    "config": {
                        "roomPreset": "cubicle",
                        "cameraMode": "ots_right",
                        "activeSpeaker": "orange",
                        "enableComicFx": True,
                        "enableAutoRig": True,
                        "actors": [
                            {"id": "orange", "name": "小橘", "archetype": "tangerine_hippo", "glbUrl": "/static/threejs-studio/models/tangerine_hippo_hi.glb", "position": "left", "expression": "eye_roll", "action": "typing", "speaking": True, "bubble": "我决定加班查账！"},
                            {"id": "boss", "name": "王总", "archetype": "boss_bear", "glbUrl": "/static/threejs-studio/models/boss_bear_hi.glb", "position": "right", "expression": "happy", "action": "sip_coffee"},
                        ],
                        "mascot": dict(_NO_MASCOT),
                    },
                },
                {
                    "id": "ep01_s3",
                    "base": "cartoon_office",
                    "theme": "office_warm",
                    "stepLabel": "03 / 06 · 会议室查账",
                    "title": "大屏最高橙柱正好一万",
                    "subtitle": "",
                    "duration": 6.2,
                    "kpis": [],
                    "subtitles": [
                        {
                            "speaker": "cat",
                            "voice_id": "edge:zh-CN-YunjianNeural",
                            "text": "查到了！大屏最高那根橙柱正好一万，[[买的啥呀]]？",
                        }
                    ],
                    "config": {
                        "roomPreset": "meeting",
                        "cameraMode": "over_shoulder",
                        "activeSpeaker": "cat",
                        "enableComicFx": True,
                        "actors": [
                            {"id": "bunny", "name": "实习兔", "archetype": "intern_bunny", "glbUrl": "/static/threejs-studio/models/intern_bunny_hi.glb", "expression": "shock", "action": "idle"},
                            {"id": "orange", "name": "小橘", "archetype": "tangerine_hippo", "glbUrl": "/static/threejs-studio/models/tangerine_hippo_hi.glb", "expression": "eye_roll", "action": "slump"},
                            {"id": "boss", "name": "王总", "archetype": "boss_bear", "glbUrl": "/static/threejs-studio/models/boss_bear_hi.glb", "expression": "happy", "action": "idle"},
                            {"id": "cat", "name": "摸鱼橘猫", "archetype": "colleague_cat", "glbUrl": "/static/threejs-studio/models/colleague_cat_hi.glb", "expression": "smug", "action": "point", "speaking": True, "bubble": "买的啥呀？"},
                        ],
                        "mascot": dict(_NO_MASCOT),
                    },
                },
                {
                    "id": "ep01_s4",
                    "base": "cartoon_office",
                    "theme": "office_warm",
                    "stepLabel": "04 / 06 · 关键证词",
                    "title": "实习兔：那件是我签收的",
                    "subtitle": "",
                    "duration": 5.1,
                    "kpis": [],
                    "subtitles": [
                        {
                            "speaker": "bunny",
                            "voice_id": "edge:zh-CN-XiaoxiaoNeural",
                            "text": "那件是我签收的！王总还问我[[拿着沉不沉]]呢！",
                        }
                    ],
                    "config": {
                        "roomPreset": "meeting",
                        "cameraMode": "speaker_closeup",
                        "activeSpeaker": "bunny",
                        "enableComicFx": True,
                        "actors": [
                            {"id": "bunny", "name": "实习兔", "archetype": "intern_bunny", "glbUrl": "/static/threejs-studio/models/intern_bunny_hi.glb", "expression": "happy", "action": "point", "speaking": True, "bubble": "王总还问沉不沉！"},
                            {"id": "orange", "name": "小橘", "archetype": "tangerine_hippo", "glbUrl": "/static/threejs-studio/models/tangerine_hippo_hi.glb", "expression": "eye_roll", "action": "slump"},
                            {"id": "cat", "name": "摸鱼橘猫", "archetype": "colleague_cat", "glbUrl": "/static/threejs-studio/models/colleague_cat_hi.glb", "expression": "smug", "action": "sip_coffee"},
                        ],
                        "mascot": dict(_NO_MASCOT),
                    },
                },
                {
                    "id": "ep01_s5",
                    "base": "cartoon_office",
                    "theme": "office_warm",
                    "stepLabel": "05 / 06 · 落日老板室",
                    "title": "纯铜省钱标兵奖杯",
                    "subtitle": "",
                    "duration": 5.0,
                    "kpis": [],
                    "subtitles": [
                        {
                            "speaker": "boss",
                            "voice_id": "edge:zh-CN-YunyangNeural",
                            "text": "书架上那座纯铜[[省钱标兵]]奖杯，就差刻我名字了！",
                        }
                    ],
                    "config": {
                        "roomPreset": "boss_room",
                        "cameraMode": "low_angle_boss",
                        "activeSpeaker": "boss",
                        "enableComicFx": True,
                        "enableAutoRig": True,
                        "actors": [
                            {"id": "orange", "name": "小橘", "archetype": "tangerine_hippo", "glbUrl": "/static/threejs-studio/models/tangerine_hippo_hi.glb", "position": "left", "expression": "eye_roll", "action": "slump"},
                            {"id": "boss", "name": "王总", "archetype": "boss_bear", "glbUrl": "/static/threejs-studio/models/boss_bear_hi.glb", "position": "right", "expression": "happy", "action": "point", "speaking": True, "bubble": "就差刻我名字了！"},
                        ],
                        "mascot": dict(_NO_MASCOT),
                    },
                },
                {
                    "id": "ep01_s6",
                    "base": "cartoon_office",
                    "theme": "office_warm",
                    "stepLabel": "06 / 06 · 终极反转",
                    "title": "王总，先别刻名！",
                    "subtitle": "",
                    "duration": 5.8,
                    "kpis": [],
                    "subtitles": [
                        {
                            "speaker": "bunny",
                            "voice_id": "edge:zh-CN-XiaoxiaoNeural",
                            "text": "那先别刻！[[退了正好省一万]]，我明天开始休假？",
                        }
                    ],
                    "config": {
                        "roomPreset": "boss_room",
                        "cameraMode": "dramatic_push",
                        "activeSpeaker": "bunny",
                        "enableComicFx": True,
                        "enableAutoRig": True,
                        "actors": [
                            {"id": "bunny", "name": "实习兔", "archetype": "intern_bunny", "glbUrl": "/static/threejs-studio/models/intern_bunny_hi.glb", "expression": "happy", "action": "celebrate", "speaking": True, "bubble": "退了正好省一万！"},
                            {"id": "orange", "name": "小橘", "archetype": "tangerine_hippo", "glbUrl": "/static/threejs-studio/models/tangerine_hippo_hi.glb", "expression": "happy", "action": "celebrate"},
                            {"id": "boss", "name": "王总", "archetype": "boss_bear", "glbUrl": "/static/threejs-studio/models/boss_bear_hi.glb", "expression": "shock", "action": "slump"},
                            {"id": "cat", "name": "摸鱼橘猫", "archetype": "colleague_cat", "glbUrl": "/static/threejs-studio/models/colleague_cat_hi.glb", "expression": "smug", "action": "sip_coffee"},
                        ],
                        "mascot": dict(_NO_MASCOT),
                    },
                },
            ],
        },
    },
    {
        "id": "cartoon_office_friday_rush",
        "name": "周五五点半：橘子兽的准点下班保卫战",
        "summary": "4 幕 Q 版 3D 办公室情景喜剧 · 橘子兽翻白眼特写 + 老板熊画饼 + 摸鱼猫神助攻",
        "group": "cartoon",
        "spec": {
            "series": "橘子兽办公室小故事",
            "theme": "office_warm",
            "aspect": "9:16",
            "fps": 30,
            "bpm": 112,
            "scenes": [
                {
                    "id": "office_act_1",
                    "base": "cartoon_office",
                    "theme": "office_warm",
                    "stepLabel": "01 / 04 · 倒计时",
                    "title": "周五五点半，包已背好",
                    "subtitle": "",
                    "duration": 6.5,
                    "kpis": [],
                    "subtitles": [
                        {
                            "speaker": "orange",
                            "voice_id": "edge:zh-CN-YunxiNeural",
                            "text": "还有[[五分钟]]就周末了，只要我假装疯狂敲键盘，就没有人能抓到我加班。",
                        }
                    ],
                    "config": {
                        "roomPreset": "cubicle",
                        "cameraMode": "wide",
                        "wallSign": "准点下班",
                        "screenTitle": "周报终版_已保存.docx",
                        "activeSpeaker": "orange",
                        "actors": [
                            {
                                "id": "orange",
                                "name": "小橘",
                                "archetype": "tangerine_hippo",
                                "position": "left",
                                "expression": "awkward",
                                "action": "typing",
                                "accessory": "badge",
                                "bubble": "假装很忙别叫我",
                            },
                            {
                                "id": "cat",
                                "name": "喵同事",
                                "archetype": "colleague_cat",
                                "position": "right",
                                "expression": "sleepy",
                                "action": "sip_coffee",
                                "accessory": "coffee",
                                "bubble": "今晚火锅走起？",
                            },
                        ],
                        "mascot": dict(_NO_MASCOT),
                    },
                },
                {
                    "id": "office_act_2",
                    "base": "cartoon_office",
                    "theme": "office_warm",
                    "stepLabel": "02 / 04 · 经典名场面",
                    "title": "王总：就简单改一个小地方",
                    "subtitle": "",
                    "duration": 7.0,
                    "kpis": [],
                    "subtitles": [
                        {
                            "speaker": "boss",
                            "voice_id": "edge:zh-CN-YunjianNeural",
                            "text": "小橘啊，趁大家还没走，把配色调成[[五彩斑斓的黑]]，五分钟搞定吧？",
                        },
                        {
                            "speaker": "orange",
                            "voice_id": "edge:zh-CN-YunxiNeural",
                            "text": "好的王总，我这就把我的[[灵魂白眼]]一起打包发给您。",
                        },
                    ],
                    "config": {
                        "roomPreset": "cubicle",
                        "cameraMode": "speaker_closeup",
                        "wallSign": "快乐工作",
                        "screenTitle": "终版_v99_真的最后一版.ppt",
                        "activeSpeaker": "orange",
                        "actors": [
                            {
                                "id": "orange",
                                "name": "小橘",
                                "archetype": "tangerine_hippo",
                                "position": "left",
                                "expression": "eye_roll",
                                "action": "slump",
                                "accessory": "badge",
                                "bubble": "五彩斑斓的黑？",
                            },
                            {
                                "id": "boss",
                                "name": "王总",
                                "archetype": "boss_bear",
                                "position": "right",
                                "expression": "happy",
                                "action": "point",
                                "accessory": "coffee",
                                "bubble": "很简单，很快的！",
                            },
                        ],
                        "mascot": dict(_NO_MASCOT),
                    },
                },
                {
                    "id": "office_act_3",
                    "base": "cartoon_office",
                    "theme": "office_warm",
                    "stepLabel": "03 / 04 · 会议室反转",
                    "title": "反手打开一键 3D 工作台",
                    "subtitle": "",
                    "duration": 6.5,
                    "kpis": [],
                    "subtitles": [
                        {
                            "speaker": "orange",
                            "voice_id": "edge:zh-CN-YunxiNeural",
                            "text": "没想到吧王总，我用工作台点两下换色，[[三分钟]]直接交了三个版本！",
                        }
                    ],
                    "config": {
                        "roomPreset": "meeting",
                        "cameraMode": "over_shoulder",
                        "wallSign": "高效对齐",
                        "screenTitle": "三套配色方案_已渲染.mp4",
                        "activeSpeaker": "orange",
                        "actors": [
                            {
                                "id": "orange",
                                "name": "小橘",
                                "archetype": "tangerine_hippo",
                                "position": "left",
                                "expression": "happy",
                                "action": "point",
                                "accessory": "badge",
                                "bubble": "三套方案全齐了！",
                            },
                            {
                                "id": "boss",
                                "name": "王总",
                                "archetype": "boss_bear",
                                "position": "right",
                                "expression": "shock",
                                "action": "bang_desk",
                                "accessory": "",
                                "bubble": "怎么这么快？！",
                            },
                        ],
                        "mascot": dict(_NO_MASCOT),
                    },
                },
                {
                    "id": "office_act_4",
                    "base": "cartoon_office",
                    "theme": "office_warm",
                    "stepLabel": "04 / 04 · 圆满收工",
                    "title": "五点五十九，光速下班！",
                    "subtitle": "",
                    "duration": 6.0,
                    "kpis": [],
                    "subtitles": [
                        {
                            "speaker": "orange",
                            "voice_id": "edge:zh-CN-YunxiNeural",
                            "text": "打卡成功！火锅奶茶我来了，下集想看小橘吐槽什么，[[评论区见]]！",
                        }
                    ],
                    "config": {
                        "roomPreset": "cubicle",
                        "cameraMode": "orbit",
                        "wallSign": "周末快乐",
                        "screenTitle": "系统已关机 · 周一见",
                        "activeSpeaker": "orange",
                        "actors": [
                            {
                                "id": "orange",
                                "name": "小橘",
                                "archetype": "tangerine_hippo",
                                "position": "left",
                                "expression": "happy",
                                "action": "celebrate",
                                "accessory": "badge",
                                "bubble": "周末我来啦！",
                            },
                            {
                                "id": "cat",
                                "name": "喵同事",
                                "archetype": "colleague_cat",
                                "position": "right",
                                "expression": "happy",
                                "action": "celebrate",
                                "accessory": "",
                                "bubble": "冲冲冲！",
                            },
                        ],
                        "mascot": dict(_NO_MASCOT),
                    },
                },
            ],
        },
    },
]
