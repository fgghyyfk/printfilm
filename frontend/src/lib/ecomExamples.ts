/**
 * 「选图」步骤的槽位示例图：public/ecom-examples/ 下的静态图。
 * 丝巾沿用根目录的 {slot}.jpg；其余品类放在 {category}/{slot}.jpg（扩展品类复用日化槽位，但示例图各自不同）。
 */

/** 根目录示例图（丝巾） */
const ROOT = new Set(['scarf_cover', 'scarf_hold', 'scarf_texture', 'scarf_knot', 'scarf_size', 'scarf_crop',
  'scarf_closeup', 'scarf_long', 'scarf_back', 'scarf_street', 'scarf_flat'])

/** 按品类的示例图：品类 → 有图的槽位（由出图脚本生成后填写） */
const BY_CATEGORY: Record<string, string[]> = {
  apparel: ['apparel_back',  'apparel_cover',  'apparel_craft',  'apparel_fabric',  'apparel_flat',  'apparel_front',  'apparel_side',  'apparel_street'],
  appliance: ['goods_cover',  'goods_flatlay',  'goods_hand',  'goods_info_points',  'goods_info_specs',  'goods_info_usage',  'goods_lineup',  'goods_pain',  'goods_scene',  'goods_selling',  'goods_usage',  'goods_white'],
  baby: ['goods_cover',  'goods_flatlay',  'goods_hand',  'goods_info_points',  'goods_info_specs',  'goods_info_usage',  'goods_ingredient_still',  'goods_pain',  'goods_scene',  'goods_selling',  'goods_texture',  'goods_usage',  'goods_white'],
  bag: ['bag_cover',  'bag_detail',  'bag_flat',  'bag_hand',  'bag_hero',  'bag_shoulder',  'bag_side',  'bag_street'],
  beauty: ['goods_cover',  'goods_flatlay',  'goods_hand',  'goods_info_points',  'goods_info_specs',  'goods_info_usage',  'goods_ingredient_still',  'goods_pain',  'goods_scene',  'goods_selling',  'goods_texture',  'goods_usage',  'goods_white'],
  digital: ['goods_cover',  'goods_flatlay',  'goods_hand',  'goods_info_points',  'goods_info_specs',  'goods_info_usage',  'goods_lineup',  'goods_pain',  'goods_scene',  'goods_selling',  'goods_usage',  'goods_white'],
  food: ['goods_cover',  'goods_flatlay',  'goods_hand',  'goods_info_points',  'goods_info_specs',  'goods_info_usage',  'goods_ingredient_still',  'goods_pain',  'goods_scene',  'goods_selling',  'goods_texture',  'goods_usage',  'goods_white'],
  goods: ['goods_cover',  'goods_flatlay',  'goods_hand',  'goods_info_ingredients',  'goods_info_points',  'goods_info_size',  'goods_info_specs',  'goods_info_story',  'goods_info_usage',  'goods_info_variants',  'goods_ingredient_still',  'goods_ingredients_photo',  'goods_lineup',  'goods_pain',  'goods_scene',  'goods_selling',  'goods_selling2',  'goods_texture',  'goods_usage',  'goods_white'],
  home: ['goods_cover',  'goods_flatlay',  'goods_hand',  'goods_info_points',  'goods_info_specs',  'goods_info_usage',  'goods_lineup',  'goods_pain',  'goods_scene',  'goods_selling',  'goods_usage',  'goods_white'],
  jewelry: ['jewelry_closeup',  'jewelry_cover',  'jewelry_flat',  'jewelry_hand',  'jewelry_hero',  'jewelry_lifestyle',  'jewelry_macro',  'jewelry_wear'],
  liquor: ['goods_cover',  'goods_flatlay',  'goods_hand',  'goods_info_points',  'goods_info_specs',  'goods_info_usage',  'goods_ingredient_still',  'goods_pain',  'goods_scene',  'goods_selling',  'goods_texture',  'goods_usage',  'goods_white'],
  pet: ['goods_cover',  'goods_flatlay',  'goods_hand',  'goods_info_points',  'goods_info_specs',  'goods_info_usage',  'goods_ingredient_still',  'goods_pain',  'goods_scene',  'goods_selling',  'goods_texture',  'goods_usage',  'goods_white'],
  shoes: ['shoes_cover',  'shoes_detail',  'shoes_flat',  'shoes_hero',  'shoes_side',  'shoes_sole',  'shoes_street',  'shoes_wear'],
  tea: ['goods_cover',  'goods_flatlay',  'goods_hand',  'goods_info_points',  'goods_info_specs',  'goods_info_usage',  'goods_ingredient_still',  'goods_pain',  'goods_scene',  'goods_selling',  'goods_texture',  'goods_usage',  'goods_white'],
  tool: ['goods_info_points',  'goods_info_specs',  'goods_info_usage',  'goods_white',  'tool_cover',  'tool_detail',  'tool_hand',  'tool_pain',  'tool_power',  'tool_scene',  'tool_usage',  'tool_workbench'],
}

/** 取某品类某槽位的示例图地址，没有时返回空串 */
export function exampleUrl(category: string, slot: string): string {
  if ((BY_CATEGORY[category] || []).includes(slot)) return `/ecom-examples/${category}/${slot}.jpg`
  return ROOT.has(slot) ? `/ecom-examples/${slot}.jpg` : ''
}
