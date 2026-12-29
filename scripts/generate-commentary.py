#!/usr/bin/env python3
"""
Generate dual-commentator pre-baked .m4a clips for Crease to Cap (Option B Hybrid Pack).
Requires: pip install edge-tts  AND  ffmpeg on PATH.

Usage:
  python3 scripts/generate-commentary.py

Writes normalized (-16 LUFS) mono AAC .m4a files to assets/audio/commentary/
and automatically updates assets/audio/commentary/manifest.json.
"""
import asyncio
import json
import os
import subprocess
import sys
import tempfile

OUT_DIR = os.path.join("assets", "audio", "commentary")
MANIFEST_PATH = os.path.join(OUT_DIR, "manifest.json")

VOICES = {
    "pbp": "en-GB-RyanNeural",
    "analyst": "en-IN-PrabhatNeural",
}

PHRASES = {
    "four_straight": [
        ("pbp", "Driven crisply back down the ground for four!"),
        ("analyst", "Straight as an arrow past the bowler, racing to the rope."),
        ("pbp", "Timed to perfection straight back past mid-off, four runs!"),
    ],
    "four_cover": [
        ("pbp", "Cracked through the covers for a classy boundary!"),
        ("analyst", "Threaded cleanly past extra cover, four runs!"),
        ("pbp", "Glorious cover drive, no need to run for that one."),
    ],
    "four_point": [
        ("pbp", "Cut hard backward of point for four!"),
        ("analyst", "Flashed away past point, beating the sweeper cleanly."),
        ("pbp", "Sharp square cut racing across the outfield for four."),
    ],
    "four_third_man": [
        ("pbp", "Guided delicately past third man for four!"),
        ("analyst", "Opened the face late and ran it away to the third man fence."),
        ("pbp", "Smartly steered behind square on the off side for four."),
    ],
    "four_midwicket": [
        ("pbp", "Whipped majestically through midwicket for four!"),
        ("analyst", "Picked off the pads and smashed to the midwicket boundary."),
        ("pbp", "Muscled away through deep midwicket, four more!"),
    ],
    "four_square_leg": [
        ("pbp", "Pulled with authority past square leg for four!"),
        ("analyst", "Swung round the corner through square leg, racing away!"),
        ("pbp", "Short ball dispatched cleanly behind square for four."),
    ],
    "four_fine_leg": [
        ("pbp", "Glanced smoothly down to fine leg for four!"),
        ("analyst", "Too straight on the hips and tucked fine for an easy boundary."),
        ("pbp", "Deflected expertly off the legs to the fine leg fence."),
    ],
    "four_edge": [
        ("pbp", "Thick edge flying past the slips and down for four!"),
        ("analyst", "Streaky boundary off the outside edge, lucky four!"),
    ],
    "six_straight": [
        ("pbp", "Launched straight back over the sightscreen for six!"),
        ("analyst", "Clean swing down the ground, way back into the stands!"),
        ("pbp", "Massive hit straight as a die, six runs!"),
    ],
    "six_cover": [
        ("pbp", "Inside-out over extra cover, all the way for six!"),
        ("analyst", "Carved high over the cover boundary, what a strike!"),
        ("pbp", "Effortless loft over cover for a towering six!"),
    ],
    "six_point": [
        ("pbp", "Upper-cut soaring over deep point for six!"),
        ("analyst", "Slashed up and over the backward point rope, six!"),
        ("pbp", "Extraordinary power over point for maximum!"),
    ],
    "six_third_man": [
        ("pbp", "Ramped cleverly over third man for six!"),
        ("analyst", "Helped right over the third man fence, brilliant innovation!"),
        ("pbp", "Scooped cleanly behind the keeper for six!"),
    ],
    "six_midwicket": [
        ("pbp", "Clubbed deep into the midwicket stands for six!"),
        ("analyst", "Heaved away with brutal power over deep midwicket!"),
        ("pbp", "Cow corner cleared by a mile, that is huge!"),
    ],
    "six_square_leg": [
        ("pbp", "Hooked flat and hard over square leg for six!"),
        ("analyst", "Picked the length early and deposited it behind square!"),
        ("pbp", "Monstrous pull shot sailing into the square leg crowd!"),
    ],
    "six_fine_leg": [
        ("pbp", "Flicked effortlessly right over fine leg for six!"),
        ("analyst", "Short delivery helped over the fine leg rope for six!"),
        ("pbp", "Wristy brilliance carrying all the way down at fine leg!"),
    ],
    "six_edge": [
        ("pbp", "Top edge flying all the way over the keeper for six!"),
        ("analyst", "Thick splice carries surprisingly well, six runs!"),
    ],
    "wicket_bowled": [
        ("pbp", "Clean bowled! Shattered the timber!"),
        ("analyst", "Right through the gate and the stumps are cartwheeling!"),
        ("pbp", "What a peach of a delivery, off stump knocked flat!"),
    ],
    "wicket_played_on": [
        ("pbp", "Chopped back onto the stumps! Heartbreak for the batter."),
        ("analyst", "Inside edge onto the timber, dragged it on!"),
        ("pbp", "Unlucky play-on, the ball deflects straight into the bails!"),
    ],
    "wicket_caught": [
        ("pbp", "In the air and taken cleanly! Out!"),
        ("analyst", "Safe pair of hands in the ring, that is a big wicket!"),
        ("pbp", "Spoons it up and the fielder makes no mistake!"),
    ],
    "wicket_caught_behind": [
        ("pbp", "Nick through to the keeper! Gone!"),
        ("analyst", "Thin edge and a regulation take behind the stumps!"),
        ("pbp", "Feathered outside off and snapped up by the wicketkeeper!"),
    ],
    "wicket_caught_slip": [
        ("pbp", "Edged and swallowed up at slip!"),
        ("analyst", "Brilliant low grab in the slip cordon, he has to go!"),
        ("pbp", "Classic dismissal, straight into the hands at first slip!"),
    ],
    "wicket_caught_and_bowled": [
        ("pbp", "Caught and bowled! Sharp reflexes off his own bowling!"),
        ("analyst", "Chipped straight back and the bowler dives to hold it!"),
        ("pbp", "Return catch snapped up cleanly, huge celebration!"),
    ],
    "wicket_caught_bat_pad": [
        ("pbp", "Inside edge off the pad and popped up to short leg!"),
        ("analyst", "Bat-pad appeal and the close catcher holds on!"),
        ("pbp", "Smothered catch right under the nose, tremendous pressure!"),
    ],
    "wicket_boundary_catch": [
        ("pbp", "What a stunning grab right on the boundary rope!"),
        ("analyst", "Cool as you like on the fence, magnificent outfield catching!"),
        ("pbp", "Reels it in inches inside the rope, absolute screamer!"),
    ],
    "wicket_lbw": [
        ("pbp", "Plumb in front! Up goes the umpire's finger!"),
        ("analyst", "Trapped right in front of middle stump, LBW!"),
        ("pbp", "Pitched in line, crashing into the stumps, dead out!"),
    ],
    "wicket_run_out": [
        ("pbp", "Direct hit! He is well short of the crease, run out!"),
        ("analyst", "Mix-up between the wickets and that is a costly run out!"),
        ("pbp", "Sharp throw to the stumps, bails off, gone!"),
    ],
    "wicket_stumped": [
        ("pbp", "Whipped off in a flash! Stumped!"),
        ("analyst", "Beaten in the flight and the keeper finishes the job!"),
        ("pbp", "Drag of the back foot outside the crease, stumped cleanly!"),
    ],
    "wicket_stumped_wide": [
        ("pbp", "Down the leg side, leaves his crease, and stumped off a wide!"),
        ("analyst", "Sharp glovework off a wide ball, bails whipped off!"),
    ],
    "wicket_hit_wicket": [
        ("pbp", "Oh no! He has trodden on his own stumps! Hit wicket!"),
        ("analyst", "Backed too far into the crease and knocked the bails off!"),
    ],
}


