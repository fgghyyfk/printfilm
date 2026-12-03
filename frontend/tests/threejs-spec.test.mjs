import test from 'node:test'
import assert from 'node:assert/strict'

import { resolveShortVideoMediaSettings, shortVideoPipelineMode } from '../src/lib/shortVideoSettings.ts'
import { kepuBillingPhase } from '../src/lib/kepuShotActions.ts'
import { assembleClientThreeJSSpec } from '../src/lib/threejsSpec.ts'
import { isThreeJSTemplateId } from '../src/lib/creationTemplates.ts'

test('threejs_base pipeline mode bypasses Seedream/Seedance catalog requirements', () => {
  assert.equal(shortVideoPipelineMode('threejs_base'), 'threejs_base')
  assert.equal(isThreeJSTemplateId('threejs_hybrid'), true)
  assert.equal(isThreeJSTemplateId('anim_3d'), false)

  const settings = resolveShortVideoMediaSettings(null, 'threejs_base', {
    imageModel: '',
    videoModel: '',
    imageResolution: '',
    videoResolution: '',
    ratio: '16:9',
  })
  assert.equal(settings.ready, true)
  assert.deepEqual(settings.ratios, ['9:16', '16:9'])
  assert.equal(settings.ratio, '16:9')
})

test('threejs_base billing phase follows script -> assets -> compose', () => {
  assert.equal(kepuBillingPhase({ pipeline_mode: 'threejs_base', shots: [] }), 'script')
  assert.equal(
    kepuBillingPhase({
      pipeline_mode: 'threejs_base',
      threejs_spec: {},
      shots: [{ image_url: null, audio_url: null, video_url: null }],
    }),
    'assets',
  )
  assert.equal(
    kepuBillingPhase({
      pipeline_mode: 'threejs_base',
      threejs_spec: {
        master_audio_url: '/static/master.wav',
        audio_features_url: '/static/features.json',
      },
      shots: [{ image_url: null, audio_url: null, video_url: null }],
    }),
    'compose',
  )
})

test('assembleClientThreeJSSpec builds ordered multi-base spec with mascot control', () => {
  const spec = assembleClientThreeJSSpec(
    {
      id: 1,
      template_id: 'threejs_hybrid',
      title: '芯片科普',
      source_type: 'theme',
      source_text: '芯片',
      status: 'SCRIPT_READY',
      progress: 15,
      error_msg: null,
      cover_url: null,
      final_video_url: null,
      resolution_mode: 'preview',
      pipeline_mode: 'threejs_base',
      output_ratio: '9:16',
      ref_image_url: null,
      created_at: '',
      updated_at: '',
      threejs_spec: {
        series: 'AI 芯片',
        theme: 'cyber_lab',
        mascot: { enabled: false, mode: 'none' },
      },
      shots: [
        {
          id: 2,
          shot_no: 2,
          duration: 6,
          narration: '拆解四层结构',
          overlay_title: '芯片拆解',
          overlay_subtitle: '爆炸视图',
          img_prompt: '',
          video_prompt: '',
          camera: '',
          bgm_mood: '',
          image_url: null,
          video_url: null,
          audio_url: null,
          status: 'PENDING',
          version: 1,
          threejs_scene: { base: 'exploded_anatomy', config: { preset: 'chip_module', mascot: { enabled: true } } },
        },
        {
          id: 1,
          shot_no: 1,
          duration: 5,
          narration: '算力十倍跃升',
          overlay_title: '算力爆发',
          overlay_subtitle: '3D 柱图',
          img_prompt: '',
          video_prompt: '',
          camera: '',
          bgm_mood: '',
          image_url: null,
          video_url: null,
          audio_url: null,
          status: 'PENDING',
          version: 1,
          threejs_scene: { base: 'knowledge_charts', config: { chartType: 'combo' } },
        },
      ],
    },
    undefined,
    '16:9',
  )

  assert.equal(spec.aspect, '16:9')
  assert.equal(spec.total_duration, 11)
  const scenes = spec.scenes
  assert.equal(scenes.length, 2)
  assert.equal(scenes[0].base, 'knowledge_charts')
  assert.equal(scenes[1].base, 'exploded_anatomy')
  assert.deepEqual(scenes[1].config.mascot, { enabled: false })
})
