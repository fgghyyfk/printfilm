"""电商图扩展品类：食品零食、茶叶、酒水饮料、美妆彩妆、3C 数码、小家电、母婴、宠物、家居日用（抠图原样合成）与鞋靴（模特上脚）。

抠图合成类复用日化/标品的 goods_* 槽位与合成流程，只按品类改写部分槽位的名称与出图要求
（如食品的「质地特写」改为「口感切面」），由 slot_for() 统一提供。
"""

from __future__ import annotations

from dataclasses import replace

from app.services.ecom_set.category_types import Category

# 通用槽位组合：6/8/10/12 张
_PACKED = {
    6: ("goods_cover", "goods_selling", "goods_scene", "goods_texture", "goods_white", "goods_usage"),
    8: ("goods_cover", "goods_selling", "goods_scene", "goods_ingredient_still", "goods_white", "goods_texture",
        "goods_flatlay", "goods_usage"),
    10: ("goods_cover", "goods_selling", "goods_scene", "goods_info_points", "goods_white", "goods_ingredient_still",
         "goods_texture", "goods_usage", "goods_hand", "goods_info_specs"),
    12: ("goods_cover", "goods_selling", "goods_pain", "goods_scene", "goods_white", "goods_info_points",
         "goods_ingredient_still", "goods_texture", "goods_flatlay", "goods_hand", "goods_info_usage", "goods_info_specs"),
}
# 器物 / 电器：没有「内容物质地」与「原料」，换成手持、平铺、多色陈列与信息屏
_DEVICE = {
    6: ("goods_cover", "goods_selling", "goods_scene", "goods_usage", "goods_white", "goods_hand"),
    8: ("goods_cover", "goods_selling", "goods_scene", "goods_usage", "goods_white", "goods_hand", "goods_flatlay",
        "goods_lineup"),
    10: ("goods_cover", "goods_selling", "goods_scene", "goods_info_points", "goods_white", "goods_usage",
         "goods_hand", "goods_flatlay", "goods_lineup", "goods_info_specs"),
    12: ("goods_cover", "goods_selling", "goods_pain", "goods_scene", "goods_white", "goods_info_points", "goods_usage",
         "goods_hand", "goods_flatlay", "goods_lineup", "goods_info_usage", "goods_info_specs"),
}


def _c(cid: str, name: str, materials: dict[str, tuple[str, str, str]], comps: dict, default: str) -> Category:
    """组装一个抠图合成类品类（材质栏即包装 / 外形）。"""
    return Category(cid, name, "", materials=materials, compositions=comps, default_material=default, default_count=8)


