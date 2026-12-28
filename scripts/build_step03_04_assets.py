"""
Generate 6 widescreen (16:9) visual assets + Korean native TTS audio for:
- STEP 03 (Korean Core Grammar & Scene Speaking: '01. ~고 있어요') -> 3 scene illustrations + 5 Korean sentences
- STEP 04 (Frequent K-Drama Expressions: '어쩌다 보니') -> 3 K-drama cinematic stills + dictionary/pattern examples + 3 full 4-turn dialogues (male/female voices)
"""
from pathlib import Path
from build_sample_images import generate_gemini_image, ROOT
from build_sample_voices import synth_batch, split_wav_clips, save_mp3

def build_images():
    image_jobs = [
        # STEP 03: 3 widescreen modern anime / warm Korean illustration cuts for '~고 있어요'
        (
            ROOT / "public/nb/grammar/g01-cut1.webp",
            "16:9 widescreen warm modern Korean anime illustration, Makoto Shinkai sunlit style, no text or letters anywhere. Inside a cozy sunlit Korean apartment living room, a young man in a cream sweater is sitting comfortably on a fabric sofa reading a book while a fluffy cat sleeps beside him.",
        ),
        (
            ROOT / "public/nb/grammar/g01-cut2.webp",
            "16:9 widescreen warm modern Korean anime illustration, Makoto Shinkai sunlit style, no text or letters anywhere. By a large sunlit cafe window overlooking a tree-lined Seoul street, a young woman in a pastel cardigan is smiling softly while drinking warm tea with headphones resting around her neck.",
        ),
        (
            ROOT / "public/nb/grammar/g01-cut3.webp",
            "16:9 widescreen warm modern Korean anime illustration, Makoto Shinkai golden hour style, no text or letters anywhere. At Seoul Han River park at sunset with a distant bridge glowing softly, two young Korean friends in stylish casual coats are taking a selfie together with a smartphone and laughing.",
        ),
        # STEP 04: 3 cinematic K-Drama stills for '어쩌다 보니'
        (
            ROOT / "public/nb/kdrama/eojjeoda-scene1.webp",
            "16:9 cinematic K-drama still photograph, shallow depth of field, warm emotional lighting, no text or logos. Inside a stylish sunlit Seongsu-dong roastery cafe in Seoul, two young Korean adults in smart-casual outfits talking warmly across a small wooden table over iced coffees, pleasantly surprised nostalgia.",
        ),
        (
            ROOT / "public/nb/kdrama/eojjeoda-scene2.webp",
            "16:9 cinematic K-drama night still photograph, warm bokeh streetlights, no text or gibberish signs. On a cozy Seoul evening terrace outside a brightly lit convenience store / casual bistro after work, a Korean office worker man in a loosened shirt and his female colleague chatting with gentle, honest smiles over warm canned coffee.",
        ),
        (
            ROOT / "public/nb/kdrama/eojjeoda-scene3.webp",
            "16:9 cinematic K-drama golden-hour romance still photograph, warm sunset glow, no text or logos. Walking side by side along the scenic Han River park promenade in Seoul during sunset, a young Korean man and woman holding takeout coffee cups, sharing a shy warm smile.",
        ),
    ]
    for dest, prompt in image_jobs:
        generate_gemini_image(prompt, dest)

