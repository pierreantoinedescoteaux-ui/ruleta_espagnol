"""Offline experiment with two existing checkouts. See docs/ENGINE-RESEARCH.md."""
import json
from pathlib import Path
import sys

# Run in an isolated environment with trusted upstream checkouts and no keys.
babblr, immergo = (Path(arg).resolve() for arg in sys.argv[1:])
sys.path.insert(0, str(babblr / 'backend'))
from app.services.modular_prompt_builder import ModularPromptBuilder

builder = ModularPromptBuilder()
missions = json.loads((immergo / 'src/data/missions.json').read_text())
prompts = set()
for mission in missions:
    context = mission['target_role'] + ' | ' + mission['desc']
    for level in builder.CEFR_LEVELS:
        prompt = builder.build_prompt('Spanish', level, roleplay_context=context,
                                      native_language='French', recent_vocab=['botas'],
                                      common_mistakes=['me gusta las botas'])
        for marker in (context, level, 'Spanish', 'French', 'botas', 'me gusta las botas'):
            assert marker in prompt, (mission['title'], level, marker)
        prompts.add(prompt)
assert len(prompts) == len(missions) * len(builder.CEFR_LEVELS) > 0
print(len(missions), 'missions x', len(builder.CEFR_LEVELS), 'levels =',
      len(prompts), 'distinct instruction sets. No model called.')