FOOD = _c("food", "食品零食", {
    "pouch": ("袋装", "零食袋装包装，正面朝向镜头立放", ""),
    "box": ("盒装", "盒装包装，正面朝向镜头摆放", ""),
    "jar": ("罐装", "罐装或瓶装包装，竖立摆放", ""),
    "gift": ("礼盒", "节礼礼盒，正面朝向镜头平稳摆放", ""),
}, _PACKED, "pouch")
TEA = _c("tea", "茶叶", {
    "can": ("茶叶罐", "圆柱或方形茶叶罐，竖立摆放", ""),
    "box": ("礼盒", "茶叶礼盒，正面朝向镜头摆放", ""),
    "pouch": ("袋装/茶包", "袋装茶或茶包盒，正面朝向镜头立放", ""),
    "cake": ("茶饼", "圆形茶饼连同棉纸包装，平放或斜立摆放", ""),
}, _PACKED, "can")
LIQUOR = _c("liquor", "酒水饮料", {
    "bottle": ("瓶装", "酒瓶或饮料瓶，瓶身竖立摆放", ""),
    "can": ("罐装", "易拉罐，竖立摆放", ""),
    "box": ("礼盒", "酒类礼盒，正面朝向镜头摆放", ""),
}, _PACKED, "bottle")
BEAUTY = _c("beauty", "美妆彩妆", {
    "tube": ("管装", "口红、唇釉或睫毛膏等管状包装，竖立摆放", ""),
    "compact": ("粉盒/盘", "粉饼、腮红或眼影盘，盒盖合上平放或半开斜放", ""),
    "bottle": ("瓶装", "粉底液、香水等瓶装，竖立摆放", ""),
    "jar": ("罐装", "面霜、散粉等圆罐，平放在台面上", ""),
}, _PACKED, "tube")
DIGITAL = _c("digital", "3C数码", {
    "device": ("机身", "手机、平板、充电宝等机身，正面或背面朝向镜头斜立摆放", ""),
    "earbuds": ("耳机/小件", "耳机、充电盒等小件数码产品，平放或半开盖摆放", ""),
    "box": ("包装盒", "数码产品包装盒，正面朝向镜头摆放", ""),
}, _DEVICE, "device")
APPLIANCE = _c("appliance", "小家电", {
    "upright": ("立式", "电水壶、空气炸锅、咖啡机等台式电器，正面朝向镜头立放", ""),
    "handheld": ("手持式", "吹风机、剃须刀、挂烫机等手持电器，侧面朝向镜头平稳摆放", ""),
    "small": ("迷你小件", "加湿器、风扇、香薰机等迷你电器，竖立摆放", ""),
}, _DEVICE, "upright")
BABY = _c("baby", "母婴用品", {
    "bottle": ("瓶装", "奶瓶、婴儿洗护瓶装，竖立摆放", ""),
    "pack": ("袋装/抽纸", "湿巾、纸尿裤等袋装，正面朝向镜头立放", ""),
    "box": ("盒装", "盒装奶粉或辅食，正面朝向镜头摆放", ""),
    "toy": ("玩具", "婴幼儿玩具，自然摆放在台面上", ""),
}, _PACKED, "bottle")
PET = _c("pet", "宠物用品", {
    "pouch": ("袋装", "宠物粮或零食袋装，正面朝向镜头立放", ""),
    "can": ("罐装", "宠物罐头或冻干罐，竖立摆放", ""),
    "box": ("盒装", "宠物用品盒装，正面朝向镜头摆放", ""),
    "toy": ("玩具/用品", "宠物玩具或用品，自然摆放在台面或地面上", ""),
}, _PACKED, "pouch")
HOME = _c("home", "家居日用", {
    "vessel": ("器皿/杯具", "杯子、碗碟、花瓶等器皿，竖立摆放", ""),
    "bottle": ("香薰/瓶装", "香薰、扩香瓶、洗涤剂等瓶装，竖立摆放", ""),
    "textile": ("布艺", "毛巾、抱枕、床品等布艺，整齐叠放或平铺", ""),
    "box": ("收纳/盒装", "收纳盒或盒装日用品，正面朝向镜头摆放", ""),
}, _DEVICE, "vessel")

SHOES = Category(
    "shoes", "鞋靴", "鞋",
    materials={
        "leather": ("真皮", "头层皮面细腻，柔和光泽，走线工整", "模特穿着利落的直筒裤或短裙，城市街景或浅色墙面，柔和光"),
        "suede": ("麂皮", "麂皮绒面细腻，哑光柔和，有细微绒感", "模特秋冬通勤搭配，暖调室内或街景"),
        "canvas": ("帆布", "帆布织纹清晰，自然质朴", "模特休闲搭配，户外自然光"),
        "knit": ("飞织/运动", "飞织鞋面透气有弹性，鞋底缓震结构清晰", "模特运动休闲搭配，户外跑道或公园晨光"),
    },
    compositions={
        6: ("shoes_cover", "shoes_wear", "shoes_hero", "shoes_side", "shoes_detail", "shoes_street"),
        8: ("shoes_cover", "shoes_wear", "shoes_hero", "shoes_side", "shoes_sole", "shoes_detail", "shoes_street",
            "shoes_flat"),
    },
    default_material="leather",
)

EXTRA: dict[str, Category] = {c.id: c for c in (FOOD, TEA, LIQUOR, BEAUTY, DIGITAL, APPLIANCE, BABY, PET, HOME, SHOES)}
EXTRA_COMPOSITE = frozenset(c for c in EXTRA if c != "shoes")
# 品类默认打开的场景行业
EXTRA_INDUSTRY = {"food": "food", "tea": "tea", "liquor": "liquor", "beauty": "beauty", "digital": "digital",
                  "appliance": "appliance", "baby": "baby", "pet": "pet", "home": "home"}