def build_voices():
    # ------------------------------------------------------------------
    # STEP 03: '~고 있어요' 3 main scene sentences + 2 grammar modal examples
    # ------------------------------------------------------------------
    step03_lines = [
        ("g01-s1", "민수 씨가 소파에 앉아서 한국어 책을 읽고 있어요."),
        ("g01-s2", "유나 씨가 카페 창가에서 따뜻한 차를 마시고 있어요."),
        ("g01-s3", "친구들이 한강 공원에서 같이 사진을 찍고 있어요."),
        ("g01-ex1", "지금 지하철을 타고 가고 있어요."),
        ("g01-ex2", "동생은 귀여운 안경을 쓰고 있어요."),
    ]
    s3_wav = synth_batch(
        [txt for _, txt in step03_lines],
        "Aoede",
        "Clear, warm, natural Seoul Korean female instructor speaking smoothly for a grammar & scene description lesson.",
        "step03_g01_ko_v1",
    )
    s3_clips = split_wav_clips(s3_wav, len(step03_lines))
    for (slug, _), clip in zip(step03_lines, s3_clips):
        save_mp3(ROOT / "public/audio/step03-ko" / f"{slug}.mp3", clip)

    # ------------------------------------------------------------------
    # STEP 04: '어쩌다 보니' dictionary example + 3 pattern extra examples + 3 x 4-turn K-drama dialogues
    # ------------------------------------------------------------------
    # Female lines: dictEx, pat1Ex, pat2Ex, pat3Ex, S1-T1, S1-T3, S2-T2, S2-T4, S3-T1, S3-T3 (10 lines)
    s4_female_items = [
        ("dict-ex", "어쩌다 보니 서울에서 벌써 3년째 살고 있어요."),
        ("pat1-ex", "친구 따라 구경 갔다가 어쩌다 보니 저도 등록했어요."),
        ("pat2-ex", "얘기하다가 어쩌다 보니 밤을 새웠네요."),
        ("pat3-ex", "어쩌다 보니 제가 이번 프로젝트 팀장을 맡게 됐어요."),
        ("s1-t1", "어? 성수동에는 웬일이야? 요즘 이 근처 살아?"),
        ("s1-t3", "진짜? 원래 홍대 쪽에 살지 않았어?"),
        ("s2-t2", "그러게요. 일이 좀 남아서 하다 보니까 어쩌다 보니 이 시간이 됐네요."),
        ("s2-t4", "처음엔 잠깐만 도우려고 했는데, 어쩌다 보니 제가 끝까지 맡게 됐어요."),
        ("s3-t1", "잠깐 커피만 마시기로 해 놓고, 우리 벌써 한강까지 걸어왔네."),
        ("s3-t3", "나도. 날씨가 좋아서 어쩌다 보니 계속 걷고 싶어졌어."),
    ]
    s4_f_wav = synth_batch(
        [txt for _, txt in s4_female_items],
        "Leda",
        "Expressive, warm, natural K-drama young Korean actress voice speaking intimate everyday Seoul Korean.",
        "step04_eojjeoda_female_v1",
    )
    s4_f_clips = split_wav_clips(s4_f_wav, len(s4_female_items))
    for (slug, _), clip in zip(s4_female_items, s4_f_clips):
        save_mp3(ROOT / "public/audio/step04-ko" / f"{slug}.mp3", clip)

    # Male lines: S1-T2, S1-T4, S2-T1, S2-T3, S3-T2, S3-T4 (6 lines)
    s4_male_items = [
        ("s1-t2", "응! 지난달에 이 근처 디자인 회사로 옮겼거든."),
        ("s1-t4", "맞아. 출퇴근이 멀어서 집을 알아보는데, 어쩌다 보니 성수동까지 오게 됐네."),
        ("s2-t1", "수진 씨, 아직 퇴근 안 했어요? 벌써 아홉 시가 넘었는데요."),
        ("s2-t3", "이번 팝업 행사 준비 때문에 고생이 많죠?"),
        ("s3-t2", "그러게! 이야기하다 보니까 어쩌다 보니 두 시간이나 지났어."),
        ("s3-t4", "그럼 기왕 여기까지 온 김에 노을 다 보고 저녁까지 먹고 갈래?"),
    ]
    s4_m_wav = synth_batch(
        [txt for _, txt in s4_male_items],
        "Puck",
        "Warm, gentle K-drama young Korean male actor voice speaking natural conversational Seoul Korean.",
        "step04_eojjeoda_male_v1",
    )
    s4_m_clips = split_wav_clips(s4_m_wav, len(s4_male_items))
    for (slug, _), clip in zip(s4_male_items, s4_m_clips):
        save_mp3(ROOT / "public/audio/step04-ko" / f"{slug}.mp3", clip)

if __name__ == "__main__":
    build_images()
    build_voices()
    print("STEP 03 & STEP 04 IMAGES + VOICES GENERATED SUCCESSFULLY!")
