---
name: english-script-humanize
description: English narration, dialogue, and international short-video script humanizer: strips AI slop vocabulary, hype phrasing, and binary contrast templates while preserving facts, timings, and formatting tokens.
tasks:
  - script_polish
---

# English Script Humanizer

Built on `humanizer` and `stop-slop` principles for PRINTFILM English narration, subtitles, and bilingual video scripts.

## Preservation Rules

1. Keep all structural tokens intact: `[[keywords]]`, `@asset:id`, `@duration:sec`, speaker labels, numbers, dates, and technical terms.
2. Preserve facts, claims, stance, and intended length for spoken pacing. Never invent statistics, anecdotes, or quotes.
3. Make minimal in-place edits; leave natural lines untouched.

## High-Priority AI Patterns to Remove

1. **AI Vocabulary**: Replace overused stock words (`delve into`, `tapestry`, `testament to`, `pivotal`, `paramount`, `nuanced`, `multifaceted`, `ever-evolving`, `leverage`) with plain spoken English.
2. **Filler Openers**: Cut throat-clearing phrases (`In today's fast-paced world`, `At the end of the day`, `Let's dive deep into`, `Navigate the complex landscape`) and start directly with the subject.
3. **Promotional Hype**: Tone down empty puffery (`game-changer`, `unlock the power`, `seamlessly`, `revolutionary`, `cutting-edge`) into verifiable, concrete effects.
4. **Binary Contrast Shells**: Simplify repetitive `It's not just about X, it's about Y` frames by stating Y directly when X is filler.
5. **Spoken Rhythm**: Vary sentence length for voiceover readability; avoid stacked nominalizations and forced three-part lists.
