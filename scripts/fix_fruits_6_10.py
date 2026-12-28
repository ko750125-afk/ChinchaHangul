"""Synthesize pins 06~10 matching fruits-01-fruits.webp (복숭아, 수박, 멜론, 키위, 레몬) in natural Korean context."""
from pathlib import Path
from build_sample_voices import synth_batch, split_wav_clips, save_mp3, ROOT

PIN_6_TO_10 = [
    ("06", "복숭아", "잘 익은 복숭아에서 달콤한 향기가 나요."),
    ("07", "수박", "더운 여름날에는 시원한 수박이 최고예요."),
    ("08", "멜론", "집들이 선물로 달콤한 멜론을 사 갔어요."),
    ("09", "키위", "아침에 플레인 요거트에 키위를 넣어서 먹어요."),
    ("10", "레몬", "상큼한 레몬으로 시원한 레몬에이드를 만들었어요."),
]

def main():
    w_wav = synth_batch(
        [w for _, w, _ in PIN_6_TO_10],
        "Aoede",
        "Clear, warm standard Seoul Korean dictionary pronunciation by a female announcer.",
        "rv_fruits_6_10_words_v2",
    )
    w_clips = split_wav_clips(w_wav, len(PIN_6_TO_10))
    for (idx, _, _), clip in zip(PIN_6_TO_10, w_clips):
        save_mp3(ROOT / "public/audio/real-voca-ko" / f"fruits-{idx}-word.mp3", clip)

    p_wav = synth_batch(
        [p for _, _, p in PIN_6_TO_10],
        "Aoede",
        "Clear, natural everyday Seoul Korean example sentences spoken warmly at a comfortable learner pace.",
        "rv_fruits_6_10_phrases_v2",
    )
    p_clips = split_wav_clips(p_wav, len(PIN_6_TO_10))
    for (idx, _, _), clip in zip(PIN_6_TO_10, p_clips):
        save_mp3(ROOT / "public/audio/real-voca-ko" / f"fruits-{idx}-phrase.mp3", clip)

    print("UPDATED PINS 06~10 TO MATCH EXACT ILLUSTRATION!")

if __name__ == "__main__":
    main()