# 按品类改写槽位：品类 → 槽位 → (名称, 出图要求)；没写的沿用日化/标品原槽位
SLOT_OVERRIDES: dict[str, dict[str, tuple[str, str]]] = {
    "food": {
        "goods_texture": ("口感切面", "食物本身的微距特写：掰开或切开后露出的切面、酥脆层次、夹心或颗粒，质感诱人真实，浅景深"),
        "goods_ingredient_still": ("食材原料", "商品与一两样真实新鲜的原料食材组成简洁静物（如坚果、水果、谷物），小而精，留白充足"),
        "goods_usage": ("食用场景", "商品在真实的食用场景里：下午茶、办公桌或野餐垫上，旁边有一小份装盘的食物，生活感强，商品清晰"),
        "goods_pain": ("痛点图", "使用痛点图：画面是商品在能联想到「嘴馋、加班饿了、想吃又怕胖」等情境里（如深夜书桌台灯下），氛围克制，商品清晰为主体"),
        "goods_ingredients_photo": ("配料图", "配料图（AI 画配料示意圆图，程序排版配料名与说明，不出商品画面）：只需写标题（≤10字）、副标题与英文小标"),
    },
    "tea": {
        "goods_texture": ("汤色叶底", "茶汤与叶底特写：透明玻璃杯或白瓷盖碗中清亮的茶汤，舒展的叶底，柔和侧光透出汤色，浅景深"),
        "goods_ingredient_still": ("干茶静物", "商品与一小撮干茶条索、一两片鲜茶叶或茶花组成简洁静物，留白充足，东方雅致"),
        "goods_usage": ("冲泡场景", "商品放在茶席上：盖碗、公道杯与茶盘，水汽轻升，安静雅致，商品清晰"),
        "goods_pain": ("痛点图", "使用痛点图：画面是商品在能联想到「忙碌疲惫、需要静下心来」的情境里（如傍晚书房窗边），氛围克制，商品清晰为主体"),
        "goods_hand": ("手持展示", "一只干净自然的手轻轻托着商品，背景是虚化的茶席环境，手部姿态优雅放松"),
    },
    "liquor": {
        "goods_texture": ("酒液质感", "酒液本身的特写：酒液倒入透明酒杯形成的流动、挂杯或细密气泡，逆光通透，浅景深"),
        "goods_ingredient_still": ("原料静物", "商品与一两样酿造原料组成简洁静物（如高粱、麦芽、葡萄或柑橘），留白充足"),
        "goods_usage": ("饮用场景", "商品放在真实的饮用场景里：餐桌、吧台或朋友聚会的一角，旁边一只倒好的酒杯，氛围温暖，商品清晰"),
        "goods_pain": ("痛点图", "使用痛点图：画面是商品在能联想到「聚会缺好酒、送礼没面子」的情境里，氛围克制，商品清晰为主体"),
    },
    "beauty": {
        "goods_texture": ("质地试色", "彩妆质地特写：膏体、粉质或液体在干净的浅色背景或手臂内侧刷出的试色色块与笔触，颜色准确，细腻真实"),
        "goods_ingredient_still": ("成分静物", "商品与一两样代表成分或香调的花材原料组成简洁静物，留白充足，精致柔美"),
        "goods_usage": ("上妆场景", "商品放在梳妆台上，旁边有化妆刷和一面小圆镜，柔和晨光，精致生活感，商品清晰"),
        "goods_pain": ("痛点图", "使用痛点图：画面是商品在能联想到「脱妆、卡粉、气色差」等困扰的情境里（如通勤前的匆忙清晨），氛围克制，商品清晰为主体"),
    },
    "digital": {
        "goods_selling": ("核心卖点", "突出产品核心性能的科技感氛围图：深色或冷灰背景，轮廓光勾勒机身，构图简洁"),
        "goods_usage": ("使用场景", "产品在真实使用场景里：书桌、通勤包旁或咖啡馆桌面，旁边有笔记本电脑或咖啡，生活感强，产品清晰"),
        "goods_hand": ("手持展示", "一只干净的手自然握持或操作这件产品，比例真实，背景为虚化的使用环境"),
        "goods_lineup": ("多色陈列", "同款产品的几个配色一字排开陈列，整齐有序"),
        "goods_pain": ("痛点图", "使用痛点图：画面是产品在能联想到「电量焦虑、线材杂乱、噪音干扰」等困扰的情境里，氛围克制，产品清晰为主体"),
    },
    "appliance": {
        "goods_selling": ("核心卖点", "突出产品核心功能的氛围图：干净明亮的背景，柔和光勾勒机身线条，构图简洁"),
        "goods_usage": ("使用场景", "产品在真实的家居使用场景里（厨房台面、卧室或浴室），旁边有与功能相关的一两样物件，生活感强，产品清晰"),
        "goods_hand": ("手持展示", "一只干净的手自然握持或操作这件电器，比例真实，背景为虚化的家居环境"),
        "goods_lineup": ("多色陈列", "同款电器的几个配色一字排开陈列，整齐有序"),
        "goods_pain": ("痛点图", "使用痛点图：画面是产品在能联想到「早上赶时间、家务繁琐」等困扰的情境里，氛围克制，产品清晰为主体"),
    },
    "baby": {
        "goods_texture": ("质地特写", "商品内容物或材质的微距特写：柔软的湿巾纹理、温和的乳霜或奶粉颗粒，干净浅色背景，柔和光"),
        "goods_ingredient_still": ("安心原料", "商品与一两样代表温和安心的元素（如棉花、燕麦、牛奶）组成简洁静物，留白充足，柔和干净"),
        "goods_usage": ("使用场景", "商品放在温馨明亮的婴儿房里（婴儿床边、尿布台或窗边），只出现大人的手或婴儿的小手小脚，不出现婴儿正脸，商品清晰"),
        "goods_hand": ("手持展示", "一只温柔干净的成年人的手轻轻拿着商品，背景为虚化的婴儿房"),
        "goods_pain": ("痛点图", "使用痛点图：画面是商品在能联想到「宝宝肌肤娇嫩、夜里频繁换洗」等困扰的情境里，氛围克制温柔，商品清晰为主体"),
    },
    "pet": {
        "goods_texture": ("颗粒特写", "宠物粮、零食或冻干颗粒本身的微距特写，肉质纹理与颗粒形状清晰，质感真实诱人，浅景深"),
        "goods_ingredient_still": ("原料静物", "商品与一两样真实原料（如鲜鸡胸、三文鱼、南瓜）组成简洁静物，留白充足"),
        "goods_usage": ("宠物使用场景", "商品放在温馨的家里，一只可爱的猫或狗在旁边好奇地看着或正在享用，宠物神态自然，商品清晰"),
        "goods_hand": ("手持展示", "一只干净的手拿着商品，一只猫或狗在画面一角抬头看向商品，背景虚化"),
        "goods_pain": ("痛点图", "使用痛点图：画面是商品在能联想到「挑食、毛发干枯、肠胃敏感」等困扰的情境里，氛围克制，商品清晰为主体"),
    },
    "home": {
        "goods_selling": ("核心卖点", "突出商品材质与设计的氛围图：素雅背景，柔和自然光，构图简洁"),
        "goods_usage": ("居家场景", "商品放在真实的家居空间里（客厅边几、餐桌、卧室或浴室），陈设简洁有生活感，商品清晰"),
        "goods_hand": ("手持展示", "一只干净自然的手轻轻拿着或使用这件商品，背景为虚化的家居环境"),
        "goods_lineup": ("多色陈列", "同款商品的几个配色或尺寸一字排开陈列，整齐有序"),
        "goods_pain": ("痛点图", "使用痛点图：画面是商品在能联想到「家里杂乱、生活缺少仪式感」的情境里，氛围克制，商品清晰为主体"),
    },
}


def slot_for(category: str | None, key: str):
    """按品类取槽位：扩展品类改写名称与出图要求，其余原样返回。"""
    from app.services.ecom_set.presets import SLOTS

    slot = SLOTS[key]
    over = SLOT_OVERRIDES.get(category or "", {}).get(key)
    return replace(slot, label=over[0], prompt=over[1]) if over else slot