async def generate():
    try:
        import edge_tts
    except ImportError:
        print("Missing dependency: run `pip install edge-tts` first.", file=sys.stderr)
        sys.exit(1)

    os.makedirs(OUT_DIR, exist_ok=True)
    clips = {}

    with tempfile.TemporaryDirectory() as tmp:
        for key, items in PHRASES.items():
            clips[key] = []
            for idx, (role, text) in enumerate(items, 1):
                voice = VOICES[role]
                raw_mp3 = os.path.join(tmp, f"{key}_{idx}.mp3")
                out_name = f"{key}_{idx}.m4a"
                out_path = os.path.join(OUT_DIR, out_name)
                comm = edge_tts.Communicate(text, voice, rate="+6%")
                await comm.save(raw_mp3)
                subprocess.run(
                    [
                        "ffmpeg", "-y", "-i", raw_mp3,
                        "-af", "loudnorm=I=-16:TP=-1.5:LRA=11",
                        "-ac", "1", "-c:a", "aac", "-b:a", "64k",
                        out_path,
                    ],
                    check=True,
                    stdout=subprocess.DEVNULL,
                    stderr=subprocess.DEVNULL,
                )
                clips[key].append(out_name)
                print(f"Generated {out_name} ({voice})")

    manifest = {
        "version": 1,
        "voices": {"playByPlay": VOICES["pbp"], "analyst": VOICES["analyst"]},
        "clips": clips,
    }
    with open(MANIFEST_PATH, "w", encoding="utf-8") as f:
        json.dump(manifest, f, indent=2)
    print(f"Wrote {MANIFEST_PATH} with {sum(len(v) for v in clips.values())} clips.")


if __name__ == "__main__":
    asyncio.run(generate())
