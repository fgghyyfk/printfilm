"""扩展品类：食品、茶叶、酒水、美妆、3C、小家电、母婴、宠物、家居（抠图合成）与鞋靴（模特上脚）。"""

from pathlib import Path

import pytest
from PIL import Image, ImageDraw

from app.services.ecom_set import categories, presets, scenes
from app.services.ecom_set.categories_more import EXTRA, EXTRA_COMPOSITE, SLOT_OVERRIDES, slot_for

NEW = ("food", "tea", "liquor", "beauty", "digital", "appliance", "baby", "pet", "home", "shoes")


def test_options_list_all_new_categories():
    """前端选项包含全部新品类：合成类标「包装形态」，鞋靴用模特；规划时品类不被当成通用。"""
    opts = {o["id"]: o for o in categories.options()}
    for cid in NEW:
        assert cid in opts and presets.normalize_category(cid) == cid
        assert opts[cid]["counts"] and all(k in presets.SLOTS for k in opts[cid]["compositions"]["8"])
    for cid in EXTRA_COMPOSITE:
        assert opts[cid]["composite"] and opts[cid]["material_label"] == "包装形态"
        assert categories.is_composite(cid) and not opts[cid]["uses_model"]
    assert opts["shoes"]["uses_model"] and not opts["shoes"]["composite"]


def test_slot_overrides_follow_category():
    """同一个 goods 槽位，按品类给不同的名称与出图要求；日化原样。"""
    assert slot_for("food", "goods_texture").label == "口感切面"
    assert slot_for("tea", "goods_texture").label == "汤色叶底"
    assert slot_for("goods", "goods_texture") is presets.SLOTS["goods_texture"]
    labels = {o["id"]: {s["key"]: s["label"] for s in o["slots"]} for o in categories.options()}
    assert labels["liquor"]["goods_usage"] == "饮用场景" and labels["goods"]["goods_usage"] == "使用场景"
    picked = presets.slots_for("pet", 8)
    assert any(s.label == "颗粒特写" and "冻干" in s.prompt for s in picked)
    assert presets.slot_label("goods_usage", "home") == "居家场景" and presets.slot_label("goods_usage") == "使用场景"
    for cid, slots in SLOT_OVERRIDES.items():
        assert cid in EXTRA and all(k in presets.SLOTS for k in slots)


def test_composite_prompt_uses_category_form():
    """合成类提示词带本品类的包装摆放方式。"""
    p = categories.build_prompt("tea", slot_prompt=slot_for("tea", "goods_scene").prompt, scene="", ref="composite",
                                size=None, material="cake", has_fabric=False)
    assert "茶饼" in p and "严格保持每件商品" in p
    shoe = categories.build_prompt("shoes", slot_prompt=presets.SLOTS["shoes_wear"].prompt, scene="", ref="model",
                                   size=None, material="suede", has_fabric=False)
    assert "麂皮" in shoe and "参考图1是固定模特" in shoe


def test_new_industries_have_scenes():
    """新行业都有名称、默认行业映射与至少 5 个系统场景；场景 key 不重复。"""
    from app.services.ecom_set.scenes_seed import SYSTEM_SCENES

    keys = [r["key"] for r in SYSTEM_SCENES]
    assert len(keys) == len(set(keys))
    for ind in ("appliance", "baby", "pet", "home"):
        assert ind in scenes.INDUSTRIES
        assert sum(ind in r["industries"] for r in SYSTEM_SCENES) >= 5
    for cid in EXTRA_COMPOSITE:
        assert scenes.CATEGORY_INDUSTRY[cid] in scenes.INDUSTRIES


def _bag() -> Image.Image:
    im = Image.new("RGBA", (200, 300), (0, 0, 0, 0))
    ImageDraw.Draw(im).rounded_rectangle((10, 10, 190, 290), 20, fill=(240, 230, 210, 255))
    return im


@pytest.mark.asyncio
async def test_food_set_plan(db_session, monkeypatch, tmp_path):
    """食品零食建套图：默认 8 张走合成槽位，结果页名称按食品改写。"""
    from app.config import get_settings
    from app.services import storage
    from app.services.ecom_set import products, service as svc
    from tests.conftest import make_user

    monkeypatch.setattr(get_settings(), "ark_mock", True)
    monkeypatch.setattr(storage, "project_dir", lambda pid: tmp_path / f"p{pid}")
    monkeypatch.setattr("app.services.ecom_set.jobs.public_url", lambda path: f"/static/test/{Path(path).name}")
    monkeypatch.setattr("app.services.ecom_set.service.public_url", lambda path: f"/static/test/{Path(path).name}")
    user = await make_user(db_session)
    png = tmp_path / "bag.png"
    _bag().save(png)
    row = await products.create_product(db_session, user, name="燕麦脆片 200g", category="food", size="200g",
                                        material="pouch", notes="", fabric=None,
                                        colors=[("原味", png.read_bytes(), "a.png")])
    assert row.category == "food"
    ecom = await svc.create_plan(db_session, user, data=None, filename="", name="", platform="", style="", count=8,
                                 notes="", category="food", frame="taobao_34", product_id=row.id)
    out = svc.to_out(ecom, image_fen=80)
    assert [i["slot"] for i in out["items"]] == list(categories.composition("food", 8))
    labels = {i["slot"]: i["slot_label"] for i in out["items"]}
    assert labels["goods_texture"] == "口感切面" and labels["goods_ingredient_still"] == "食材原料"
